import { useEffect, useState } from "react";
import { ArrowDown, ArrowRight, ChevronRight, Sparkles } from "lucide-react";
import api from "../api/axios";
import ProductCard from "../components/ProductCard";
import Loading from "../components/Loading";
import { useToast } from "../context/ToastContext";

export default function ShopPage() {
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [category, setCategory] = useState("All");
  const { notify } = useToast();

  useEffect(() => {
    let active = true;
    setLoading(true);
    api.get("/products", { params: { limit: 50 } })
      .then(({ data }) => {
        if (active) {
          setProducts(data.data || []);
          setPagination(data.pagination || null);
        }
      })
      .catch((error) => {
        if (active) notify(error.response?.data?.message || "We couldn’t load the collection.", "error");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [notify]);

  const categories = ["All", ...new Set(products.map((product) => product.category).filter(Boolean))];
  const filtered = category === "All" ? products : products.filter((product) => product.category === category);
  const loadMore = async () => {
    setLoadingMore(true);
    try {
      const { data } = await api.get("/products", { params: { limit: 50, cursor: pagination?.nextCursor } });
      setProducts((current) => [...current, ...(data.data || [])]);
      setPagination(data.pagination || null);
    } catch (error) {
      notify(error.response?.data?.message || "Couldn’t load more products.", "error");
    } finally {
      setLoadingMore(false);
    }
  };

  return (
    <main>
      <section className="hero page-shell">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-line" />NexMart / New drop</div>
          <h1>Move in<br /><em>your own</em> direction.</h1>
          <p>Fresh color, everyday comfort, and statement sneakers for wherever the day takes you.</p>
          <button
            className="button button-dark"
            type="button"
            onClick={() => document.getElementById("collection")?.scrollIntoView({ behavior: "smooth" })}
          >
            Explore the collection <ArrowRight size={16} />
          </button>
          <div className="hero-note"><Sparkles size={14} /> New season. New energy.</div>
        </div>
        <div className="hero-art">
          <div className="hero-image-wrap"><img src="https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1300&q=90" alt="Red and white sneakers" /></div>
          <div className="hero-sticker"><span>NEW DROP<br />2026</span><span className="sticker-star">✳</span></div>
          <div className="image-caption">Street-ready comfort <span>— move freely</span></div>
        </div>
        <div className="hero-index">01 <span>/</span> 04</div>
      </section>

      <section className="promise-strip">
        <div className="page-shell promise-inner">
          <span>Considered by design</span><i />
          <span>Made for everyday</span><i />
          <span>Better, not more</span><i />
          <span>Free shipping over $1,000</span>
        </div>
      </section>

      <section className="collection page-shell" id="collection">
        <div className="section-heading">
          <div><p className="eyebrow"><span className="eyebrow-line" />The drop</p><h2>Find your <em>next pair.</em></h2></div>
          <p className="section-intro">Fresh silhouettes, bold color and everyday comfort.<br />Built for the moves you make.</p>
        </div>
        <div className="collection-toolbar">
          <span>{products.length} considered essentials</span>
          <div className="filter-list" aria-label="Filter by category">
            {categories.map((item) => <button key={item} className={category === item ? "filter-active" : ""} onClick={() => setCategory(item)}>{item}</button>)}
          </div>
        </div>
        {loading ? <Loading label="Curating the collection" /> : filtered.length ? (
          <>
            <div className="product-grid">{filtered.map((product, index) => <ProductCard key={product._id} product={product} index={index} />)}</div>
            {pagination?.hasNextPage && <button className="button button-outline load-more" onClick={loadMore} disabled={loadingMore}>{loadingMore ? "Loading…" : "Discover more"}<ArrowDown size={16} /></button>}
          </>
        ) : <div className="no-products"><span>Nothing here just yet.</span><button onClick={() => setCategory("All")}>See everything <ChevronRight size={15} /></button></div>}
      </section>
      <section className="newsletter page-shell">
        <div className="newsletter-symbol">N.</div>
        <p>The next move</p><h2>Drop in.<br /><em>Stand out.</em></h2>
        <span>Thank you for choosing NexMart for every step.</span>
      </section>
    </main>
  );
}
