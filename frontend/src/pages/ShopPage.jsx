import { Link } from "react-router-dom";
import { ArrowRight, Sparkles } from "lucide-react";

export default function ShopPage() {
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
            Explore the collection <ArrowRight size={16} />
          </Link>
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

      <section className="newsletter page-shell">
        <div className="newsletter-symbol">N.</div>
        <p>The next move</p><h2>Drop in.<br /><em>Stand out.</em></h2>
        <span>Thank you for choosing NexMart for every step.</span>
      </section>
    </main>
  );
}
