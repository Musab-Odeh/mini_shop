import styles from "../styles/StatusView.module.css";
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
      <div className={`${styles.statusView} ${styles.loading}`} role="status">
        <div className={styles.spinner} aria-hidden="true" />
        <p className={styles.title}>Loading products...</p>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className={`${styles.statusView} ${styles.error}`} role="alert">
        <span className={styles.icon} aria-hidden="true">
          ⚠️
        </span>
        <h2 className={styles.title}>Something went wrong</h2>
        <p className={styles.description}>
          Couldn&apos;t load products. Please try again.
        </p>
        {onRetry && (
          <Button
            variant="primary"
            className={styles.retryBtn}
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
    <div className={styles.statusView} role="status">
      <span className={styles.icon} aria-hidden="true">
        🔍
      </span>
      <h2 className={styles.title}>No products found</h2>
      <p className={styles.description}>{emptyMessage}</p>
    </div>
  );
}