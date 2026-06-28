import { useState } from "react";
import { Link, useLocation } from "wouter";
import { motion } from "framer-motion";
import { CheckCircle, ArrowLeft } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { useGetCart, getGetCartQueryKey, useCreateOrder } from "@workspace/api-client-react";

export default function Checkout() {
  const { sessionId, setCartCount } = useApp();
  const [, setLocation] = useLocation();
  const [ordered, setOrdered] = useState(false);

  const { data: cart } = useGetCart(
    { sessionId },
    { query: { enabled: !!sessionId, queryKey: getGetCartQueryKey({ sessionId }) } }
  );
  const createOrder = useCreateOrder();

  const [form, setForm] = useState({
    customerName: "",
    customerEmail: "",
    customerPhone: "",
    deliveryAddress: "",
    deliveryDate: "",
    specialInstructions: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createOrder.mutate(
      { data: { ...form, sessionId } },
      {
        onSuccess: () => {
          setCartCount(0);
          setOrdered(true);
        },
      }
    );
  };

  const subtotal = cart?.subtotal || 0;
  const shipping = subtotal > 100 ? 0 : 12.99;
  const total = subtotal + shipping;

  if (ordered) {
    return (
      <div className="min-h-screen pt-24 pb-20 flex items-center justify-center bg-background">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="text-center max-w-md px-6"
          data-testid="order-success"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.5, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          >
            <CheckCircle size={64} className="text-primary mx-auto mb-6" />
          </motion.div>
          <h1 className="font-serif text-4xl font-bold text-foreground mb-4">Order Placed!</h1>
          <p className="text-muted-foreground leading-relaxed mb-8">
            Thank you for your order, {form.customerName}. Your beautiful cake will be delivered on{" "}
            {new Date(form.deliveryDate).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}.
          </p>
          <Link href="/" data-testid="link-back-home">
            <button className="bg-foreground text-background px-8 py-3.5 rounded-full text-sm font-medium hover:bg-primary transition-colors">
              Back to Home
            </button>
          </Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-20 bg-background">
      <div className="max-w-5xl mx-auto px-6 lg:px-8">
        <div className="flex items-center gap-4 mb-10">
          <Link href="/cart">
            <button className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors" data-testid="link-back-cart">
              <ArrowLeft size={16} />
              Back to Cart
            </button>
          </Link>
          <h1 className="font-serif text-3xl font-bold text-foreground">Checkout</h1>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Form */}
          <form onSubmit={handleSubmit} className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <h2 className="font-serif text-xl font-bold text-foreground mb-6">Delivery Details</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-foreground mb-1 block">Full Name *</label>
                  <input
                    name="customerName"
                    value={form.customerName}
                    onChange={handleChange}
                    required
                    placeholder="Your name"
                    className="w-full px-4 py-2.5 border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                    data-testid="input-name"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground mb-1 block">Email *</label>
                  <input
                    name="customerEmail"
                    type="email"
                    value={form.customerEmail}
                    onChange={handleChange}
                    required
                    placeholder="you@example.com"
                    className="w-full px-4 py-2.5 border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                    data-testid="input-email"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground mb-1 block">Phone *</label>
                  <input
                    name="customerPhone"
                    type="tel"
                    value={form.customerPhone}
                    onChange={handleChange}
                    required
                    placeholder="+1 (555) 000-0000"
                    className="w-full px-4 py-2.5 border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                    data-testid="input-phone"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground mb-1 block">Delivery Date *</label>
                  <input
                    name="deliveryDate"
                    type="date"
                    value={form.deliveryDate}
                    onChange={handleChange}
                    required
                    min={new Date(Date.now() + 86400000).toISOString().split("T")[0]}
                    className="w-full px-4 py-2.5 border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                    data-testid="input-delivery-date"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-sm font-medium text-foreground mb-1 block">Delivery Address *</label>
                  <input
                    name="deliveryAddress"
                    value={form.deliveryAddress}
                    onChange={handleChange}
                    required
                    placeholder="123 Main St, City, State, ZIP"
                    className="w-full px-4 py-2.5 border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                    data-testid="input-address"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-sm font-medium text-foreground mb-1 block">Special Instructions</label>
                  <textarea
                    name="specialInstructions"
                    value={form.specialInstructions}
                    onChange={handleChange}
                    rows={3}
                    placeholder="Cake message, allergy info, delivery notes..."
                    className="w-full px-4 py-2.5 border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none"
                    data-testid="input-special-instructions"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={createOrder.isPending || (cart?.items || []).length === 0}
              className="w-full magnetic-btn bg-foreground text-background py-4 rounded-full text-sm font-medium hover:bg-primary transition-colors duration-300 disabled:opacity-50"
              data-testid="button-place-order"
            >
              {createOrder.isPending ? "Placing Order..." : `Place Order — $${total.toFixed(2)}`}
            </button>
          </form>

          {/* Summary */}
          <div>
            <div className="bg-white rounded-2xl p-6 shadow-sm sticky top-28">
              <h2 className="font-serif text-xl font-bold text-foreground mb-6">Order Summary</h2>
              <div className="space-y-3 mb-4">
                {(cart?.items || []).map((item) => (
                  <div key={item.id} className="flex items-center gap-3">
                    <img src={item.product?.imageUrl} alt={item.product?.name} className="w-10 h-10 rounded-lg object-cover" />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-foreground truncate">{item.product?.name}</p>
                      <p className="text-xs text-muted-foreground">x{item.quantity}</p>
                    </div>
                    <p className="text-xs font-bold">${((item.product?.price || 0) * item.quantity).toFixed(2)}</p>
                  </div>
                ))}
              </div>
              <div className="border-t border-border pt-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Shipping</span>
                  <span>{shipping === 0 ? "Free" : `$${shipping.toFixed(2)}`}</span>
                </div>
                <div className="flex justify-between font-bold pt-2 border-t border-border">
                  <span>Total</span>
                  <span className="font-serif text-xl" data-testid="text-checkout-total">${total.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
