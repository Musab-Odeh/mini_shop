import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  getAllMatchingSearchProducts,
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
import type { CartItem, Category, Product, ProductsResponse } from "../types/shop";
import { getPricingDetails } from "../utils/pricing";

const DEFAULT_LIMIT = 24;
const MAX_LIMIT = 100;
const VALID_SORTS: SortOption[] = [
  "default",
  "price-asc",
  "price-desc",
  "rating-desc",
];

function parsePositiveInt(value: string | null, fallback: number): number {
  if (!value) return fallback;
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function parseSortOption(value: string | null): SortOption {
  return value && VALID_SORTS.includes(value as SortOption)
    ? (value as SortOption)
    : "default";
}

interface ShopQueryState {
  limit: number;
  page: number;
  category: string;
  q: string;
  sort: SortOption;
}

function buildSearchParams(
  prev: URLSearchParams,
  state: ShopQueryState
): URLSearchParams {
  const next = new URLSearchParams(prev);
  next.set("limit", String(state.limit));
  next.set("page", String(state.page));

  if (state.category && state.category !== "all") {
    next.set("category", state.category);
  } else {
    next.delete("category");
  }

  const trimmedQuery = state.q.trim();
  if (trimmedQuery) {
    next.set("q", trimmedQuery);
  } else {
    next.delete("q");
  }

  if (state.sort !== "default") {
    next.set("sort", state.sort);
  } else {
    next.delete("sort");
  }

  return next;
}

async function loadShopProducts({
  query,
  category,
  limit,
  skip,
}: {
  query: string;
  category: string;
  limit: number;
  skip: number;
}): Promise<{ products: Product[]; total: number }> {
  const trimmed = query.trim();
  const isCategoryScopedSearch = Boolean(trimmed) && category !== "all";

  if (isCategoryScopedSearch) {
    const allMatches: ProductsResponse =
      await getAllMatchingSearchProducts(trimmed);
    const categoryMatches = allMatches.products.filter(
      (product) => product.category === category
    );
    return {
      products: categoryMatches.slice(skip, skip + limit),
      total: categoryMatches.length,
    };
  }

  if (trimmed) {
    const response = await searchProducts(trimmed, { limit, skip });
    return { products: response.products, total: response.total };
  }

  if (category !== "all") {
    const response = await getProductsByCategory(category, { limit, skip });
    return { products: response.products, total: response.total };
  }

  const response = await getProducts({ limit, skip });
  return { products: response.products, total: response.total };
}

interface ShopPageProps {
  cart: CartItem[];
  onAddToCart: (product: Product) => void;
  onOpenCart: () => void;
}

export function ShopPage({ cart, onAddToCart, onOpenCart }: ShopPageProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const productGridRef = useRef<HTMLDivElement>(null);
  const pendingPageTransitionRef = useRef(false);
  const wasLoadingRef = useRef(false);
  const requestIdRef = useRef(0);

  const rawLimitParam = searchParams.get("limit");
  const rawPageParam = searchParams.get("page");

  const limit = useMemo(() => {
    const parsed = parsePositiveInt(rawLimitParam, DEFAULT_LIMIT);
    return Math.min(parsed, MAX_LIMIT);
  }, [rawLimitParam]);

  const currentPage = useMemo(
    () => parsePositiveInt(rawPageParam, 1),
    [rawPageParam]
  );

  const selectedCategory = searchParams.get("category") || "all";
  const urlQuery = searchParams.get("q") ?? "";
  const sortBy = parseSortOption(searchParams.get("sort"));

  const [searchInput, setSearchInput] = useState(urlQuery);
  const [debouncedQuery, setDebouncedQuery] = useState(urlQuery);
  const prevDebouncedQueryRef = useRef(urlQuery);

  const [products, setProducts] = useState<Product[]>([]);
  const [totalAvailable, setTotalAvailable] = useState(0);
  const [categories, setCategories] = useState<Category[]>([]);
  const [pageAnnouncement, setPageAnnouncement] = useState("");

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const totalCartItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  // Keep local search input aligned when URL query changes (e.g. Back/Forward)
  useEffect(() => {
    setSearchInput((prev) => (prev === urlQuery ? prev : urlQuery));
  }, [urlQuery]);

  // Normalize missing or invalid limit/page params directly in the URL
  useEffect(() => {
    const needsLimitFix = rawLimitParam !== String(limit);
    const needsPageFix = rawPageParam !== String(currentPage);

    if (!needsLimitFix && !needsPageFix) return;

    setSearchParams(
      (prev) =>
        buildSearchParams(prev, {
          limit,
          page: currentPage,
          category: selectedCategory,
          q: urlQuery,
          sort: sortBy,
        }),
      { replace: true }
    );
  }, [
    rawLimitParam,
    rawPageParam,
    limit,
    currentPage,
    selectedCategory,
    urlQuery,
    sortBy,
    setSearchParams,
  ]);

  // Sync browser tab title like "(3) Mini Shop"
  useEffect(() => {
    document.title =
      totalCartItems > 0 ? `(${totalCartItems}) Mini Shop` : "Mini Shop";
  }, [totalCartItems]);

  // Debounce search input by 300ms
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(searchInput);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  // Reset to page 1 and sync query in URL only once the debounced query changes
  useEffect(() => {
    if (prevDebouncedQueryRef.current === debouncedQuery) return;
    prevDebouncedQueryRef.current = debouncedQuery;
    pendingPageTransitionRef.current = false;

    setSearchParams(
      (prev) =>
        buildSearchParams(prev, {
          limit,
          page: 1,
          category: selectedCategory,
          q: debouncedQuery,
          sort: sortBy,
        }),
      { replace: true }
    );
  }, [debouncedQuery, limit, selectedCategory, sortBy, setSearchParams]);

  // Load categories once on mount
  useEffect(() => {
    getCategories()
      .then((data) => setCategories(data))
      .catch(() => {
        // Non-blocking: main product fetch handles primary error state
      });
  }, []);

  // Intentionally excludes sortBy so client-side sorting never triggers network requests
  const fetchProducts = useCallback(async () => {
    const currentRequestId = ++requestIdRef.current;
    setIsLoading(true);
    setError(null);

    const skip = (currentPage - 1) * limit;

    try {
      const result = await loadShopProducts({
        query: debouncedQuery,
        category: selectedCategory,
        limit,
        skip,
      });

      if (currentRequestId !== requestIdRef.current) return;

      const totalPages = Math.max(1, Math.ceil(result.total / limit));
      const clampedPage =
        result.total === 0 ? 1 : Math.min(currentPage, totalPages);

      if (clampedPage !== currentPage) {
        setSearchParams(
          (prev) =>
            buildSearchParams(prev, {
              limit,
              page: clampedPage,
              category: selectedCategory,
              q: debouncedQuery,
              sort: sortBy,
            }),
          { replace: true }
        );
        return;
      }

      setProducts(result.products);
      setTotalAvailable(result.total);
    } catch (err) {
      if (currentRequestId !== requestIdRef.current) return;
      setError(err instanceof Error ? err.message : "Failed to load products");
    } finally {
      if (currentRequestId === requestIdRef.current) {
        setIsLoading(false);
      }
    }
  }, [currentPage, debouncedQuery, limit, selectedCategory, sortBy, setSearchParams]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // After a page change finishes loading: scroll to grid, move focus, and announce page
  useEffect(() => {
    const justFinishedLoading = wasLoadingRef.current && !isLoading;
    wasLoadingRef.current = isLoading;

    if (!justFinishedLoading || !pendingPageTransitionRef.current) return;

    pendingPageTransitionRef.current = false;

    if (products.length === 0 || !productGridRef.current) return;

    const totalPages = Math.max(1, Math.ceil(totalAvailable / limit));
    setPageAnnouncement(`Page ${currentPage} of ${totalPages} loaded.`);

    productGridRef.current.scrollIntoView({
      behavior: "auto",
      block: "start",
    });

    requestAnimationFrame(() => {
      productGridRef.current?.focus({ preventScroll: true });
    });
  }, [isLoading, products.length, currentPage, totalAvailable, limit]);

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

  const handlePageChange = useCallback(
    (nextPage: number) => {
      pendingPageTransitionRef.current = true;
      setSearchParams((prev) =>
        buildSearchParams(prev, {
          limit,
          page: nextPage,
          category: selectedCategory,
          q: debouncedQuery,
          sort: sortBy,
        })
      );
    },
    [limit, selectedCategory, debouncedQuery, sortBy, setSearchParams]
  );

  const handleSelectCategory = useCallback(
    (categorySlug: string) => {
      pendingPageTransitionRef.current = false;
      setSearchParams((prev) =>
        buildSearchParams(prev, {
          limit,
          page: 1,
          category: categorySlug,
          q: debouncedQuery,
          sort: sortBy,
        })
      );
    },
    [limit, debouncedQuery, sortBy, setSearchParams]
  );

const handleSortChange = useCallback(
  (nextSort: SortOption) => {
    setSearchParams(
      (prev) =>
        buildSearchParams(prev, {
          limit,
          page: currentPage,
          category: selectedCategory,
          q: debouncedQuery,
          sort: nextSort,
        }),
      { replace: true }
    );
  },
  [limit, currentPage, selectedCategory, debouncedQuery, setSearchParams]
);

  const getQuantityInCart = (productId: number) =>
    cart.find((item) => item.product.id === productId)?.quantity ?? 0;

  return (
    <div className={styles.shopPage}>
      <Header
        searchQuery={searchInput}
        onSearchChange={setSearchInput}
        cartCount={totalCartItems}
        onOpenCart={onOpenCart}
      />

      <FilterBar
        categories={categories}
        selectedCategory={selectedCategory}
        onSelectCategory={handleSelectCategory}
        sortBy={sortBy}
        onSortChange={handleSortChange}
        currentPage={currentPage}
        pageSize={limit}
        shownCount={sortedProducts.length}
        totalCount={totalAvailable}
      />

      <p className="sr-only" aria-live="polite">
        {pageAnnouncement}
      </p>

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
              ref={productGridRef}
              tabIndex={-1}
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
              onPageChange={handlePageChange}
            />
          </>
        )}
      </main>
    </div>
  );
}