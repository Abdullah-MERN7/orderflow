import { ArrowLeft, ArrowRight, Minus, Plus, Trash2 } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { productImage } from "../components/ProductCard";
import EmptyState from "../components/EmptyState";
import { useCart } from "../context/CartContext";

export default function CartPage() {
  const { items, subtotal, shipping, total, setQuantity, removeItem } = useCart();
  const navigate = useNavigate();
  if (!items.length) return <main className="page-shell content-page"><EmptyState title="Your bag is taking a breather." message="A few thoughtful essentials can make the everyday feel a little better." /></main>;
  return (
    <main className="page-shell content-page">
      <Link className="back-link" to="/"><ArrowLeft size={15} /> Continue shopping</Link>
      <div className="page-title-row"><div><p className="eyebrow">A good choice</p><h1>Your bag <span className="title-count">({items.length})</span></h1></div><p>Thoughtful things, on their way to you.</p></div>
      <div className="cart-layout">
        <section className="cart-items">
          {items.map(({ product, quantity }, index) => (
            <article className="cart-item" key={product._id}>
              <img src={productImage(product, index)} alt={product.name} />
              <div className="cart-item-info"><span className="product-category">{product.category || "Everyday object"}</span><h2>{product.name}</h2><p>${Number(product.price).toLocaleString("en-US", { minimumFractionDigits: 2 })}</p></div>
              <div className="cart-item-actions">
                <div className="quantity-control">
                  <button onClick={() => quantity === 1 ? removeItem(product._id) : setQuantity(product._id, quantity - 1)} aria-label="Decrease quantity">{quantity === 1 ? <Trash2 size={14} /> : <Minus size={14} />}</button>
                  <span>{quantity}</span>
                  <button onClick={() => setQuantity(product._id, quantity + 1)} disabled={quantity >= product.stock} aria-label="Increase quantity"><Plus size={14} /></button>
                </div>
                <strong>${(product.price * quantity).toLocaleString("en-US", { minimumFractionDigits: 2 })}</strong>
              </div>
            </article>
          ))}
        </section>
        <aside className="order-summary">
          <p className="summary-label">The details</p><h2>Order summary</h2>
          <div className="summary-row"><span>Subtotal</span><span>${subtotal.toLocaleString("en-US", { minimumFractionDigits: 2 })}</span></div>
          <div className="summary-row"><span>Shipping</span><span>{shipping === 0 ? "Complimentary" : `$${shipping.toLocaleString("en-US", { minimumFractionDigits: 2 })}`}</span></div>
          {shipping > 0 && <p className="shipping-note">A little more to reach complimentary shipping.</p>}
          <div className="summary-total"><span>Total</span><strong>${total.toLocaleString("en-US", { minimumFractionDigits: 2 })}</strong></div>
          <button className="button button-dark button-wide" onClick={() => navigate("/checkout")}>Proceed to checkout <ArrowRight size={16} /></button>
          <p className="secure-note">Secure checkout · Easy returns within 30 days</p>
        </aside>
      </div>
    </main>
  );
}
