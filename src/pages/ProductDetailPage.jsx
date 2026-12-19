import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Heart,
  MessageCircle,
  Minus,
  Plus,
  Ruler,
  X,
} from "lucide-react";
import {
  PRODUCTS,
  SIZE_CHART_MEN,
  SIZE_CHART_WOMEN,
  buildWhatsAppUrl,
  formatProductPrice,
} from "../data/products";
import { fetchProductRecommendations } from "../services/api";
import { useCart } from "../context/CartContext";
import ProductCard from "../components/ProductCard";

const GALLERY_VIEWS = [
  { id: 1, label: "Tampilan Penuh", imgClass: "object-cover object-top" },
  {
    id: 2,
    label: "Detail Motif",
    imgClass: "object-cover object-center scale-[1.18]",
  },
  {
    id: 3,
    label: "Siluet",
    imgClass: "object-cover object-bottom scale-[1.06]",
  },
];

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    products = [],
    addToCart,
    wishlist = [],
    toggleWishlist,
    setIsConsultOpen,
    setIsChatOpen,
  } = useCart();

  const catalog = products.length > 0 ? products : PRODUCTS;
  const product = useMemo(
    () => catalog.find((p) => p.id === id) || catalog[0],
    [catalog, id],
  );

  const isPreOrder =
    product.availability === "preorder" || product.price === null;
  const isWishlisted = wishlist.includes(product.id);
  const isMenProduct = product.category === "Men's";

  const [selectedSize, setSelectedSize] = useState(
    product.sizes?.includes("M") ? "M" : product.sizes?.[0] || "All Size",
  );
  const [selectedColor, setSelectedColor] = useState(
    product.colors?.[0]?.name || "Standar",
  );
  const [activeSlide, setActiveSlide] = useState(0);
  const [openAccordion, setOpenAccordion] = useState("detail");
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [sizeGuideTab, setSizeGuideTab] = useState(
    isMenProduct ? "men" : "women",
  );
  const [addedModalOpen, setAddedModalOpen] = useState(false);
  const [apiRecommendations, setApiRecommendations] = useState([]);

  useEffect(() => {
    setSelectedSize(
      product.sizes?.includes("M") ? "M" : product.sizes?.[0] || "All Size",
    );
    setSelectedColor(product.colors?.[0]?.name || "Standar");
    setActiveSlide(0);
    setOpenAccordion("detail");
    setSizeGuideTab(product.category === "Men's" ? "men" : "women");
    setAddedModalOpen(false);
  }, [product]);

  // Tarik rekomendasi model DS dari backend bila API aktif
  useEffect(() => {
    let active = true;
    setApiRecommendations([]);
    fetchProductRecommendations(product.id, catalog, 3).then(({ items }) => {
      if (active && items.length > 0) {
        setApiRecommendations(items);
      }
    });
    return () => {
      active = false;
    };
  }, [product.id, catalog]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        setSizeGuideOpen(false);
        setAddedModalOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const fallbackRelated = useMemo(() => {
    const sameCategory = catalog.filter(
      (p) => p.id !== product.id && p.category === product.category,
    );
    const others = catalog.filter(
      (p) => p.id !== product.id && p.category !== product.category,
    );
    return [...sameCategory, ...others].slice(0, 3);
  }, [catalog, product]);

  const relatedProducts =
    apiRecommendations.length > 0 ? apiRecommendations : fallbackRelated;

  const primaryImage =
    product.images?.[activeSlide] ||
    product.images?.[0] ||
    product.fallbackImage;

  const waInquiryMessage = isPreOrder
    ? `Halo Batik Riana Kesuma, saya ingin mengajukan Pre-Order / menanyakan ketersediaan koleksi Exclusive Silk: ${product.name}.`
    : `Halo Batik Riana Kesuma, saya ingin berkonsultasi mengenai ${product.name} (Ukuran ${selectedSize}).`;

  const handleAddToBag = () => {
    if (isPreOrder) {
      if (setIsConsultOpen) {
        setIsConsultOpen(true);
      } else {
        setIsChatOpen(true);
      }
      return;
    }

    const ok = addToCart(product, selectedSize, selectedColor, 1);
    if (ok !== false) {
      setAddedModalOpen(true);
    }
  };

  const toggleAccordion = (key) => {
    setOpenAccordion((prev) => (prev === key ? "" : key));
  };

  const sizeCount = product.sizes?.length || 1;
  const sizeGridClass =
    sizeCount === 1
      ? "grid-cols-1"
      : sizeCount === 5
        ? "grid-cols-5"
        : sizeCount === 6
          ? "grid-cols-3 sm:grid-cols-6"
          : "grid-cols-4";

  const accordionItems = [
    {
      key: "detail",
      title: "Detail produk",
      content: (
        <div className="space-y-2 text-sm text-[#5E483C] leading-relaxed">
          <p>
            <span className="font-medium text-[#2C1A12]">Bahan:</span>{" "}
            {product.material || product.fabric}
          </p>
          <p>
            <span className="font-medium text-[#2C1A12]">Motif:</span>{" "}
            {product.motif || "Batik khas Solo"}
          </p>
          <p>
            Setiap helai menghadirkan karakter motif batik yang tersendiri.
            Detail motif dan material dapat dikonfirmasi bersama concierge.
          </p>
        </div>
      ),
    },
    {
      key: "care",
      title: "Perawatan",
      content: (
        <p className="text-sm text-[#5E483C] leading-relaxed">
          {product.care ||
            "Cuci kering profesional (dry clean) atau cuci tangan lembut menggunakan sabun lerak khusus batik. Jemur di tempat teduh."}
        </p>
      ),
    },
    {
      key: "shipping",
      title: "Pengiriman & Penukaran",
      content: (
        <p className="text-sm text-[#5E483C] leading-relaxed">
          {isPreOrder
            ? "Estimasi pengerjaan dan pengiriman koleksi Pre-Order Exclusive Silk dikonfirmasi langsung oleh concierge Showroom Bintaro atau Solo (Senin–Sabtu, 09.00–17.00 WIB)."
            : "Tersedia pengiriman Reguler, Cepat, Ekspres (JNE/TIKI/kurir instan Jabodetabek). Penukaran ukuran untuk produk Ready Stock ukuran standar dapat diajukan maksimal 3 hari sejak diterima dengan label utuh."}
        </p>
      ),
    },
  ];

  const activeView = GALLERY_VIEWS[activeSlide] || GALLERY_VIEWS[0];

  return (
    <div className="bg-[#FAF7F2] text-[#2C1A12]">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-16 pt-6 sm:pt-10 pb-16 sm:pb-24">
        <Link
          to="/katalog"
          className="inline-flex items-center gap-2 text-xs sm:text-sm text-[#5E483C] hover:text-[#2C1A12] transition-colors py-1"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Katalog</span>
        </Link>

        <div className="mt-6 grid grid-cols-1 lg:grid-cols-[1.05fr_1fr] gap-8 lg:gap-14 items-start">
          <div>
            <div className="relative aspect-[3/4] bg-[#F2EAE0] overflow-hidden rounded-[2px]">
              <img
                src={primaryImage}
                onError={(e) => {
                  if (
                    product.fallbackImage &&
                    e.currentTarget.src !== product.fallbackImage
                  ) {
                    e.currentTarget.src = product.fallbackImage;
                  }
                }}
                alt={`${product.name} — ${activeView.label}`}
                className={`w-full h-full transition-transform duration-500 ${activeView.imgClass}`}
              />

              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-label={
                  isWishlisted
                    ? `Hapus ${product.name} dari wishlist`
                    : `Simpan ${product.name} ke wishlist`
                }
                className="absolute top-4 right-4 w-11 h-11 rounded-full bg-[#FAF7F2]/95 border border-[#E3D7C7] flex items-center justify-center hover:bg-[#FAF7F2] transition-colors cursor-pointer"
              >
                <Heart
                  className={`w-5 h-5 stroke-[1.7] ${
                    isWishlisted
                      ? "fill-[#4A2511] text-[#4A2511]"
                      : "text-[#2C1A12]"
                  }`}
                />
              </button>
            </div>

            <div className="mt-4 flex items-center justify-center gap-2.5">
              {GALLERY_VIEWS.map((view, idx) => {
                const isActive = activeSlide === idx;
                return (
                  <button
                    key={view.id}
                    type="button"
                    onClick={() => setActiveSlide(idx)}
                    aria-label={`Lihat sudut ${view.id}: ${view.label}`}
                    className={`w-9 h-9 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                      isActive
                        ? "bg-[#F2EAE0] border-[#4A2511] text-[#2C1A12]"
                        : "bg-[#FAF7F2] border-[#E3D7C7] text-[#5E483C] hover:border-[#4A2511]/60"
                    }`}
                  >
                    {view.id}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:pt-1">
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#7D581B] font-medium">
              {product.eyebrow || product.category}
            </p>

            <h1 className="font-editorial text-3xl sm:text-4xl text-[#2C1A12] leading-[1.16] mt-2 font-normal">
              {product.name}
            </h1>

            <p
              className={`mt-3 text-lg sm:text-xl font-medium ${
                isPreOrder ? "text-[#7D581B]" : "text-[#2C1A12]"
              }`}
            >
              {formatProductPrice(product)}
            </p>

            <p className="mt-4 text-sm sm:text-[15px] text-[#5E483C] leading-relaxed">
              {product.description}
            </p>

            {product.colors && product.colors.length > 0 && (
              <div className="mt-5 flex items-center gap-2.5 text-sm text-[#5E483C]">
                <span
                  className="w-4 h-4 rounded-full border border-[#E3D7C7] shrink-0"
                  style={{ backgroundColor: product.colors[0].hex }}
                />
                <span>
                  Warna:{" "}
                  <strong className="font-medium text-[#2C1A12]">
                    {selectedColor}
                  </strong>
                </span>
              </div>
            )}

            {!isPreOrder ? (
              <div className="mt-7">
                <div className="flex items-center justify-between gap-4">
                  <p className="text-sm text-[#5E483C]">
                    Ukuran{" "}
                    <span className="font-semibold text-[#2C1A12] ml-1">
                      {selectedSize}
                    </span>
                  </p>
                  <button
                    type="button"
                    onClick={() => setSizeGuideOpen(true)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#7D581B] hover:text-[#4A2511] underline underline-offset-4 cursor-pointer"
                  >
                    <Ruler className="w-3.5 h-3.5" />
                    <span>Panduan Ukuran</span>
                  </button>
                </div>

                <div className={`mt-3 grid gap-2.5 ${sizeGridClass}`}>
                  {(product.sizes || ["M"]).map((size) => {
                    const isSelected = selectedSize === size;
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setSelectedSize(size)}
                        className={`min-h-[46px] px-2 sm:px-3 text-sm rounded-[2px] border transition-colors cursor-pointer ${
                          isSelected
                            ? "bg-[#F2EAE0] border-[#E3D7C7] border-b-2 border-b-[#4A2511] text-[#2C1A12] font-semibold"
                            : "bg-[#FAF7F2] border-[#E3D7C7] text-[#5E483C] hover:border-[#4A2511]/60"
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={handleAddToBag}
                  className="mt-6 w-full min-h-[50px] bg-[#4A2511] hover:bg-[#3B1D0D] text-[#FAF7F2] text-sm font-medium rounded-[2px] flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <span>Tambahkan ke Tas</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => toggleWishlist(product.id)}
                    className="min-h-[44px] px-4 border border-[#E3D7C7] hover:border-[#4A2511] bg-[#FAF7F2] text-xs sm:text-sm text-[#2C1A12] rounded-[2px] flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <Heart
                      className={`w-4 h-4 ${
                        isWishlisted
                          ? "fill-[#4A2511] text-[#4A2511]"
                          : "text-[#4A2511]"
                      }`}
                    />
                    <span>
                      {isWishlisted
                        ? "Tersimpan di Wishlist"
                        : "Simpan ke Wishlist"}
                    </span>
                  </button>

                  <a
                    href={buildWhatsAppUrl(waInquiryMessage, 0)}
                    target="_blank"
                    rel="noreferrer"
                    className="min-h-[44px] px-4 border border-[#E3D7C7] hover:border-[#4A2511] bg-[#FAF7F2] text-xs sm:text-sm text-[#2C1A12] rounded-[2px] flex items-center justify-center gap-2 transition-colors"
                  >
                    <MessageCircle className="w-4 h-4 text-[#4A2511]" />
                    <span>Konsultasi via WhatsApp</span>
                  </a>
                </div>

                <p className="mt-3 text-xs text-[#5E483C]">
                  Pilihan ukuran berlaku untuk seluruh jumlah produk ini di
                  dalam tas.
                </p>
              </div>
            ) : (
              <div className="mt-7 space-y-3">
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setSizeGuideOpen(true)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#7D581B] hover:text-[#4A2511] underline underline-offset-4 cursor-pointer"
                  >
                    <Ruler className="w-3.5 h-3.5" />
                    <span>Panduan Ukuran</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleAddToBag}
                  className="w-full min-h-[50px] bg-[#4A2511] hover:bg-[#3B1D0D] text-[#FAF7F2] text-sm font-medium rounded-[2px] flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <span>Ajukan Pre-Order</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <a
                  href={buildWhatsAppUrl(waInquiryMessage, 0)}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full min-h-[46px] px-4 border border-[#D6C7B4] hover:border-[#4A2511] bg-[#FAF7F2] text-sm text-[#2C1A12] font-medium rounded-[2px] flex items-center justify-center gap-2 transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-[#4A2511]" />
                  <span>Konsultasi WhatsApp Concierge</span>
                </a>

                <button
                  type="button"
                  onClick={() => toggleWishlist(product.id)}
                  className="w-full min-h-[44px] px-4 border border-[#E3D7C7] hover:border-[#4A2511] bg-[#F2EAE0]/50 text-xs sm:text-sm text-[#2C1A12] rounded-[2px] flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Heart
                    className={`w-4 h-4 ${
                      isWishlisted
                        ? "fill-[#4A2511] text-[#4A2511]"
                        : "text-[#4A2511]"
                    }`}
                  />
                  <span>
                    {isWishlisted
                      ? "Tersimpan di Wishlist"
                      : "Simpan ke Wishlist"}
                  </span>
                </button>

                <p className="text-xs text-[#5E483C] pt-1">
                  Ketersediaan dan estimasi dikonfirmasi oleh concierge.
                </p>
              </div>
            )}

            <div className="mt-8 border-t border-[#E3D7C7]">
              {accordionItems.map((item) => {
                const isOpen = openAccordion === item.key;
                return (
                  <div
                    key={item.key}
                    className="border-b border-[#E3D7C7] py-4"
                  >
                    <button
                      type="button"
                      onClick={() => toggleAccordion(item.key)}
                      aria-expanded={isOpen}
                      className="w-full flex items-center justify-between gap-4 text-left text-sm font-medium text-[#2C1A12] hover:text-[#7D581B] transition-colors cursor-pointer"
                    >
                      <span>{item.title}</span>
                      {isOpen ? (
                        <Minus className="w-4 h-4 text-[#7D581B] shrink-0" />
                      ) : (
                        <Plus className="w-4 h-4 text-[#7D581B] shrink-0" />
                      )}
                    </button>
                    {isOpen && <div className="mt-3 pr-2">{item.content}</div>}
                  </div>
                );
              })}
            </div>

            <p className="mt-8 font-editorial italic text-base text-[#5E483C]">
              Dikemas dengan hati. Siap menjadi bagian dari cerita Anda.
            </p>
          </div>
        </div>

        {relatedProducts.length > 0 && (
          <section className="mt-20 pt-14 border-t border-[#E3D7C7]">
            <div className="flex items-end justify-between gap-4 mb-8">
              <div>
                <p className="text-[11px] uppercase tracking-[0.2em] text-[#7D581B] font-medium">
                  Rekomendasi Pilihan
                </p>
                <h2 className="font-editorial text-2xl sm:text-3xl text-[#2C1A12] mt-1.5 font-normal">
                  Lengkapi Gaya Anda
                </h2>
              </div>
              <Link
                to="/katalog"
                className="text-xs sm:text-sm font-medium text-[#4A2511] hover:text-[#7D581B] inline-flex items-center gap-1.5"
              >
                <span>Semua koleksi</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-3 gap-x-4 sm:gap-x-7 gap-y-10">
              {relatedProducts.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* ==================== STICKY BOTTOM BAR MOBILE ==================== */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[#FAF7F2]/95 backdrop-blur border-t border-[#E3D7C7] px-4 py-3">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[10px] uppercase tracking-[0.14em] text-[#7D581B]">
              {isPreOrder ? "Exclusive Silk" : `Ukuran ${selectedSize}`}
            </p>
            <p className="text-sm font-semibold text-[#2C1A12] whitespace-nowrap">
              {formatProductPrice(product)}
            </p>
          </div>

          <button
            type="button"
            onClick={handleAddToBag}
            className="min-h-[44px] px-5 bg-[#4A2511] hover:bg-[#3B1D0D] text-[#FAF7F2] text-xs sm:text-sm font-medium rounded-[2px] shrink-0 transition-colors cursor-pointer"
          >
            {isPreOrder ? "Ajukan Pre-Order" : "Tambahkan ke Tas"}
          </button>
        </div>
      </div>

      {/* ==================== MODAL: PANDUAN UKURAN ==================== */}
      {sizeGuideOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Panduan Ukuran"
        >
          <div
            onClick={() => setSizeGuideOpen(false)}
            className="fixed inset-0 bg-[#2C1A12]/60 backdrop-blur-[2px] animate-fade-in"
          />

          <div className="relative z-10 w-full sm:max-w-3xl bg-[#FAF7F2] border border-[#E3D7C7] rounded-t-xl sm:rounded-[2px] p-6 sm:p-8 max-h-[88vh] overflow-y-auto animate-slide-up">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-editorial text-2xl sm:text-3xl text-[#2C1A12]">
                  Panduan Ukuran
                </h2>
                <p className="text-xs sm:text-sm text-[#5E483C] mt-1">
                  Ukuran resmi Batik Riana Kesuma dalam sentimeter (cm).
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(false)}
                aria-label="Tutup panduan ukuran"
                className="w-11 h-11 -mt-2 -mr-2 flex items-center justify-center text-[#2C1A12] hover:text-[#7D581B] cursor-pointer"
              >
                <X className="w-5 h-5 stroke-[1.6]" />
              </button>
            </div>

            {/* Tab Wanita vs Pria */}
            <div className="mt-5 flex flex-wrap gap-2 border-b border-[#E3D7C7] pb-3">
              {[
                { id: "women", label: "Wanita (XS–3L & All Size)" },
                { id: "men", label: "Pria (S–5L)" },
              ].map((tab) => {
                const active = sizeGuideTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setSizeGuideTab(tab.id)}
                    className={`min-h-[38px] px-4 py-1.5 text-xs sm:text-sm rounded-[2px] transition-colors cursor-pointer ${
                      active
                        ? "bg-[#4A2511] text-[#FAF7F2] font-medium"
                        : "bg-[#F2EAE0]/70 text-[#5E483C] hover:text-[#2C1A12]"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Tabel Ukuran */}
            <div className="mt-5 overflow-x-auto">
              {sizeGuideTab === "women" ? (
                <table className="w-full min-w-[640px] text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-[#E3D7C7] text-[10px] sm:text-[11px] uppercase tracking-[0.12em] text-[#7D581B]">
                      <th className="py-2.5 pr-3 font-medium">Ukuran</th>
                      <th className="py-2.5 px-2 font-medium">Bahu</th>
                      <th className="py-2.5 px-2 font-medium">Dada</th>
                      <th className="py-2.5 px-2 font-medium">Pinggang</th>
                      <th className="py-2.5 px-2 font-medium">Panggul</th>
                      <th className="py-2.5 px-2 font-medium">Ketiak</th>
                      <th className="py-2.5 px-2 font-medium">Lengan Pjg</th>
                      <th className="py-2.5 px-2 font-medium">Lengan 7/8</th>
                      <th className="py-2.5 pl-2 font-medium">Pjg Baju</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E3D7C7]/70 text-[#2C1A12]">
                    {SIZE_CHART_WOMEN.map((row) => (
                      <tr key={row.size}>
                        <td className="py-3 pr-3 font-semibold">{row.size}</td>
                        <td className="py-3 px-2 text-[#5E483C]">
                          {row.shoulder || "-"}
                        </td>
                        <td className="py-3 px-2 text-[#5E483C]">
                          {row.bust || "-"}
                        </td>
                        <td className="py-3 px-2 text-[#5E483C]">
                          {row.waist || "-"}
                        </td>
                        <td className="py-3 px-2 text-[#5E483C]">
                          {row.hip || "-"}
                        </td>
                        <td className="py-3 px-2 text-[#5E483C]">
                          {row.armpit || "-"}
                        </td>
                        <td className="py-3 px-2 text-[#5E483C]">
                          {row.longSleeve || "-"}
                        </td>
                        <td className="py-3 px-2 text-[#5E483C]">
                          {row.sleeve78 || "-"}
                        </td>
                        <td className="py-3 pl-2 text-[#5E483C]">
                          {row.length || "-"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <table className="w-full min-w-[460px] text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-[#E3D7C7] text-[10px] sm:text-[11px] uppercase tracking-[0.12em] text-[#7D581B]">
                      <th className="py-2.5 pr-3 font-medium">Ukuran</th>
                      <th className="py-2.5 px-3 font-medium">Pjg Baju</th>
                      <th className="py-2.5 px-3 font-medium">Lebar Bahu</th>
                      <th className="py-2.5 px-3 font-medium">Lingkar Dada</th>
                      <th className="py-2.5 px-3 font-medium">Lengan Pdk</th>
                      <th className="py-2.5 pl-3 font-medium">Lengan Pjg</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E3D7C7]/70 text-[#2C1A12]">
                    {SIZE_CHART_MEN.map((row) => (
                      <tr key={row.size}>
                        <td className="py-3 pr-3 font-semibold">{row.size}</td>
                        <td className="py-3 px-3 text-[#5E483C]">
                          {row.length || "-"}
                        </td>
                        <td className="py-3 px-3 text-[#5E483C]">
                          {row.shoulder || "-"}
                        </td>
                        <td className="py-3 px-3 text-[#5E483C]">
                          {row.bust || "-"}
                        </td>
                        <td className="py-3 px-3 text-[#5E483C]">
                          {row.shortSleeve || "-"}
                        </td>
                        <td className="py-3 pl-3 text-[#5E483C]">
                          {row.longSleeve || "-"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            <p className="mt-4 text-xs text-[#5E483C] leading-relaxed">
              Seluruh pengukuran dalam sentimeter (cm) dengan toleransi ±1–2 cm
              karena proses jahit tangan. Geser tabel ke samping pada layar
              kecil.
            </p>

            <button
              type="button"
              onClick={() => setSizeGuideOpen(false)}
              className="mt-6 w-full min-h-[46px] bg-[#4A2511] hover:bg-[#3B1D0D] text-[#FAF7F2] text-sm font-medium rounded-[2px] transition-colors cursor-pointer"
            >
              Kembali memilih ukuran
            </button>
          </div>
        </div>
      )}

      {/* ==================== MODAL: DITAMBAHKAN KE TAS ==================== */}
      {addedModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Ditambahkan ke tas"
        >
          <div
            onClick={() => setAddedModalOpen(false)}
            className="fixed inset-0 bg-[#2C1A12]/60 backdrop-blur-[2px] animate-fade-in"
          />

          <div className="relative z-10 w-full max-w-md bg-[#FAF7F2] border border-[#E3D7C7] rounded-[2px] p-6 sm:p-8 animate-fade-up">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-full bg-[#F2EAE0] border border-[#E3D7C7] flex items-center justify-center text-[#4A2511]">
                  <Check className="w-4 h-4 stroke-[2]" />
                </span>
                <div>
                  <h2 className="font-editorial text-2xl text-[#2C1A12]">
                    Ditambahkan ke tas
                  </h2>
                  <p className="text-xs sm:text-sm text-[#5E483C] mt-0.5">
                    Pilihan Anda sudah tersimpan di tas belanja.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAddedModalOpen(false)}
                aria-label="Tutup"
                className="w-9 h-9 -mt-1 -mr-1 flex items-center justify-center text-[#5E483C] hover:text-[#2C1A12] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-5 p-3 bg-[#F2EAE0]/60 border border-[#E3D7C7] rounded-[2px] flex items-center gap-3.5">
              <div className="w-12 h-16 shrink-0 bg-[#F2EAE0] overflow-hidden rounded-[2px]">
                <img
                  src={primaryImage}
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
              <div className="min-w-0">
                <p className="font-editorial text-sm text-[#2C1A12] line-clamp-2">
                  {product.name}
                </p>
                <p className="text-xs text-[#5E483C] mt-1">
                  Ukuran {selectedSize} · {formatProductPrice(product)}
                </p>
              </div>
            </div>

            <div className="mt-6 space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  setAddedModalOpen(false);
                  navigate("/keranjang");
                }}
                className="w-full min-h-[46px] bg-[#4A2511] hover:bg-[#3B1D0D] text-[#FAF7F2] text-sm font-medium rounded-[2px] flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <span>Lihat tas belanja</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => setAddedModalOpen(false)}
                className="w-full min-h-[44px] border border-[#E3D7C7] hover:border-[#4A2511] text-sm text-[#2C1A12] rounded-[2px] transition-colors cursor-pointer"
              >
                Lanjutkan memilih
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
