import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { PRODUCTS } from "../data/products";
import ProductCard from "../components/ProductCard";
import { useCart } from "../context/CartContext";

const HERO_DESKTOP = `${import.meta.env.BASE_URL}images/hero-batik-desktop.jpg`;
const HERO_MOBILE = `${import.meta.env.BASE_URL}images/hero-batik.jpg`;
const CANTING_IMAGE = `${import.meta.env.BASE_URL}images/batik-canting.jpg`;
const CANTING_FALLBACK = `${import.meta.env.BASE_URL}images/kain-wahyu-tumurun.jpg`;

const HERITAGE_PILLARS = [
  {
    eyebrow: "KRIYA TANGAN",
    num: "01",
    title: "Batik Tulis & Sutra ATBM",
  },
  {
    eyebrow: "WARNA ALAM",
    num: "02",
    title: "Pewarnaan Alam Nusantara",
  },
  {
    eyebrow: "RUMAH BATIK",
    num: "03",
    title: "Showroom Solo & Bintaro",
  },
];

export default function HomePage() {
  const { products = [], setIsChatOpen, setIsConsultOpen } = useCart();
  const catalog = products.length > 0 ? products : PRODUCTS;

  // 8 koleksi kurasi untuk carousel "Koleksi Pilihan" (4 tampil per halaman di desktop)
  const featuredItems = catalog.filter((p) => p.featured);
  const curatedList = featuredItems.length >= 4 ? featuredItems.slice(0, 8) : catalog.slice(0, 8);
  const [carouselPage, setCarouselPage] = useState(0);
  const itemsPerPage = 4;
  const totalPages = Math.max(1, Math.ceil(curatedList.length / itemsPerPage));

  const visibleProducts = curatedList.slice(
    carouselPage * itemsPerPage,
    carouselPage * itemsPerPage + itemsPerPage,
  );

  const handlePrev = () => {
    setCarouselPage((prev) => (prev === 0 ? totalPages - 1 : prev - 1));
  };

  const handleNext = () => {
    setCarouselPage((prev) => (prev === totalPages - 1 ? 0 : prev + 1));
  };

  return (
    <div className="bg-[#FAF7F2] text-[#2C1A12]">
      {/* ==================== 1. HERO FULL-BLEED DARK EDITORIAL ==================== */}
      <section className="relative bg-[#2C1912] text-[#FAF7F2] overflow-hidden">
        {/* Desktop Full-Bleed Atmospheric Background */}
        <div className="hidden lg:block absolute inset-0 pointer-events-none">
          <img
            src={HERO_DESKTOP}
            onError={(e) => {
              if (e.currentTarget.src !== HERO_MOBILE) {
                e.currentTarget.src = HERO_MOBILE;
              }
            }}
            alt=""
            aria-hidden="true"
            className="absolute right-0 top-0 h-full w-[64%] object-cover object-top"
          />
          {/* Gradasi mulus sogan gelap dari kiri ke foto model di kanan */}
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(90deg, #2C1912 0%, #2C1912 36%, rgba(44,25,18,0.88) 49%, rgba(44,25,18,0.38) 62%, rgba(44,25,18,0.06) 80%, rgba(44,25,18,0) 100%)",
            }}
          />
        </div>

        {/* Mobile Top Photo */}
        <div className="lg:hidden relative aspect-[4/4.1] sm:aspect-[16/10] bg-[#2C1912] overflow-hidden">
          <img
            src={HERO_MOBILE}
            onError={(e) => {
              if (e.currentTarget.src !== HERO_DESKTOP) {
                e.currentTarget.src = HERO_DESKTOP;
              }
            }}
            alt="Koleksi Batik Riana Kesuma"
            className="w-full h-full object-cover object-top"
          />
          <div
            className="absolute inset-x-0 bottom-0 h-24 pointer-events-none"
            style={{
              background:
                "linear-gradient(180deg, rgba(44,25,18,0) 0%, #2C1912 100%)",
            }}
          />
        </div>

        {/* Hero Text Content */}
        <div className="relative z-10 max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 pt-8 pb-12 lg:py-20 lg:min-h-[600px] xl:min-h-[650px] flex flex-col justify-between">
          <div className="my-auto max-w-xl">
            {/* Eyebrow dengan garis emas tipis */}
            <div className="flex items-center gap-3">
              <span className="w-6 h-[1px] bg-[#B68D40]" />
              <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.24em] text-[#B68D40] font-medium">
                Solo Heritage • Sejak 1997
              </p>
            </div>

            <h1 className="font-editorial text-[38px] sm:text-5xl lg:text-[62px] leading-[1.06] text-[#FAF7F2] font-normal mt-5">
              Warisan Halus untuk
              <br />
              <em className="italic font-normal">Setiap Generasi</em>
            </h1>

            <p className="text-sm sm:text-[15px] text-[#FAF7F2]/80 leading-relaxed mt-5">
              Keindahan batik tulis dalam lembutnya sutra.
            </p>

            <p className="text-[10px] uppercase tracking-[0.26em] text-[#FAF7F2]/65 mt-3">
              Comfort • Elegant • Classic
            </p>

            {/* Dual CTA */}
            <div className="mt-8 flex flex-col sm:flex-row gap-3.5">
              <Link
                to="/katalog"
                className="group inline-flex items-center justify-center gap-3 bg-[#4A2511] hover:bg-[#5E3017] border border-[#B68D40]/55 text-[#FAF7F2] px-7 py-3.5 text-xs sm:text-sm font-medium rounded-[2px] transition-colors min-h-[48px]"
              >
                <span>Jelajahi Koleksi</span>
                <ArrowRight className="w-4 h-4 text-[#B68D40] transition-transform duration-300 group-hover:translate-x-1" />
              </Link>

              <button
                type="button"
                onClick={() =>
                  setIsConsultOpen
                    ? setIsConsultOpen(true)
                    : setIsChatOpen(true)
                }
                className="inline-flex items-center justify-center gap-2 border border-[#FAF7F2]/35 hover:border-[#B68D40] bg-[#2C1912]/40 hover:bg-[#2C1912]/70 text-[#FAF7F2] px-7 py-3.5 text-xs sm:text-sm font-medium rounded-[2px] transition-colors min-h-[48px] cursor-pointer"
              >
                Konsultasi Pre-Order
              </button>
            </div>
          </div>

          {/* Bottom Index Caption */}
          <div className="hidden lg:flex items-center gap-4 pt-12 text-[#FAF7F2]/65">
            <span className="font-editorial italic text-xs text-[#B68D40]">
              01
            </span>
            <span className="w-12 h-[1px] bg-[#FAF7F2]/30" />
            <span className="text-[10px] uppercase tracking-[0.24em]">
              Lookbook / Koleksi Sutra
            </span>
          </div>
        </div>
      </section>

      {/* ==================== 2. STRIP 3 PILAR WARISAN ==================== */}
      <section className="bg-[#F0E7DD] border-b border-[#E3D7C7]">
        <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 py-8 lg:py-9">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-10">
            {HERITAGE_PILLARS.map((pillar) => (
              <div key={pillar.num} className="flex items-start gap-3.5">
                <span className="font-editorial italic text-lg sm:text-xl text-[#7D581B] leading-none pt-5">
                  {pillar.num}
                </span>
                <div>
                  <p className="text-[10px] uppercase tracking-[0.22em] text-[#7D581B] font-medium">
                    {pillar.eyebrow}
                  </p>
                  <p className="font-editorial text-lg sm:text-[21px] text-[#2C1A12] mt-1 leading-snug">
                    {pillar.title}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== 3. KOLEKSI PILIHAN (CAROUSEL) ==================== */}
      <section className="bg-[#FAF7F2] py-16 lg:py-24 border-b border-[#E3D7C7]">
        <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16">
          {/* Header Bar 3 Bagian: Judul | Pill Navigasi | Tautan Lihat Seluruh */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <div className="flex items-center gap-3">
                <span className="w-5 h-[1px] bg-[#7D581B]" />
                <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-[#7D581B] font-medium">
                  Kurasi Rumah Batik
                </p>
              </div>
              <h2 className="font-editorial text-3xl sm:text-4xl lg:text-[42px] text-[#2C1A12] mt-2 font-normal leading-tight">
                Koleksi Pilihan
              </h2>
            </div>

            {/* Kontrol Carousel Capsule Gelap */}
            <div className="flex items-center justify-between md:justify-end gap-6 lg:gap-10">
              <div
                aria-label="Navigasi koleksi pilihan"
                className="inline-flex items-center gap-1 bg-[#2C1A12] text-[#FAF7F2] rounded-full px-2 py-1.5 shadow-sm"
              >
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Koleksi sebelumnya"
                  className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Koleksi berikutnya"
                  className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <Link
                to="/katalog"
                className="group inline-flex items-center gap-3 pb-1.5 border-b border-[#2C1A12]/40 hover:border-[#7D581B] text-xs sm:text-sm text-[#2C1A12] hover:text-[#7D581B] transition-colors"
              >
                <span>Lihat Seluruh Koleksi</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </div>
          </div>

          <div
            key={carouselPage}
            className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 sm:gap-x-7 gap-y-10 animate-fade-in"
          >
            {visibleProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* ==================== 4. TENTANG RIANA KESUMA (EDITORIAL STORY) ==================== */}
      <section id="cerita-kami" className="bg-[#FAF7F2] py-16 lg:py-24">
        <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
            {/* Kolom Kiri: Foto Canting Batik Tulis + Caption FIG. 01 */}
            <div className="lg:col-span-5">
              <div className="aspect-square bg-[#F2EAE0] overflow-hidden rounded-[2px]">
                <img
                  src={CANTING_IMAGE}
                  onError={(e) => {
                    if (e.currentTarget.src !== CANTING_FALLBACK) {
                      e.currentTarget.src = CANTING_FALLBACK;
                    }
                  }}
                  alt="Proses membatik tulis dengan canting oleh perajin Batik Riana Kesuma Solo"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="mt-3 flex items-center justify-between gap-4 text-[10px] sm:text-[11px]">
                <span className="uppercase tracking-[0.2em] text-[#7D581B] font-medium">
                  Fig. 01 / Proses Batik Tulis
                </span>
                <span className="font-editorial italic text-xs sm:text-sm text-[#5E483C]">
                  Solo, Jawa Tengah
                </span>
              </div>
            </div>

            {/* Kolom Kanan: Narasi Tentang Riana Kesuma */}
            <div className="lg:col-span-7 lg:pl-6 max-w-xl">
              <div className="flex items-center gap-3">
                <span className="w-5 h-[1px] bg-[#7D581B]" />
                <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-[#7D581B] font-medium">
                  Cerita di Balik Kain
                </p>
              </div>

              <h2 className="font-editorial text-4xl sm:text-5xl leading-[1.1] text-[#2C1A12] mt-4 font-normal">
                Tentang
                <br />
                <em className="italic font-normal">Riana Kesuma</em>
              </h2>

              <div className="mt-6 space-y-4 text-sm sm:text-[15px] text-[#5E483C] leading-[1.85]">
                <p>
                  Di Solo, pada 1997, Riana Kusuma Astuti mendirikan rumah batik
                  yang menyatukan ketelitian batik tulis dengan kelembutan
                  sutra.
                </p>
                <p>
                  Dari satu tarikan canting hingga sehelai busana, tangan para
                  perajin menjaga cerita itu tetap hidup. Melalui Tjah Ayoe,
                  cerita yang sama menyapa generasi baru.
                </p>
              </div>

              <div className="mt-8">
                <Link
                  to="/about-us"
                  className="group inline-flex items-center gap-2 pb-1.5 border-b border-[#2C1A12]/50 hover:border-[#7D581B] text-sm font-medium text-[#2C1A12] hover:text-[#7D581B] transition-colors"
                >
                  <span>Baca Kisah Kami</span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
