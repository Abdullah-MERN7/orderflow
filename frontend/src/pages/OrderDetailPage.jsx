import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, MapPin, PackageCheck, RotateCcw } from "lucide-react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import api from "../api/axios";
import Loading from "../components/Loading";
import StatusBadge from "../components/StatusBadge";
import { productImage } from "../components/ProductCard";
import { useToast } from "../context/ToastContext";

export default function OrderDetailPage() {
  const { id } = useParams();
  const [search] = useSearchParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const { notify } = useToast();

  const load = async () => {
    const { data } = await api.get(`/orders/${id}`);
    setOrder(data.data);
  };
  useEffect(() => {
    let active = true;
    api.get(`/orders/${id}`)
      .then(({ data }) => { if (active) setOrder(data.data); })
      .catch((error) => { if (active) notify(error.response?.data?.message || "Couldn’t load this order.", "error"); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id, notify]);
  useEffect(() => {
    if (search.get("payment") === "success") notify("Payment submitted. Your order status will update shortly.");
  }, [search, notify]);

  const cancel = async () => {
    setBusy(true);
    try {
      const { data } = await api.patch(`/orders/${id}/cancel`);
      setOrder(data.order);
      notify(data.message || "Your order has been cancelled.");
    } catch (error) {
      notify(error.response?.data?.message || "Couldn’t cancel this order.", "error");
    } finally { setBusy(false); }
  };

  const retryPayment = async () => {
    setBusy(true);
    try {
      const { data } = await api.post(`/orders/${id}/pay`);
      if (!import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY) throw new Error("Card payments are not configured.");
      window.location.assign(`/orders/${id}/payment?clientSecret=${encodeURIComponent(data.clientSecret)}`);
    } catch (error) {
      notify(error.response?.data?.message || error.message || "Couldn’t restart payment.", "error");
      setBusy(false);
    }
  };

  if (loading) return <main className="page-shell content-page"><Loading label="Opening your order" /></main>;
  if (!order) return <main className="page-shell content-page"><div className="error-card"><h2>We couldn’t find that order.</h2><Link to="/my-orders" className="text-link">Back to my orders <ArrowRight size={15} /></Link></div></main>;
  const canCancel = order.orderStatus === "Processing";
  const canRetry = order.paymentMethod === "Card" && order.paymentStatus === "Failed";
  return (
    <main className="page-shell content-page order-detail-page">
      <Link className="back-link" to="/my-orders"><ArrowLeft size={15} /> All orders</Link>
      <div className="order-detail-heading">
        <div><p className="eyebrow">A little something for you</p><h1>Order <span>#{order._id.slice(-8).toUpperCase()}</span></h1><p className="order-placed">Placed {new Date(order.createdAt).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" })}</p></div>
        <div className="order-statuses"><StatusBadge status={order.orderStatus} /><StatusBadge status={order.paymentStatus} /></div>
      </div>
      {order.paymentMethod === "Card" && order.paymentStatus === "Pending" && <div className="inline-notice">Payment confirmation is being processed. This page will show the latest status when refreshed.</div>}
      <div className="detail-layout">
        <section className="detail-card">
          <div className="detail-card-heading"><PackageCheck size={19} /><div><h2>What’s in the box</h2><p>{order.orderItems.length} thoughtfully chosen {order.orderItems.length === 1 ? "item" : "items"}</p></div></div>
          <div className="detail-items">{order.orderItems.map((item, index) => <div className="detail-item" key={`${item.product}-${index}`}><div className="detail-item-art"><img src={productImage(item, index)} alt="" /></div><div><strong>{item.name}</strong><span>Quantity {item.quantity}</span></div><strong>${(item.price * item.quantity).toLocaleString("en-US", { minimumFractionDigits: 2 })}</strong></div>)}</div>
          <div className="detail-totals"><div><span>Items</span><span>${Number(order.itemsPrice).toLocaleString("en-US", { minimumFractionDigits: 2 })}</span></div><div><span>Shipping</span><span>${Number(order.shippingPrice).toLocaleString("en-US", { minimumFractionDigits: 2 })}</span></div><div className="summary-total"><span>Total</span><strong>${Number(order.totalAmount).toLocaleString("en-US", { minimumFractionDigits: 2 })}</strong></div></div>
        </section>
        <aside className="detail-side">
          <div className="detail-card address-card"><div className="detail-card-heading"><MapPin size={18} /><div><h2>Shipping to</h2><p>Your delivery address</p></div></div><address>{order.shippingAddress.address}<br />{order.shippingAddress.city}, {order.shippingAddress.postalCode}<br />{order.shippingAddress.country}</address></div>
          <div className="detail-card payment-card"><p className="summary-label">Payment</p><div className="payment-summary-line"><span>{order.paymentMethod === "COD" ? "Cash on delivery" : "Credit / debit card"}</span><StatusBadge status={order.paymentStatus} /></div></div>
          <div className="order-actions">
            {canCancel && <button className="button button-outline button-wide danger-action" onClick={cancel} disabled={busy}><RotateCcw size={15} />{busy ? "Cancelling…" : "Cancel order"}</button>}
            {canRetry && <button className="button button-dark button-wide" onClick={retryPayment} disabled={busy}>{busy ? "Preparing payment…" : "Retry payment"}<ArrowRight size={15} /></button>}
          </div>
        </aside>
      </div>
    </main>
  );
}
