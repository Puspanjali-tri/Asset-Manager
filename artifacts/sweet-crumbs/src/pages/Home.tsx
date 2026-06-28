import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { motion, useInView } from "framer-motion";
import { ArrowDown, ArrowRight, Star, ChevronRight } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import {
  useListProducts,
  useListCategories,
  useListReviews,
  useGetStoreStats,
} from "@workspace/api-client-react";

// Animated counter
function AnimatedCounter({ target, suffix = "", prefix = "" }: { target: number; suffix?: string; prefix?: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true });

  useEffect(() => {
    if (!inView) return;
    const duration = 2000;
    const steps = 60;
    const increment = target / steps;
    let current = 0;
    const timer = setInterval(() => {
      current = Math.min(current + increment, target);
      setCount(Math.floor(current));
      if (current >= target) clearInterval(timer);
    }, duration / steps);
    return () => clearInterval(timer);
  }, [inView, target]);

  return (
    <div ref={ref} className="font-serif text-4xl md:text-5xl font-bold text-foreground">
      {prefix}{count.toLocaleString()}{suffix}
    </div>
  );
}

// Countdown timer
function CountdownTimer() {
  const getTimeLeft = () => {
    const end = new Date();
    end.setHours(end.getHours() + 47, end.getMinutes() + 23, 0);
    const diff = end.getTime() - Date.now();
    return {
      h: Math.floor(diff / 3600000),
      m: Math.floor((diff % 3600000) / 60000),
      s: Math.floor((diff % 60000) / 1000),
    };
  };
  const [time, setTime] = useState(getTimeLeft());
  useEffect(() => {
    const t = setInterval(() => setTime(getTimeLeft()), 1000);
    return () => clearInterval(t);
  }, []);
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    <div className="flex items-center gap-4" data-testid="countdown-timer">
      {[{ label: "Hours", val: time.h }, { label: "Mins", val: time.m }, { label: "Secs", val: time.s }].map((t) => (
        <div key={t.label} className="text-center">
          <div className="countdown-digit text-white">{pad(t.val)}</div>
          <div className="text-xs text-white/60 font-medium mt-1">{t.label}</div>
        </div>
      ))}
    </div>
  );
}

