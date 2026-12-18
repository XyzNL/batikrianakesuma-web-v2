import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ArrowDown, ArrowRight, Check, SlidersHorizontal, X } from "lucide-react";
import { CATEGORIES, PRODUCTS } from "../data/products";
import ProductCard from "../components/ProductCard";
import { useCart } from "../context/CartContext";

const SORT_OPTIONS = [
  { id: "featured", label: "Pilihan Riana", shortLabel: "Pilihan Riana" },
  {
    id: "price-asc",
    label: "Harga: terendah ke tertinggi",
    shortLabel: "Harga terendah",
  },
  {
    id: "price-desc",
    label: "Harga: tertinggi ke terendah",
    shortLabel: "Harga tertinggi",
  },
];

const AVAILABILITY_OPTIONS = [
  { id: "all", label: "Semua status" },
  { id: "ready", label: "Ready-to-Wear" },
  { id: "preorder", label: "Pre-Order" },
];

function matchesFilters(product, category, availability) {
  let catMatch = true;
  if (category !== "Semua") {
    if (category === "Women's") {
      catMatch =
        product.category !== "Exclusive Silk" &&
        (product.category === "Women's" ||
          (product.tags || []).includes("Women's"));
    } else {
      catMatch = product.category === category;
    }
  }

  let availMatch = true;
  if (availability === "ready") {
    availMatch = product.availability !== "preorder" && product.price !== null;
  } else if (availability === "preorder") {
    availMatch = product.availability === "preorder" || product.price === null;
  }

  return catMatch && availMatch;
}

