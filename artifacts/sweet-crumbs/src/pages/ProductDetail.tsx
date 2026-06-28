import { useState } from "react";
import { useParams, Link } from "wouter";
import { motion } from "framer-motion";
import { ShoppingBag, Heart, ArrowLeft, Star, ChevronLeft, ChevronRight } from "lucide-react";
import StarRating from "@/components/StarRating";
import { useApp } from "@/context/AppContext";
import {
  useGetProduct,
  getGetProductQueryKey,
  useListReviews,
  useAddToCart,
  useAddToWishlist,
  useRemoveFromWishlist,
  useCreateReview,
  getListReviewsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const productId = parseInt(id, 10);
  const { sessionId, cartCount, setCartCount, toggleWishlist, isInWishlist } = useApp();
  const queryClient = useQueryClient();

  const { data: product, isLoading } = useGetProduct(productId ?? 0, {
    query: { enabled: !!productId, queryKey: getGetProductQueryKey(productId ?? 0) },
  });
  const { data: reviews } = useListReviews({ productId });

  const [selectedImg, setSelectedImg] = useState(0);
  const [selectedFlavor, setSelectedFlavor] = useState<string | null>(null);
  const [selectedWeight, setSelectedWeight] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  // Review form
  const [reviewAuthor, setReviewAuthor] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  const addToCart = useAddToCart();
  const addToWishlist = useAddToWishlist();
  const removeFromWishlist = useRemoveFromWishlist();
  const createReview = useCreateReview();
  const inWishlist = isInWishlist(productId);

  const handleAddToCart = () => {
    if (!product) return;
    addToCart.mutate(
      {
        data: {
          sessionId,
          productId: product.id,
          quantity,
          flavor: selectedFlavor,
          weight: selectedWeight,
        },
      },
      {
        onSuccess: () => {
          setAdded(true);
          setCartCount(cartCount + quantity);
          setTimeout(() => setAdded(false), 2000);
        },
      }
    );
  };

  const handleWishlist = () => {
    if (inWishlist) {
      removeFromWishlist.mutate({ id: productId });
    } else {
      addToWishlist.mutate({ data: { sessionId, productId } });
    }
    toggleWishlist(productId);
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewAuthor || !reviewComment) return;
    createReview.mutate(
      { data: { productId, authorName: reviewAuthor, rating: reviewRating, comment: reviewComment } },
      {
        onSuccess: () => {
          setReviewSubmitted(true);
          setReviewAuthor("");
          setReviewComment("");
          queryClient.invalidateQueries({ queryKey: getListReviewsQueryKey({ productId }) });
        },
      }
    );
  };

  if (isLoading) {
    return (
      <div className="min-h-screen pt-28 pb-20">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16">
            <div className="aspect-square bg-secondary/50 rounded-3xl animate-pulse" />
            <div className="space-y-4">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-8 bg-secondary/50 rounded-xl animate-pulse" style={{ width: `${70 + Math.random() * 30}%` }} />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen pt-28 flex items-center justify-center">
        <div className="text-center">
          <p className="font-serif text-2xl text-foreground/50">Cake not found</p>
          <Link href="/shop">
            <button className="mt-4 text-primary text-sm">Back to Shop</button>
          </Link>
        </div>
      </div>
    );
  }

  const images = [product.imageUrl, ...(product.images || [])].filter(Boolean).slice(0, 4);
  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : null;

  return (
    <div className="min-h-screen pt-24 pb-20 bg-background">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        {/* Breadcrumb */}
        <Link href="/shop">
          <button className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-8" data-testid="link-back-shop">
            <ArrowLeft size={16} />
            Back to Shop
          </button>
        </Link>

        <div className="grid lg:grid-cols-2 gap-16 mb-20">
          {/* Images */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="relative rounded-3xl overflow-hidden aspect-square bg-secondary/30 mb-4 shadow-md" data-testid="img-product-main">
              <img
                src={images[selectedImg] || product.imageUrl}
                alt={product.name}
                className="w-full h-full object-cover"
              />
              {images.length > 1 && (
                <>
                  <button
                    onClick={() => setSelectedImg(Math.max(0, selectedImg - 1))}
                    className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/80 backdrop-blur-sm rounded-full flex items-center justify-center shadow"
                    data-testid="button-prev-image"
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <button
                    onClick={() => setSelectedImg(Math.min(images.length - 1, selectedImg + 1))}
                    className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/80 backdrop-blur-sm rounded-full flex items-center justify-center shadow"
                    data-testid="button-next-image"
                  >
                    <ChevronRight size={18} />
                  </button>
                </>
              )}
              {product.badge && (
                <span className="absolute top-4 left-4 badge-luxury">{product.badge}</span>
              )}
              {discount && (
                <span className="absolute top-4 right-4 badge-luxury" style={{ background: "linear-gradient(135deg, #e74c3c, #c0392b)" }}>
                  {discount}% OFF
                </span>
              )}
            </div>
            {images.length > 1 && (
              <div className="flex gap-3">
                {images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setSelectedImg(i)}
                    data-testid={`button-thumbnail-${i}`}
                    className={`flex-1 aspect-square rounded-xl overflow-hidden border-2 transition-all ${
                      selectedImg === i ? "border-primary" : "border-transparent"
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </motion.div>

          {/* Info */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-6"
          >
            <div>
              <p className="section-eyebrow mb-2">{product.category}</p>
              <h1 className="font-serif text-4xl font-bold text-foreground leading-tight" data-testid="text-product-name">
                {product.name}
              </h1>
              <div className="flex items-center gap-3 mt-3">
                <StarRating rating={Math.round(product.rating ?? 5)} size={16} />
                <span className="text-sm text-muted-foreground">
                  {product.rating} ({product.reviewCount} reviews)
                </span>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <span className="font-serif text-4xl font-bold text-foreground" data-testid="text-product-price">
                ${product.price.toFixed(2)}
              </span>
              {product.originalPrice && (
                <span className="text-xl text-muted-foreground line-through">
                  ${product.originalPrice.toFixed(2)}
                </span>
              )}
            </div>

            <p className="text-muted-foreground leading-relaxed" data-testid="text-product-description">
              {product.description}
            </p>

            {/* Flavor selector */}
            {product.flavors && product.flavors.length > 0 && (
              <div>
                <p className="text-sm font-semibold text-foreground mb-3">Flavor</p>
                <div className="flex flex-wrap gap-2">
                  {product.flavors.map((flavor) => (
                    <button
                      key={flavor}
                      onClick={() => setSelectedFlavor(flavor)}
                      data-testid={`button-flavor-${flavor}`}
                      className={`px-4 py-2 rounded-full text-sm font-medium border transition-all duration-200 ${
                        selectedFlavor === flavor
                          ? "bg-foreground text-background border-foreground"
                          : "bg-white border-border text-foreground/70 hover:border-primary/50"
                      }`}
                    >
                      {flavor}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Weight selector */}
            {product.weights && product.weights.length > 0 && (
              <div>
                <p className="text-sm font-semibold text-foreground mb-3">Weight</p>
                <div className="flex flex-wrap gap-2">
                  {product.weights.map((weight) => (
                    <button
                      key={weight}
                      onClick={() => setSelectedWeight(weight)}
                      data-testid={`button-weight-${weight}`}
                      className={`px-4 py-2 rounded-full text-sm font-medium border transition-all duration-200 ${
                        selectedWeight === weight
                          ? "bg-foreground text-background border-foreground"
                          : "bg-white border-border text-foreground/70 hover:border-primary/50"
                      }`}
                    >
                      {weight}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity */}
            <div className="flex items-center gap-4">
              <p className="text-sm font-semibold text-foreground">Quantity</p>
              <div className="flex items-center border border-border rounded-full overflow-hidden">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="px-4 py-2 text-foreground hover:bg-secondary transition-colors"
                  data-testid="button-quantity-minus"
                >
                  -
                </button>
                <span className="px-4 py-2 text-sm font-medium" data-testid="text-quantity">{quantity}</span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="px-4 py-2 text-foreground hover:bg-secondary transition-colors"
                  data-testid="button-quantity-plus"
                >
                  +
                </button>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              <button
                onClick={handleAddToCart}
                disabled={addToCart.isPending}
                className="flex-1 magnetic-btn flex items-center justify-center gap-2 bg-foreground text-background py-3.5 rounded-full text-sm font-medium hover:bg-primary transition-colors duration-300"
                data-testid="button-add-to-cart"
              >
                <ShoppingBag size={18} />
                {added ? "Added to Cart!" : addToCart.isPending ? "Adding..." : "Add to Cart"}
              </button>
              <button
                onClick={handleWishlist}
                className={`w-12 h-12 rounded-full border flex items-center justify-center transition-all ${
                  inWishlist ? "bg-secondary border-primary" : "border-border hover:border-primary/50"
                }`}
                data-testid="button-wishlist"
              >
                <Heart size={18} className={inWishlist ? "fill-primary text-primary" : "text-foreground/60"} />
              </button>
            </div>

            {/* Link to checkout */}
            <Link href="/checkout">
              <button className="w-full border border-foreground/20 text-foreground py-3.5 rounded-full text-sm font-medium hover:bg-secondary transition-colors duration-200" data-testid="button-checkout-direct">
                Buy Now
              </button>
            </Link>
          </motion.div>
        </div>

        {/* Reviews */}
        <div className="mt-20">
          <h2 className="font-serif text-3xl font-bold text-foreground mb-8">Customer Reviews</h2>

          {reviews && reviews.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
              {reviews.map((review) => (
                <div key={review.id} className="bg-white rounded-2xl p-6 shadow-sm" data-testid={`review-${review.id}`}>
                  <div className="flex items-center gap-3 mb-3">
                    {review.avatarUrl && (
                      <img src={review.avatarUrl} alt={review.authorName} className="w-10 h-10 rounded-full object-cover" />
                    )}
                    <div>
                      <p className="font-semibold text-sm text-foreground">{review.authorName}</p>
                      <p className="text-xs text-muted-foreground">{new Date(review.createdAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <StarRating rating={review.rating} size={14} />
                  <p className="text-sm text-foreground/80 mt-3 leading-relaxed italic">"{review.comment}"</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground mb-8">No reviews yet. Be the first to review!</p>
          )}

          {/* Review form */}
          {!reviewSubmitted ? (
            <form onSubmit={handleReviewSubmit} className="bg-white rounded-2xl p-6 shadow-sm max-w-lg">
              <h3 className="font-serif text-xl font-bold text-foreground mb-4">Write a Review</h3>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-foreground mb-1 block">Your Name</label>
                  <input
                    type="text"
                    value={reviewAuthor}
                    onChange={(e) => setReviewAuthor(e.target.value)}
                    className="w-full px-4 py-2.5 border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                    placeholder="e.g., Sophie M."
                    data-testid="input-review-name"
                    required
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">Rating</label>
                  <StarRating rating={reviewRating} size={24} interactive onChange={setReviewRating} />
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground mb-1 block">Your Review</label>
                  <textarea
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    rows={4}
                    className="w-full px-4 py-2.5 border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none"
                    placeholder="Tell us about your experience..."
                    data-testid="input-review-comment"
                    required
                  />
                </div>
                <button
                  type="submit"
                  disabled={createReview.isPending}
                  className="w-full bg-foreground text-background py-3 rounded-full text-sm font-medium hover:bg-primary transition-colors"
                  data-testid="button-submit-review"
                >
                  {createReview.isPending ? "Submitting..." : "Submit Review"}
                </button>
              </div>
            </form>
          ) : (
            <div className="bg-secondary/50 rounded-2xl p-6 max-w-lg text-center">
              <Star size={32} className="fill-primary text-primary mx-auto mb-2" />
              <p className="font-serif text-lg font-bold text-foreground">Thank you for your review!</p>
              <p className="text-sm text-muted-foreground mt-1">Your feedback helps us improve.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
