import { useCallback, useEffect, useState } from "react";
import { ImagePlus, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import api from "../api/axios";
import Loading from "../components/Loading";
import { useToast } from "../context/ToastContext";

const emptyForm = { name: "", description: "", price: "", stock: "", category: "" };

export default function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [busy, setBusy] = useState(false);
  const { notify } = useToast();
  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/products", { params: { limit: 50 } });
      setProducts(data.data || []);
    } catch (error) {
      notify(error.response?.data?.message || "Couldn’t load products.", "error");
    } finally { setLoading(false); }
  }, [notify]);
  useEffect(() => { load(); }, [load]);
  const openNew = () => { setEditing(null); setForm(emptyForm); setModal(true); };
  const openEdit = (product) => { setEditing(product); setForm({ name: product.name, description: product.description, price: product.price, stock: product.stock, category: product.category }); setModal(true); };
  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    const payload = { ...form, price: Number(form.price), stock: Number(form.stock) };
    try {
      if (editing) {
        await api.patch(`/products/${editing._id}`, payload);
        notify("Product updated.");
      } else {
        await api.post("/products", payload);
        notify("Product created.");
      }
      setModal(false);
      await load();
    } catch (error) {
      notify(error.response?.data?.message || "Couldn’t save product.", "error");
    } finally { setBusy(false); }
  };
  const remove = async (product) => {
    if (!window.confirm(`Delete “${product.name}”? This can’t be undone.`)) return;
    try {
      await api.delete(`/products/${product._id}`);
      setProducts((current) => current.filter((item) => item._id !== product._id));
      notify("Product deleted.");
    } catch (error) {
      notify(error.response?.data?.message || "Couldn’t delete product.", "error");
    }
  };
  const visible = products.filter((product) => `${product.name} ${product.category}`.toLowerCase().includes(query.toLowerCase()));
  return (
    <main className="admin-page">
      <div className="admin-heading"><div><p className="eyebrow">The things you sell</p><h1>Products</h1><p>Carefully curated, carefully managed.</p></div><button className="button button-dark" onClick={openNew}><Plus size={16} /> Add product</button></div>
      <div className="product-admin-toolbar"><label className="search-field"><Search size={16} /><input placeholder="Search products…" value={query} onChange={(e) => setQuery(e.target.value)} /></label><span>{products.length} products</span></div>
      <div className="admin-table-wrap">
        {loading ? <Loading label="Loading products" /> : visible.length ? <table className="admin-table product-admin-table"><thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Actions</th></tr></thead><tbody>
          {visible.map((product) => <tr key={product._id}><td><div className="table-product"><span><ImagePlus size={16} /></span><div><strong>{product.name}</strong><small>{product.description}</small></div></div></td><td>{product.category}</td><td><strong>${Number(product.price).toLocaleString("en-US", { minimumFractionDigits: 2 })}</strong></td><td><span className={`inventory-indicator${product.stock < 1 ? " inventory-empty" : product.stock < 5 ? " inventory-low" : ""}`} />{product.stock} in stock</td><td><div className="table-actions"><button onClick={() => openEdit(product)} aria-label={`Edit ${product.name}`}><Pencil size={15} /></button><button onClick={() => remove(product)} aria-label={`Delete ${product.name}`}><Trash2 size={15} /></button></div></td></tr>)}
        </tbody></table> : <div className="admin-empty"><Search size={22} /><strong>No products found</strong><span>Try a different search.</span></div>}
      </div>
      {modal && <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) setModal(false); }}><div className="product-modal" role="dialog" aria-modal="true" aria-labelledby="product-modal-title">
        <div className="modal-heading"><div><p className="eyebrow">{editing ? "Make it just right" : "Add to the collection"}</p><h2 id="product-modal-title">{editing ? "Edit product" : "New product"}</h2></div><button onClick={() => setModal(false)} aria-label="Close"><X size={20} /></button></div>
        <form className="form-stack" onSubmit={submit}><label>Product name<input minLength="2" maxLength="100" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></label><label>Category<input minLength="2" maxLength="50" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} required /></label><label>Description<textarea minLength="5" maxLength="500" rows="3" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required /></label><div className="form-row"><label>Price<input type="number" min="0" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required /></label><label>Stock<input type="number" min="0" step="1" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} required /></label></div><p className="form-hint">Product imagery is selected automatically in the storefront; the backend product schema doesn’t currently include an image field.</p><div className="modal-actions"><button type="button" className="button button-outline" onClick={() => setModal(false)}>Cancel</button><button className="button button-dark" disabled={busy}>{busy ? "Saving…" : editing ? "Save changes" : "Create product"}<Plus size={15} /></button></div></form>
      </div></div>}
    </main>
  );
}
