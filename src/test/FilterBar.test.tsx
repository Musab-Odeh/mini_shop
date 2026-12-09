import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { FilterBar } from "../components/FilterBar";
import type { Category } from "../types/shop";

const categories: Category[] = [
  {
    slug: "smartphones",
    name: "Smartphones",
    url: "https://dummyjson.com/products/category/smartphones",
  },
  {
    slug: "laptops",
    name: "Laptops",
    url: "https://dummyjson.com/products/category/laptops",
  },
];

describe("FilterBar", () => {
  it("renders All and category buttons with aria-pressed state", async () => {
    const user = userEvent.setup();
    const onSelectCategory = vi.fn();

    render(
      <FilterBar
        categories={categories}
        selectedCategory="smartphones"
        onSelectCategory={onSelectCategory}
        sortBy="default"
        onSortChange={vi.fn()}
        shownCount={6}
        totalCount={24}
      />
    );

    const allBtn = screen.getByRole("button", { name: "All" });
    const phonesBtn = screen.getByRole("button", { name: "Smartphones" });
    const laptopsBtn = screen.getByRole("button", { name: "Laptops" });

    expect(allBtn).toHaveAttribute("aria-pressed", "false");
    expect(phonesBtn).toHaveAttribute("aria-pressed", "true");
    expect(laptopsBtn).toHaveAttribute("aria-pressed", "false");

    await user.click(laptopsBtn);
    expect(onSelectCategory).toHaveBeenCalledWith("laptops");

    await user.click(allBtn);
    expect(onSelectCategory).toHaveBeenCalledWith("all");
  });

  it("calls onSortChange when sort select changes", async () => {
    const user = userEvent.setup();
    const onSortChange = vi.fn();

    render(
      <FilterBar
        categories={categories}
        selectedCategory="all"
        onSelectCategory={vi.fn()}
        sortBy="default"
        onSortChange={onSortChange}
        shownCount={12}
        totalCount={24}
      />
    );

    const select = screen.getByLabelText(/sort/i);
    await user.selectOptions(select, "price-asc");

    expect(onSortChange).toHaveBeenCalledWith("price-asc");
  });

  it("renders shown and total product count", () => {
    render(
      <FilterBar
        categories={categories}
        selectedCategory="all"
        onSelectCategory={vi.fn()}
        sortBy="default"
        onSortChange={vi.fn()}
        shownCount={4}
        totalCount={10}
      />
    );

    expect(screen.getByText("Showing 4 of 10 products")).toBeInTheDocument();
  });
});