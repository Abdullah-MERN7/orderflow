import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { ArrowUpRight, Menu, ShoppingBag, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useToast } from "../context/ToastContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { itemCount } = useCart();
  const { notify } = useToast();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const signOut = async () => {
    try {
      await logout();
      notify("You have been signed out.");
      navigate("/");
    } catch (error) {
      notify(error.response?.data?.message || "Could not sign out.", "error");
    }
    setOpen(false);
  };

  const close = () => setOpen(false);
  const navClass = ({ isActive }) => `nav-link${isActive ? " nav-link-active" : ""}`;
  return (
    <header className="site-header">
      <div className="topline">A little more considered. Complimentary shipping over $5,000.</div>
      <nav className="navbar page-shell" aria-label="Main navigation">
        <Link className="brand" to="/" onClick={close}>
          <span className="brand-mark">N.</span>
          <span>NexMart <span className="brand-amp">Store</span></span>
        </Link>
        <div className={`nav-content${open ? " nav-open" : ""}`}>
          <div className="nav-links">
            <NavLink className={navClass} to="/" onClick={close}>Shop</NavLink>
            {user && <NavLink className={navClass} to="/my-orders" onClick={close}>My orders</NavLink>}
            {user?.role === "admin" && <NavLink className={navClass} to="/admin/orders" onClick={close}>Admin</NavLink>}
          </div>
          <div className="nav-actions">
            {user ? (
              <>
                <span className="nav-greeting">Hi, {user.name.split(" ")[0]}</span>
                <button className="nav-link" onClick={signOut}>Sign out</button>
              </>
            ) : (
              <Link className="nav-link" to="/login" onClick={close}>Sign in</Link>
            )}
            <Link className="cart-nav" to="/cart" onClick={close} aria-label={`Cart, ${itemCount} items`}>
              <ShoppingBag size={18} strokeWidth={1.7} />
              <span>Bag</span><span className="cart-count">{itemCount}</span>
            </Link>
          </div>
        </div>
        <button className="mobile-menu" onClick={() => setOpen(!open)} aria-label={open ? "Close menu" : "Open menu"}>
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>
      {user?.role === "admin" && (
        <div className="admin-shortcut"><Link to="/admin/products">Manage products <ArrowUpRight size={13} /></Link></div>
      )}
    </header>
  );
}
