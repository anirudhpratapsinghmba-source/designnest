"use client";

import { useMemo, useState, useEffect } from "react";
import {
  ArrowDownRight, ArrowRight, ArrowUpRight, Check, ChevronDown, Download,
  FileText, Heart, Instagram, Layers3, Menu, Play, Search, ShieldCheck,
  ShoppingBag, Sparkles, Star, WandSparkles, X, Zap
} from "lucide-react";

type Product = {
  id: number; title: string; category: string; price: number; oldPrice: number;
  tag: string; description: string; art: string; icon: string; rating: string;
};

const products: Product[] = [
  { id: 1, title: "The Creator Reel Vault", category: "Reel Bundles", price: 499, oldPrice: 999, tag: "BESTSELLER", description: "100 scroll-stopping reel concepts, hooks and ready-to-use editing assets.", art: "reel", icon: "▶", rating: "4.9" },
  { id: 2, title: "Instagram Brand Kit", category: "Canva Templates", price: 349, oldPrice: 699, tag: "POPULAR", description: "A cohesive visual identity with 40 editable posts, stories and covers.", art: "brand", icon: "✳", rating: "4.8" },
  { id: 3, title: "The AI Prompt Library", category: "ChatGPT Prompts", price: 299, oldPrice: 599, tag: "NEW", description: "Practical prompts for content, marketing, research and everyday work.", art: "prompt", icon: "✧", rating: "4.9" },
  { id: 4, title: "Social Media Launch Kit", category: "Social Media Kits", price: 799, oldPrice: 1499, tag: "VALUE PACK", description: "Plan, create and publish a month of polished social content.", art: "social", icon: "◈", rating: "4.7" },
  { id: 5, title: "Minimal Business Planner", category: "Planners & E-books", price: 249, oldPrice: 499, tag: "EDITOR'S PICK", description: "A clean digital planner to organise goals, projects and priorities.", art: "planner", icon: "▤", rating: "4.8" },
  { id: 6, title: "Reels Cover Studio", category: "Canva Templates", price: 199, oldPrice: 399, tag: "QUICK START", description: "60 modern reel covers to make your profile feel instantly curated.", art: "covers", icon: "▧", rating: "4.8" }
];

const categories = [
  { name: "Reel Bundles", count: "120+ assets", icon: Play, color: "lavender" },
  { name: "Canva Templates", count: "350+ designs", icon: Layers3, color: "peach" },
  { name: "ChatGPT Prompts", count: "80+ prompts", icon: WandSparkles, color: "mint" },
  { name: "Social Media Kits", count: "45+ kits", icon: Instagram, color: "blue" },
  { name: "Planners & E-books", count: "30+ guides", icon: FileText, color: "yellow" }
];

