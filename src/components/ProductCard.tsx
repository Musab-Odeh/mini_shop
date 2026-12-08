import { Link } from "react-router-dom";
import type { Product } from "../types/shop";
import { formatCurrency, getPricingDetails } from "../utils/pricing";
import { Button } from "./ui/Button";

interface ProductCardProps {
  product: Product;
  quantityInCart: number;
  onAddToCart: (product: Product) => void;
}

export function ProductCard({
  product,
  quantityInCart,
  onAddToCart,
}: ProductCardProps) {
  const pricing = getPricingDetails(product.price, product.discountPercentage);

  return (
    <article className="product-card">
      <div className="product-card__media">
        {pricing.hasDiscount && pricing.discountBadge && (
          <span className="product-card__badge">{pricing.discountBadge}</span>
        )}
        <Link to={`/products/${product.id}`} className="product-card__image-link">
          <img
            src={product.thumbnail}
            alt={product.title}
            className="product-card__image"
            loading="lazy"
          />
        </Link>
      </div>

      <div className="product-card__body">
        <span className="product-card__category">{product.category}</span>

        <Link to={`/products/${product.id}`} className="product-card__title-link">
          <h2 className="product-card__title">{product.title}</h2>
        </Link>

        <div className="product-card__meta">
          <div className="product-card__price">
            <strong>{formatCurrency(pricing.finalPrice)}</strong>
            {pricing.hasDiscount && (
              <span className="product-card__original-price">
                {formatCurrency(pricing.originalPrice)}
              </span>
            )}
          </div>
          <span className="product-card__rating">★ {product.rating.toFixed(1)}</span>
        </div>

        <Button
          variant="primary"
          fullWidth
          className="product-card__button"
          data-in-cart={quantityInCart > 0}
          onClick={() => onAddToCart(product)}
        >
          {quantityInCart > 0 ? `In cart · ${quantityInCart}` : "Add to cart"}
        </Button>
      </div>
    </article>
  );
}