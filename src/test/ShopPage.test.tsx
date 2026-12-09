import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as productsApi from "../api/productsApi";
import { ShopPage } from "../pages/ShopPage";
import type { Category, Product } from "../types/shop";

vi.mock("../api/productsApi");

const mockedApi = vi.mocked(productsApi);

const sampleCategories: Category[] = [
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

const sampleProducts: Product[] = [
  {
    id: 1,
    title: "Budget Phone",
    description: "Affordable smartphone",
    category: "smartphones",
    price: 200,
    discountPercentage: 0,
    rating: 4.2,
    stock: 15,
    brand: "PhoneCo",
    thumbnail: "https://example.com/phone.png",
    images: ["https://example.com/phone.png"],
  },
  {
    id: 2,
    title: "Pro Laptop",
    description: "Workstation laptop",
    category: "laptops",
    price: 1000,
    discountPercentage: 10,
    rating: 4.9,
    stock: 8,
    brand: "BookTech",
    thumbnail: "https://example.com/laptop.png",
    images: ["https://example.com/laptop.png"],
  },
];

function renderShop(
  cart = [{ product: sampleProducts[0], quantity: 2 }],
  onAddToCart = vi.fn(),
  onOpenCart = vi.fn()
) {
  return {
    onAddToCart,
    onOpenCart,
    ...render(
      <MemoryRouter>
        <ShopPage
          cart={cart}
          onAddToCart={onAddToCart}
          onOpenCart={onOpenCart}
        />
      </MemoryRouter>
    ),
  };
}

describe("ShopPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockedApi.getCategories.mockResolvedValue(sampleCategories);
    mockedApi.getProducts.mockResolvedValue({
      products: sampleProducts,
      total: 2,
      skip: 0,
      limit: 24,
    });
    mockedApi.getProductsByCategory.mockResolvedValue({
      products: [sampleProducts[1]],
      total: 1,
      skip: 0,
      limit: 24,
    });
    mockedApi.searchProducts.mockResolvedValue({
      products: [sampleProducts[1]],
      total: 1,
      skip: 0,
      limit: 24,
    });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("loads products and categories, syncs document title, and adds to cart", async () => {
    const user = userEvent.setup();
    const { onAddToCart } = renderShop();

    expect(screen.getByRole("status")).toHaveTextContent("Loading products...");

    await waitFor(() => {
      expect(screen.getByText("Budget Phone")).toBeInTheDocument();
      expect(screen.getByText("Pro Laptop")).toBeInTheDocument();
    });

    expect(document.title).toBe("(2) Mini Shop");
    expect(screen.getByText("Showing 2 of 2 products")).toBeInTheDocument();

    const laptopCard = screen.getByText("Pro Laptop").closest("article")!;
    await user.click(within(laptopCard).getByRole("button", { name: "Add to cart" }));

    expect(onAddToCart).toHaveBeenCalledWith(sampleProducts[1]);
  });

  it("filters by category when a category button is clicked", async () => {
    const user = userEvent.setup();
    renderShop([]);

    await waitFor(() => {
      expect(screen.getByText("Budget Phone")).toBeInTheDocument();
    });

    const laptopsBtn = await screen.findByRole("button", { name: "Laptops" });
    await user.click(laptopsBtn);

    await waitFor(() => {
      expect(mockedApi.getProductsByCategory).toHaveBeenCalledWith("laptops");
      expect(screen.getByText("Pro Laptop")).toBeInTheDocument();
      expect(screen.queryByText("Budget Phone")).not.toBeInTheDocument();
    });
  });

it("debounces search input and queries searchProducts", async () => {
    const user = userEvent.setup();
    renderShop([]);

    await waitFor(() => {
      expect(screen.getByText("Budget Phone")).toBeInTheDocument();
    });

    const searchInput = screen.getByLabelText("Search products");
    await user.type(searchInput, "Pro");

    expect(mockedApi.searchProducts).not.toHaveBeenCalled();

    await waitFor(
      () => {
        expect(mockedApi.searchProducts).toHaveBeenCalledWith("Pro");
      },
      { timeout: 1000 }
    );

    expect(await screen.findByText("Pro Laptop")).toBeInTheDocument();
  });

  it("sorts products by price low to high", async () => {
    const user = userEvent.setup();
    renderShop([]);

    await waitFor(() => {
      expect(screen.getByText("Budget Phone")).toBeInTheDocument();
    });

    await user.selectOptions(screen.getByLabelText(/sort/i), "price-asc");

    const items = screen.getAllByRole("listitem");
    expect(within(items[0]).getByText("Budget Phone")).toBeInTheDocument();
    expect(within(items[1]).getByText("Pro Laptop")).toBeInTheDocument();
  });

  it("renders error alert and retries when Try again is clicked", async () => {
    const user = userEvent.setup();
    mockedApi.getProducts
      .mockRejectedValueOnce(new Error("Network down"))
      .mockResolvedValueOnce({
        products: sampleProducts,
        total: 2,
        skip: 0,
        limit: 24,
      });

    renderShop([]);

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent("Something went wrong");
    });

    await user.click(screen.getByRole("button", { name: "Try again" }));

    await waitFor(() => {
      expect(screen.getByText("Budget Phone")).toBeInTheDocument();
    });
  });
});