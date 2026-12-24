import { useEffect, useState } from "react";
import { ArrowLeft, Minus, Plus, ShoppingBag } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import api from "../api/axios";
import { productImage } from "../components/ProductCard";
import { useCart } from "../context/CartContext";
import { useToast } from "../context/ToastContext";

export default function ProductDetailPage() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const { addItem } = useCart();
  const { notify } = useToast();

  useEffect(() => {
    let active = true;
    api.get(`/products/${id}`)
      .then(({ data }) => {
        if (active) setProduct(data.data);
      })
      .catch((error) => {
        if (active) notify(error.response?.data?.message || "Couldn’t load this product.", "error");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [id, notify]);

  const addToCart = () => {
    if (!product) return;
    if (!addItem(product, quantity)) {
      notify("You’ve reached the available stock.", "error");
      return;
    }
    notify(`${quantity} × ${product.name} added to your bag.`);
  };

  if (loading) return (
    <main className="page-shell content-page product-detail-page">
      <div className="detail-skeleton">
        <span className="skeleton-block detail-skeleton-image" />
        <div>
          <span className="skeleton-block skeleton-line" />
          <span className="skeleton-block skeleton-title" />
          <span className="skeleton-block skeleton-line" />
          <span className="skeleton-block skeleton-line short" />
        </div>
      </div>
    </main>
  );
  if (!product) return (
    <main className="page-shell content-page">
      <div className="error-card"><h1>Product not found.</h1><Link className="button button-dark" to="/products">Back to products</Link></div>
    </main>
  );

  return (
    <main className="page-shell content-page product-detail-page">
      <Link className="back-link" to="/products"><ArrowLeft size={15} /> All products</Link>
      <div className="product-detail-layout">
        <div className="product-detail-image">
          <img src={productImage(product)} alt={product.name} />
        </div>
        <div className="product-detail-copy">
          <p className="eyebrow">{product.category || "NexMart"}</p>
          <h1>{product.name}</h1>
          <strong className="product-detail-price">${Number(product.price).toLocaleString("en-US", { minimumFractionDigits: 2 })}</strong>
          <p className="product-detail-description">{product.description}</p>
          <p className={`product-stock${product.stock < 1 ? " product-stock-out" : ""}`}>
            {product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}
          </p>
          <div className="product-detail-actions">
            <div className="quantity-control">
              <button type="button" onClick={() => setQuantity((current) => Math.max(1, current - 1))} aria-label="Decrease quantity"><Minus size={14} /></button>
              <span>{quantity}</span>
              <button type="button" onClick={() => setQuantity((current) => Math.min(product.stock, current + 1))} aria-label="Increase quantity" disabled={quantity >= product.stock}><Plus size={14} /></button>
            </div>
            <button className="button button-dark" type="button" onClick={addToCart} disabled={product.stock < 1}>
              Add to bag <ShoppingBag size={16} />
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
