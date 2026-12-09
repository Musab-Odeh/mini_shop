import { useCallback, useEffect, useMemo, useState } from "react";
import {
  getCategories,
  getProducts,
  getProductsByCategory,
  searchProducts,
} from "../api/productsApi";
import { FilterBar, type SortOption } from "../components/FilterBar";
import { Header } from "../components/Header";
import { ProductCard } from "../components/ProductCard";
import { StatusView } from "../components/StatusView";
import styles from "../styles/ShopPage.module.css";
import type { CartItem, Category, Product } from "../types/shop";
import { getPricingDetails } from "../utils/pricing";

interface ShopPageProps {
  cart: CartItem[];
  onAddToCart: (product: Product) => void;
  onOpenCart: () => void;
}

export function ShopPage({ cart, onAddToCart, onOpenCart }: ShopPageProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [totalAvailable, setTotalAvailable] = useState(0);
  const [categories, setCategories] = useState<Category[]>([]);

  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("default");

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const totalCartItems = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  // Sync browser tab title like "(3) Mini Shop"
  useEffect(() => {
    document.title =
      totalCartItems > 0 ? `(${totalCartItems}) Mini Shop` : "Mini Shop";
  }, [totalCartItems]);

  // Debounce search input by 300ms
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchQuery]);

  // Load categories once on mount
  useEffect(() => {
    getCategories()
      .then((data) => setCategories(data))
      .catch(() => {
        // Non-blocking: main product fetch handles primary error state
      });
  }, []);

  const fetchProducts = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const trimmed = debouncedQuery.trim();
      let response;

      if (trimmed) {
        response = await searchProducts(trimmed);
      } else if (selectedCategory !== "all") {
        response = await getProductsByCategory(selectedCategory);
      } else {
        response = await getProducts(24);
      }

      // If searching while a category is active, filter the search results to that category
      const filteredByCategory =
        trimmed && selectedCategory !== "all"
          ? response.products.filter((p) => p.category === selectedCategory)
          : response.products;

      setProducts(filteredByCategory);
      setTotalAvailable(
        trimmed && selectedCategory !== "all"
          ? filteredByCategory.length
          : response.total
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load products");
    } finally {
      setIsLoading(false);
    }
  }, [debouncedQuery, selectedCategory]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const sortedProducts = useMemo(() => {
    const list = [...products];
    if (sortBy === "price-asc") {
      return list.sort(
        (a, b) =>
          getPricingDetails(a.price, a.discountPercentage).finalPrice -
          getPricingDetails(b.price, b.discountPercentage).finalPrice
      );
    }
    if (sortBy === "price-desc") {
      return list.sort(
        (a, b) =>
          getPricingDetails(b.price, b.discountPercentage).finalPrice -
          getPricingDetails(a.price, b.discountPercentage).finalPrice
      );
    }
    if (sortBy === "rating-desc") {
      return list.sort((a, b) => b.rating - a.rating);
    }
    return list;
  }, [products, sortBy]);

  const getQuantityInCart = (productId: number) =>
    cart.find((item) => item.product.id === productId)?.quantity ?? 0;

  return (
    <div className={styles.shopPage}>
      <Header
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        cartCount={totalCartItems}
        onOpenCart={onOpenCart}
      />

      <FilterBar
        categories={categories}
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
        sortBy={sortBy}
        onSortChange={setSortBy}
        shownCount={sortedProducts.length}
        totalCount={totalAvailable}
      />

      <main className={styles.content}>
        {isLoading ? (
          <StatusView status="loading" />
        ) : error ? (
          <StatusView status="error" onRetry={fetchProducts} />
        ) : sortedProducts.length === 0 ? (
          <StatusView
            status="empty"
            searchQuery={debouncedQuery}
            selectedCategory={selectedCategory}
          />
        ) : (
          <div className={styles.productGrid} role="list" aria-label="Products">
            {sortedProducts.map((product) => (
              <div key={product.id} role="listitem">
                <ProductCard
                  product={product}
                  quantityInCart={getQuantityInCart(product.id)}
                  onAddToCart={onAddToCart}
                />
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}