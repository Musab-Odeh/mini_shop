import { useEffect } from "react";
import styles from "../styles/CartDrawer.module.css";
import type { CartItem } from "../types/shop";
import { formatCurrency, getPricingDetails } from "../utils/pricing";
import { Button } from "./ui/Button";

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  onClose: () => void;
  onIncrement: (productId: number) => void;
  onDecrement: (productId: number) => void;
  onRemove: (productId: number) => void;
  onCheckout: (totalAmount: number) => void;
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
    <aside className={styles.drawer} aria-label="Shopping cart">
      <div className={styles.header}>
        <h2>Your cart ({totalItems})</h2>
        <Button
          variant="ghost"
          className={styles.closeBtn}
          onClick={onClose}
          aria-label="Close shopping cart"
        >
          Esc ×
        </Button>
      </div>

      {items.length === 0 ? (
        <div className={styles.empty}>
          <p>Your cart is empty.</p>
          <span>Add items from the shop to get started.</span>
        </div>
      ) : (
        <>
          <ul className={styles.list}>
            {items.map(({ product, quantity }) => {
              const pricing = getPricingDetails(
                product.price,
                product.discountPercentage
              );
              const lineTotal = pricing.finalPrice * quantity;

              return (
                <li key={product.id} className={styles.item}>
                  <img
                    src={product.thumbnail}
                    alt={product.title}
                    className={styles.thumb}
                  />

                  <div className={styles.info}>
                    <h3 className={styles.itemTitle}>{product.title}</h3>
                    <p className={styles.unitPrice}>
                      {formatCurrency(pricing.finalPrice)} each
                    </p>

                    <div className={styles.qtyControls}>
                      <Button
                        variant="ghost"
                        onClick={() => onDecrement(product.id)}
                        disabled={quantity <= 1}
                        aria-label={`Decrease quantity of ${product.title}`}
                      >
                        −
                      </Button>
                      <span>{quantity}</span>
                      <Button
                        variant="ghost"
                        onClick={() => onIncrement(product.id)}
                        aria-label={`Increase quantity of ${product.title}`}
                      >
                        +
                      </Button>
                    </div>
                  </div>

                  <div className={styles.right}>
                    <strong>{formatCurrency(lineTotal)}</strong>
                    <Button
                      variant="ghost"
                      className={styles.removeBtn}
                      onClick={() => onRemove(product.id)}
                      aria-label={`Remove ${product.title} from cart`}
                    >
                      Remove
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>

          <div className={styles.footer}>
            <div className={styles.row}>
              <span>Subtotal</span>
              <span>{formatCurrency(totals.subtotal)}</span>
            </div>

            {totals.discounts > 0 && (
              <div className={`${styles.row} ${styles.rowDiscount}`}>
                <span>Discounts</span>
                <span>−{formatCurrency(totals.discounts)}</span>
              </div>
            )}

            <div className={`${styles.row} ${styles.rowTotal}`}>
              <span>Total</span>
              <span>{formatCurrency(totals.total)}</span>
            </div>

            <Button
              variant="primary"
              className={styles.checkoutBtn}
              onClick={() => onCheckout(totals.total)}
            >
              Checkout
            </Button>

            <p className={styles.persistenceNote}>
              Cart is saved — it&apos;s still here after a refresh
            </p>
          </div>
        </>
      )}
    </aside>
  );
}