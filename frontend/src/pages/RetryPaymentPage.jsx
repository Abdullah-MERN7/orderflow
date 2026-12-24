import { Elements, PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import { useState } from "react";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { useToast } from "../context/ToastContext";

const stripeKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY;
const stripeConfigured =
  typeof stripeKey === "string" &&
  stripeKey.startsWith("pk_") &&
  !stripeKey.includes("your_publishable_key");
const stripePromise = stripeConfigured ? loadStripe(stripeKey) : null;

function RetryForm({ orderId }) {
  const stripe = useStripe();
  const elements = useElements();
  const { notify } = useToast();
  const [busy, setBusy] = useState(false);
  const [search] = useSearchParams();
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
        confirmParams: { return_url: `${window.location.origin}/orders/${orderId}?payment=success` },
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
  return <form className="stripe-form" onSubmit={submit}><PaymentElement /><button className="button button-dark button-wide" disabled={!stripe || busy}>{busy ? "Confirming…" : "Pay securely"}<ShieldCheck size={16} /></button><input type="hidden" value={search.get("clientSecret") || ""} readOnly /></form>;
}

export default function RetryPaymentPage() {
  const { id } = useParams();
  const [search] = useSearchParams();
  const clientSecret = search.get("clientSecret");
  const stripeTheme = document.documentElement.dataset.theme === "dark" ? "night" : "stripe";
  if (!clientSecret || !stripePromise) return <main className="page-shell content-page"><div className="error-card"><h2>Payment session unavailable.</h2><Link className="text-link" to={`/orders/${id}`}>Return to your order</Link></div></main>;
  return <main className="page-shell content-page"><Link className="back-link" to={`/orders/${id}`}><ArrowLeft size={15} /> Back to your order</Link><section className="retry-card"><p className="eyebrow">Complete your order</p><h1>Retry payment</h1><p>Enter your card details to securely finish your payment.</p><Elements stripe={stripePromise} options={{ clientSecret, appearance: { theme: stripeTheme, variables: { colorPrimary: "#dfea50", colorBackground: stripeTheme === "night" ? "#1a1d18" : "#ffffff", colorText: stripeTheme === "night" ? "#f3f4ec" : "#11130f", colorDanger: "#b84d48", borderRadius: "4px", fontFamily: "DM Sans, Arial, sans-serif" } } }}><RetryForm orderId={id} /></Elements></section></main>;
}
