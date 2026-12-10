import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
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

function LocationReadout() {
  const location = useLocation();
  return <div data-testid="location-search">{location.search}</div>;
}

function renderShop({
  initialEntry = "/?limit=24&page=1",
  cart = [{ product: sampleProducts[0], quantity: 2 }],
  onAddToCart = vi.fn(),
  onOpenCart = vi.fn(),
}: {
  initialEntry?: string;
  cart?: { product: Product; quantity: number }[];
  onAddToCart?: (product: Product) => void;
  onOpenCart?: () => void;
} = {}) {
  return {
    onAddToCart,
    onOpenCart,
    ...render(
      <MemoryRouter initialEntries={[initialEntry]}>
        <Routes>
          <Route
            path="/"
            element={
              <>
                <ShopPage
                  cart={cart}
                  onAddToCart={onAddToCart}
                  onOpenCart={onOpenCart}
                />
                <LocationReadout />
              </>
            }
          />
        </Routes>
      </MemoryRouter>
    ),
  };
}

describe("ShopPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    HTMLElement.prototype.scrollIntoView = vi.fn();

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
    mockedApi.getAllMatchingSearchProducts.mockResolvedValue({
      products: sampleProducts,
      total: 2,
      skip: 0,
      limit: 2,
    });
  });

  it("loads products with default limit and skip, normalizes URL params, syncs title, and adds to cart", async () => {
    const user = userEvent.setup();
    const { onAddToCart } = renderShop({ initialEntry: "/" });

    expect(screen.getByRole("status")).toHaveTextContent("Loading products...");

    await waitFor(() => {
      expect(screen.getByText("Budget Phone")).toBeInTheDocument();
      expect(screen.getByText("Pro Laptop")).toBeInTheDocument();
    });

    expect(mockedApi.getProducts).toHaveBeenCalledWith({ limit: 24, skip: 0 });
    expect(screen.getByTestId("location-search")).toHaveTextContent(
      "?limit=24&page=1"
    );
    expect(document.title).toBe("(2) Mini Shop");

    const laptopCard = screen.getByText("Pro Laptop").closest("article")!;
    await user.click(
      within(laptopCard).getByRole("button", { name: "Add to cart" })
    );

    expect(onAddToCart).toHaveBeenCalledWith(sampleProducts[1]);
  });

  it("fetches with computed skip when navigating to page 2 and announces page load", async () => {
    const user = userEvent.setup();

    mockedApi.getProducts.mockImplementation(async ({ limit = 24, skip = 0 } = {}) => ({
      products: skip === 0 ? sampleProducts : [sampleProducts[1]],
      total: 30,
      skip,
      limit,
    }));

    renderShop();

    await waitFor(() => {
      expect(screen.getByText("Budget Phone")).toBeInTheDocument();
    });

    const nextBtn = screen.getByRole("button", { name: /next/i });
    await user.click(nextBtn);

    await waitFor(() => {
      expect(mockedApi.getProducts).toHaveBeenLastCalledWith({
        limit: 24,
        skip: 24,
      });
    });

    expect(screen.getByTestId("location-search")).toHaveTextContent(
      "limit=24&page=2"
    );
    expect(HTMLElement.prototype.scrollIntoView).toHaveBeenCalled();

    await waitFor(() => {
      expect(screen.getByText("Page 2 of 2 loaded.")).toBeInTheDocument();
    });
  });

  it("filters by category, updates URL query, and resets page to 1", async () => {
    const user = userEvent.setup();
    renderShop({ initialEntry: "/?limit=24&page=2" });

    await waitFor(() => {
      expect(screen.getByText("Budget Phone")).toBeInTheDocument();
    });

    const laptopsBtn = await screen.findByRole("button", { name: "Laptops" });
    await user.click(laptopsBtn);

    await waitFor(() => {
      expect(mockedApi.getProductsByCategory).toHaveBeenCalledWith("laptops", {
        limit: 24,
        skip: 0,
      });
      expect(screen.getByText("Pro Laptop")).toBeInTheDocument();
      expect(screen.queryByText("Budget Phone")).not.toBeInTheDocument();
    });

    expect(screen.getByTestId("location-search")).toHaveTextContent(
      "limit=24&page=1&category=laptops"
    );
  });

  it("debounces search input before querying searchProducts", async () => {
    const user = userEvent.setup();
    renderShop({ cart: [] });

    await waitFor(() => {
      expect(screen.getByText("Budget Phone")).toBeInTheDocument();
    });

    const searchInput = screen.getByLabelText("Search products");
    await user.type(searchInput, "Pro");

    expect(mockedApi.searchProducts).not.toHaveBeenCalled();

    await waitFor(
      () => {
        expect(mockedApi.searchProducts).toHaveBeenCalledWith("Pro", {
          limit: 24,
          skip: 0,
        });
      },
      { timeout: 1000 }
    );

    expect(await screen.findByText("Pro Laptop")).toBeInTheDocument();
  });

  it("scopes search results by category using getAllMatchingSearchProducts", async () => {
    const user = userEvent.setup();
    renderShop({
      initialEntry: "/?limit=24&page=1&category=smartphones",
      cart: [],
    });

    await waitFor(() => {
      expect(mockedApi.getProductsByCategory).toHaveBeenCalledWith(
        "smartphones",
        { limit: 24, skip: 0 }
      );
    });

    const searchInput = screen.getByLabelText("Search products");
    await user.type(searchInput, "a");

    await waitFor(
      () => {
        expect(mockedApi.getAllMatchingSearchProducts).toHaveBeenCalledWith("a");
      },
      { timeout: 1000 }
    );

    await waitFor(() => {
      expect(screen.getByText("Budget Phone")).toBeInTheDocument();
      expect(screen.queryByText("Pro Laptop")).not.toBeInTheDocument();
    });
  });

  it("sorts products and syncs sort param", async () => {
    const user = userEvent.setup();
    renderShop({ cart: [] });

    await waitFor(() => {
      expect(screen.getByText("Budget Phone")).toBeInTheDocument();
    });

    await user.selectOptions(screen.getByLabelText(/sort/i), "price-asc");

    const items = screen.getAllByRole("listitem");
    expect(within(items[0]).getByText("Budget Phone")).toBeInTheDocument();
    expect(within(items[1]).getByText("Pro Laptop")).toBeInTheDocument();
    expect(screen.getByTestId("location-search")).toHaveTextContent(
      "sort=price-asc"
    );
  });

  it("renders error alert and retries when Try again is clicked", async () => {
    const user = userEvent.setup();
    mockedApi.getProducts.mockReset();
    mockedApi.getProducts
      .mockRejectedValueOnce(new Error("Network down"))
      .mockResolvedValueOnce({
        products: sampleProducts,
        total: 2,
        skip: 0,
        limit: 24,
      });

    renderShop({ cart: [] });

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(
        "Something went wrong"
      );
    });

    await user.click(screen.getByRole("button", { name: "Try again" }));

    await waitFor(() => {
      expect(screen.getByText("Budget Phone")).toBeInTheDocument();
    });
  });
});