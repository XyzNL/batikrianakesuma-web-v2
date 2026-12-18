import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Heart,
  Menu,
  MessageCircle,
  Phone,
  Search,
  ShoppingBag,
  Trash2,
  X,
} from "lucide-react";
import { useCart } from "../context/CartContext";
import {
  STORE_INFO,
  buildWhatsAppUrl,
  formatProductPrice,
} from "../data/products";

const POPULAR_SEARCHES = ["Kawung", "Sutra", "Janggan", "Kemeja Pria"];

export default function Navbar() {
  const {
    products = [],
    totalItems = 0,
    wishlist = [],
    wishlistCount = 0,
    toggleWishlist,
    addToCart,
    setIsChatOpen,
    isWishlistOpen,
    setIsWishlistOpen,
    isConsultOpen,
    setIsConsultOpen,
  } = useCart();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    setDrawerOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        setDrawerOpen(false);
        setSearchOpen(false);
        setIsWishlistOpen(false);
        setIsConsultOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [setIsWishlistOpen, setIsConsultOpen]);

  const searchResults = query.trim()
    ? products.filter((p) => {
        const q = query.toLowerCase();
        return (
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          (p.eyebrow || "").toLowerCase().includes(q) ||
          (p.motif || "").toLowerCase().includes(q) ||
          (p.fabric || "").toLowerCase().includes(q) ||
          (p.tags || []).some((t) => t.toLowerCase().includes(q)) ||
          (q.includes("kemeja pria") && p.category === "Men's")
        );
      })
    : [];

  const wishlistedProducts = products.filter((p) => wishlist.includes(p.id));

  const isNavActive = (path, queryMatch = "") => {
    if (queryMatch) {
      return (
        location.pathname === path &&
        decodeURIComponent(location.search).includes(queryMatch)
      );
    }
    if (path === "/katalog") {
      return (
        location.pathname === "/katalog" &&
        !decodeURIComponent(location.search).includes("Exclusive Silk")
      );
    }
    return location.pathname === path;
  };

  const handleSelectProduct = (id) => {
    setSearchOpen(false);
    setIsWishlistOpen(false);
    setQuery("");
    navigate(`/produk/${id}`);
  };

  const handleMoveWishlistToCart = (product) => {
    if (product.availability === "preorder" || product.price === null) {
      handleSelectProduct(product.id);
      return;
    }
    addToCart(product, product.sizes?.[0] || "M", product.colors?.[0]?.name);
    toggleWishlist(product.id);
  };

  const primaryShowroom = STORE_INFO.showrooms[0];

  return (
    <>
      <header className="sticky top-0 z-30 bg-[#FAF7F2]/95 backdrop-blur border-b border-[#E3D7C7]">
        {/* DESKTOP HEADER */}
        <div className="hidden lg:grid max-w-[1440px] mx-auto px-12 xl:px-16 h-20 grid-cols-3 items-center">
          <nav
            aria-label="Navigasi utama"
            className="flex items-center gap-7 xl:gap-9 text-[13px] tracking-wide"
          >
            <Link
              to="/"
              className={`py-1 transition-colors border-b ${
                isNavActive("/")
                  ? "text-[#2C1A12] font-medium border-[#7D581B]"
                  : "text-[#5E483C] border-transparent hover:text-[#2C1A12]"
              }`}
            >
              Beranda
            </Link>
            <Link
              to="/katalog"
              className={`py-1 transition-colors border-b ${
                isNavActive("/katalog")
                  ? "text-[#2C1A12] font-medium border-[#7D581B]"
                  : "text-[#5E483C] border-transparent hover:text-[#2C1A12]"
              }`}
            >
              Katalog
            </Link>
            <Link
              to="/katalog?kategori=Exclusive%20Silk"
              className={`py-1 transition-colors border-b whitespace-nowrap ${
                isNavActive("/katalog", "Exclusive Silk")
                  ? "text-[#2C1A12] font-medium border-[#7D581B]"
                  : "text-[#5E483C] border-transparent hover:text-[#2C1A12]"
              }`}
            >
              Koleksi Sutra
            </Link>
            <Link
              to="/about-us"
              className={`py-1 transition-colors border-b whitespace-nowrap ${
                isNavActive("/about-us")
                  ? "text-[#2C1A12] font-medium border-[#7D581B]"
                  : "text-[#5E483C] border-transparent hover:text-[#2C1A12]"
              }`}
            >
              Tentang Kami
            </Link>
          </nav>

          <Link
            to="/"
            className="flex flex-col items-center justify-center leading-none text-center"
          >
            <span className="font-editorial text-[22px] xl:text-[24px] tracking-[0.08em] text-[#2C1A12] uppercase">
              Batik Riana Kesuma
            </span>
            <span className="text-[10px] tracking-[0.28em] text-[#7D581B] uppercase mt-1.5 font-medium">
              Solo • Est. 1997
            </span>
          </Link>

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Cari koleksi batik"
              className="w-11 h-11 flex items-center justify-center text-[#2C1A12] hover:text-[#7D581B] transition-colors cursor-pointer"
            >
              <Search className="w-[19px] h-[19px] stroke-[1.6]" />
            </button>

            <button
              type="button"
              onClick={() => setIsWishlistOpen(true)}
              aria-label={`Buka Wishlist (${wishlistCount} produk)`}
              className="relative w-11 h-11 flex items-center justify-center text-[#2C1A12] hover:text-[#7D581B] transition-colors cursor-pointer"
            >
              <Heart className="w-[19px] h-[19px] stroke-[1.6]" />
              <span
                className={`absolute top-1.5 right-1 min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-semibold flex items-center justify-center ${
                  wishlistCount > 0
                    ? "bg-[#4A2511] text-[#FAF7F2]"
                    : "bg-[#E3D7C7] text-[#5E483C]"
                }`}
              >
                {wishlistCount}
              </span>
            </button>

            <Link
              to="/keranjang"
              aria-label={`Buka Tas Belanja (${totalItems} produk)`}
              className="relative w-11 h-11 flex items-center justify-center text-[#2C1A12] hover:text-[#7D581B] transition-colors"
            >
              <ShoppingBag className="w-[19px] h-[19px] stroke-[1.6]" />
              <span
                className={`absolute top-1.5 right-1 min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-semibold flex items-center justify-center ${
                  totalItems > 0
                    ? "bg-[#4A2511] text-[#FAF7F2]"
                    : "bg-[#E3D7C7] text-[#5E483C]"
                }`}
              >
                {totalItems}
              </span>
            </Link>
          </div>
        </div>

        {/* MOBILE HEADER */}
        <div className="lg:hidden px-3 sm:px-6 h-16 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Buka menu navigasi"
            className="w-11 h-11 shrink-0 flex items-center justify-center text-[#2C1A12] hover:text-[#7D581B] transition-colors cursor-pointer"
          >
            <Menu className="w-5 h-5 stroke-[1.7]" />
          </button>

          <Link
            to="/"
            className="min-w-0 flex-1 text-center font-editorial text-[15px] sm:text-[18px] tracking-[0.06em] text-[#2C1A12] uppercase truncate px-1"
          >
            Batik Riana Kesuma
          </Link>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Cari koleksi batik"
              className="w-11 h-11 flex items-center justify-center text-[#2C1A12] hover:text-[#7D581B] transition-colors cursor-pointer"
            >
              <Search className="w-[19px] h-[19px] stroke-[1.6]" />
            </button>

            <Link
              to="/keranjang"
              aria-label={`Buka Tas Belanja (${totalItems} produk)`}
              className="relative w-11 h-11 flex items-center justify-center text-[#2C1A12] hover:text-[#7D581B] transition-colors"
            >
              <ShoppingBag className="w-[19px] h-[19px] stroke-[1.6]" />
              <span
                className={`absolute top-1.5 right-1 min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-semibold flex items-center justify-center ${
                  totalItems > 0
                    ? "bg-[#4A2511] text-[#FAF7F2]"
                    : "bg-[#E3D7C7] text-[#5E483C]"
                }`}
              >
                {totalItems}
              </span>
            </Link>
          </div>
        </div>
      </header>

      {/* DRAWER MOBILE */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Menu navigasi"
        >
          <div
            onClick={() => setDrawerOpen(false)}
            className="fixed inset-0 bg-[#2C1A12]/60 backdrop-blur-[2px] animate-fade-in"
          />

          <div className="relative z-10 w-[86vw] max-w-[320px] h-full bg-[#FAF7F2] text-[#2C1A12] flex flex-col justify-between px-6 py-6 overflow-y-auto animate-slide-left">
            <div>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-editorial text-2xl text-[#2C1A12]">
                    Batik Riana Kesuma
                  </p>
                  <p className="text-[11px] tracking-[0.2em] text-[#7D581B] uppercase mt-1.5 font-medium">
                    Dari Solo, Dengan Cinta
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Tutup menu"
                  className="w-11 h-11 -mt-2 -mr-2 flex items-center justify-center text-[#2C1A12] hover:text-[#7D581B] cursor-pointer"
                >
                  <X className="w-5 h-5 stroke-[1.6]" />
                </button>
              </div>

              <nav className="mt-8 flex flex-col gap-5 text-[15px] text-[#2C1A12]">
                <Link
                  to="/"
                  className="flex items-center justify-between py-1 hover:text-[#7D581B] transition-colors"
                >
                  <span>Beranda</span>
                  <ArrowRight className="w-4 h-4 text-[#7D581B]" />
                </Link>
                <Link
                  to="/katalog"
                  className="flex items-center justify-between py-1 hover:text-[#7D581B] transition-colors"
                >
                  <span>Katalog</span>
                  <ArrowRight className="w-4 h-4 text-[#7D581B]" />
                </Link>
                <Link
                  to="/katalog?kategori=Exclusive%20Silk"
                  className="flex items-center justify-between py-1 hover:text-[#7D581B] transition-colors"
                >
                  <span>Koleksi Sutra</span>
                  <ArrowRight className="w-4 h-4 text-[#7D581B]" />
                </Link>
                <Link
                  to="/about-us"
                  className="flex items-center justify-between py-1 hover:text-[#7D581B] transition-colors"
                >
                  <span>Tentang Kami</span>
                  <ArrowRight className="w-4 h-4 text-[#7D581B]" />
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    setIsWishlistOpen(true);
                  }}
                  className="flex items-center justify-between py-1 text-left hover:text-[#7D581B] transition-colors cursor-pointer"
                >
                  <span>
                    Wishlist{" "}
                    <span className="text-xs text-[#7D581B] ml-1">
                      ({wishlistCount})
                    </span>
                  </span>
                  <ArrowRight className="w-4 h-4 text-[#7D581B]" />
                </button>
                <Link
                  to="/keranjang"
                  className="flex items-center justify-between py-1 hover:text-[#7D581B] transition-colors"
                >
                  <span>
                    Tas Belanja{" "}
                    <span className="text-xs text-[#7D581B] ml-1">
                      ({totalItems})
                    </span>
                  </span>
                  <ArrowRight className="w-4 h-4 text-[#7D581B]" />
                </Link>
              </nav>

              <div className="mt-7 pt-6 border-t border-[#E3D7C7] space-y-3">
                <a
                  href={buildWhatsAppUrl(
                    "Halo Batik Riana Kesuma, saya ingin berkonsultasi mengenai koleksi batik.",
                    0,
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full min-h-[44px] px-4 py-2.5 border border-[#E3D7C7] bg-[#F2EAE0]/50 hover:border-[#7D581B] rounded-[2px] flex items-center justify-between text-sm text-[#2C1A12] transition-colors"
                >
                  <span className="flex items-center gap-2.5">
                    <MessageCircle className="w-4 h-4 text-[#4A2511]" />
                    WhatsApp Showroom
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#5E483C]" />
                </a>

                <a
                  href={primaryShowroom.phoneHref}
                  className="w-full min-h-[44px] px-4 py-2.5 border border-[#E3D7C7] bg-[#F2EAE0]/50 hover:border-[#7D581B] rounded-[2px] flex items-center justify-between text-sm text-[#2C1A12] transition-colors"
                >
                  <span className="flex items-center gap-2.5">
                    <Phone className="w-4 h-4 text-[#4A2511]" />
                    Telepon Showroom
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#5E483C]" />
                </a>
              </div>
            </div>

            <p className="font-editorial text-xl leading-snug text-[#2C1A12] pt-8">
              {STORE_INFO.tagline}
            </p>
          </div>
        </div>
      )}

      {/* PENCARIAN */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center p-4 sm:p-6 pt-12 sm:pt-16"
          role="dialog"
          aria-modal="true"
          aria-label="Pencarian koleksi batik"
        >
          <div
            onClick={() => setSearchOpen(false)}
            className="fixed inset-0 bg-[#2C1A12]/60 backdrop-blur-[2px] animate-fade-in"
          />

          <div className="relative z-10 w-full max-w-xl bg-[#FAF7F2] border border-[#E3D7C7] rounded-[2px] p-6 sm:p-8 max-h-[82vh] flex flex-col animate-fade-up">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] tracking-[0.2em] text-[#7D581B] uppercase font-medium">
                  Pencarian Koleksi
                </p>
                <h2 className="font-editorial text-2xl sm:text-3xl text-[#2C1A12] mt-1">
                  Temukan batik Anda
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Tutup pencarian"
                className="w-11 h-11 -mt-2 -mr-2 flex items-center justify-center text-[#2C1A12] hover:text-[#7D581B] cursor-pointer"
              >
                <X className="w-5 h-5 stroke-[1.6]" />
              </button>
            </div>

            <div className="relative mt-5">
              <Search className="w-4 h-4 text-[#5E483C] absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari batik, motif, atau siluet..."
                className="w-full h-12 pl-11 pr-11 bg-[#F2EAE0]/60 border border-[#E3D7C7] focus:border-[#4A2511] focus:outline-none text-sm text-[#2C1A12] placeholder:text-[#5E483C]/70 rounded-[2px]"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Hapus kata kunci"
                  className="w-9 h-9 flex items-center justify-center absolute right-1.5 top-1/2 -translate-y-1/2 text-[#5E483C] hover:text-[#2C1A12] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="mt-6 overflow-y-auto pr-1 flex-1">
              {!query.trim() ? (
                <div>
                  <p className="text-[11px] tracking-[0.18em] text-[#7D581B] uppercase font-medium mb-3">
                    Pencarian Populer
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {POPULAR_SEARCHES.map((term) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => setQuery(term)}
                        className="min-h-[44px] px-4 py-2.5 border border-[#E3D7C7] hover:border-[#4A2511] hover:bg-[#F2EAE0]/60 rounded-[2px] flex items-center justify-between text-sm text-[#2C1A12] transition-colors cursor-pointer"
                      >
                        <span>{term}</span>
                        <ArrowRight className="w-4 h-4 text-[#7D581B]" />
                      </button>
                    ))}
                  </div>
                </div>
              ) : searchResults.length === 0 ? (
                <div className="py-8 text-center">
                  <p className="text-sm text-[#5E483C]">
                    Tidak ditemukan koleksi untuk &ldquo;{query}&rdquo;.
                  </p>
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    className="mt-3 text-xs uppercase tracking-[0.16em] text-[#7D581B] underline underline-offset-4 cursor-pointer"
                  >
                    Lihat pencarian populer
                  </button>
                </div>
              ) : (
                <div>
                  <p className="text-xs text-[#5E483C] mb-3">
                    {searchResults.length} hasil untuk &ldquo;{query}&rdquo;
                  </p>
                  <div className="space-y-2.5">
                    {searchResults.map((product) => (
                      <button
                        key={product.id}
                        type="button"
                        onClick={() => handleSelectProduct(product.id)}
                        className="w-full p-2.5 border border-[#E3D7C7] hover:border-[#4A2511] hover:bg-[#F2EAE0]/50 rounded-[2px] flex items-center gap-3.5 text-left transition-colors cursor-pointer"
                      >
                        <div className="w-12 h-16 shrink-0 bg-[#F2EAE0] overflow-hidden rounded-[2px]">
                          <img
                            src={product.images?.[0] || product.fallbackImage}
                            onError={(e) => {
                              if (
                                product.fallbackImage &&
                                e.currentTarget.src !== product.fallbackImage
                              ) {
                                e.currentTarget.src = product.fallbackImage;
                              }
                            }}
                            alt={product.name}
                            className="w-full h-full object-cover object-top"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-[10px] tracking-[0.16em] text-[#7D581B] uppercase">
                            {product.eyebrow || product.category}
                          </p>
                          <p className="font-editorial text-sm sm:text-base text-[#2C1A12] leading-snug line-clamp-2 mt-0.5">
                            {product.name}
                          </p>
                          <p className="text-xs text-[#5E483C] mt-1 font-medium">
                            {formatProductPrice(product)}
                          </p>
                        </div>
                        <ArrowRight className="w-4 h-4 shrink-0 text-[#7D581B]" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* WISHLIST */}
      {isWishlistOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Wishlist Anda"
        >
          <div
            onClick={() => setIsWishlistOpen(false)}
            className="fixed inset-0 bg-[#2C1A12]/60 backdrop-blur-[2px] animate-fade-in"
          />

          <div className="relative z-10 w-full max-w-lg bg-[#FAF7F2] border border-[#E3D7C7] rounded-[2px] p-6 sm:p-8 max-h-[85vh] flex flex-col animate-fade-up">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-editorial text-2xl sm:text-3xl text-[#2C1A12]">
                  Wishlist Anda
                </h2>
                <p className="text-sm text-[#5E483C] mt-1">
                  Simpan pilihan yang ingin Anda kenakan nanti.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsWishlistOpen(false)}
                aria-label="Tutup Wishlist"
                className="w-11 h-11 -mt-2 -mr-2 flex items-center justify-center text-[#2C1A12] hover:text-[#7D581B] cursor-pointer"
              >
                <X className="w-5 h-5 stroke-[1.6]" />
              </button>
            </div>

            {wishlistedProducts.length === 0 ? (
              <div className="mt-6 pt-6 border-t border-[#E3D7C7] text-center">
                <div className="w-12 h-12 mx-auto rounded-full bg-[#F2EAE0] flex items-center justify-center text-[#7D581B]">
                  <Heart className="w-5 h-5 stroke-[1.5]" />
                </div>
                <p className="text-sm text-[#2C1A12] font-medium mt-4">
                  Belum ada pilihan tersimpan.
                </p>
                <p className="text-xs text-[#5E483C] mt-1">
                  Ketuk ikon hati pada kartu koleksi untuk menyimpannya di sini.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setIsWishlistOpen(false);
                    navigate("/katalog");
                  }}
                  className="mt-6 w-full min-h-[46px] bg-[#4A2511] hover:bg-[#3B1D0D] text-[#FAF7F2] text-sm font-medium rounded-[2px] flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <span>Jelajahi koleksi</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="mt-5 pt-5 border-t border-[#E3D7C7] space-y-3 overflow-y-auto pr-1">
                {wishlistedProducts.map((product) => {
                  const isPreOrder =
                    product.availability === "preorder" ||
                    product.price === null;
                  return (
                    <div
                      key={product.id}
                      className="p-3 border border-[#E3D7C7] bg-[#F2EAE0]/35 rounded-[2px] flex gap-3.5"
                    >
                      <button
                        type="button"
                        onClick={() => handleSelectProduct(product.id)}
                        className="w-16 h-[86px] shrink-0 bg-[#F2EAE0] overflow-hidden rounded-[2px] cursor-pointer"
                      >
                        <img
                          src={product.images?.[0] || product.fallbackImage}
                          onError={(e) => {
                            if (
                              product.fallbackImage &&
                              e.currentTarget.src !== product.fallbackImage
                            ) {
                              e.currentTarget.src = product.fallbackImage;
                            }
                          }}
                          alt={product.name}
                          className="w-full h-full object-cover object-top"
                        />
                      </button>

                      <div className="min-w-0 flex-1 flex flex-col justify-between">
                        <div>
                          <button
                            type="button"
                            onClick={() => handleSelectProduct(product.id)}
                            className="font-editorial text-sm sm:text-base text-[#2C1A12] hover:text-[#7D581B] text-left leading-snug line-clamp-2 cursor-pointer"
                          >
                            {product.name}
                          </button>
                          <p className="text-xs font-medium text-[#5E483C] mt-1">
                            {formatProductPrice(product)}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 mt-3">
                          <button
                            type="button"
                            onClick={() => handleMoveWishlistToCart(product)}
                            className="flex-1 min-h-[36px] px-3 bg-[#4A2511] hover:bg-[#3B1D0D] text-[#FAF7F2] text-xs font-medium rounded-[2px] transition-colors cursor-pointer"
                          >
                            {isPreOrder ? "Ajukan Pre-Order" : "Pindahkan ke Tas"}
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleWishlist(product.id)}
                            aria-label={`Hapus ${product.name} dari Wishlist`}
                            className="w-9 h-9 border border-[#E3D7C7] hover:border-[#9E2A2B] hover:text-[#9E2A2B] text-[#5E483C] rounded-[2px] flex items-center justify-center transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* KONSULTASI PERSONAL */}
      {isConsultOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Konsultasi Personal Batik Riana Kesuma"
        >
          <div
            onClick={() => setIsConsultOpen(false)}
            className="fixed inset-0 bg-[#2C1A12]/60 backdrop-blur-[2px] animate-fade-in"
          />

          <div className="relative z-10 w-full max-w-md bg-[#FAF7F2] border border-[#E3D7C7] rounded-[2px] p-6 sm:p-8 animate-fade-up">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] tracking-[0.2em] text-[#7D581B] uppercase font-medium">
                  Concierge Resmi
                </p>
                <h2 className="font-editorial text-2xl sm:text-3xl text-[#2C1A12] mt-1">
                  Konsultasi personal
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsConsultOpen(false)}
                aria-label="Tutup konsultasi"
                className="w-11 h-11 -mt-2 -mr-2 flex items-center justify-center text-[#2C1A12] hover:text-[#7D581B] cursor-pointer"
              >
                <X className="w-5 h-5 stroke-[1.6]" />
              </button>
            </div>

            <p className="text-sm text-[#5E483C] leading-relaxed mt-3">
              Kami siap membantu memilih motif, ukuran, koleksi Pre-Order sutra,
              hingga pesanan seragam untuk momen istimewa Anda.
            </p>

            <div className="mt-5 space-y-3">
              {STORE_INFO.showrooms.map((showroom, idx) => (
                <div
                  key={showroom.shortName}
                  className="p-4 bg-[#F2EAE0]/65 border border-[#E3D7C7] rounded-[2px]"
                >
                  <p className="text-sm font-semibold text-[#2C1A12]">
                    {showroom.shortName}
                  </p>
                  <p className="text-xs text-[#5E483C] mt-0.5">
                    {showroom.address}
                  </p>
                  <p className="text-xs font-medium text-[#7D581B] mt-1">
                    {showroom.phoneDisplay}
                  </p>
                  <div className="grid grid-cols-2 gap-2 mt-3">
                    <a
                      href={buildWhatsAppUrl(
                        `Halo ${showroom.shortName} Batik Riana Kesuma, saya ingin berkonsultasi mengenai koleksi batik & layanan Pre-Order.`,
                        idx,
                      )}
                      target="_blank"
                      rel="noreferrer"
                      className="min-h-[38px] px-3 bg-[#FAF7F2] border border-[#E3D7C7] hover:border-[#4A2511] text-xs font-medium text-[#2C1A12] rounded-[2px] flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <MessageCircle className="w-3.5 h-3.5 text-[#4A2511]" />
                      WhatsApp
                    </a>
                    <a
                      href={showroom.phoneHref}
                      className="min-h-[38px] px-3 bg-[#FAF7F2] border border-[#E3D7C7] hover:border-[#4A2511] text-xs font-medium text-[#2C1A12] rounded-[2px] flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Phone className="w-3.5 h-3.5 text-[#4A2511]" />
                      Telepon
                    </a>
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                setIsConsultOpen(false);
                setIsChatOpen(true);
              }}
              className="mt-5 w-full min-h-[46px] bg-[#4A2511] hover:bg-[#3B1D0D] text-[#FAF7F2] text-sm font-medium rounded-[2px] flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <span>Mulai konsultasi dengan Riana</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
