import { useEffect, useState } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { CartDrawer } from "./components/CartDrawer";
import { CheckoutModal } from "./components/CheckoutModal";
import { ProductDetailPage } from "./pages/ProductDetailPage";
import { ShopPage } from "./pages/ShopPage";
import type { CartItem, Product } from "./types/shop";
import "./styles/tokens.css";

const CART_STORAGE_KEY = "mini-shop-cart-v1";

function loadInitialCart(): CartItem[] {
  try {
    const saved = localStorage.getItem(CART_STORAGE_KEY);
    return saved ? (JSON.parse(saved) as CartItem[]) : [];
  } catch {
    return [];
  }
}

export function App() {
  const [cart, setCart] = useState<CartItem[]>(loadInitialCart);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [checkoutTotal, setCheckoutTotal] = useState(0);

  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  }, [cart]);

  const handleAddToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const handleIncrement = (productId: number) => {
    setCart((prev) =>
      prev.map((item) =>
        item.product.id === productId
          ? { ...item, quantity: item.quantity + 1 }
          : item
      )
    );
  };

  const handleDecrement = (productId: number) => {
    setCart((prev) =>
      prev.map((item) =>
        item.product.id === productId && item.quantity > 1
          ? { ...item, quantity: item.quantity - 1 }
          : item
      )
    );
  };

  const handleRemove = (productId: number) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const handleOpenCheckout = (totalAmount: number) => {
    setCheckoutTotal(totalAmount);
    setIsCheckoutOpen(true);
  };

  const handleConfirmOrder = (): number => {
    const orderNumber = Math.floor(1000 + Math.random() * 9000);
    setCart([]);
    setIsCartOpen(false);
    return orderNumber;
  };

  return (
    <BrowserRouter>
      <div className={`app-shell ${isCartOpen ? "app-shell--cart-open" : ""}`}>
        <div className="app-shell__main">
          <Routes>
            <Route
              path="/"
              element={
                <ShopPage
                  cart={cart}
                  onAddToCart={handleAddToCart}
                  onOpenCart={() => setIsCartOpen(true)}
                />
              }
            />
            <Route path="/products/:id" element={<ProductDetailPage />} />
          </Routes>
        </div>

        <CartDrawer
          isOpen={isCartOpen}
          items={cart}
          onClose={() => setIsCartOpen(false)}
          onIncrement={handleIncrement}
          onDecrement={handleDecrement}
          onRemove={handleRemove}
          onCheckout={handleOpenCheckout}
        />

        <CheckoutModal
          isOpen={isCheckoutOpen}
          totalAmount={checkoutTotal}
          onClose={() => setIsCheckoutOpen(false)}
          onConfirmOrder={handleConfirmOrder}
        />
      </div>
    </BrowserRouter>
  );
}

export default App;