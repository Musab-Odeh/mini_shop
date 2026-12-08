import type { Category } from "../types/shop";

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
        <div className="filter-bar__categories" role="tablist" aria-label="Product categories">
          <button
            type="button"
            className={`filter-pill ${selectedCategory === "all" ? "filter-pill--active" : ""}`}
            onClick={() => onSelectCategory("all")}
          >
            All
          </button>

          {categories.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              className={`filter-pill ${
                selectedCategory === cat.slug ? "filter-pill--active" : ""
              }`}
              onClick={() => onSelectCategory(cat.slug)}
            >
              {cat.name}
            </button>
          ))}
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