export default function Home() {
  const heroRef = useRef<HTMLElement>(null);
  const [heroLoaded, setHeroLoaded] = useState(false);

  const { data: allProducts } = useListProducts();
  const { data: categories } = useListCategories();
  const { data: reviews } = useListReviews({ limit: 8 });
  const { data: stats } = useGetStoreStats();

  const bestSellers = allProducts?.filter((p) => p.isBestSeller).slice(0, 4) || [];
  const featured = allProducts?.filter((p) => p.isFeatured).slice(0, 4) || [];

  useEffect(() => {
    const t = setTimeout(() => setHeroLoaded(true), 100);
    return () => clearTimeout(t);
  }, []);

  const trustBadges = [
    { icon: "⭐⭐⭐⭐⭐", text: "5.0 Rating" },
    { icon: "🎂", text: "5000+ Happy Customers" },
    { icon: "🌿", text: "Freshly Baked Daily" },
    { icon: "✨", text: "100% Premium Ingredients" },
  ];

  return (
    <div className="overflow-x-hidden">
      {/* HERO */}
      <section ref={heroRef} className="relative min-h-screen flex items-center pt-20 overflow-hidden grain-texture">
        {/* Background blobs */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="animate-blob absolute top-1/4 -left-32 w-96 h-96 rounded-full opacity-30" style={{ background: "radial-gradient(circle, hsl(20,45%,85%) 0%, transparent 70%)" }} />
          <div className="animate-blob absolute bottom-1/4 -right-32 w-80 h-80 rounded-full opacity-25" style={{ background: "radial-gradient(circle, hsl(15,47%,88%) 0%, transparent 70%)", animationDelay: "-4s" }} />
          <div className="animate-blob absolute top-1/2 left-1/2 w-64 h-64 rounded-full opacity-20" style={{ background: "radial-gradient(circle, hsl(30,40%,90%) 0%, transparent 70%)", animationDelay: "-8s" }} />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8 w-full">
          <div className="grid lg:grid-cols-5 gap-12 lg:gap-16 items-center min-h-[80vh]">
            {/* Left Content */}
            <div className="lg:col-span-2 space-y-8">
              <motion.div
                initial={{ opacity: 0 }}
                animate={heroLoaded ? { opacity: 1 } : {}}
                transition={{ duration: 0.4, delay: 0.1 }}
              >
                <span className="section-eyebrow">Luxury Cake Boutique</span>
              </motion.div>

              <div className="space-y-3">
                {["Crafted with Love,", "Designed for Every", "Celebration."].map((word, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 40 }}
                    animate={heroLoaded ? { opacity: 1, y: 0 } : {}}
                    transition={{ duration: 0.9, delay: 0.2 + i * 0.15, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl font-bold text-foreground leading-[1.1]">
                      {word}
                    </h1>
                  </motion.div>
                ))}
              </div>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={heroLoaded ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.8, delay: 0.7, ease: [0.16, 1, 0.3, 1] }}
                className="text-base text-muted-foreground font-light leading-relaxed max-w-sm"
              >
                Freshly baked luxury cakes made with premium ingredients and handcrafted by passionate pastry chefs.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={heroLoaded ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.8, delay: 0.9, ease: [0.16, 1, 0.3, 1] }}
                className="flex items-center gap-4 flex-wrap"
              >
                <Link href="/shop" data-testid="link-hero-cta">
                  <button className="magnetic-btn flex items-center gap-2 bg-foreground text-background px-7 py-3.5 rounded-full text-sm font-medium hover:bg-primary transition-colors duration-300 shadow-md">
                    Order Your Cake
                    <ArrowRight size={16} />
                  </button>
                </Link>
                <Link href="/shop" data-testid="link-hero-explore">
                  <button className="flex items-center gap-2 border border-border text-foreground px-7 py-3.5 rounded-full text-sm font-medium hover:bg-secondary transition-colors duration-300">
                    Explore Collection
                  </button>
                </Link>
              </motion.div>

              {/* Trust badges */}
              <div className="flex flex-wrap gap-3">
                {trustBadges.map((badge, i) => (
                  <motion.div
                    key={badge.text}
                    initial={{ opacity: 0, x: -16 }}
                    animate={heroLoaded ? { opacity: 1, x: 0 } : {}}
                    transition={{ duration: 0.6, delay: 1.1 + i * 0.1, ease: [0.16, 1, 0.3, 1] }}
                    className="flex items-center gap-1.5 bg-white/60 backdrop-blur-sm border border-white/80 px-3 py-1.5 rounded-full shadow-xs"
                    data-testid={`badge-trust-${i}`}
                  >
                    <span className="text-sm">{badge.icon}</span>
                    <span className="text-xs font-medium text-foreground/80">{badge.text}</span>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Right — hero image */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, x: 40 }}
              animate={heroLoaded ? { opacity: 1, scale: 1, x: 0 } : {}}
              transition={{ duration: 1.1, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-3 relative"
            >
              <div
                className="relative rounded-3xl overflow-hidden shadow-2xl animate-float"
                style={{
                  background: "linear-gradient(135deg, hsl(15,47%,93%) 0%, hsl(30,40%,88%) 100%)",
                  border: "1px solid rgba(255,255,255,0.6)",
                  height: "520px",
                }}
              >
                <img
                  src="https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=900&q=85"
                  alt="Luxury artisan cake"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?w=900&q=85";
                  }}
                />
                {/* Overlay gloss */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent pointer-events-none" />
                {/* Floating price tag */}
                <motion.div
                  className="absolute top-6 left-6 glass rounded-2xl px-4 py-3 shadow-lg"
                  animate={{ y: [0, -6, 0] }}
                  transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                >
                  <p className="text-xs text-muted-foreground font-medium">Starting from</p>
                  <p className="font-serif text-xl font-bold text-foreground">$58.99</p>
                </motion.div>
                {/* Rating badge */}
                <motion.div
                  className="absolute bottom-6 right-6 glass rounded-2xl px-4 py-3 shadow-lg flex items-center gap-2"
                  animate={{ y: [0, 6, 0] }}
                  transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                >
                  <Star size={16} className="fill-primary text-primary" />
                  <span className="font-serif font-bold text-foreground">5.0</span>
                  <span className="text-xs text-muted-foreground">Rating</span>
                </motion.div>
              </div>
            </motion.div>
          </div>

          {/* Scroll indicator */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={heroLoaded ? { opacity: 1 } : {}}
            transition={{ delay: 1.5, duration: 0.6 }}
            className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
          >
            <span className="text-xs text-muted-foreground tracking-widest uppercase font-medium">Scroll</span>
            <motion.div
              animate={{ y: [0, 8, 0] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
            >
              <ArrowDown size={16} className="text-muted-foreground" />
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* BEST SELLERS */}
      <section className="py-24 bg-background">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="text-center mb-16">
            <motion.span
              className="section-eyebrow"
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              Most Loved
            </motion.span>
            <motion.h2
              className="font-serif text-4xl md:text-5xl font-bold text-foreground mt-3"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            >
              Best Sellers
            </motion.h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {(bestSellers.length > 0 ? bestSellers : Array(4).fill(null)).map((product, i) =>
              product ? (
                <ProductCard key={product.id} product={product} index={i} />
              ) : (
                <div key={i} className="bg-secondary/50 rounded-2xl h-72 animate-pulse" />
              )
            )}
          </div>

          <div className="text-center mt-12">
            <Link href="/shop" data-testid="link-view-all-products">
              <button className="flex items-center gap-2 mx-auto border border-foreground/20 text-foreground px-8 py-3 rounded-full text-sm font-medium hover:bg-secondary transition-all duration-300">
                View All Products <ChevronRight size={16} />
              </button>
            </Link>
          </div>
        </div>
      </section>

      {/* SHOP BY CATEGORY */}
      <section className="py-24 bg-secondary/30">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="text-center mb-16">
            <motion.span className="section-eyebrow" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}>
              Browse Collection
            </motion.span>
            <motion.h2
              className="font-serif text-4xl md:text-5xl font-bold text-foreground mt-3"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            >
              Shop by Category
            </motion.h2>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {(categories && categories.length > 0 ? categories : Array(4).fill(null)).map((cat, i) =>
              cat ? (
                <motion.div
                  key={cat.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: i * 0.1, ease: [0.16, 1, 0.3, 1] }}
                  data-testid={`card-category-${cat.id}`}
                >
                  <Link href={`/shop?category=${cat.slug}`}>
                    <div className="group relative overflow-hidden rounded-2xl shadow-sm hover:shadow-md transition-all duration-500 cursor-pointer">
                      <div className="aspect-[3/4] relative">
                        <img
                          src={cat.imageUrl}
                          alt={cat.name}
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-108"
                          loading="lazy"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                        <div className="absolute inset-0 flex flex-col justify-end p-4">
                          <h3 className="font-serif text-lg font-bold text-white leading-tight">{cat.name}</h3>
                          <p className="text-xs text-white/70 mt-1">{cat.productCount} cakes</p>
                        </div>
                        <div className="absolute inset-0 bg-primary/20 opacity-0 group-hover:opacity-100 transition-opacity duration-400" />
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ) : (
                <div key={i} className="aspect-[3/4] bg-secondary/50 rounded-2xl animate-pulse" />
              )
            )}
          </div>
        </div>
      </section>

      {/* SPECIAL OFFER BANNER */}
      <section className="py-20 relative overflow-hidden" style={{ background: "linear-gradient(135deg, hsl(15,46%,13%) 0%, hsl(15,38%,26%) 100%)" }}>
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 right-0 w-96 h-96 rounded-full opacity-10" style={{ background: "radial-gradient(circle, hsl(20,45%,60%) 0%, transparent 70%)" }} />
          <div className="absolute bottom-0 left-0 w-64 h-64 rounded-full opacity-10" style={{ background: "radial-gradient(circle, hsl(15,47%,80%) 0%, transparent 70%)" }} />
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-8">
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="text-center md:text-left"
            >
              <span className="text-primary text-sm font-medium uppercase tracking-widest">Limited Time Offer</span>
              <h2 className="font-serif text-4xl md:text-6xl font-bold text-white mt-2 leading-tight">
                20% Off Your<br />First Order
              </h2>
              <p className="text-white/60 mt-4 max-w-md text-base">
                Use code <strong className="text-primary">SWEET20</strong> at checkout. Fresh luxury cakes, delivered to your door.
              </p>
              <Link href="/shop" data-testid="link-offer-cta">
                <button className="mt-6 magnetic-btn flex items-center gap-2 bg-primary text-white px-8 py-3.5 rounded-full text-sm font-medium hover:opacity-90 transition-opacity">
                  Claim Offer <ArrowRight size={16} />
                </button>
              </Link>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="text-center"
            >
              <p className="text-white/50 text-sm mb-4 uppercase tracking-widest">Offer Ends In</p>
              <CountdownTimer />
            </motion.div>
          </div>
        </div>
      </section>

      {/* FEATURED PRODUCTS */}
      <section className="py-24 bg-background">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex items-end justify-between mb-16">
            <div>
              <motion.span className="section-eyebrow" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}>
                Handpicked for You
              </motion.span>
              <motion.h2
                className="font-serif text-4xl md:text-5xl font-bold text-foreground mt-3"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              >
                Featured Cakes
              </motion.h2>
            </div>
            <Link href="/shop" data-testid="link-featured-all">
              <button className="hidden md:flex items-center gap-2 text-sm text-primary font-medium hover:text-accent transition-colors">
                See All <ChevronRight size={16} />
              </button>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {(featured.length > 0 ? featured : Array(4).fill(null)).map((product, i) =>
              product ? (
                <ProductCard key={product.id} product={product} index={i} />
              ) : (
                <div key={i} className="bg-secondary/50 rounded-2xl h-72 animate-pulse" />
              )
            )}
          </div>
        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section className="py-24 bg-secondary/20">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="text-center mb-16">
            <motion.span className="section-eyebrow" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}>
              Our Promise
            </motion.span>
            <motion.h2
              className="font-serif text-4xl md:text-5xl font-bold text-foreground mt-3"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            >
              Why Choose Sweet Crumbs
            </motion.h2>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { label: "Happy Customers", value: stats?.happyCustomers ?? 5247, suffix: "+" },
              { label: "Average Rating", value: stats?.averageRating ?? 5.0, suffix: "/5", isDecimal: true },
              { label: "Orders Delivered", value: stats?.totalOrders ?? 3842, suffix: "+" },
              { label: "Years of Excellence", value: stats?.yearsOfExperience ?? 8, suffix: "" },
            ].map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 32 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.7, delay: i * 0.12, ease: [0.16, 1, 0.3, 1] }}
                className="text-center"
                data-testid={`stat-${stat.label.toLowerCase().replace(/ /g, "-")}`}
              >
                <AnimatedCounter target={Math.floor(stat.value)} suffix={stat.suffix} />
                <p className="text-sm text-muted-foreground font-medium mt-2">{stat.label}</p>
              </motion.div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-16">
            {[
              { title: "Premium Ingredients", desc: "We source only the finest organic butter, fresh cream, single-origin chocolate, and seasonal fruits from trusted producers." },
              { title: "Handcrafted with Care", desc: "Each cake is individually crafted by our trained pastry chefs — never mass-produced, never a shortcut, always made with love." },
              { title: "Same-Day Delivery", desc: "Order by 10am for same-day delivery across the city. Our refrigerated vehicles ensure your cake arrives in perfect condition." },
            ].map((item, i) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.7, delay: i * 0.12, ease: [0.16, 1, 0.3, 1] }}
                className="bg-white rounded-2xl p-6 shadow-sm"
              >
                <div className="w-10 h-10 bg-secondary rounded-full flex items-center justify-center mb-4">
                  <Star size={18} className="fill-primary text-primary" />
                </div>
                <h3 className="font-serif text-xl font-bold text-foreground mb-2">{item.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="py-24 bg-background overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 mb-12">
          <div className="text-center">
            <motion.span className="section-eyebrow" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}>
              What Our Customers Say
            </motion.span>
            <motion.h2
              className="font-serif text-4xl md:text-5xl font-bold text-foreground mt-3"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            >
              Loved by Thousands
            </motion.h2>
          </div>
        </div>

        {reviews && reviews.length > 0 && (
          <div className="relative">
            <div className="flex overflow-hidden">
              <div
                className="carousel-track flex gap-6"
                style={{ width: `${reviews.length * 2 * (340 + 24)}px` }}
              >
                {[...reviews, ...reviews].map((review, i) => (
                  <div
                    key={`${review.id}-${i}`}
                    className="w-80 flex-shrink-0 bg-white rounded-2xl p-6 shadow-sm"
                    data-testid={`card-review-${review.id}`}
                  >
                    <div className="flex items-center gap-1 mb-3">
                      {[...Array(review.rating)].map((_, s) => (
                        <Star key={s} size={14} className="fill-primary text-primary" />
                      ))}
                    </div>
                    <p className="text-sm text-foreground/80 leading-relaxed mb-4 italic">"{review.comment}"</p>
                    <div className="flex items-center gap-3">
                      {review.avatarUrl && (
                        <img
                          src={review.avatarUrl}
                          alt={review.authorName}
                          className="w-9 h-9 rounded-full object-cover"
                        />
                      )}
                      <div>
                        <p className="text-sm font-semibold text-foreground">{review.authorName}</p>
                        <p className="text-xs text-muted-foreground">{new Date(review.createdAt).toLocaleDateString("en-US", { month: "short", year: "numeric" })}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* NEWSLETTER */}
      <section className="py-24" style={{ background: "linear-gradient(135deg, hsl(38,40%,97%) 0%, hsl(15,47%,95%) 100%)" }}>
        <div className="max-w-xl mx-auto px-6 text-center">
          <motion.span className="section-eyebrow" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}>
            Stay Sweet
          </motion.span>
          <motion.h2
            className="font-serif text-4xl font-bold text-foreground mt-3 mb-4"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          >
            Get Exclusive Offers
          </motion.h2>
          <motion.p
            className="text-muted-foreground mb-8 text-sm leading-relaxed"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.2 }}
          >
            Subscribe for seasonal menus, exclusive discounts, and behind-the-scenes baking stories.
          </motion.p>
          <motion.form
            onSubmit={(e) => e.preventDefault()}
            className="flex gap-3 max-w-md mx-auto"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
          >
            <input
              type="email"
              placeholder="Your email address"
              className="flex-1 px-5 py-3 rounded-full border border-border bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
              data-testid="input-newsletter-email"
            />
            <button
              type="submit"
              className="magnetic-btn bg-foreground text-background px-6 py-3 rounded-full text-sm font-medium hover:bg-primary transition-colors duration-300 whitespace-nowrap"
              data-testid="button-newsletter-subscribe"
            >
              Subscribe
            </button>
          </motion.form>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-foreground text-background py-16">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
            <div className="md:col-span-2">
              <h3 className="font-serif text-2xl font-bold mb-3">Sweet Crumbs</h3>
              <p className="text-background/50 text-sm leading-relaxed max-w-xs">
                Every Celebration Deserves Something Sweet. Handcrafted luxury cakes delivered with love.
              </p>
            </div>
            <div>
              <p className="text-sm font-semibold uppercase tracking-wider mb-4 text-background/70">Shop</p>
              <div className="flex flex-col gap-2">
                {["Best Sellers", "New Arrivals", "Wedding Cakes", "Custom Orders"].map((l) => (
                  <Link key={l} href="/shop">
                    <span className="text-sm text-background/50 hover:text-background transition-colors">{l}</span>
                  </Link>
                ))}
              </div>
            </div>
            <div>
              <p className="text-sm font-semibold uppercase tracking-wider mb-4 text-background/70">Help</p>
              <div className="flex flex-col gap-2">
                {["Delivery Info", "Returns", "FAQ", "Contact"].map((l) => (
                  <span key={l} className="text-sm text-background/50 hover:text-background transition-colors cursor-pointer">{l}</span>
                ))}
              </div>
            </div>
          </div>
          <div className="border-t border-background/10 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-background/40 text-xs">2024 Sweet Crumbs. All rights reserved.</p>
            <p className="text-background/40 text-xs">Made with love and the finest ingredients</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
