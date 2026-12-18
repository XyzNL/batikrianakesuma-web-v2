import { createContext, useContext, useEffect, useRef, useState } from "react";
import { PRODUCTS } from "../data/products";
import { fetchProducts } from "../services/api";

const CartContext = createContext();
const CART_STORAGE_KEY = "riana_kesuma_storefront_cart_v2";
const WISHLIST_STORAGE_KEY = "riana_kesuma_wishlist_v2";

export const ACTIVE_PROMO_CODE = "WARISAN10";

export function CartProvider({ children }) {
  const [products, setProducts] = useState(PRODUCTS);
  const [isLoadingProducts, setIsLoadingProducts] = useState(true);
  const [dataSource, setDataSource] = useState("catalog");

  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [wishlist, setWishlist] = useState(() => {
    try {
      const saved = localStorage.getItem(WISHLIST_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [promoCode, setPromoCode] = useState("");
  const [toast, setToast] = useState("");
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [isConsultOpen, setIsConsultOpen] = useState(false);
  const toastTimerRef = useRef(null);

  useEffect(() => {
    let mounted = true;
    fetchProducts().then(({ products: loaded, source }) => {
      if (!mounted) return;
      setProducts(loaded);
      setDataSource(source);
      setIsLoadingProducts(false);
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  useEffect(() => {
    localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlist));
  }, [wishlist]);

  const showToast = (message) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast(message);
    toastTimerRef.current = setTimeout(() => setToast(""), 2800);
  };

  const addToCart = (product, size, color, qty = 1) => {
    if (product.availability === "preorder" || product.price === null) {
      showToast("Koleksi Exclusive Silk dipesan melalui layanan Pre-Order.");
      return false;
    }

    const chosenSize = size || product.sizes?.[0] || "M";
    const chosenColor = color || product.colors?.[0]?.name || "Standar";
    const cartKey = `${product.id}-${chosenSize}-${chosenColor}`;

    setItems((prev) => {
      const exists = prev.find((i) => i.cartKey === cartKey);
      if (exists) {
        return prev.map((i) =>
          i.cartKey === cartKey ? { ...i, quantity: i.quantity + qty } : i,
        );
      }
      return [
        ...prev,
        {
          cartKey,
          id: product.id,
          name: product.name,
          price: product.price,
          image: product.images?.[0] || product.fallbackImage,
          fallbackImage: product.fallbackImage || product.images?.[0],
          size: chosenSize,
          color: chosenColor,
          quantity: qty,
        },
      ];
    });
    showToast(`${product.name} (${chosenSize}) ditambahkan ke tas`);
    return true;
  };

  const updateQuantity = (cartKey, delta) => {
    setItems((prev) =>
      prev
        .map((item) =>
          item.cartKey === cartKey
            ? { ...item, quantity: item.quantity + delta }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const removeFromCart = (cartKey) => {
    setItems((prev) => prev.filter((item) => item.cartKey !== cartKey));
  };

  const clearCart = () => {
    setItems([]);
    setPromoCode("");
  };

  const toggleWishlist = (productId, options = {}) => {
    const isAlreadySaved = wishlist.includes(productId);
    setWishlist((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId],
    );

    if (!isAlreadySaved) {
      showToast("Disimpan ke Wishlist Anda");
      if (options.openOnAdd) setIsWishlistOpen(true);
    } else {
      showToast("Dihapus dari Wishlist");
    }
  };

  const applyPromo = (code) => {
    const clean = code.trim().toUpperCase();
    if (!clean) {
      return {
        success: false,
        message: "Masukkan kode promo terlebih dahulu.",
      };
    }
    if (clean === ACTIVE_PROMO_CODE) {
      setPromoCode(ACTIVE_PROMO_CODE);
      showToast(`Kode promo ${ACTIVE_PROMO_CODE} (potongan 10%) diterapkan`);
      return {
        success: true,
        message: `Kode ${ACTIVE_PROMO_CODE} diterapkan (potongan 10%).`,
      };
    }
    return {
      success: false,
      message: "Kode promo tidak valid atau sudah kedaluwarsa.",
    };
  };

  const removePromo = () => {
    setPromoCode("");
    showToast("Kode promo dihapus");
  };

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const wishlistCount = wishlist.length;
  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  const discount =
    promoCode === ACTIVE_PROMO_CODE ? Math.round(subtotal * 0.1) : 0;

  return (
    <CartContext.Provider
      value={{
        products,
        isLoadingProducts,
        dataSource,
        items,
        wishlist,
        wishlistCount,
        promoCode,
        totalItems,
        subtotal,
        discount,
        toast,
        isChatOpen,
        setIsChatOpen,
        isWishlistOpen,
        setIsWishlistOpen,
        isConsultOpen,
        setIsConsultOpen,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        toggleWishlist,
        applyPromo,
        removePromo,
        showToast,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
