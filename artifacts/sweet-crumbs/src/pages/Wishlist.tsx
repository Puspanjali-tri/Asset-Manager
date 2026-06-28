import { motion, AnimatePresence } from "framer-motion";
import { Heart, ShoppingBag } from "lucide-react";
import { Link } from "wouter";
import ProductCard from "@/components/ProductCard";
import { useApp } from "@/context/AppContext";
import { useGetWishlist, getGetWishlistQueryKey } from "@workspace/api-client-react";

export default function Wishlist() {
  const { sessionId } = useApp();
  const { data: items, isLoading } = useGetWishlist(
    { sessionId },
    { query: { enabled: !!sessionId, queryKey: getGetWishlistQueryKey({ sessionId }) } }
  );

  return (
    <div className="min-h-screen pt-24 pb-20 bg-background">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="text-center mb-12">
          <motion.span className="section-eyebrow" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            Saved Items
          </motion.span>
          <motion.h1
            className="font-serif text-4xl font-bold text-foreground mt-3"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          >
            Your Wishlist
          </motion.h1>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-secondary/50 rounded-2xl h-72 animate-pulse" />
            ))}
          </div>
        ) : !items || items.length === 0 ? (
          <div className="text-center py-24">
            <Heart size={48} className="text-muted-foreground/30 mx-auto mb-4" />
            <h2 className="font-serif text-2xl font-bold text-foreground/50 mb-2">Your wishlist is empty</h2>
            <p className="text-sm text-muted-foreground mb-8">Save your favourite cakes here</p>
            <Link href="/shop" data-testid="link-browse-cakes">
              <button className="bg-foreground text-background px-8 py-3 rounded-full text-sm font-medium hover:bg-primary transition-colors">
                Browse Cakes
              </button>
            </Link>
          </div>
        ) : (
          <AnimatePresence>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {items.filter((item) => !!item.product).map((item, i) => (
                <ProductCard key={item.id} product={{ ...item.product!, rating: item.product!.rating ?? 5, reviewCount: item.product!.reviewCount ?? 0 }} index={i} />
              ))}
            </div>
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
