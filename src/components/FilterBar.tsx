import type { Category } from "../types/shop";
import { Button } from "./ui/Button";

export type SortOption = "default" | "price-asc" | "price-desc" | "rating-desc";

interface FilterBarProps {
  categories: Category[];
  selectedCategory: string;
  onSelectCategory: (slug: string) => void;
  sortBy: SortOption;
  onSortChange: (sort: SortOption) => void;
  shownCount: number;
  totalCount: number;
}

export function FilterBar({
  categories,
  selectedCategory,
  onSelectCategory,
  sortBy,
  onSortChange,
  shownCount,
  totalCount,
}: FilterBarProps) {
  return (
    <section className="filter-bar">
      <div className="filter-bar__top">
        <div
          className="filter-bar__categories"
          role="tablist"
          aria-label="Product categories"
        >
          <Button
            variant="pill"
            active={selectedCategory === "all"}
            className={`filter-pill ${
              selectedCategory === "all" ? "filter-pill--active" : ""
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
                className={`filter-pill ${
                  isSelected ? "filter-pill--active" : ""
                }`}
                onClick={() => onSelectCategory(cat.slug)}
              >
                {cat.name}
              </Button>
            );
          })}
        </div>

        <label className="filter-bar__sort">
          <span>Sort:</span>
          <select
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value as SortOption)}
            className="filter-bar__select"
          >
            <option value="default">Featured</option>
            <option value="price-asc">Price low → high</option>
            <option value="price-desc">Price high → low</option>
            <option value="rating-desc">Top rated</option>
          </select>
        </label>
      </div>

      <p className="filter-bar__count">
        Showing {shownCount} of {totalCount} products
      </p>
    </section>
  );
}