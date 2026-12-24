import { useEffect, useMemo, useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import api from "../api/axios";
import ProductCard from "../components/ProductCard";
import { useToast } from "../context/ToastContext";

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(searchParams.get("category") || "All");
  const [sort, setSort] = useState("featured");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { notify } = useToast();

  const loadProducts = async () => {
    setLoading(true);
    setError("");
    try {
      const allProducts = [];
      let cursor = null;
      do {
        const { data } = await api.get("/products", {
          params: { limit: 50, ...(cursor ? { cursor } : {}) },
        });
        allProducts.push(...(data.data || []));
        cursor = data.pagination?.hasNextPage ? data.pagination.nextCursor : null;
      } while (cursor);
      setProducts(allProducts);
    } catch (requestError) {
      const message = requestError.response?.data?.message || "Couldn’t load the full collection.";
      setError(message);
      notify(message, "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  useEffect(() => {
    const nextCategory = searchParams.get("category");
    if (nextCategory) setCategory(nextCategory);
  }, [searchParams]);

  const categories = useMemo(
    () => ["All", ...new Set(products.map((product) => product.category).filter(Boolean))],
    [products],
  );

  const visible = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const filtered = products.filter((product) => {
      const matchesCategory = category === "All" || product.category === category;
      const matchesQuery =
        !normalizedQuery ||
        `${product.name} ${product.description} ${product.category}`
          .toLowerCase()
          .includes(normalizedQuery);
      return matchesCategory && matchesQuery;
    });

    return [...filtered].sort((a, b) => {
      if (sort === "price-low") return Number(a.price) - Number(b.price);
      if (sort === "price-high") return Number(b.price) - Number(a.price);
      if (sort === "name") return String(a.name).localeCompare(String(b.name));
      return 0;
    });
  }, [category, products, query, sort]);

  const chooseCategory = (nextCategory) => {
    setCategory(nextCategory);
    if (nextCategory === "All") {
      setSearchParams({});
    } else {
      setSearchParams({ category: nextCategory });
    }
  };

  return (
    <main className="page-shell content-page products-page">
      <div className="page-title-row">
        <div>
          <p className="eyebrow">NexMart / New drop</p>
          <h1>Products</h1>
        </div>
        <p>{products.length} items in the collection</p>
      </div>
      <div className="catalog-controls">
        <label className="catalog-search">
          <Search size={17} />
          <span className="sr-only">Search products</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search products"
          />
        </label>
        <label className="catalog-sort">
          <SlidersHorizontal size={16} />
          <span>Sort</span>
          <select value={sort} onChange={(event) => setSort(event.target.value)}>
            <option value="featured">Featured</option>
            <option value="price-low">Price: low to high</option>
            <option value="price-high">Price: high to low</option>
            <option value="name">Name: A to Z</option>
          </select>
        </label>
      </div>
      <div className="collection-toolbar">
        <span>{visible.length} {visible.length === 1 ? "product" : "products"}</span>
        <div className="filter-list" aria-label="Filter by category">
          {categories.map((item) => (
            <button
              key={item}
              className={category === item ? "filter-active" : ""}
              type="button"
              onClick={() => chooseCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>
      </div>
      {loading ? (
        <div className="product-skeleton-grid" aria-label="Loading products">
          {Array.from({ length: 8 }, (_, index) => (
            <div className="product-skeleton" key={index}>
              <span className="skeleton-block skeleton-image" />
              <span className="skeleton-block skeleton-line" />
              <span className="skeleton-block skeleton-line short" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="catalog-error">
          <h2>Couldn’t load products</h2>
          <p>{error}</p>
          <button className="button button-dark" type="button" onClick={loadProducts}>Try again</button>
        </div>
      ) : visible.length ? (
        <>
          <div className="product-grid">
            {visible.map((product, index) => (
              <ProductCard key={product._id} product={product} index={index} />
            ))}
          </div>
        </>
      ) : (
        <div className="no-products"><span>No products found.</span></div>
      )}
    </main>
  );
}
