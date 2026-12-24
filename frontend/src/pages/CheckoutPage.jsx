import { useState } from "react";
import { Elements, PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import { ArrowLeft, ArrowRight, CreditCard, ShieldCheck } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useCart } from "../context/CartContext";
import { useToast } from "../context/ToastContext";
import { useAuth } from "../context/AuthContext";
import { productImage } from "../components/ProductCard";
import EmptyState from "../components/EmptyState";
import Loading from "../components/Loading";

const stripeKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY;
const stripeConfigured =
  typeof stripeKey === "string" &&
  stripeKey.startsWith("pk_") &&
  !stripeKey.includes("your_publishable_key");
const stripePromise = stripeConfigured ? loadStripe(stripeKey) : null;

function StripePaymentForm({ orderId }) {
  const stripe = useStripe();
  const elements = useElements();
  const [busy, setBusy] = useState(false);
  const { notify } = useToast();
  const submit = async (event) => {
    event.preventDefault();
    if (!stripe || !elements) return;
    setBusy(true);
    try {
      const { error: submitError } = await elements.submit();
      if (submitError) {
        notify(submitError.message || "Please check the card details.", "error");
        return;
      }
      const { error } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: `${window.location.origin}/orders/${orderId}?payment=success`,
        },
        redirect: "if_required",
      });
      if (error) {
        notify(error.message || "Payment could not be completed.", "error");
      } else {
        notify("Payment completed. Your order is being updated.");
        window.location.assign(`/orders/${orderId}?payment=success`);
      }
    } catch (error) {
      notify(error?.message || "Payment could not be completed.", "error");
    } finally {
      setBusy(false);
    }
  };
  return (
    <form className="stripe-form" onSubmit={submit}>
      <PaymentElement />
      <button className="button button-dark button-wide" disabled={!stripe || busy}>{busy ? "Confirming payment…" : "Pay securely"}<ShieldCheck size={16} /></button>
      <p className="secure-note">Your payment information is encrypted and secure.</p>
    </form>
  );
}

