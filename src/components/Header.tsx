import { Link } from "react-router-dom";
import styles from "../styles/Header.module.css";
import { Button } from "./ui/Button";
import { Input } from "./ui/Input";

interface HeaderProps {
  showControls?: boolean;
  searchQuery?: string;
  onSearchChange?: (value: string) => void;
  cartCount?: number;
  onOpenCart?: () => void;
}

export function Header({
  showControls = true,
  searchQuery = "",
  onSearchChange,
  cartCount = 0,
  onOpenCart,
}: HeaderProps) {
  return (
    <header className={styles.header}>
      <Link to="/" className={styles.brand}>
        Mini<span>Shop</span>
      </Link>

      {showControls && (
        <>
          <Input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange?.(e.target.value)}
            onClear={onSearchChange ? () => onSearchChange("") : undefined}
            clearLabel="Clear search"
            placeholder="Search products..."
            aria-label="Search products"
            wrapperClassName={styles.search}
            className={styles.searchInput}
          />

          <Button
            className={styles.cartBtn}
            onClick={onOpenCart}
            aria-label={`Open shopping cart, ${cartCount} ${
              cartCount === 1 ? "item" : "items"
            }`}
          >
            <span>Cart</span>
            <span className={styles.cartBadge} aria-hidden="true">
              {cartCount}
            </span>
          </Button>
        </>
      )}
    </header>
  );
}