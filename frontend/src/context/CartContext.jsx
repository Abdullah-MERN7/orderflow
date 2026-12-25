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

  const addItem = (product, amount = 1) => {
    if (!product?._id || product.stock < 1) return false;
    const existing = items.find((item) => item.product._id === product._id);
    const requestedAmount = Math.max(1, Math.floor(Number(amount) || 1));
    if (existing && existing.quantity >= product.stock) return false;
    update(
      existing
        ? items.map((item) =>
            item.product._id === product._id
              ? { ...item, product, quantity: Math.min(item.quantity + requestedAmount, product.stock) }
              : item,
          )
        : [...items, { product, quantity: Math.min(requestedAmount, product.stock) }],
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
  const subtotal = items.reduce((sum, item) => {
    const price = Number(item.product?.price);
    const quantity = Math.max(1, Number(item.quantity) || 1);
    return sum + (Number.isFinite(price) ? price : 0) * quantity;
  }, 0);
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
