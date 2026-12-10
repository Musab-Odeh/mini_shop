import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import * as productsApi from "../api/productsApi";
import { App } from "../App";
import type { Product } from "../types/shop";

vi.mock("../api/productsApi");

const mockedApi = vi.mocked(productsApi);

const sampleProducts: Product[] = [
  {
    id: 1,
    title: "Wireless Mouse",
    description: "Ergonomic wireless mouse",
    category: "electronics",
    price: 40,
    discountPercentage: 0,
    rating: 4.5,
    stock: 20,
    brand: "ClickTech",
    thumbnail: "https://example.com/mouse.png",
    images: ["https://example.com/mouse.png"],
  },
  {
    id: 2,
    title: "Desk Lamp",
    description: "LED task lamp",
    category: "home-decoration",
    price: 60,
    discountPercentage: 10,
    rating: 4.7,
    stock: 10,
    brand: "BrightLite",
    thumbnail: "https://example.com/lamp.png",
    images: ["https://example.com/lamp.png"],
  },
];

describe("App integration", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    window.history.pushState({}, "", "/");
    HTMLElement.prototype.scrollIntoView = vi.fn();

    mockedApi.getCategories.mockResolvedValue([]);
    mockedApi.getProducts.mockResolvedValue({
      products: sampleProducts,
      total: 2,
      skip: 0,
      limit: 24,
    });
    mockedApi.getProductById.mockResolvedValue(sampleProducts[0]);
  });

  it("adds to cart, persists to localStorage, updates quantities, and completes checkout via modal", async () => {
    const user = userEvent.setup();

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText("Wireless Mouse")).toBeInTheDocument();
    });

    const mouseCard = screen.getByText("Wireless Mouse").closest("article")!;
    await user.click(
      within(mouseCard).getByRole("button", { name: "Add to cart" })
    );

    expect(
      within(mouseCard).getByRole("button", { name: "In cart · 1" })
    ).toBeInTheDocument();

    const saved = JSON.parse(localStorage.getItem("mini-shop-cart-v1") || "[]");
    expect(saved).toHaveLength(1);
    expect(saved[0].quantity).toBe(1);

    await user.click(
      screen.getByRole("button", { name: "Open shopping cart, 1 item" })
    );

    const drawer = screen.getByLabelText("Shopping cart");
    expect(drawer).toBeInTheDocument();

    await user.click(
      within(drawer).getByRole("button", {
        name: "Increase quantity of Wireless Mouse",
      })
    );
    expect(within(drawer).getByText("Your cart (2)")).toBeInTheDocument();

await user.click(within(drawer).getByRole("button", { name: "Checkout" }));

    const checkoutDialog = screen.getByRole("dialog");
    expect(checkoutDialog).toBeInTheDocument();

    await user.type(
      within(checkoutDialog).getByLabelText(/full name/i),
      "Sara Ali"
    );
    await user.type(
      within(checkoutDialog).getByLabelText(/email/i),
      "sara@example.com"
    );
    await user.type(
      within(checkoutDialog).getByLabelText(/address/i),
      "123 Main St"
    );

    const submitBtn = within(checkoutDialog).getByRole("button", {
      name: /place order/i,
    });
    await user.click(submitBtn);

    await waitFor(() => {
      expect(localStorage.getItem("mini-shop-cart-v1")).toBe("[]");
    });

    expect(
      screen.getByRole("button", { name: "Open shopping cart, 0 items" })
    ).toBeInTheDocument();
  });

  it("hydrates cart from localStorage and recovers from invalid JSON", async () => {
    localStorage.setItem(
      "mini-shop-cart-v1",
      JSON.stringify([{ product: sampleProducts[1], quantity: 2 }])
    );

    const { unmount } = render(<App />);

    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: "Open shopping cart, 2 items" })
      ).toBeInTheDocument();
    });

    unmount();
    localStorage.setItem("mini-shop-cart-v1", "{bad-json");

    render(<App />);

    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: "Open shopping cart, 0 items" })
      ).toBeInTheDocument();
    });
  });

  it("navigates to ProductDetailPage when a product link is clicked", async () => {
    const user = userEvent.setup();
    render(<App />);

    await waitFor(() => {
      expect(screen.getByText("Wireless Mouse")).toBeInTheDocument();
    });

    await user.click(screen.getByRole("link", { name: "Wireless Mouse" }));

    await waitFor(() => {
      expect(
        screen.getByRole("heading", { name: "Wireless Mouse" })
      ).toBeInTheDocument();
    });
    expect(screen.getByText("Ergonomic wireless mouse")).toBeInTheDocument();
  });
});