import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import * as productsApi from "../api/productsApi";
import { ProductDetailPage } from "../pages/ProductDetailPage";
import type { Product } from "../types/shop";

vi.mock("../api/productsApi");

const mockedApi = vi.mocked(productsApi);
const mockNavigate = vi.fn();

vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual<typeof import("react-router-dom")>(
    "react-router-dom"
  );
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

const sampleDetail: Product = {
  id: 7,
  title: "Studio Monitor",
  description: "Color-accurate 27-inch display",
  category: "monitors",
  price: 450,
  discountPercentage: 5,
  rating: 4.7,
  stock: 12,
  brand: "ViewMax",
  thumbnail: "https://example.com/monitor-thumb.png",
  images: ["https://example.com/monitor-main.png"],
};

function renderDetail(initialEntry = "/products/7") {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route path="/products/:id" element={<ProductDetailPage />} />
      </Routes>
    </MemoryRouter>
  );
}

describe("ProductDetailPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("loads and renders product details, specs, and updates document title", async () => {
    mockedApi.getProductById.mockResolvedValueOnce(sampleDetail);

    renderDetail("/products/7");

    expect(screen.getByRole("status")).toHaveTextContent("Loading products...");

    await waitFor(() => {
      expect(
        screen.getByRole("heading", { name: "Studio Monitor" })
      ).toBeInTheDocument();
    });

    expect(mockedApi.getProductById).toHaveBeenCalledWith("7");
    expect(document.title).toBe("Studio Monitor • Mini Shop");
    expect(
      screen.getByText("Color-accurate 27-inch display")
    ).toBeInTheDocument();
    expect(screen.getByText("$450.00")).toBeInTheDocument();
    expect(
      screen.getByLabelText("Rated 4.7 out of 5")
    ).toBeInTheDocument();
    expect(screen.getByText("ViewMax")).toBeInTheDocument();
    expect(screen.getByText("12")).toBeInTheDocument();
    expect(screen.getAllByText("monitors")).toHaveLength(2);

    const image = screen.getByRole("img", { name: "Studio Monitor" });
    expect(image).toHaveAttribute("src", "https://example.com/monitor-main.png");
  });

  it("falls back to Generic brand and thumbnail when brand or images are missing", async () => {
    mockedApi.getProductById.mockResolvedValueOnce({
      ...sampleDetail,
      id: 9,
      title: "Unbranded Hub",
      brand: "",
      images: [],
      thumbnail: "https://example.com/hub-thumb.png",
    });

    renderDetail("/products/9");

    await waitFor(() => {
      expect(
        screen.getByRole("heading", { name: "Unbranded Hub" })
      ).toBeInTheDocument();
    });

    expect(screen.getByText("Generic")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Unbranded Hub" })).toHaveAttribute(
      "src",
      "https://example.com/hub-thumb.png"
    );
  });

  it("navigates back when Back button is clicked", async () => {
    const user = userEvent.setup();
    mockedApi.getProductById.mockResolvedValueOnce(sampleDetail);

    renderDetail("/products/7");

    await waitFor(() => {
      expect(
        screen.getByRole("heading", { name: "Studio Monitor" })
      ).toBeInTheDocument();
    });

    await user.click(screen.getByRole("button", { name: /back/i }));
    expect(mockNavigate).toHaveBeenCalledWith(-1);
  });

  it("shows error alert and retries loading product on click", async () => {
    const user = userEvent.setup();
    mockedApi.getProductById
      .mockRejectedValueOnce(new Error("Not found"))
      .mockResolvedValueOnce(sampleDetail);

    renderDetail("/products/7");

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(
        "Something went wrong"
      );
    });

    await user.click(screen.getByRole("button", { name: "Try again" }));

    await waitFor(() => {
      expect(
        screen.getByRole("heading", { name: "Studio Monitor" })
      ).toBeInTheDocument();
    });
  });
});