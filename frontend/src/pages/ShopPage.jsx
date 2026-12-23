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
          <div className="eyebrow"><span className="eyebrow-line" />Objects for the everyday</div>
          <h1>Good things,<br /><em>thoughtfully</em> made.</h1>
          <p>Everyday essentials with a little more intention. Made to be used, loved, and kept.</p>
          <button
            className="button button-dark"
            type="button"
            onClick={() => document.getElementById("collection")?.scrollIntoView({ behavior: "smooth" })}
          >
            Explore the collection <ArrowRight size={16} />
          </button>
          <div className="hero-note"><Sparkles size={14} /> Small things. Better days.</div>
        </div>
        <div className="hero-art">
          <div className="hero-image-wrap"><img src="https://images.unsplash.com/photo-1490312278390-ab64016e0aa9?auto=format&fit=crop&w=1300&q=90" alt="Carefully arranged home and lifestyle objects" /></div>
          <div className="hero-sticker"><span>THE GOOD<br />EVERYDAY</span><span className="sticker-star">✳</span></div>
          <div className="image-caption">A collection made for real life <span>— est. 2024</span></div>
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
          <div><p className="eyebrow"><span className="eyebrow-line" />The collection</p><h2>Everyday, <em>elevated.</em></h2></div>
          <p className="section-intro">Useful things, beautifully considered.<br />A few favorites for wherever life takes you.</p>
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
        <div className="newsletter-symbol">f.</div>
        <p>A little note from us</p><h2>Good things are<br /><em>worth slowing down for.</em></h2>
        <span>Thank you for supporting a more thoughtful kind of everyday.</span>
      </section>
    </main>
  );
}
