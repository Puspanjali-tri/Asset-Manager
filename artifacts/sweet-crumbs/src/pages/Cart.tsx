import { useEffect } from "react";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Trash2, ShoppingBag, ArrowRight, ArrowLeft } from "lucide-react";
import { useApp } from "@/context/AppContext";
import {
  useGetCart,
  getGetCartQueryKey,
  useUpdateCartItem,
  useRemoveCartItem,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";

export default function Cart() {
  const { sessionId, setCartCount } = useApp();
  const queryClient = useQueryClient();

  const { data: cart, isLoading } = useGetCart(
    { sessionId },
    { query: { enabled: !!sessionId, queryKey: getGetCartQueryKey({ sessionId }) } }
  );
  const updateItem = useUpdateCartItem();
  const removeItem = useRemoveCartItem();

  useEffect(() => {
    if (cart) {
      setCartCount(cart.itemCount);
    }
  }, [cart, setCartCount]);

  const invalidateCart = () => {
    queryClient.invalidateQueries({ queryKey: getGetCartQueryKey({ sessionId }) });
  };

  const handleUpdateQty = (itemId: number, qty: number) => {
    if (qty < 1) {
      handleRemove(itemId);
      return;
    }
    updateItem.mutate({ itemId, data: { quantity: qty } }, { onSuccess: invalidateCart });
  };

  const handleRemove = (itemId: number) => {
    removeItem.mutate({ itemId }, { onSuccess: invalidateCart });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen pt-28 pb-20">
        <div className="max-w-4xl mx-auto px-6">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-24 bg-secondary/50 rounded-2xl animate-pulse mb-4" />
          ))}
        </div>
      </div>
    );
  }

  const items = cart?.items || [];
  const subtotal = cart?.subtotal || 0;
  const shipping = subtotal > 100 ? 0 : 12.99;
  const total = subtotal + shipping;

  return (
    <div className="min-h-screen pt-24 pb-20 bg-background">
      <div className="max-w-5xl mx-auto px-6 lg:px-8">
        <div className="flex items-center gap-4 mb-10">
          <Link href="/shop">
            <button className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors" data-testid="link-back-shop">
              <ArrowLeft size={16} />
              Continue Shopping
            </button>
          </Link>
          <h1 className="font-serif text-3xl font-bold text-foreground">Your Cart</h1>
        </div>

        {items.length === 0 ? (
          <div className="text-center py-24">
            <ShoppingBag size={48} className="text-muted-foreground/40 mx-auto mb-4" />
            <h2 className="font-serif text-2xl font-bold text-foreground/50 mb-2">Your cart is empty</h2>
            <p className="text-sm text-muted-foreground mb-8">Add some beautiful cakes to get started</p>
            <Link href="/shop" data-testid="link-shop-now">
              <button className="bg-foreground text-background px-8 py-3 rounded-full text-sm font-medium hover:bg-primary transition-colors">
                Shop Now
              </button>
            </Link>
          </div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Items */}
            <div className="lg:col-span-2 space-y-4">
              <AnimatePresence>
                {items.map((item) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -40 }}
                    transition={{ duration: 0.4 }}
                    className="bg-white rounded-2xl p-4 flex gap-4 shadow-sm"
                    data-testid={`cart-item-${item.id}`}
                  >
                    <img
                      src={item.product?.imageUrl}
                      alt={item.product?.name}
                      className="w-20 h-20 rounded-xl object-cover flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <Link href={`/product/${item.productId}`}>
                            <h3 className="font-serif font-semibold text-foreground hover:text-primary transition-colors">
                              {item.product?.name}
                            </h3>
                          </Link>
                          {item.flavor && <p className="text-xs text-muted-foreground mt-0.5">Flavor: {item.flavor}</p>}
                          {item.weight && <p className="text-xs text-muted-foreground">Weight: {item.weight}</p>}
                        </div>
                        <button
                          onClick={() => handleRemove(item.id)}
                          className="p-1.5 text-muted-foreground hover:text-red-500 transition-colors flex-shrink-0"
                          data-testid={`button-remove-${item.id}`}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                      <div className="flex items-center justify-between mt-3">
                        <div className="flex items-center border border-border rounded-full overflow-hidden">
                          <button
                            onClick={() => handleUpdateQty(item.id, item.quantity - 1)}
                            className="px-3 py-1 text-sm hover:bg-secondary transition-colors"
                            data-testid={`button-decrease-${item.id}`}
                          >
                            -
                          </button>
                          <span className="px-3 py-1 text-sm font-medium" data-testid={`text-qty-${item.id}`}>{item.quantity}</span>
                          <button
                            onClick={() => handleUpdateQty(item.id, item.quantity + 1)}
                            className="px-3 py-1 text-sm hover:bg-secondary transition-colors"
                            data-testid={`button-increase-${item.id}`}
                          >
                            +
                          </button>
                        </div>
                        <span className="font-serif font-bold text-foreground" data-testid={`text-item-price-${item.id}`}>
                          ${((item.product?.price || 0) * item.quantity).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            {/* Summary */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-2xl p-6 shadow-sm sticky top-28">
                <h2 className="font-serif text-xl font-bold text-foreground mb-6">Order Summary</h2>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span className="font-medium" data-testid="text-subtotal">${subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Shipping</span>
                    <span className="font-medium">{shipping === 0 ? "Free" : `$${shipping.toFixed(2)}`}</span>
                  </div>
                  {shipping > 0 && (
                    <p className="text-xs text-muted-foreground">Add ${(100 - subtotal).toFixed(2)} more for free shipping</p>
                  )}
                  <div className="border-t border-border pt-3 flex justify-between font-bold">
                    <span>Total</span>
                    <span className="font-serif text-xl" data-testid="text-total">${total.toFixed(2)}</span>
                  </div>
                </div>
                <Link href="/checkout" data-testid="link-checkout">
                  <button className="w-full mt-6 magnetic-btn flex items-center justify-center gap-2 bg-foreground text-background py-3.5 rounded-full text-sm font-medium hover:bg-primary transition-colors duration-300">
                    Proceed to Checkout <ArrowRight size={16} />
                  </button>
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
