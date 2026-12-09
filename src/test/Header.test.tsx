import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { Header } from "../components/Header";

describe("Header", () => {
  it("renders brand link, search input, and cart button with item count", async () => {
    const user = userEvent.setup();
    const onSearchChange = vi.fn();
    const onOpenCart = vi.fn();

    render(
      <MemoryRouter>
        <Header
          searchQuery="shoes"
          onSearchChange={onSearchChange}
          cartCount={3}
          onOpenCart={onOpenCart}
        />
      </MemoryRouter>
    );

    const brandLink = screen.getByRole("link", { name: /minishop/i });
    expect(brandLink).toHaveAttribute("href", "/");

    const searchInput = screen.getByLabelText("Search products");
    expect(searchInput).toHaveValue("shoes");

    await user.type(searchInput, "s");
    expect(onSearchChange).toHaveBeenCalled();

    const clearBtn = screen.getByRole("button", { name: "Clear search" });
    await user.click(clearBtn);
    expect(onSearchChange).toHaveBeenCalledWith("");

    const cartBtn = screen.getByRole("button", {
      name: "Open shopping cart, 3 items",
    });
    await user.click(cartBtn);
    expect(onOpenCart).toHaveBeenCalledTimes(1);
  });

  it("uses singular item label when cartCount is 1", () => {
    render(
      <MemoryRouter>
        <Header cartCount={1} />
      </MemoryRouter>
    );

    expect(
      screen.getByRole("button", { name: "Open shopping cart, 1 item" })
    ).toBeInTheDocument();
  });

  it("hides search and cart controls when showControls is false", () => {
    render(
      <MemoryRouter>
        <Header showControls={false} />
      </MemoryRouter>
    );

    expect(screen.getByRole("link", { name: /minishop/i })).toBeInTheDocument();
    expect(screen.queryByLabelText("Search products")).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /open shopping cart/i })
    ).not.toBeInTheDocument();
  });
});