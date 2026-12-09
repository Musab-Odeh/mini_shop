import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { ProductCard } from "../components/ProductCard";
import type { Product } from "../types/shop";

const baseProduct: Product = {
  id: 42,
  title: "Wireless Headphones",
  description: "Over-ear wireless headphones",
  category: "electronics",
  price: 100,
  discountPercentage: 20,
  rating: 4.6,
  stock: 15,
  brand: "SoundLab",
  thumbnail: "https://example.com/headphones.png",
  images: ["https://example.com/headphones.png"],
};

function renderCard(
  product: Product = baseProduct,
  quantityInCart = 0,
  onAddToCart = vi.fn()
) {
  return {
    onAddToCart,
    ...render(
      <MemoryRouter>
        <ProductCard
          product={product}
          quantityInCart={quantityInCart}
          onAddToCart={onAddToCart}
        />
      </MemoryRouter>
    ),
  };
}

describe("ProductCard", () => {
  it("renders product details, discount badge, and link to product page", () => {
    renderCard();

    expect(screen.getByText("electronics")).toBeInTheDocument();
    expect(screen.getByText("Wireless Headphones")).toBeInTheDocument();
    expect(screen.getByText("$80.00")).toBeInTheDocument();
    expect(screen.getByText("$100.00")).toBeInTheDocument();
    expect(screen.getByText("-%20")).toBeInTheDocument();

    const link = screen.getByRole("link", { name: "Wireless Headphones" });
    expect(link).toHaveAttribute("href", "/products/42");
  });

  it("hides discount badge and original price when discountPercentage is 0", () => {
    renderCard({ ...baseProduct, discountPercentage: 0 });

    expect(screen.getByText("$100.00")).toBeInTheDocument();
    expect(screen.queryByText(/off/i)).not.toBeInTheDocument();
  });

  it("shows Add to cart initially, updates to In cart count, and calls onAddToCart", async () => {
    const user = userEvent.setup();
    const { onAddToCart, rerender } = renderCard(baseProduct, 0);

    const addBtn = screen.getByRole("button", { name: "Add to cart" });
    expect(addBtn).toHaveAttribute("aria-pressed", "false");

    await user.click(addBtn);
    expect(onAddToCart).toHaveBeenCalledTimes(1);
    expect(onAddToCart).toHaveBeenCalledWith(baseProduct);

    rerender(
      <MemoryRouter>
        <ProductCard
          product={baseProduct}
          quantityInCart={3}
          onAddToCart={onAddToCart}
        />
      </MemoryRouter>
    );

    const inCartBtn = screen.getByRole("button", { name: "In cart · 3" });
    expect(inCartBtn).toHaveAttribute("aria-pressed", "true");
  });
});