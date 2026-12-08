import { Link } from "react-router-dom";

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
          <div className="shop-header__search">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange?.(e.target.value)}
              placeholder="Search products..."
              aria-label="Search products"
              className="shop-header__search-input"
            />
          </div>

          <button
            type="button"
            className="shop-header__cart-btn"
            onClick={onOpenCart}
          >
            <span>Cart</span>
            <span className="shop-header__cart-badge">{cartCount}</span>
          </button>
        </>
      )}
    </header>
  );
}