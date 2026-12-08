import { Button } from "./ui/Button";

interface StatusViewProps {
  status: "loading" | "error" | "empty";
  searchQuery?: string;
  selectedCategory?: string;
  onRetry?: () => void;
}

export function StatusView({
  status,
  searchQuery = "",
  selectedCategory = "all",
  onRetry,
}: StatusViewProps) {
  if (status === "loading") {
    return (
      <div className="status-view status-view--loading" role="status">
        <div className="status-view__spinner" aria-hidden="true" />
        <p className="status-view__title">Loading products...</p>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="status-view status-view--error" role="alert">
        <span className="status-view__icon" aria-hidden="true">
          ⚠️
        </span>
        <h2 className="status-view__title">Something went wrong</h2>
        <p className="status-view__description">
          Couldn&apos;t load products. Please try again.
        </p>
        {onRetry && (
          <Button
            variant="primary"
            className="status-view__retry-btn"
            onClick={onRetry}
          >
            Try again
          </Button>
        )}
      </div>
    );
  }

  const trimmedQuery = searchQuery.trim();
  const hasCategoryFilter = selectedCategory !== "all";

  let emptyMessage = "No matching products were found.";
  if (trimmedQuery && hasCategoryFilter) {
    emptyMessage = `Nothing matches "${trimmedQuery}" in ${selectedCategory}`;
  } else if (trimmedQuery) {
    emptyMessage = `Nothing matches "${trimmedQuery}"`;
  } else if (hasCategoryFilter) {
    emptyMessage = `No products found in ${selectedCategory}`;
  }

  return (
    <div className="status-view status-view--empty">
      <span className="status-view__icon" aria-hidden="true">
        🔍
      </span>
      <h2 className="status-view__title">No products found</h2>
      <p className="status-view__description">{emptyMessage}</p>
    </div>
  );
}