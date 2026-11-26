import { createContext, useContext, useMemo, useState } from "react";

const CartContext = createContext(null);
const CART_KEY = "orderflow_cart";

function readCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY) || "[]");
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(readCart);
  const update = (next) => {
    setItems(next);
    localStorage.setItem(CART_KEY, JSON.stringify(next));
  };

  const addItem = (product) => {
    if (!product?._id || product.stock < 1) return false;
    const existing = items.find((item) => item.product._id === product._id);
    if (existing && existing.quantity >= product.stock) return false;
    update(
      existing
        ? items.map((item) =>
            item.product._id === product._id
              ? { ...item, product, quantity: Math.min(item.quantity + 1, product.stock) }
              : item,
          )
        : [...items, { product, quantity: 1 }],
    );
    return true;
  };

  const setQuantity = (id, quantity) => {
    const current = items.find((item) => item.product._id === id);
    if (!current) return;
    const safeQuantity = Math.min(Math.max(1, Number(quantity) || 1), current.product.stock);
    update(items.map((item) => item.product._id === id ? { ...item, quantity: safeQuantity } : item));
  };

  const removeItem = (id) => update(items.filter((item) => item.product._id !== id));
  const clearCart = () => update([]);
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const shipping = subtotal > 1000 || subtotal === 0 ? 0 : 150;
  const value = useMemo(
    () => ({ items, itemCount, subtotal, shipping, total: subtotal + shipping, addItem, setQuantity, removeItem, clearCart }),
    [items, itemCount, subtotal, shipping],
  );
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const value = useContext(CartContext);
  if (!value) throw new Error("useCart must be used within CartProvider");
  return value;
}
