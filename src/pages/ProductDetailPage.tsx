import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getProductById } from "../api/productsApi";
import { Header } from "../components/Header";
import { StatusView } from "../components/StatusView";
import { Button } from "../components/ui/Button";
import styles from "../styles/ProductDetailPage.module.css";
import type { Product } from "../types/shop";
import { formatCurrency } from "../utils/pricing";

export function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [product, setProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadProduct = async () => {
    if (!id) return;
    setIsLoading(true);
    setError(null);

    try {
      const data = await getProductById(id);
      setProduct(data);
      document.title = `${data.title} • Mini Shop`;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Product not found");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadProduct();
  }, [id]);

  return (
    <div className={styles.detailPage}>
      <Header showControls={false} />

      <div className={styles.nav}>
        <Button
          variant="secondary"
          className={styles.backBtn}
          onClick={() => navigate(-1)}
        >
          ← Back
        </Button>
      </div>

      {isLoading ? (
        <StatusView status="loading" />
      ) : error || !product ? (
        <StatusView status="error" onRetry={loadProduct} />
      ) : (
        <main className={styles.card}>
          <div className={styles.media}>
            <img
              src={product.images?.[0] || product.thumbnail}
              alt={product.title}
              className={styles.image}
            />
          </div>

          <div className={styles.info}>
            <span className={styles.category}>{product.category}</span>
            <h1 className={styles.title}>{product.title}</h1>

            <div className={styles.priceRow}>
              <strong className={styles.price}>
                {formatCurrency(product.price)}
              </strong>
              <span
                className={styles.rating}
                aria-label={`Rated ${product.rating.toFixed(1)} out of 5`}
              >
                ★ {product.rating.toFixed(1)}
              </span>
            </div>

            <p className={styles.description}>{product.description}</p>

            <div className={styles.specs} role="region" aria-label="Product specifications">
              <div className={styles.specBox}>
                <span className={styles.specLabel}>BRAND</span>
                <strong className={styles.specValue}>
                  {product.brand || "Generic"}
                </strong>
              </div>

              <div className={styles.specBox}>
                <span className={styles.specLabel}>IN STOCK</span>
                <strong className={styles.specValue}>{product.stock}</strong>
              </div>

              <div className={styles.specBox}>
                <span className={styles.specLabel}>CATEGORY</span>
                <strong className={styles.specValue}>{product.category}</strong>
              </div>
            </div>
          </div>
        </main>
      )}
    </div>
  );
}