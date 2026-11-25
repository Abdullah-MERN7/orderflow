export default function StatusBadge({ status }) {
  const normalized = (status || "Pending").toLowerCase();
  const color = normalized === "completed" || normalized === "delivered"
    ? "green"
    : normalized === "shipped"
      ? "blue"
      : normalized === "cancelled" || normalized === "failed"
        ? "red"
        : normalized === "refunded"
          ? "purple"
          : "amber";
  return <span className={`status-badge status-${color}`}><span />{status || "Pending"}</span>;
}
