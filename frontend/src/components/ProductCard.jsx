import { ArrowUpRight, Plus } from "lucide-react";
import { useCart } from "../context/CartContext";
import { useToast } from "../context/ToastContext";

const art = [
  "https://images.unsplash.com/photo-1490312278390-ab64016e0aa9?auto=format&fit=crop&w=1000&q=85",
  "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1000&q=85",
  "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1000&q=85",
  "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=1000&q=85",
];

export function productImage(product, index = 0) {
  return product.image || art[index % art.length];
}

export default function ProductCard({ product, index = 0 }) {
  const { addItem } = useCart();
  const { notify } = useToast();
  const add = () => {
    if (!addItem(product)) {
      notify(product.stock < 1 ? "This item is out of stock." : "You’ve reached the available stock.", "error");
      return;
    }
    notify(`${product.name} added to your bag.`);
  };
  return (
    <article className="product-card">
      <div className="product-visual">
        <img src={productImage(product, index)} alt={product.name} loading="lazy" />
        <span className={`stock-pill${product.stock === 0 ? " stock-none" : ""}`}>
          <span className="stock-dot" />{product.stock > 0 ? "In stock" : "Out of stock"}
        </span>
        <button className="quick-add" onClick={add} disabled={product.stock < 1} aria-label={`Add ${product.name} to bag`}>
          <Plus size={19} />
        </button>
      </div>
      <div className="product-info">
        <div><p className="product-category">{product.category || "Everyday object"}</p><h3>{product.name}</h3></div>
        <strong>${Number(product.price).toLocaleString("en-US", { minimumFractionDigits: 2 })}</strong>
      </div>
      <p className="product-description">{product.description}</p>
      <button className="product-add-link" onClick={add} disabled={product.stock < 1}>
        {product.stock ? "Add to bag" : "Sold out"} <ArrowUpRight size={14} />
      </button>
    </article>
  );
}