export default function CheckoutPage() {
  const { items, subtotal, shipping, total, clearCart } = useCart();
  const { user } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();
  const [address, setAddress] = useState({ address: "", city: "", postalCode: "", country: "" });
  const [paymentMethod, setPaymentMethod] = useState("COD");
  const [busy, setBusy] = useState(false);
  const [payment, setPayment] = useState(null);
  const stripeTheme = document.documentElement.dataset.theme === "dark" ? "night" : "stripe";

  const submit = async (event) => {
    event.preventDefault();
    if (!user) {
      navigate("/login", { state: { from: { pathname: "/checkout" } } });
      return;
    }
    if (paymentMethod === "Card" && (!stripeConfigured || !stripePromise)) {
      notify("Card payments are not configured. Please choose cash on delivery.", "error");
      return;
    }
    setBusy(true);
    try {
      const { data: created } = await api.post("/orders", {
        orderItems: items.map(({ product, quantity }) => ({ product: product._id, quantity })),
        shippingAddress: address,
        paymentMethod,
      });
      const order = created.data;
      if (paymentMethod === "COD") {
        clearCart();
        notify("Your order is in. Thank you!");
        navigate(`/orders/${order._id}`);
        return;
      }
      const { data: intent } = await api.post(`/orders/${order._id}/pay`);
      clearCart();
      setPayment({ clientSecret: intent.clientSecret, orderId: order._id });
      notify("Your order is ready. Complete payment securely below.");
    } catch (error) {
      const responseMessage = error.response?.data?.message;
      if (responseMessage) {
        notify(responseMessage, "error");
      } else if (error.request) {
        notify("Could not reach the payment service. Please try again.", "error");
      } else {
        notify(error.message || "We couldn’t place your order.", "error");
      }
    } finally { setBusy(false); }
  };

  if (!items.length && !payment) return <main className="page-shell content-page"><EmptyState title="Nothing to check out yet." message="Your bag is empty. Find something useful and lovely for the everyday." /></main>;

  return (
    <main className="page-shell content-page">
      <Link className="back-link" to="/cart"><ArrowLeft size={15} /> Back to your bag</Link>
      <div className="page-title-row"><div><p className="eyebrow">Almost yours</p><h1>Checkout</h1></div><p>A smooth, secure finish.</p></div>
      <div className="checkout-layout">
        <section className="checkout-form-card">
          <div className="checkout-step"><span>01</span><div><h2>Shipping address</h2><p>Where should we send your good things?</p></div></div>
          {payment ? (
            <>
              <div className="checkout-step payment-step"><span>02</span><div><h2>Payment details</h2><p>Enter your card details to complete your order.</p></div></div>
              <Elements stripe={stripePromise} options={{ clientSecret: payment.clientSecret, appearance: { theme: stripeTheme, variables: { colorPrimary: "#dfea50", colorBackground: stripeTheme === "night" ? "#1a1d18" : "#ffffff", colorText: stripeTheme === "night" ? "#f3f4ec" : "#11130f", colorDanger: "#b84d48", borderRadius: "4px", fontFamily: "DM Sans, Arial, sans-serif" } } }}>
                <StripePaymentForm orderId={payment.orderId} />
              </Elements>
            </>
          ) : (
            <form onSubmit={submit}>
              <div className="address-fields">
                <label className="field-wide">Street address<input autoComplete="street-address" value={address.address} onChange={(e) => setAddress({ ...address, address: e.target.value })} required /></label>
                <label>City<input autoComplete="address-level2" value={address.city} onChange={(e) => setAddress({ ...address, city: e.target.value })} required /></label>
                <label>Postal code<input autoComplete="postal-code" value={address.postalCode} onChange={(e) => setAddress({ ...address, postalCode: e.target.value })} required /></label>
                <label className="field-wide">Country<input autoComplete="country-name" value={address.country} onChange={(e) => setAddress({ ...address, country: e.target.value })} required /></label>
              </div>
              <div className="checkout-step payment-step"><span>02</span><div><h2>Payment method</h2><p>Choose what works best for you.</p></div></div>
              <div className="payment-options">
                <label className={`payment-option${paymentMethod === "COD" ? " payment-selected" : ""}`}>
                  <input type="radio" name="payment" value="COD" checked={paymentMethod === "COD"} onChange={() => setPaymentMethod("COD")} />
                  <span className="payment-icon">₹</span><span><strong>Cash on delivery</strong><small>Pay when your order arrives</small></span><span className="radio-dot" />
                </label>
                <label className={`payment-option${paymentMethod === "Card" ? " payment-selected" : ""}`}>
                  <input type="radio" name="payment" value="Card" checked={paymentMethod === "Card"} onChange={() => setPaymentMethod("Card")} />
                  <span className="payment-icon"><CreditCard size={19} /></span><span><strong>Credit or debit card</strong><small>Secure payment powered by Stripe</small></span><span className="radio-dot" />
                </label>
              </div>
              {paymentMethod === "Card" && !stripeKey && <p className="inline-notice">Add your Stripe publishable key to enable card checkout. Cash on delivery is available meanwhile.</p>}
              <button className="button button-dark button-wide checkout-submit" disabled={busy}>{busy ? "Placing your order…" : paymentMethod === "COD" ? "Place order" : "Continue to payment"}<ArrowRight size={16} /></button>
            </form>
          )}
        </section>
        <aside className="order-summary checkout-summary">
          <p className="summary-label">Just for you</p><h2>Your order</h2>
          <div className="mini-order-list">{items.map(({ product, quantity }, index) => <div className="mini-order-item" key={product._id}><img src={productImage(product, index)} alt="" /><span>{product.name}<small>Qty {quantity}</small></span><strong>${(product.price * quantity).toLocaleString("en-US", { minimumFractionDigits: 2 })}</strong></div>)}</div>
          <div className="summary-row"><span>Subtotal</span><span>${subtotal.toLocaleString("en-US", { minimumFractionDigits: 2 })}</span></div>
          <div className="summary-row"><span>Shipping</span><span>{shipping === 0 ? "Complimentary" : `$${shipping.toLocaleString("en-US", { minimumFractionDigits: 2 })}`}</span></div>
          <div className="summary-total"><span>Total</span><strong>${total.toLocaleString("en-US", { minimumFractionDigits: 2 })}</strong></div>
          <p className="secure-note"><ShieldCheck size={14} /> Your details are safe with us.</p>
        </aside>
      </div>
    </main>
  );
}
