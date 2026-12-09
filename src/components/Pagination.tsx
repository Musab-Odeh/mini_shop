import styles from "../styles/Pagination.module.css";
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
  const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1);

  const goToPage = (page: number) => {
    const clamped = Math.min(Math.max(page, 1), totalPages);
    onPageChange(clamped);
    window.scrollTo({ top: 0, behavior: "smooth" });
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

        {pageNumbers.map((page) => {
          const isActive = page === safePage;
          return (
            <Button
              key={page}
              variant="pill"
              active={isActive}
              aria-current={isActive ? "page" : undefined}
              className={`${styles.pageBtn} ${
                isActive ? styles.pageBtnActive : ""
              }`}
              onClick={() => goToPage(page)}
            >
              {page}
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