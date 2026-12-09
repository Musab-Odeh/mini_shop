import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  getCategories,
  getProducts,
  getProductsByCategory,
  searchProducts,
} from "../api/productsApi";
import { FilterBar, type SortOption } from "../components/FilterBar";
import { Header } from "../components/Header";
import { Pagination } from "../components/Pagination";
import { ProductCard } from "../components/ProductCard";
import { StatusView } from "../components/StatusView";
import styles from "../styles/ShopPage.module.css";
import type { CartItem, Category, Product } from "../types/shop";
import { getPricingDetails } from "../utils/pricing";

const DEFAULT_LIMIT = 24;
const MAX_LIMIT = 100;

function parsePositiveInt(value: string | null, fallback: number): number {
  if (!value) return fallback;
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

interface ShopPageProps {
  cart: CartItem[];
  onAddToCart: (product: Product) => void;
  onOpenCart: () => void;
}

export function ShopPage({ cart, onAddToCart, onOpenCart }: ShopPageProps) {
  const [searchParams, setSearchParams] = useSearchParams();

  const limit = useMemo(() => {
    const rawLimit = parsePositiveInt(searchParams.get("limit"), DEFAULT_LIMIT);
    return Math.min(rawLimit, MAX_LIMIT);
  }, [searchParams]);

  const currentPage = useMemo(
    () => parsePositiveInt(searchParams.get("page"), 1),
    [searchParams]
  );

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

  // Ensure URL always reflects limit and page cleanly on initial load
  useEffect(() => {
    const hasLimit = searchParams.has("limit");
    const hasPage = searchParams.has("page");
    if (!hasLimit || !hasPage) {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (!next.has("limit")) next.set("limit", String(limit));
          if (!next.has("page")) next.set("page", String(currentPage));
          return next;
        },
        { replace: true }
      );
    }
  }, [searchParams, setSearchParams, limit, currentPage]);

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

  const setPageInUrl = useCallback(
    (nextPage: number) => {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        next.set("limit", String(limit));
        next.set("page", String(nextPage));
        return next;
      });
    },
    [limit, setSearchParams]
  );

  const handleSelectCategory = useCallback(
    (categorySlug: string) => {
      setSelectedCategory(categorySlug);
      setPageInUrl(1);
    },
    [setPageInUrl]
  );

  const handleSearchChange = useCallback(
    (value: string) => {
      setSearchQuery(value);
      setPageInUrl(1);
    },
    [setPageInUrl]
  );

  const fetchProducts = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    const skip = (currentPage - 1) * limit;

    try {
      const trimmed = debouncedQuery.trim();
      let response;

      if (trimmed) {
        response = await searchProducts(trimmed, { limit, skip });
      } else if (selectedCategory !== "all") {
        response = await getProductsByCategory(selectedCategory, {
          limit,
          skip,
        });
      } else {
        response = await getProducts({ limit, skip });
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
  }, [currentPage, debouncedQuery, limit, selectedCategory]);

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
        onSearchChange={handleSearchChange}
        cartCount={totalCartItems}
        onOpenCart={onOpenCart}
      />

      <FilterBar
        categories={categories}
        selectedCategory={selectedCategory}
        onSelectCategory={handleSelectCategory}
        sortBy={sortBy}
        onSortChange={setSortBy}
        currentPage={currentPage}
        pageSize={limit}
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
          <>
            <div
              className={styles.productGrid}
              role="list"
              aria-label="Products"
            >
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

            <Pagination
              currentPage={currentPage}
              pageSize={limit}
              totalItems={totalAvailable}
              onPageChange={setPageInUrl}
            />
          </>
        )}
      </main>
    </div>
  );
}