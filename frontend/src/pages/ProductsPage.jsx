import { useEffect, useState } from "react";
import { ArrowDown } from "lucide-react";
import api from "../api/axios";
import ProductCard from "../components/ProductCard";
import Loading from "../components/Loading";
import { useToast } from "../context/ToastContext";

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [category, setCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const { notify } = useToast();

  useEffect(() => {
    let active = true;
    api.get("/products", { params: { limit: 50 } })
      .then(({ data }) => {
        if (active) {
          setProducts(data.data || []);
          setPagination(data.pagination || null);
        }
      })
      .catch((error) => {
        if (active) notify(error.response?.data?.message || "Couldn’t load products.", "error");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [notify]);

  const loadMore = async () => {
    if (!pagination?.hasNextPage) return;
    setLoadingMore(true);
    try {
      const { data } = await api.get("/products", {
        params: { limit: 50, cursor: pagination.nextCursor },
      });
      setProducts((current) => [...current, ...(data.data || [])]);
      setPagination(data.pagination || null);
    } catch (error) {
      notify(error.response?.data?.message || "Couldn’t load more products.", "error");
    } finally {
      setLoadingMore(false);
    }
  };

  const categories = ["All", ...new Set(products.map((product) => product.category).filter(Boolean))];
  const visible = category === "All"
    ? products
    : products.filter((product) => product.category === category);

  return (
    <main className="page-shell content-page products-page">
      <div className="page-title-row">
        <div>
          <p className="eyebrow">NexMart / New drop</p>
          <h1>Products</h1>
        </div>
        <p>{products.length} items in the collection</p>
      </div>
      <div className="collection-toolbar">
        <span>{visible.length} {visible.length === 1 ? "product" : "products"}</span>
        <div className="filter-list" aria-label="Filter by category">
          {categories.map((item) => (
            <button
              key={item}
              className={category === item ? "filter-active" : ""}
              type="button"
              onClick={() => setCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>
      </div>
      {loading ? (
        <Loading label="Loading the collection" />
      ) : visible.length ? (
        <>
          <div className="product-grid">
            {visible.map((product, index) => (
              <ProductCard key={product._id} product={product} index={index} />
            ))}
          </div>
          {pagination?.hasNextPage && (
            <button className="button button-outline load-more" type="button" onClick={loadMore} disabled={loadingMore}>
              {loadingMore ? "Loading…" : "Load more"} <ArrowDown size={16} />
            </button>
          )}
        </>
      ) : (
        <div className="no-products"><span>No products found.</span></div>
      )}
    </main>
  );
}
