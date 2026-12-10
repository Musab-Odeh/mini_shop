import styles from "../styles/Pagination.module.css";
import { buildPaginationItems } from "../utils/pagination";
import { Button } from "./ui/Button";

interface PaginationProps {
  currentPage: number;
  pageSize: number;
  totalItems: number;
  onPageChange: (page: number) => void;
}

export function Pagination({
  currentPage,
  pageSize,
  totalItems,
  onPageChange,
}: PaginationProps) {
  const totalPages = Math.ceil(totalItems / pageSize);

  if (totalPages <= 1) {
    return null;
  }

  const safePage = Math.min(Math.max(currentPage, 1), totalPages);
  const items = buildPaginationItems(safePage, totalPages, 1);

  const goToPage = (page: number) => {
    const clamped = Math.min(Math.max(page, 1), totalPages);
    if (clamped !== safePage) {
      onPageChange(clamped);
    }
  };

  return (
    <nav aria-label="Product pagination" className={styles.pagination}>
      <div className={styles.controls}>
        <Button
          variant="pill"
          disabled={safePage <= 1}
          className={styles.pageBtn}
          onClick={() => goToPage(safePage - 1)}
        >
          Previous
        </Button>

        {items.map((item) => {
          if (item === "ellipsis-left" || item === "ellipsis-right") {
            return (
              <span
                key={item}
                aria-hidden="true"
                className={styles.ellipsis}
              >
                …
              </span>
            );
          }

          const isActive = item === safePage;
          return (
            <Button
              key={item}
              variant="pill"
              active={isActive}
              aria-current={isActive ? "page" : undefined}
              className={`${styles.pageBtn} ${
                isActive ? styles.pageBtnActive : ""
              }`}
              onClick={() => goToPage(item)}
            >
              {item}
            </Button>
          );
        })}

        <Button
          variant="pill"
          disabled={safePage >= totalPages}
          className={styles.pageBtn}
          onClick={() => goToPage(safePage + 1)}
        >
          Next
        </Button>
      </div>
    </nav>
  );
}