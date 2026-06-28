import { useState } from "react";
import { Link } from "wouter";
import { Heart, ShoppingBag, Star } from "lucide-react";
import { motion } from "framer-motion";
import { useApp } from "@/context/AppContext";
import { useAddToCart, useAddToWishlist, useRemoveFromWishlist } from "@workspace/api-client-react";

interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  originalPrice?: number | null;
  imageUrl: string;
  rating: number;
  reviewCount: number;
  badge?: string | null;
  isBestSeller?: boolean;
  isNew?: boolean;
}

interface ProductCardProps {
  product: Product;
  index?: number;
}

export default function ProductCard({ product, index = 0 }: ProductCardProps) {
  const { sessionId, cartCount, setCartCount, toggleWishlist, isInWishlist } = useApp();
  const [added, setAdded] = useState(false);
  const addToCart = useAddToCart();
  const addToWishlist = useAddToWishlist();
  const removeFromWishlist = useRemoveFromWishlist();
  const inWishlist = isInWishlist(product.id);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart.mutate(
      { data: { sessionId, productId: product.id, quantity: 1 } },
      {
        onSuccess: () => {
          setAdded(true);
          setCartCount(cartCount + 1);
          setTimeout(() => setAdded(false), 2000);
        },
      }
    );
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (inWishlist) {
      removeFromWishlist.mutate({ id: product.id });
    } else {
      addToWishlist.mutate({ data: { sessionId, productId: product.id } });
    }
    toggleWishlist(product.id);
  };

  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6, delay: index * 0.1, ease: [0.16, 1, 0.3, 1] }}
      className="luxury-card group relative"
      data-testid={`card-product-${product.id}`}
    >
      <Link href={`/product/${product.id}`}>
        <div className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-shadow duration-500">
          {/* Image */}
          <div className="product-img-wrap relative h-56 bg-secondary">
            <img
              src={product.imageUrl}
              alt={product.name}
              className="w-full h-full object-cover"
              loading="lazy"
            />
            {/* Badges */}
            <div className="absolute top-3 left-3 flex flex-col gap-1.5">
              {product.badge && (
                <span className="badge-luxury">{product.badge}</span>
              )}
              {discount && (
                <span className="badge-luxury bg-red-500">{discount}% OFF</span>
              )}
            </div>
            {/* Wishlist */}
            <button
              onClick={handleWishlist}
              data-testid={`button-wishlist-${product.id}`}
              className="absolute top-3 right-3 w-9 h-9 bg-white/80 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white transition-colors shadow-sm"
            >
              <Heart
                size={16}
                className={inWishlist ? "fill-primary text-primary" : "text-foreground/60"}
              />
            </button>
            {/* Quick Add overlay */}
            <div className="absolute inset-x-0 bottom-0 translate-y-full group-hover:translate-y-0 transition-transform duration-400 p-3">
              <button
                onClick={handleAddToCart}
                data-testid={`button-add-cart-${product.id}`}
                className="w-full flex items-center justify-center gap-2 bg-foreground text-background py-2.5 rounded-xl text-sm font-medium hover:bg-primary transition-colors duration-200"
              >
                <ShoppingBag size={15} />
                {added ? "Added!" : "Add to Cart"}
              </button>
            </div>
          </div>

          {/* Info */}
          <div className="p-4">
            <p className="text-xs text-muted-foreground font-medium mb-1 uppercase tracking-wider">
              {product.isBestSeller ? "Best Seller" : product.isNew ? "New Arrival" : "Premium Cake"}
            </p>
            <h3 className="font-serif text-lg font-semibold text-foreground leading-tight mb-1">
              {product.name}
            </h3>
            <div className="flex items-center gap-1 mb-3">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  size={12}
                  className={i < Math.round(product.rating) ? "fill-primary text-primary" : "text-gray-200 fill-gray-200"}
                />
              ))}
              <span className="text-xs text-muted-foreground ml-1">({product.reviewCount})</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="font-serif text-xl font-bold text-foreground">
                  ${product.price.toFixed(2)}
                </span>
                {product.originalPrice && (
                  <span className="text-sm text-muted-foreground line-through">
                    ${product.originalPrice.toFixed(2)}
                  </span>
                )}
              </div>
              <button
                onClick={handleAddToCart}
                data-testid={`button-add-cart-mobile-${product.id}`}
                className="md:hidden w-9 h-9 bg-primary text-white rounded-full flex items-center justify-center hover:bg-accent transition-colors"
              >
                <ShoppingBag size={15} />
              </button>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
