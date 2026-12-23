import { useState } from "react";
import { ArrowLeft, ArrowRight, UserRoundPlus } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

export default function RegisterPage() {
  const { register } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [busy, setBusy] = useState(false);
  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    try {
      await register(form);
      notify("Your account is ready. Welcome to NexMart Store.");
      navigate("/");
    } catch (error) {
      notify(error.response?.data?.message || "We couldn’t create your account.", "error");
    } finally { setBusy(false); }
  };
  return (
    <main className="auth-page page-shell">
      <Link className="back-link" to="/"><ArrowLeft size={15} /> Back to the shop</Link>
      <div className="auth-card">
        <div className="auth-mark"><UserRoundPlus size={20} /></div>
        <p className="eyebrow">Make yourself at home</p><h1>Create account</h1>
        <p className="auth-subtitle">Keep track of orders and the good things you find.</p>
        <form onSubmit={submit} className="form-stack">
          <label>Your name<input type="text" autoComplete="name" minLength="2" maxLength="100" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></label>
          <label>Email address<input type="email" autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></label>
          <label>Password<input type="password" autoComplete="new-password" minLength="8" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required /></label>
          <button className="button button-dark button-wide" disabled={busy}>{busy ? "Creating account…" : "Create account"}<ArrowRight size={16} /></button>
        </form>
        <p className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></p>
      </div>
    </main>
  );
}
