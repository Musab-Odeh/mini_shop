import { useState } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { CartDrawer } from "./components/CartDrawer";
import { ProductDetailPage } from "./pages/ProductDetailPage";
import { ShopPage } from "./pages/ShopPage";
import type { CartItem, Product } from "./types/shop";
import "./App.css";

// const CART_STORAGE_KEY = "mini-shop-cart-v1";

// function loadInitialCart(): CartItem[] {
//   try {
//     const saved = localStorage.getItem(CART_STORAGE_KEY);
//     return saved ? (JSON.parse(saved) as CartItem[]) : [];
//   } catch {
//     return [];
//   }
// }

export function App() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // useEffect(() => {
  //   localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  // }, [cart]);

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

  const handleCheckout = () => {
    alert("Order placed! Thank you for shopping with MiniShop.");
    setCart([]);
    setIsCartOpen(false);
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
          onCheckout={handleCheckout}
        />
      </div>
    </BrowserRouter>
  );
}

export default App;