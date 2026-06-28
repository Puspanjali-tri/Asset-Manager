import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";

interface AppContextType {
  sessionId: string;
  cartCount: number;
  setCartCount: (count: number) => void;
  wishlistIds: Set<number>;
  toggleWishlist: (productId: number) => void;
  isInWishlist: (productId: number) => boolean;
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [sessionId] = useState(() => {
    const stored = localStorage.getItem("sc_session_id");
    if (stored) return stored;
    const newId = crypto.randomUUID();
    localStorage.setItem("sc_session_id", newId);
    return newId;
  });
  const [cartCount, setCartCount] = useState(0);
  const [wishlistIds, setWishlistIds] = useState<Set<number>>(() => {
    try {
      const stored = localStorage.getItem("sc_wishlist");
      return new Set(stored ? JSON.parse(stored) : []);
    } catch {
      return new Set();
    }
  });

  const toggleWishlist = useCallback((productId: number) => {
    setWishlistIds((prev) => {
      const next = new Set(prev);
      if (next.has(productId)) {
        next.delete(productId);
      } else {
        next.add(productId);
      }
      localStorage.setItem("sc_wishlist", JSON.stringify([...next]));
      return next;
    });
  }, []);

  const isInWishlist = useCallback((productId: number) => wishlistIds.has(productId), [wishlistIds]);

  return (
    <AppContext.Provider value={{ sessionId, cartCount, setCartCount, wishlistIds, toggleWishlist, isInWishlist }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