export default function CatalogPage() {
  const { products = [], setIsChatOpen } = useCart();
  const catalog = products.length > 0 ? products : PRODUCTS;

  const [searchParams, setSearchParams] = useSearchParams();
  const paramCategory = searchParams.get("kategori");
  const initialCategory =
    paramCategory && CATEGORIES.includes(paramCategory)
      ? paramCategory
      : "Semua";

  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [availability, setAvailability] = useState("all");
  const [sortBy, setSortBy] = useState("featured");

  const [filterModalOpen, setFilterModalOpen] = useState(false);
  const [sortModalOpen, setSortModalOpen] = useState(false);
  const [draftCategory, setDraftCategory] = useState(initialCategory);
  const [draftAvailability, setDraftAvailability] = useState("all");

  useEffect(() => {
    const nextCat =
      paramCategory && CATEGORIES.includes(paramCategory)
        ? paramCategory
        : "Semua";
    setSelectedCategory(nextCat);
    setDraftCategory(nextCat);
  }, [paramCategory]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        setFilterModalOpen(false);
        setSortModalOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const handleSelectCategory = (cat) => {
    setSelectedCategory(cat);
    if (cat === "Semua") {
      searchParams.delete("kategori");
      setSearchParams(searchParams, { replace: true });
    } else {
      setSearchParams({ kategori: cat }, { replace: true });
    }
  };

  const handleToggleAvailability = (statusId) => {
    setAvailability((prev) => (prev === statusId ? "all" : statusId));
  };

  const handleOpenFilterModal = () => {
    setDraftCategory(selectedCategory);
    setDraftAvailability(availability);
    setFilterModalOpen(true);
  };

  const handleApplyDraftFilters = () => {
    handleSelectCategory(draftCategory);
    setAvailability(draftAvailability);
    setFilterModalOpen(false);
  };

  const handleResetFilters = () => {
    handleSelectCategory("Semua");
    setAvailability("all");
    setSortBy("featured");
  };

  const filteredProducts = useMemo(() => {
    const list = catalog.filter((p) =>
      matchesFilters(p, selectedCategory, availability),
    );

    if (sortBy === "price-asc") {
      return [...list].sort((a, b) => {
        const aPrice = a.price ?? Number.POSITIVE_INFINITY;
        const bPrice = b.price ?? Number.POSITIVE_INFINITY;
        return aPrice - bPrice;
      });
    }

    if (sortBy === "price-desc") {
      return [...list].sort((a, b) => {
        const aNull = a.price === null || a.price === undefined;
        const bNull = b.price === null || b.price === undefined;
        if (aNull && bNull) return 0;
        if (aNull) return 1;
        if (bNull) return -1;
        return b.price - a.price;
      });
    }

    return list;
  }, [catalog, selectedCategory, availability, sortBy]);

  const draftCount = useMemo(
    () =>
      catalog.filter((p) => matchesFilters(p, draftCategory, draftAvailability))
        .length,
    [catalog, draftCategory, draftAvailability],
  );

  const activeSortObj =
    SORT_OPTIONS.find((opt) => opt.id === sortBy) || SORT_OPTIONS[0];
  const hasActiveFilters =
    selectedCategory !== "Semua" || availability !== "all";

  return (
    <div className="bg-[#FAF7F2] text-[#2C1A12] min-h-[70vh]">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-16 pt-10 sm:pt-14 pb-20">
        <header className="max-w-2xl">
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#7D581B] font-medium">
            Batik Riana Kesuma / Koleksi
          </p>
          <h1 className="font-editorial text-4xl sm:text-5xl text-[#2C1A12] mt-2 font-normal">
            Katalog Batik
          </h1>
          <p className="text-sm sm:text-[15px] text-[#5E483C] mt-3 leading-relaxed">
            Batik tulis, sutra, dan busana warisan untuk setiap generasi.
          </p>
        </header>

        <div
          role="tablist"
          aria-label="Kategori koleksi batik"
          className="mt-8 pb-4 border-b border-[#E3D7C7] flex flex-wrap items-center gap-2 sm:gap-3"
        >
          {CATEGORIES.map((cat) => {
            const isActive = selectedCategory === cat;
            const label = cat === "Semua" ? `Semua (${catalog.length})` : cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleSelectCategory(cat)}
                className={`px-4 py-2.5 text-xs sm:text-[13px] rounded-[2px] transition-colors cursor-pointer ${
                  isActive
                    ? "bg-[#4A2511] text-[#FAF7F2] font-medium"
                    : "text-[#5E483C] hover:text-[#2C1A12] hover:bg-[#F2EAE0]/70"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {["ready", "preorder"].map((statusId) => {
              const isActive = availability === statusId;
              const label =
                statusId === "ready" ? "Ready-to-Wear" : "Pre-Order";
              return (
                <button
                  key={statusId}
                  type="button"
                  onClick={() => handleToggleAvailability(statusId)}
                  className={`min-h-[38px] px-4 py-1.5 rounded-full text-xs sm:text-[13px] border transition-colors cursor-pointer ${
                    isActive
                      ? "bg-[#4A2511] border-[#4A2511] text-[#FAF7F2] font-medium"
                      : "bg-[#F2EAE0]/80 border-[#E3D7C7] text-[#2C1A12] hover:border-[#4A2511]"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleOpenFilterModal}
              className="min-h-[38px] px-4 py-1.5 rounded-full sm:rounded-[2px] border border-[#E3D7C7] bg-[#FAF7F2] hover:border-[#4A2511] text-xs sm:text-[13px] text-[#2C1A12] inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#7D581B]" />
              <span>Filter</span>
            </button>

            <button
              type="button"
              onClick={() => setSortModalOpen(true)}
              className="min-h-[38px] px-4 py-1.5 rounded-full border border-[#E3D7C7] bg-[#F2EAE0]/75 hover:border-[#4A2511] text-xs sm:text-[13px] text-[#2C1A12] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <span>{activeSortObj.shortLabel}</span>
              <ArrowDown className="w-3.5 h-3.5 text-[#7D581B]" />
            </button>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between gap-4">
          <p className="text-xs sm:text-sm text-[#5E483C]">
            Menampilkan{" "}
            <span className="font-medium text-[#2C1A12]">
              {filteredProducts.length} produk
            </span>
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="text-xs text-[#7D581B] hover:text-[#4A2511] underline underline-offset-4 cursor-pointer"
            >
              Reset filter
            </button>
          )}
        </div>

        {filteredProducts.length === 0 ? (
          <div className="mt-10 py-16 px-6 bg-[#F2EAE0]/55 border border-[#E3D7C7] rounded-[2px] text-center max-w-lg mx-auto">
            <p className="font-editorial text-2xl text-[#2C1A12]">
              Belum ada koleksi pada kombinasi filter ini.
            </p>
            <p className="text-sm text-[#5E483C] mt-2 leading-relaxed">
              Coba pilih status ketersediaan lain atau lihat seluruh 16 koleksi
              Batik Riana Kesuma.
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="mt-6 min-h-[44px] px-6 bg-[#4A2511] hover:bg-[#3B1D0D] text-[#FAF7F2] text-sm font-medium rounded-[2px] transition-colors cursor-pointer"
            >
              Tampilkan semua koleksi
            </button>
          </div>
        ) : (
          <div className="mt-7 grid grid-cols-2 lg:grid-cols-3 gap-x-4 sm:gap-x-7 gap-y-10">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}

        {filteredProducts.length > 0 && (
          <div className="mt-16 pt-8 border-t border-[#E3D7C7] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <p className="text-xs sm:text-sm text-[#5E483C]">
              Anda telah melihat {filteredProducts.length} produk pilihan.
            </p>
            <button
              type="button"
              onClick={() => setIsChatOpen(true)}
              className="inline-flex items-center gap-2 text-sm font-medium text-[#4A2511] hover:text-[#7D581B] transition-colors self-start sm:self-auto cursor-pointer"
            >
              <span>Butuh bantuan memilih?</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {filterModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Filter koleksi"
        >
          <div
            onClick={() => setFilterModalOpen(false)}
            className="fixed inset-0 bg-[#2C1A12]/60 backdrop-blur-[2px] animate-fade-in"
          />

          <div className="relative z-10 w-full sm:max-w-lg bg-[#FAF7F2] border border-[#E3D7C7] rounded-t-xl sm:rounded-[2px] p-6 sm:p-8 max-h-[88vh] overflow-y-auto animate-slide-up">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-editorial text-2xl sm:text-3xl text-[#2C1A12]">
                Filter koleksi
              </h2>
              <button
                type="button"
                onClick={() => setFilterModalOpen(false)}
                aria-label="Tutup filter"
                className="w-11 h-11 -mr-2 flex items-center justify-center text-[#2C1A12] hover:text-[#7D581B] cursor-pointer"
              >
                <X className="w-5 h-5 stroke-[1.6]" />
              </button>
            </div>

            <div className="mt-6">
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#7D581B] font-medium mb-3">
                Kategori
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                {CATEGORIES.map((cat) => {
                  const isActive = draftCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setDraftCategory(cat)}
                      className={`min-h-[44px] px-4 py-2.5 text-left text-sm rounded-[2px] border transition-colors cursor-pointer ${
                        isActive
                          ? "bg-[#F2EAE0] border-[#E3D7C7] border-l-[3px] border-l-[#4A2511] text-[#2C1A12] font-medium"
                          : "bg-[#FAF7F2] border-[#E3D7C7] text-[#5E483C] hover:border-[#4A2511]/50"
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-6">
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#7D581B] font-medium mb-3">
                Ketersediaan
              </p>
              <div className="grid grid-cols-3 gap-2">
                {AVAILABILITY_OPTIONS.map((opt) => {
                  const isActive = draftAvailability === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setDraftAvailability(opt.id)}
                      className={`min-h-[44px] px-2.5 py-2 text-center text-xs sm:text-sm rounded-[2px] border transition-colors cursor-pointer ${
                        isActive
                          ? "bg-[#F2EAE0] border-[#E3D7C7] border-l-[3px] border-l-[#4A2511] text-[#2C1A12] font-medium"
                          : "bg-[#FAF7F2] border-[#E3D7C7] text-[#5E483C] hover:border-[#4A2511]/50"
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              disabled={draftCount === 0}
              onClick={handleApplyDraftFilters}
              className={`mt-7 w-full min-h-[48px] rounded-[2px] text-sm font-medium flex items-center justify-center gap-2 transition-colors ${
                draftCount > 0
                  ? "bg-[#4A2511] hover:bg-[#3B1D0D] text-[#FAF7F2] cursor-pointer"
                  : "bg-[#EDE4D8] text-[#7C6A5E] cursor-not-allowed"
              }`}
            >
              <span>Terapkan filter ({draftCount})</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {sortModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Urutkan koleksi"
        >
          <div
            onClick={() => setSortModalOpen(false)}
            className="fixed inset-0 bg-[#2C1A12]/60 backdrop-blur-[2px] animate-fade-in"
          />

          <div className="relative z-10 w-full sm:max-w-md bg-[#FAF7F2] border border-[#E3D7C7] rounded-t-xl sm:rounded-[2px] p-6 sm:p-8 animate-slide-up">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-editorial text-2xl text-[#2C1A12]">
                  Urutkan koleksi
                </h2>
                <p className="text-xs sm:text-sm text-[#5E483C] mt-1">
                  Mengurutkan koleksi yang sedang ditampilkan.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSortModalOpen(false)}
                aria-label="Tutup urutan"
                className="w-11 h-11 -mt-2 -mr-2 flex items-center justify-center text-[#2C1A12] hover:text-[#7D581B] cursor-pointer"
              >
                <X className="w-5 h-5 stroke-[1.6]" />
              </button>
            </div>

            <div className="mt-5 space-y-2.5">
              {SORT_OPTIONS.map((opt) => {
                const isActive = sortBy === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setSortBy(opt.id);
                      setSortModalOpen(false);
                    }}
                    className={`w-full min-h-[48px] px-4 py-3 text-left text-sm rounded-[2px] border flex items-center justify-between transition-colors cursor-pointer ${
                      isActive
                        ? "bg-[#F2EAE0] border-[#E3D7C7] border-l-[3px] border-l-[#4A2511] text-[#2C1A12] font-medium"
                        : "bg-[#FAF7F2] border-[#E3D7C7] text-[#5E483C] hover:border-[#4A2511]/50"
                    }`}
                  >
                    <span>{opt.label}</span>
                    {isActive && <Check className="w-4 h-4 text-[#4A2511]" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
