import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { CartDrawer } from "../components/CartDrawer";
import type { CartItem } from "../types/shop";

const sampleItems: CartItem[] = [
  {
    product: {
      id: 1,
      title: "Mechanical Keyboard",
      description: "Tactile wireless keyboard",
      category: "electronics",
      price: 100,
      discountPercentage: 10,
      rating: 4.8,
      stock: 10,
      brand: "KeyCraft",
      thumbnail: "https://example.com/keyboard.png",
      images: ["https://example.com/keyboard.png"],
    },
    quantity: 1,
  },
  {
    product: {
      id: 2,
      title: "USB-C Hub",
      description: "7-in-1 aluminum hub",
      category: "electronics",
      price: 50,
      discountPercentage: 0,
      rating: 4.5,
      stock: 20,
      brand: "PortPro",
      thumbnail: "https://example.com/hub.png",
      images: ["https://example.com/hub.png"],
    },
    quantity: 2,
  },
];

describe("CartDrawer", () => {
  it("renders nothing when isOpen is false", () => {
    render(
      <CartDrawer
        isOpen={false}
        items={sampleItems}
        onClose={vi.fn()}
        onIncrement={vi.fn()}
        onDecrement={vi.fn()}
        onRemove={vi.fn()}
        onCheckout={vi.fn()}
      />
    );

    expect(
      screen.queryByLabelText("Shopping cart")
    ).not.toBeInTheDocument();
  });

  it("renders empty state when cart has no items", () => {
    render(
      <CartDrawer
        isOpen={true}
        items={[]}
        onClose={vi.fn()}
        onIncrement={vi.fn()}
        onDecrement={vi.fn()}
        onRemove={vi.fn()}
        onCheckout={vi.fn()}
      />
    );

    expect(screen.getByLabelText("Shopping cart")).toBeInTheDocument();
    expect(screen.getByText("Your cart is empty.")).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /checkout/i })
    ).not.toBeInTheDocument();
  });

  it("increments, decrements, disables decrease at 1, and removes items", async () => {
    const user = userEvent.setup();
    const onIncrement = vi.fn();
    const onDecrement = vi.fn();
    const onRemove = vi.fn();

    render(
      <CartDrawer
        isOpen={true}
        items={sampleItems}
        onClose={vi.fn()}
        onIncrement={onIncrement}
        onDecrement={onDecrement}
        onRemove={onRemove}
        onCheckout={vi.fn()}
      />
    );

    expect(screen.getByText("Mechanical Keyboard")).toBeInTheDocument();
    expect(screen.getByText("USB-C Hub")).toBeInTheDocument();
    expect(screen.getByText("Your cart (3)")).toBeInTheDocument();

    const decreaseKeyboard = screen.getByRole("button", {
      name: "Decrease quantity of Mechanical Keyboard",
    });
    expect(decreaseKeyboard).toBeDisabled();

    const increaseKeyboard = screen.getByRole("button", {
      name: "Increase quantity of Mechanical Keyboard",
    });
    await user.click(increaseKeyboard);
    expect(onIncrement).toHaveBeenCalledWith(1);

    const decreaseHub = screen.getByRole("button", {
      name: "Decrease quantity of USB-C Hub",
    });
    await user.click(decreaseHub);
    expect(onDecrement).toHaveBeenCalledWith(2);

    const removeHub = screen.getByRole("button", {
      name: "Remove USB-C Hub from cart",
    });
    await user.click(removeHub);
    expect(onRemove).toHaveBeenCalledWith(2);
  });

  it("closes on Escape and close button, and triggers checkout", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    const onCheckout = vi.fn();

    render(
      <CartDrawer
        isOpen={true}
        items={sampleItems}
        onClose={onClose}
        onIncrement={vi.fn()}
        onDecrement={vi.fn()}
        onRemove={vi.fn()}
        onCheckout={onCheckout}
      />
    );

    await user.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalledTimes(1);

    const closeBtn = screen.getByRole("button", {
      name: "Close shopping cart",
    });
    await user.click(closeBtn);
    expect(onClose).toHaveBeenCalledTimes(2);

    const checkoutBtn = screen.getByRole("button", { name: "Checkout" });
    await user.click(checkoutBtn);
    expect(onCheckout).toHaveBeenCalledTimes(1);
  });
});