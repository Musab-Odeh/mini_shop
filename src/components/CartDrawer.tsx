import { useEffect } from "react";
import type { CartItem } from "../types/shop";
import { formatCurrency, getPricingDetails } from "../utils/pricing";

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  onClose: () => void;
  onIncrement: (productId: number) => void;
  onDecrement: (productId: number) => void;
  onRemove: (productId: number) => void;
  onCheckout: () => void;
}

export function CartDrawer({
  isOpen,
  items,
  onClose,
  onIncrement,
  onDecrement,
  onRemove,
  onCheckout,
}: CartDrawerProps) {
  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);

  const totals = items.reduce(
    (acc, item) => {
      const pricing = getPricingDetails(
        item.product.price,
        item.product.discountPercentage
      );
      acc.subtotal += pricing.originalPrice * item.quantity;
      acc.discounts += pricing.savingsPerUnit * item.quantity;
      acc.total += pricing.finalPrice * item.quantity;
      return acc;
    },
    { subtotal: 0, discounts: 0, total: 0 }
  );

  return (
    <aside className="cart-drawer" aria-label="Shopping cart">
      <div className="cart-drawer__header">
        <h2>Your cart ({totalItems})</h2>
        <button
          type="button"
          className="cart-drawer__close-btn"
          onClick={onClose}
        >
          Esc ×
        </button>
      </div>

      {items.length === 0 ? (
        <div className="cart-drawer__empty">
          <p>Your cart is empty.</p>
          <span>Add items from the shop to get started.</span>
        </div>
      ) : (
        <>
          <ul className="cart-drawer__list">
            {items.map(({ product, quantity }) => {
              const pricing = getPricingDetails(
                product.price,
                product.discountPercentage
              );
              const lineTotal = pricing.finalPrice * quantity;

              return (
                <li key={product.id} className="cart-item">
                  <img
                    src={product.thumbnail}
                    alt={product.title}
                    className="cart-item__thumb"
                  />

                  <div className="cart-item__info">
                    <h3 className="cart-item__title">{product.title}</h3>
                    <p className="cart-item__unit-price">
                      {formatCurrency(pricing.finalPrice)} each
                    </p>

                    <div className="cart-item__qty-controls">
                      <button
                        type="button"
                        onClick={() => onDecrement(product.id)}
                        disabled={quantity <= 1}
                        aria-label={`Decrease quantity of ${product.title}`}
                      >
                        −
                      </button>
                      <span>{quantity}</span>
                      <button
                        type="button"
                        onClick={() => onIncrement(product.id)}
                        aria-label={`Increase quantity of ${product.title}`}
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div className="cart-item__right">
                    <strong>{formatCurrency(lineTotal)}</strong>
                    <button
                      type="button"
                      className="cart-item__remove-btn"
                      onClick={() => onRemove(product.id)}
                    >
                      Remove
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>

          <div className="cart-drawer__footer">
            <div className="cart-drawer__row">
              <span>Subtotal</span>
              <span>{formatCurrency(totals.subtotal)}</span>
            </div>

            {totals.discounts > 0 && (
              <div className="cart-drawer__row cart-drawer__row--discount">
                <span>Discounts</span>
                <span>−{formatCurrency(totals.discounts)}</span>
              </div>
            )}

            <div className="cart-drawer__row cart-drawer__row--total">
              <span>Total</span>
              <span>{formatCurrency(totals.total)}</span>
            </div>

            <button
              type="button"
              className="cart-drawer__checkout-btn"
              onClick={onCheckout}
            >
              Checkout
            </button>

            <p className="cart-drawer__persistence-note">
              Cart is saved — it&apos;s still here after a refresh
            </p>
          </div>
        </>
      )}
    </aside>
  );
}