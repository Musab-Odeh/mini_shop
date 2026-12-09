import styles from "../styles/FilterBar.module.css";
import type { Category } from "../types/shop";
import { Button } from "./ui/Button";

export type SortOption = "default" | "price-asc" | "price-desc" | "rating-desc";

interface FilterBarProps {
  categories: Category[];
  selectedCategory: string;
  onSelectCategory: (slug: string) => void;
  sortBy: SortOption;
  onSortChange: (sort: SortOption) => void;
  currentPage: number;
  pageSize: number;
  shownCount: number;
  totalCount: number;
}

export function FilterBar({
  categories,
  selectedCategory,
  onSelectCategory,
  sortBy,
  onSortChange,
  currentPage,
  pageSize,
  shownCount,
  totalCount,
}: FilterBarProps) {
  const startItem =
    totalCount === 0 || shownCount === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endItem =
    totalCount === 0 || shownCount === 0
      ? 0
      : Math.min(startItem + shownCount - 1, totalCount);

  return (
    <section className={styles.filterBar} aria-label="Product filters">
      <div className={styles.top}>
        <div
          className={styles.categories}
          role="group"
          aria-label="Product categories"
        >
          <Button
            variant="pill"
            active={selectedCategory === "all"}
            aria-pressed={selectedCategory === "all"}
            className={`${styles.pill} ${
              selectedCategory === "all" ? styles.pillActive : ""
            }`}
            onClick={() => onSelectCategory("all")}
          >
            All
          </Button>

          {categories.map((cat) => {
            const isSelected = selectedCategory === cat.slug;
            return (
              <Button
                key={cat.slug}
                variant="pill"
                active={isSelected}
                aria-pressed={isSelected}
                className={`${styles.pill} ${
                  isSelected ? styles.pillActive : ""
                }`}
                onClick={() => onSelectCategory(cat.slug)}
              >
                {cat.name}
              </Button>
            );
          })}
        </div>

        <label className={styles.sort}>
          <span>Sort:</span>
          <select
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value as SortOption)}
            className={styles.select}
          >
            <option value="default">Featured</option>
            <option value="price-asc">Price low → high</option>
            <option value="price-desc">Price high → low</option>
            <option value="rating-desc">Top rated</option>
          </select>
        </label>
      </div>

      <p className={styles.count} aria-live="polite">
        {totalCount === 0
          ? "Showing 0 products"
          : `Showing ${startItem}–${endItem} of ${totalCount} products`}
      </p>
    </section>
  );
}