const money = (n: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

export default function Home() {
  const [active, setActive] = useState("All");
  const [search, setSearch] = useState("");
  const [liked, setLiked] = useState<number[]>(() => { try { return JSON.parse(localStorage.getItem("dn-liked") || "[]"); } catch { return []; } });
  const [cart, setCart] = useState<number[]>([]);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [notice, setNotice] = useState("");
  const [checkingOut, setCheckingOut] = useState(false);

  useEffect(() => { localStorage.setItem("dn-liked", JSON.stringify(liked)); localStorage.setItem("dn-cart", JSON.stringify(cart)); }, [liked, cart]);
  const filtered = useMemo(() => products.filter((p) =>
    (active === "All" || p.category === active) &&
    (p.title.toLowerCase().includes(search.toLowerCase()) || p.description.toLowerCase().includes(search.toLowerCase()))
  ), [active, search]);

  function addToCart(id: number) {
    setCart((current) => current.includes(id) ? current : [...current, id]);
    setNotice("Added to your bag");
    window.setTimeout(() => setNotice(""), 2200);
  }

  async function checkout() {
    if (!cart.length || checkingOut) return;
    const apiBase = (import.meta.env.VITE_PAYMENT_API_URL || "").replace(/\/$/, "");
    if (!apiBase) { setNotice("Checkout is not configured yet. Your bag is saved."); return; }
    setCheckingOut(true);
    setNotice("Preparing secure checkout...");
    try {
      const orderResponse = await fetch(`${apiBase}/create-order`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productIds: cart })
      });
      const order = await orderResponse.json();
      if (!orderResponse.ok) throw new Error(order.error || "Could not prepare checkout.");
      if (!window.Razorpay) {
        await new Promise<void>((resolve, reject) => {
          const existing = document.querySelector<HTMLScriptElement>('script[src="https://checkout.razorpay.com/v1/checkout.js"]');
          if (existing) {
            if (window.Razorpay) return resolve();
            existing.addEventListener("load", () => resolve(), { once: true });
            existing.addEventListener("error", () => reject(new Error("Payment gateway did not load.")), { once: true });
            return;
          }
          const script = document.createElement("script");
          script.src = "https://checkout.razorpay.com/v1/checkout.js";
          script.onload = () => resolve();
          script.onerror = () => reject(new Error("Payment gateway did not load."));
          document.body.appendChild(script);
        });
      }
      const RazorpayCheckout = window.Razorpay;
      if (!RazorpayCheckout) throw new Error("Payment gateway unavailable.");
      const popup = new RazorpayCheckout({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: "DesignNest",
        description: "Premium digital assets",
        order_id: order.orderId,
        theme: { color: "#29243d" },
        handler: async (payment: { razorpay_payment_id: string; razorpay_order_id: string; razorpay_signature: string }) => {
          try {
            const response = await fetch(`${apiBase}/verify-payment`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(payment)
            });
            const result = await response.json();
            if (!response.ok || !result.verified) throw new Error("Payment verification failed. Contact support before trying again.");
            setCart([]);
            setNotice("Payment verified! Your order has been received. Digital delivery is being set up.");
          } catch (error) {
            setNotice(error instanceof Error ? error.message : "Payment verification failed.");
          }
        },
        modal: { ondismiss: () => setNotice("Checkout closed. Your items are still in the bag.") }
      });
      popup.open();
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Checkout could not start.");
    } finally {
      setCheckingOut(false);
    }
  }

  return (
    <main>
      <div className="announcement"><Sparkles size={13} /> A little something for your next big idea <span>— Explore the collection <ArrowUpRight size={12} /></span></div>
      <header className="site-header">
        <a className="logo" href="#"><span className="logo-mark"><Layers3 size={20} /></span>designnest<span className="logo-dot">.</span></a>
        <nav className={mobileMenu ? "nav-links open" : "nav-links"}>
          <a href="#explore" onClick={() => setMobileMenu(false)}>Explore</a>
          <a href="#categories" onClick={() => setMobileMenu(false)}>Categories</a>
          <a href="#bestsellers" onClick={() => setMobileMenu(false)}>Best sellers</a>
          <a href="#about" onClick={() => setMobileMenu(false)}>Why DesignNest</a>
        </nav>
        <div className="header-actions">
          <label className="search-box"><Search size={16} /><input aria-label="Search products" placeholder="Search anything..." value={search} onChange={(e) => { setSearch(e.target.value); setActive("All"); }} /><kbd>⌘ K</kbd></label>
          <button className="icon-button bag-button" aria-label="Shopping bag" onClick={() => cart.length ? void checkout() : setNotice("Your bag is empty")}><ShoppingBag size={19} /><span>{cart.length}</span></button>
          <button className="menu-toggle" aria-label="Toggle menu" onClick={() => setMobileMenu(!mobileMenu)}>{mobileMenu ? <X /> : <Menu />}</button>
        </div>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-line" /> THE DIGITAL GOOD STUFF</div>
          <h1>Make room for<br />your <em>next big idea.</em></h1>
          <p className="hero-description">Thoughtfully crafted digital assets that help you create better, move faster and make things happen.</p>
          <div className="hero-actions"><a className="button button-dark" href="#explore">Explore the store <ArrowUpRight size={16} /></a><a className="text-link" href="#categories">Find your thing <ArrowDownRight size={16} /></a></div>
          <div className="hero-proof"><div className="avatar-stack"><span>✦</span><span>✳</span><span>◈</span><span>+</span></div><div><strong>Made for makers.</strong><small>Creators · Founders · Doers</small></div><div className="proof-divider" /><div className="rating"><Star size={13} fill="currentColor" /> 4.9/5 <small>creator-loved</small></div></div>
        </div>
        <div className="hero-art">
          <div className="art-glow" />
          <div className="floating-note note-one"><Sparkles size={15} /><span>Ideas, meet execution.</span></div>
          <div className="hero-board">
            <div className="board-top"><span>THE CREATOR EDIT</span><span>DN / 001</span></div>
            <div className="board-title">CREATE<br /><i>without</i><br />LIMITS<span>.</span></div>
            <div className="board-bottom"><span>YOUR NEXT CHAPTER STARTS HERE</span><span>✳</span></div>
            <div className="board-sticker">GOOD<br />IDEAS<br />LIVE HERE</div>
          </div>
          <div className="floating-card card-reel"><div className="mini-icon purple"><Play size={15} fill="currentColor" /></div><div><b>Reel bundles</b><small>Ready. Set. Create.</small></div><ArrowUpRight size={15} /></div>
          <div className="floating-card card-prompt"><div className="mini-icon green"><WandSparkles size={15} /></div><div><b>AI prompt packs</b><small>Work smarter, daily.</small></div><ArrowUpRight size={15} /></div>
          <div className="hero-scribble">a good place<br />to start <span>↗</span></div>
        </div>
      </section>

      <section className="ticker"><div className="ticker-track">{Array.from({ length: 2 }).map((_, i) => <div className="ticker-set" key={i}><span>LESS SCROLLING, MORE CREATING</span><i>✳</i><span>MADE FOR YOUR MOMENTUM</span><i>✳</i><span>GOOD TOOLS. BIG IDEAS.</span><i>✳</i></div>)}</div></section>

      <section className="section categories-section" id="categories">
        <div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> FIND YOUR STARTING POINT</div><h2>A collection for <em>every kind</em><br />of creative.</h2></div><p>Big idea or tiny side project, there's something here to help you bring it to life.</p></div>
        <div className="category-grid">{categories.map((c, i) => { const Icon = c.icon; return <button className="category-card" key={c.name} onClick={() => { setActive(c.name); document.getElementById("bestsellers")?.scrollIntoView({ behavior: "smooth" }); }}><span className={`category-icon ${c.color}`}><Icon size={22} /></span><span className="category-name">{c.name}</span><span className="category-count">{c.count}</span><ArrowUpRight className="category-arrow" size={17} /></button>; })}</div>
      </section>

      <section className="section products-section" id="explore">
        <div className="section-heading product-heading" id="bestsellers"><div><div className="eyebrow"><span className="eyebrow-line" /> THE GOOD STUFF</div><h2>Small tools.<br /><em>Big energy.</em></h2></div><a className="text-link" href="#explore" onClick={() => setActive("All")}>View all products <ArrowRight size={16} /></a></div>
        <div className="filter-row"><div className="filter-tabs">{["All", ...categories.map(c => c.name)].map((name) => <button key={name} className={active === name ? "filter-tab active" : "filter-tab"} onClick={() => setActive(name)}>{name}</button>)}</div><span className="result-count">{filtered.length} PRODUCTS</span></div>
        {filtered.length ? <div className="product-grid">{filtered.map((p) => <article className="product-card" key={p.id}>
          <div className={`product-art art-${p.art}`}><span className="product-tag">{p.tag}</span><button className={liked.includes(p.id) ? "wishlist liked" : "wishlist"} aria-label="Add to wishlist" onClick={() => setLiked(v => v.includes(p.id) ? v.filter(x => x !== p.id) : [...v, p.id])}><Heart size={17} fill={liked.includes(p.id) ? "currentColor" : "none"} /></button><div className="product-art-inner"><span className="art-symbol">{p.icon}</span><span className="art-kicker">DESIGNNEST / DIGITAL GOODS</span><strong>{p.title}</strong><span className="art-sub">{p.category.toUpperCase()}</span></div><span className="art-index">0{p.id} / 06</span></div>
          <div className="product-info"><div className="product-category">{p.category}<span><Star size={12} fill="currentColor" /> {p.rating}</span></div><h3>{p.title}</h3><p>{p.description}</p><div className="product-buy"><div><strong>{money(p.price)}</strong><del>{money(p.oldPrice)}</del></div><button className="add-button" onClick={() => addToCart(p.id)}>{cart.includes(p.id) ? <><Check size={15} /> Added</> : <>Add to bag <ArrowUpRight size={14} /></>}</button></div></div>
        </article>)}</div> : <div className="empty-state">No products match that search. Try another keyword.</div>}
      </section>

      <section className="manifesto" id="about"><div className="manifesto-shape">✳</div><div className="eyebrow"><span className="eyebrow-line" /> A BETTER WAY TO MAKE</div><h2>Your ideas deserve<br /> <em>good tools.</em></h2><p>Less starting from scratch. More making things you're proud of. Every DesignNest download is built to give your next idea a little more momentum.</p><div className="manifesto-points"><span><Zap size={16} /> Instant access</span><span><ShieldCheck size={16} /> Secure checkout</span><span><Download size={16} /> Digital downloads</span></div></section>

      <section className="newsletter"><div><div className="eyebrow"><span className="eyebrow-line" /> NOTES FROM THE NEST</div><h2>A little inspiration<br />in your <em>inbox.</em></h2></div><form onSubmit={(e) => { e.preventDefault(); setNotice("Thanks! Newsletter signup will be connected soon."); }}><input type="email" required placeholder="Your email address" aria-label="Your email address" /><button type="submit">Count me in <ArrowUpRight size={16} /></button><small>No noise. Just good ideas, occasionally.</small></form></section>

      <footer className="footer"><a className="logo" href="#"><span className="logo-mark"><Layers3 size={19} /></span>designnest<span className="logo-dot">.</span></a><span>Digital goods for people making things happen.</span><div><a href="#explore">Shop</a><a href="#categories">Categories</a><a href="mailto:hello@designnest.store">Contact</a></div><small>© 2026 DesignNest. Made for makers.</small></footer>
      {cart.length > 0 && <button type="button" className="checkout-floating" onClick={() => void checkout()} disabled={checkingOut}>{checkingOut ? "Preparing…" : `Checkout ${cart.length} item(s) · ${money(cart.reduce((sum, id) => sum + (products.find(p => p.id === id)?.price ?? 0), 0))}`}</button>}
      {notice && <div className="toast" role="status">{notice}<button aria-label="Dismiss" onClick={() => setNotice("")}><X size={15} /></button></div>}
    </main>
  );
}
