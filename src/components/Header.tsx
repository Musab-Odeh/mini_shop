import { Link } from "react-router-dom";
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
    <header className="shop-header">
      <Link to="/" className="shop-header__brand">
        Mini<span>Shop</span>
      </Link>

      {showControls && (
        <>
          <Input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange?.(e.target.value)}
            onClear={onSearchChange ? () => onSearchChange("") : undefined}
            placeholder="Search products..."
            aria-label="Search products"
            wrapperClassName="shop-header__search"
            className="shop-header__search-input"
          />

          <Button className="shop-header__cart-btn" onClick={onOpenCart}>
            <span>Cart</span>
            <span className="shop-header__cart-badge">{cartCount}</span>
          </Button>
        </>
      )}
    </header>
  );
}