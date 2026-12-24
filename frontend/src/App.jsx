import { useEffect } from "react";
import { Navigate, NavLink, Route, Routes } from "react-router-dom";
import { ClipboardList, Layers3 } from "lucide-react";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import ShopPage from "./pages/ShopPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import CartPage from "./pages/CartPage";
import CheckoutPage from "./pages/CheckoutPage";
import OrdersPage from "./pages/OrdersPage";
import OrderDetailPage from "./pages/OrderDetailPage";
import AdminOrdersPage from "./pages/AdminOrdersPage";
import AdminProductsPage from "./pages/AdminProductsPage";
import RetryPaymentPage from "./pages/RetryPaymentPage";
import ProductsPage from "./pages/ProductsPage";
import ProductDetailPage from "./pages/ProductDetailPage";
import OAuthCallbackPage from "./pages/OAuthCallbackPage";

function AdminShell({ children }) {
  return <div className="admin-shell"><aside className="admin-sidebar"><div className="admin-sidebar-label">Workspace</div><NavLink to="/admin/orders"><ClipboardList size={17} />Orders</NavLink><NavLink to="/admin/products"><Layers3 size={17} />Products</NavLink><div className="sidebar-bottom"><span>NEXMART STORE</span><small>Store administration</small></div></aside><div className="admin-main">{children}</div></div>;
}

function AdminOrders() {
  return <AdminShell><AdminOrdersPage /></AdminShell>;
}

function AdminProducts() {
  return <AdminShell><AdminProductsPage /></AdminShell>;
}

function Footer() {
  return (
    <footer className="site-footer" id="contact">
      <div className="page-shell footer-grid">
        <div>
          <span className="footer-brand">NexMart Store</span>
          <p>Everyday essentials, selected for real life.</p>
        </div>
        <nav aria-label="Customer support">
          <strong>Customer care</strong>
          <span>Contact support details coming soon</span>
          <span id="delivery">Delivery information coming soon</span>
          <span id="returns">Returns information coming soon</span>
        </nav>
        <div>
          <strong>Store information</strong>
          <p>Contact details and delivery information are being updated.</p>
        </div>
      </div>
      <div className="page-shell footer-bottom">
        <span>© {new Date().getFullYear()} NexMart Store</span>
        <span>All rights reserved</span>
      </div>
    </footer>
  );
}

export default function App() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const targets = document.querySelectorAll(".featured-section, .category-section, .newsletter");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 },
    );
    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<ShopPage />} />
        <Route path="/products" element={<ProductsPage />} />
        <Route path="/products/:id" element={<ProductDetailPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/oauth/callback" element={<OAuthCallbackPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/checkout" element={<ProtectedRoute><CheckoutPage /></ProtectedRoute>} />
        <Route path="/my-orders" element={<ProtectedRoute><OrdersPage /></ProtectedRoute>} />
        <Route path="/orders/:id" element={<ProtectedRoute><OrderDetailPage /></ProtectedRoute>} />
        <Route path="/orders/:id/payment" element={<ProtectedRoute><RetryPaymentPage /></ProtectedRoute>} />
        <Route path="/admin" element={<Navigate to="/admin/orders" replace />} />
        <Route path="/admin/orders" element={<ProtectedRoute admin><AdminOrders /></ProtectedRoute>} />
        <Route path="/admin/products" element={<ProtectedRoute admin><AdminProducts /></ProtectedRoute>} />
        <Route path="*" element={<main className="page-shell content-page"><div className="error-card"><p className="eyebrow">A little detour</p><h1>That page isn’t here.</h1><a className="button button-dark" href="/">Back to the shop</a></div></main>} />
      </Routes>
      <Footer />
    </>
  );
}
