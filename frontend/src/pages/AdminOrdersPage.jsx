import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Filter, PackageCheck } from "lucide-react";
import api from "../api/axios";
import Loading from "../components/Loading";
import StatusBadge from "../components/StatusBadge";
import { useToast } from "../context/ToastContext";

const orderStatuses = ["Processing", "Shipped", "Delivered", "Cancelled"];
const paymentStatuses = ["Pending", "Completed", "Failed", "Refunded"];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [filters, setFilters] = useState({ orderStatus: "", paymentStatus: "" });
  const [loading, setLoading] = useState(true);
  const { notify } = useToast();
  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/orders", { params: { page, limit: 10, ...filters } });
      setOrders(data.orders || []);
      setTotalPages(data.totalPages || 1);
      setTotal(data.totalOrders || 0);
    } catch (error) {
      notify(error.response?.data?.message || "Couldn’t load the orders dashboard.", "error");
    } finally { setLoading(false); }
  }, [page, filters, notify]);
  useEffect(() => { load(); }, [load]);
  const changeStatus = async (order, orderStatus) => {
    try {
      await api.patch(`/orders/${order._id}/status`, { orderStatus });
      notify(`Order status updated to ${orderStatus}.`);
      await load();
    } catch (error) {
      notify(error.response?.data?.message || "Couldn’t update order status.", "error");
    }
  };
  const updateFilter = (key, value) => { setPage(1); setFilters((current) => ({ ...current, [key]: value })); };
  return (
    <main className="admin-page">
      <div className="admin-heading"><div><p className="eyebrow">Your store, at a glance</p><h1>Orders</h1><p>Keep every order moving smoothly.</p></div><div className="admin-stat"><span>Total orders</span><strong>{total}</strong><small>Across all orders</small></div></div>
      <div className="admin-toolbar"><div className="admin-toolbar-label"><Filter size={16} /><span>Filter orders</span></div><select aria-label="Filter by order status" value={filters.orderStatus} onChange={(e) => updateFilter("orderStatus", e.target.value)}><option value="">All order statuses</option>{orderStatuses.map((status) => <option key={status}>{status}</option>)}</select><select aria-label="Filter by payment status" value={filters.paymentStatus} onChange={(e) => updateFilter("paymentStatus", e.target.value)}><option value="">All payment statuses</option>{paymentStatuses.map((status) => <option key={status}>{status}</option>)}</select></div>
      <div className="admin-table-wrap">
        {loading ? <Loading label="Loading orders" /> : orders.length ? <table className="admin-table"><thead><tr><th>Order</th><th>Customer</th><th>Date</th><th>Payment</th><th>Total</th><th>Status</th><th>Update status</th></tr></thead><tbody>
          {orders.map((order) => {
            const terminal = ["Delivered", "Cancelled"].includes(order.orderStatus);
            return <tr key={order._id}><td><span className="table-order-id">#{order._id.slice(-8).toUpperCase()}</span><small>{order.orderItems?.length || 0} items</small></td><td><strong>{order.user?.name || "Customer"}</strong><small>{order.user?.email || "—"}</small></td><td>{new Date(order.createdAt).toLocaleDateString()}</td><td><StatusBadge status={order.paymentStatus} /><small>{order.paymentMethod}</small></td><td><strong>${Number(order.totalAmount).toLocaleString("en-US", { minimumFractionDigits: 2 })}</strong></td><td><StatusBadge status={order.orderStatus} /></td><td><select aria-label={`Update status for order ${order._id}`} disabled={terminal} value={order.orderStatus} onChange={(e) => changeStatus(order, e.target.value)}>{orderStatuses.map((status) => <option key={status}>{status}</option>)}</select></td></tr>;
          })}
        </tbody></table> : <div className="admin-empty"><PackageCheck size={23} /><strong>No matching orders</strong><span>Try adjusting your filters.</span></div>}
      </div>
      <div className="pagination"><span>Page {page} of {totalPages}</span><div><button disabled={page <= 1} onClick={() => setPage((current) => current - 1)} aria-label="Previous page"><ChevronLeft size={17} /></button><button disabled={page >= totalPages} onClick={() => setPage((current) => current + 1)} aria-label="Next page"><ChevronRight size={17} /></button></div></div>
    </main>
  );
}
