import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, RotateCcw, ShieldCheck, Sparkles, Truck } from "lucide-react";
import api from "../api/axios";
import ProductCard from "../components/ProductCard";
import Loading from "../components/Loading";
import { useToast } from "../context/ToastContext";

export default function ShopPage() {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);
  const { notify } = useToast();

  useEffect(() => {
    let active = true;
    api.get("/products", { params: { limit: 8 } })
      .then(({ data }) => {
        if (active) setFeatured((data.data || []).slice(0, 4));
      })
      .catch((error) => {
        if (active) notify(error.response?.data?.message || "Couldn’t load featured products.", "error");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [notify]);

  const categories = useMemo(
    () => [...new Set(featured.map((product) => product.category).filter(Boolean))].slice(0, 4),
    [featured],
  );

  return (
    <main>
      <section className="hero page-shell">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-line" />NexMart / New drop</div>
          <h1>Move in<br /><em>your own</em> direction.</h1>
          <p>Fresh color, everyday comfort, and statement sneakers for wherever the day takes you.</p>
          <Link
            className="button button-dark"
            to="/products"
          >
            Shop now <ArrowRight size={16} />
          </Link>
          <div className="hero-note"><Sparkles size={14} /> New season. New energy.</div>
        </div>
        <div className="hero-art">
          <div className="hero-image-wrap"><img src="https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1300&q=90" alt="Red and white sneakers" /></div>
          <div className="hero-sticker"><span>NEW DROP<br />2026</span><span className="sticker-star">✳</span></div>
          <div className="image-caption">Street-ready comfort <span>— move freely</span></div>
        </div>
      </section>

      <section className="promise-strip">
        <div className="page-shell promise-inner">
          <span><Truck size={16} /> Delivery options</span>
          <span><ShieldCheck size={16} /> Secure checkout</span>
          <span><RotateCcw size={16} /> Returns available</span>
        </div>
      </section>

      <section className="featured-section page-shell">
        <div className="section-heading">
          <div>
            <p className="eyebrow"><span className="eyebrow-line" />Featured</p>
            <h2>Made for <em>the next step.</em></h2>
          </div>
          <Link className="text-link" to="/products">View all products <ArrowRight size={15} /></Link>
        </div>
        {loading ? (
          <Loading label="Loading featured products" />
        ) : featured.length ? (
          <div className="product-grid">
            {featured.map((product, index) => (
              <ProductCard key={product._id} product={product} index={index} />
            ))}
          </div>
        ) : (
          <div className="no-products"><span>No featured products available.</span></div>
        )}
      </section>

      {categories.length > 0 && (
        <section className="category-section page-shell">
          <div className="section-heading">
            <div>
              <p className="eyebrow"><span className="eyebrow-line" />Browse</p>
              <h2>Shop by <em>category.</em></h2>
            </div>
          </div>
          <div className="category-grid">
            {categories.map((category, index) => (
              <Link className="category-card" to={`/products?category=${encodeURIComponent(category)}`} key={category}>
                <span>0{index + 1}</span>
                <strong>{category}</strong>
                <ArrowRight size={17} />
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="newsletter page-shell">
        <div className="newsletter-symbol">N.</div>
        <p>The next move</p><h2>Drop in.<br /><em>Stand out.</em></h2>
        <span>Thank you for choosing NexMart for every step.</span>
      </section>
    </main>
  );
}
