import { Link, useLocation } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { STORE_INFO, buildWhatsAppUrl } from "../data/products";

const BATIK_PATTERN_SVG = encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120" fill="none">
    <path d="M0 60 C20 30, 40 30, 60 60 C80 90, 100 90, 120 60" stroke="#B68D40" stroke-width="1.2" stroke-opacity="0.16"/>
    <path d="M0 120 C20 90, 40 90, 60 120 C80 150, 100 150, 120 120" stroke="#B68D40" stroke-width="1.2" stroke-opacity="0.16"/>
    <path d="M0 0 C20 -30, 40 -30, 60 0 C80 30, 100 30, 120 0" stroke="#B68D40" stroke-width="1.2" stroke-opacity="0.16"/>
    <circle cx="30" cy="30" r="8" stroke="#B68D40" stroke-width="1" stroke-opacity="0.14"/>
    <circle cx="90" cy="90" r="8" stroke="#B68D40" stroke-width="1" stroke-opacity="0.14"/>
    <circle cx="90" cy="30" r="3" fill="#B68D40" fill-opacity="0.14"/>
    <circle cx="30" cy="90" r="3" fill="#B68D40" fill-opacity="0.14"/>
  </svg>`,
);

export default function Footer() {
  const { setIsConsultOpen } = useCart();
  const location = useLocation();
  const isProductDetail = location.pathname.startsWith("/produk/");
  const primaryShowroom = STORE_INFO.showrooms[0];

  return (
    <footer
      className={`relative bg-[#2D1A13] text-[#FAF7F2] overflow-hidden ${
        isProductDetail ? "pb-24 lg:pb-0" : ""
      }`}
      style={{
        backgroundImage: `url("data:image/svg+xml,${BATIK_PATTERN_SVG}")`,
        backgroundSize: "120px 120px",
      }}
    >
      <div className="relative z-10 max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 pt-14 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[1.2fr_1.25fr_1.1fr_0.85fr] gap-10 pb-12">
          {/* Kolom 1: Identitas Merek */}
          <div className="space-y-3">
            <h3 className="font-editorial text-2xl sm:text-[28px] leading-[1.15] tracking-[0.06em] uppercase text-[#FAF7F2] font-normal">
              Batik
              <br />
              Riana Kesuma
            </h3>
            <p className="text-[10px] tracking-[0.26em] text-[#B68D40] uppercase">
              Solo • Est. 1997
            </p>
            <p className="text-xs sm:text-sm text-[#FAF7F2]/75 leading-relaxed pt-1 max-w-xs">
              {STORE_INFO.tagline}
            </p>
          </div>

          {/* Kolom 2: Showroom */}
          <div className="space-y-4">
            <p className="text-[10px] tracking-[0.22em] text-[#B68D40] uppercase font-medium">
              Showroom
            </p>
            <div className="space-y-4 text-xs sm:text-sm text-[#FAF7F2]/80">
              <div className="space-y-1">
                <p className="font-medium text-[#FAF7F2]">Bintaro Jaya</p>
                <p className="text-xs text-[#FAF7F2]/65 leading-relaxed">
                  Jl. Bintaro Utama V, Blok EB1 No. 71
                  <br />
                  Bintaro Jaya, Tangerang Selatan
                </p>
              </div>
              <div className="space-y-1">
                <p className="font-medium text-[#FAF7F2]">Solo</p>
                <p className="text-xs text-[#FAF7F2]/65 leading-relaxed">
                  Jl. Imam Bonjol No. 34, Pasar Kliwon
                  <br />
                  Surakarta, Jawa Tengah
                </p>
              </div>
            </div>
          </div>

          {/* Kolom 3: Gerai */}
          <div className="space-y-4">
            <p className="text-[10px] tracking-[0.22em] text-[#B68D40] uppercase font-medium">
              Gerai
            </p>
            <div className="space-y-4 text-xs sm:text-sm text-[#FAF7F2]/80">
              <div className="space-y-1">
                <p className="font-medium text-[#FAF7F2]">Jakarta</p>
                <p className="text-xs text-[#FAF7F2]/65 leading-relaxed">
                  Pondok Indah Mall (PIM) · Plaza Indonesia
                  <br />
                  Grand Indonesia · Sarinah
                </p>
              </div>
              <div className="space-y-1">
                <p className="font-medium text-[#FAF7F2]">Surabaya</p>
                <p className="text-xs text-[#FAF7F2]/65 leading-relaxed">
                  Tunjungan Plaza
                </p>
              </div>
            </div>
          </div>

          {/* Kolom 4: Layanan */}
          <div className="space-y-4">
            <p className="text-[10px] tracking-[0.22em] text-[#B68D40] uppercase font-medium">
              Layanan
            </p>
            <div className="flex flex-col gap-2.5 text-xs sm:text-sm text-[#FAF7F2]/80">
              <Link
                to="/katalog"
                className="hover:text-[#B68D40] transition-colors"
              >
                Katalog
              </Link>
              <Link
                to="/about-us"
                className="hover:text-[#B68D40] transition-colors"
              >
                Tentang Kami
              </Link>
              <button
                type="button"
                onClick={() => setIsConsultOpen(true)}
                className="text-left hover:text-[#B68D40] transition-colors cursor-pointer"
              >
                Konsultasi Pre-Order
              </button>
              <button
                type="button"
                onClick={() => setIsConsultOpen(true)}
                className="text-left hover:text-[#B68D40] transition-colors cursor-pointer"
              >
                Hubungi Kami
              </button>
              <a
                href={buildWhatsAppUrl(
                  "Halo Batik Riana Kesuma, saya ingin berkonsultasi mengenai koleksi batik.",
                  0,
                )}
                target="_blank"
                rel="noreferrer"
                className="hover:text-[#B68D40] transition-colors"
              >
                WhatsApp
              </a>
              <a
                href={primaryShowroom.phoneHref}
                className="hover:text-[#B68D40] transition-colors"
              >
                Telepon
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-[#FAF7F2]/15 pt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-[#FAF7F2]/55">
          <p>© 2026 {STORE_INFO.brandName}</p>
        </div>
      </div>
    </footer>
  );
}
