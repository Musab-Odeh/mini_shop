import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getProductById } from "../api/productsApi";
import { Header } from "../components/Header";
import { StatusView } from "../components/StatusView";
import { Button } from "../components/ui/Button";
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
    <div className="detail-page">
      <Header showControls={false} />

      <div className="detail-page__nav">
        <Button
          variant="secondary"
          className="detail-page__back-btn"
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
        <main className="detail-card">
          <div className="detail-card__media">
            <img
              src={product.images?.[0] || product.thumbnail}
              alt={product.title}
              className="detail-card__image"
            />
          </div>

          <div className="detail-card__info">
            <span className="detail-card__category">{product.category}</span>
            <h1 className="detail-card__title">{product.title}</h1>

            <div className="detail-card__price-row">
              <strong className="detail-card__price">
                {formatCurrency(product.price)}
              </strong>
              <span className="detail-card__rating">
                ★ {product.rating.toFixed(1)}
              </span>
            </div>

            <p className="detail-card__description">{product.description}</p>

            <div className="detail-card__specs">
              <div className="spec-box">
                <span className="spec-box__label">BRAND</span>
                <strong className="spec-box__value">
                  {product.brand || "Generic"}
                </strong>
              </div>

              <div className="spec-box">
                <span className="spec-box__label">IN STOCK</span>
                <strong className="spec-box__value">{product.stock}</strong>
              </div>

              <div className="spec-box">
                <span className="spec-box__label">CATEGORY</span>
                <strong className="spec-box__value">{product.category}</strong>
              </div>
            </div>
          </div>
        </main>
      )}
    </div>
  );
}