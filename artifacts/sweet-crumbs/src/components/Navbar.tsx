import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { ShoppingBag, Heart, Menu, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useApp } from "@/context/AppContext";

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { cartCount, wishlistIds } = useApp();
  const [location] = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const links = [
    { href: "/", label: "Home" },
    { href: "/shop", label: "Shop" },
    { href: "/shop?category=wedding", label: "Wedding" },
    { href: "/shop?category=celebration", label: "Celebration" },
  ];

  return (
    <motion.nav
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      className="fixed top-0 left-0 right-0 z-50 transition-all duration-500"
      style={{
        background: scrolled ? "rgba(255,255,255,0.92)" : "transparent",
        backdropFilter: scrolled ? "blur(20px)" : "none",
        boxShadow: scrolled ? "0 2px 20px rgba(44,24,16,0.08)" : "none",
      }}
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link href="/" data-testid="link-logo">
            <span className="font-serif text-2xl font-bold text-foreground tracking-tight hover:text-primary transition-colors duration-300">
              Sweet Crumbs
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-8">
            {links.map((l) => (
              <Link key={l.label} href={l.href} data-testid={`link-nav-${l.label.toLowerCase()}`}>
                <span
                  className="relative text-sm font-medium text-foreground/70 hover:text-foreground transition-colors duration-300 group"
                >
                  {l.label}
                  <span className="absolute -bottom-1 left-0 w-0 h-px bg-primary transition-all duration-300 group-hover:w-full" />
                </span>
              </Link>
            ))}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-4">
            <Link href="/wishlist" data-testid="link-wishlist">
              <div className="relative p-2 hover:bg-secondary rounded-full transition-colors duration-200">
                <Heart size={20} className="text-foreground/70 hover:text-primary transition-colors" />
                {wishlistIds.size > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-primary text-white text-xs flex items-center justify-center rounded-full font-semibold">
                    {wishlistIds.size}
                  </span>
                )}
              </div>
            </Link>
            <Link href="/cart" data-testid="link-cart">
              <div className="relative p-2 hover:bg-secondary rounded-full transition-colors duration-200">
                <ShoppingBag size={20} className="text-foreground/70 hover:text-primary transition-colors" />
                {cartCount > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-primary text-white text-xs flex items-center justify-center rounded-full font-semibold">
                    {cartCount}
                  </span>
                )}
              </div>
            </Link>
            <Link href="/shop" data-testid="link-order-now">
              <button className="hidden md:flex magnetic-btn items-center gap-2 bg-foreground text-background px-5 py-2.5 rounded-full text-sm font-medium hover:bg-primary transition-colors duration-300">
                Order Now
              </button>
            </Link>
            <button
              className="md:hidden p-2"
              onClick={() => setMenuOpen(!menuOpen)}
              data-testid="button-menu-toggle"
            >
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white border-t border-border"
          >
            <div className="px-6 py-4 flex flex-col gap-4">
              {links.map((l) => (
                <Link key={l.label} href={l.href}>
                  <span
                    className="block text-base font-medium text-foreground py-2"
                    onClick={() => setMenuOpen(false)}
                  >
                    {l.label}
                  </span>
                </Link>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}
