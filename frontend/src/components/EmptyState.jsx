import { ArrowRight, PackageOpen } from "lucide-react";
import { Link } from "react-router-dom";

export default function EmptyState({ title, message, action = "Explore the shop", to = "/" }) {
  return (
    <div className="empty-state">
      <div className="empty-icon"><PackageOpen size={23} /></div>
      <h2>{title}</h2><p>{message}</p>
      <Link to={to} className="button button-dark">{action}<ArrowRight size={16} /></Link>
    </div>
  );
}
