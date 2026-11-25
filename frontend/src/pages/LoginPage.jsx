import { useState } from "react";
import { ArrowLeft, ArrowRight, LockKeyhole } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

export default function LoginPage() {
  const { login } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [busy, setBusy] = useState(false);
  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    try {
      await login(form);
      notify("Welcome back.");
      navigate(location.state?.from?.pathname || "/", { replace: true });
    } catch (error) {
      notify(error.response?.data?.message || "We couldn’t sign you in. Check your details and try again.", "error");
    } finally { setBusy(false); }
  };
  return (
    <main className="auth-page page-shell">
      <Link className="back-link" to="/"><ArrowLeft size={15} /> Back to the shop</Link>
      <div className="auth-card">
        <div className="auth-mark"><LockKeyhole size={20} /></div>
        <p className="eyebrow">Good to have you back</p><h1>Sign in</h1>
        <p className="auth-subtitle">Your considered collection is right where you left it.</p>
        <form onSubmit={submit} className="form-stack">
          <label>Email address<input type="email" autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></label>
          <label>Password<input type="password" autoComplete="current-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required /></label>
          <button className="button button-dark button-wide" disabled={busy}>{busy ? "Signing in…" : "Sign in"}<ArrowRight size={16} /></button>
        </form>
        <p className="auth-switch">New around here? <Link to="/register">Create an account</Link></p>
      </div>
    </main>
  );
}
