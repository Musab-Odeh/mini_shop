import { Link } from "react-router-dom";
import styles from "../styles/ProductCard.module.css";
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
    <article className={styles.card}>
      <div className={styles.media}>
        {pricing.hasDiscount && pricing.discountBadge && (
          <span className={styles.badge}>{pricing.discountBadge}</span>
        )}
        <Link
          to={`/products/${product.id}`}
          className={styles.imageLink}
          tabIndex={-1}
          aria-hidden="true"
        >
          <img
            src={product.thumbnail}
            alt=""
            className={styles.image}
            loading="lazy"
          />
        </Link>
      </div>

      <div className={styles.body}>
        <span className={styles.category}>{product.category}</span>

        <Link to={`/products/${product.id}`} className={styles.titleLink}>
          <h2 className={styles.title}>{product.title}</h2>
        </Link>

        <div className={styles.meta}>
          <div className={styles.price}>
            <strong>{formatCurrency(pricing.finalPrice)}</strong>
            {pricing.hasDiscount && (
              <span className={styles.originalPrice}>
                <span className="sr-only">Original price </span>
                {formatCurrency(pricing.originalPrice)}
              </span>
            )}
          </div>
          <span
            className={styles.rating}
            aria-label={`Rated ${product.rating.toFixed(1)} out of 5`}
          >
            ★ {product.rating.toFixed(1)}
          </span>
        </div>

        <Button
          variant="primary"
          fullWidth
          className={styles.button}
          data-in-cart={quantityInCart > 0}
          aria-pressed={quantityInCart > 0}
          onClick={() => onAddToCart(product)}
        >
          {quantityInCart > 0 ? `In cart · ${quantityInCart}` : "Add to cart"}
        </Button>
      </div>
    </article>
  );
}