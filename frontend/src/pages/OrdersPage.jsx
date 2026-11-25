import { useEffect, useState } from "react";
import { ArrowUpRight, PackageCheck } from "lucide-react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import Loading from "../components/Loading";
import EmptyState from "../components/EmptyState";
import StatusBadge from "../components/StatusBadge";
import { useToast } from "../context/ToastContext";

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const { notify } = useToast();
  useEffect(() => {
    let active = true;
    api.get("/orders/my-orders")
      .then(({ data }) => { if (active) setOrders(data.data || []); })
      .catch((error) => { if (active) notify(error.response?.data?.message || "Couldn’t load your orders.", "error"); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [notify]);
  return (
    <main className="page-shell content-page">
      <div className="page-title-row"><div><p className="eyebrow">A little history</p><h1>My orders</h1></div><p>Good things, making their way to you.</p></div>
      {loading ? <Loading label="Finding your orders" /> : orders.length ? (
        <div className="orders-list">
          {orders.map((order) => <Link className="order-list-card" to={`/orders/${order._id}`} key={order._id}>
            <div className="order-list-icon"><PackageCheck size={19} /></div>
            <div className="order-list-main"><span className="order-number">Order #{order._id.slice(-8).toUpperCase()}</span><strong>{new Date(order.createdAt).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" })}</strong><small>{order.orderItems?.length || 0} items · {order.paymentMethod}</small></div>
            <div className="order-list-status"><StatusBadge status={order.orderStatus} /><StatusBadge status={order.paymentStatus} /></div>
            <strong className="order-list-total">${Number(order.totalAmount).toLocaleString("en-US", { minimumFractionDigits: 2 })}</strong><ArrowUpRight className="order-list-arrow" size={17} />
          </Link>)}
        </div>
      ) : <EmptyState title="No orders just yet." message="When you find something you love, your orders will be right here." />}
    </main>
  );
}
