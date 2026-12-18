import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import { ACTIVE_PROMO_CODE, useCart } from "../context/CartContext";
import { formatRupiah } from "../data/products";

export default function CartPage() {
  const {
    items = [],
    subtotal = 0,
    discount = 0,
    promoCode = "",
    updateQuantity,
    removeFromCart,
    applyPromo,
    removePromo,
    setIsChatOpen,
  } = useCart();

  const [promoInput, setPromoInput] = useState("");
  const [promoError, setPromoError] = useState("");

  const total = Math.max(0, subtotal - discount);

  const handleApplyPromo = (codeToApply = promoInput) => {
    const result = applyPromo(codeToApply);
    if (result.success) {
      setPromoError("");
      setPromoInput("");
    } else {
      setPromoError("Kode promo tidak valid");
    }
  };

  return (
    <div className="bg-[#FAF7F2] text-[#2C1A12] min-h-[68vh]">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-16 pt-10 sm:pt-14 pb-20">
        <header className="max-w-xl">
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#7D581B] font-medium">
            Pilihan Personal Anda
          </p>
          <h1 className="font-editorial text-4xl sm:text-5xl text-[#2C1A12] mt-2 font-normal">
            Tas belanja
          </h1>
          <p className="text-sm sm:text-[15px] text-[#5E483C] mt-2.5">
            Selangkah lebih dekat pada keanggunan.
          </p>
        </header>

        {items.length === 0 ? (
          <div className="mt-12 py-16 px-6 sm:px-10 bg-[#F2EAE0]/55 border border-[#E3D7C7] rounded-[2px] max-w-xl">
            <div className="w-12 h-12 rounded-full bg-[#FAF7F2] border border-[#E3D7C7] flex items-center justify-center text-[#7D581B]">
              <ShoppingBag className="w-5 h-5 stroke-[1.5]" />
            </div>
            <h2 className="font-editorial text-2xl sm:text-3xl text-[#2C1A12] mt-5 font-normal">
              Cerita Anda dimulai di sini.
            </h2>
            <p className="text-sm text-[#5E483C] mt-2.5 leading-relaxed max-w-md">
              Tas Anda masih kosong. Temukan batik yang menemani momen istimewa
              Anda.
            </p>
            <Link
              to="/katalog"
              className="mt-7 inline-flex items-center justify-center gap-2.5 bg-[#4A2511] hover:bg-[#3B1D0D] text-[#FAF7F2] px-7 py-3.5 text-sm font-medium rounded-[2px] transition-colors min-h-[46px]"
            >
              <span>Jelajahi koleksi</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 lg:grid-cols-[1.35fr_1fr] gap-10 lg:gap-14 items-start">
            <div>
              <div className="divide-y divide-[#E3D7C7] border-t border-b border-[#E3D7C7]">
                {items.map((item) => (
                  <div
                    key={item.cartKey}
                    className="py-6 flex gap-4 sm:gap-6 items-start"
                  >
                    <Link
                      to={`/produk/${item.id}`}
                      className="w-20 sm:w-24 aspect-[3/4] shrink-0 bg-[#F2EAE0] overflow-hidden rounded-[2px]"
                    >
                      <img
                        src={item.image || item.fallbackImage}
                        onError={(e) => {
                          if (
                            item.fallbackImage &&
                            e.currentTarget.src !== item.fallbackImage
                          ) {
                            e.currentTarget.src = item.fallbackImage;
                          }
                        }}
                        alt={item.name}
                        className="w-full h-full object-cover object-top"
                      />
                    </Link>

                    <div className="min-w-0 flex-1 flex flex-col justify-between">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <Link
                            to={`/produk/${item.id}`}
                            className="font-editorial text-lg sm:text-xl text-[#2C1A12] hover:text-[#7D581B] transition-colors leading-snug block"
                          >
                            {item.name}
                          </Link>
                          <p className="text-xs sm:text-sm text-[#5E483C] mt-1">
                            Ukuran {item.size}
                            {item.color ? ` · ${item.color}` : ""}
                          </p>
                          <p className="text-sm sm:text-base font-medium text-[#2C1A12] mt-2">
                            {formatRupiah(item.price * item.quantity)}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeFromCart(item.cartKey)}
                          aria-label={`Hapus ${item.name}`}
                          className="text-xs text-[#5E483C] hover:text-[#9E2A2B] inline-flex items-center gap-1 py-1 cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5 sm:hidden" />
                          <span>Hapus</span>
                        </button>
                      </div>

                      <div className="mt-4 flex items-center gap-3">
                        <div className="inline-flex items-center border border-[#E3D7C7] bg-[#FAF7F2] rounded-[2px]">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.cartKey, -1)}
                            aria-label="Kurangi jumlah"
                            className="w-9 h-9 flex items-center justify-center text-[#2C1A12] hover:bg-[#F2EAE0] transition-colors cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-10 text-center text-sm font-medium text-[#2C1A12]">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.cartKey, 1)}
                            aria-label="Tambah jumlah"
                            className="w-9 h-9 flex items-center justify-center text-[#2C1A12] hover:bg-[#F2EAE0] transition-colors cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        {item.quantity > 1 && (
                          <span className="text-xs text-[#5E483C]">
                            {formatRupiah(item.price)} / potong
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-8 p-5 sm:p-6 bg-[#F2EAE0]/55 border border-[#E3D7C7] rounded-[2px] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <p className="font-editorial text-lg text-[#2C1A12]">
                    Ragu dengan ukurannya?
                  </p>
                  <p className="text-xs sm:text-sm text-[#5E483C] mt-1">
                    Asisten Riana dapat membantu mencocokkan ukuran tubuh dan
                    siluet koleksi.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsChatOpen(true)}
                  className="min-h-[44px] px-5 bg-[#4A2511] hover:bg-[#3B1D0D] text-[#FAF7F2] text-xs sm:text-sm font-medium rounded-[2px] inline-flex items-center justify-center gap-2 transition-colors shrink-0 cursor-pointer"
                >
                  <span>Konsultasi dengan Riana</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <aside className="bg-[#F2EAE0] border border-[#E3D7C7] rounded-[2px] p-6 sm:p-8 lg:sticky lg:top-28">
              <h2 className="font-editorial text-2xl sm:text-3xl text-[#2C1A12] font-normal">
                Ringkasan pesanan
              </h2>

              <div className="mt-6 pb-6 border-b border-[#E3D7C7]">
                <label
                  htmlFor="cart-promo-input"
                  className="block text-[11px] uppercase tracking-[0.18em] text-[#7D581B] font-medium mb-2"
                >
                  Kode promo
                </label>

                {promoCode ? (
                  <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 bg-[#FAF7F2] border border-[#B68D40] rounded-[2px]">
                    <div className="flex items-center gap-2 text-xs sm:text-sm text-[#2C1A12]">
                      <Tag className="w-4 h-4 text-[#7D581B]" />
                      <span>
                        <strong>{promoCode}</strong> diterapkan (Potongan 10%)
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        removePromo();
                        setPromoError("");
                      }}
                      aria-label="Hapus kode promo"
                      className="text-[#5E483C] hover:text-[#9E2A2B] p-1 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <>
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        handleApplyPromo(promoInput);
                      }}
                      className="flex gap-2"
                    >
                      <input
                        id="cart-promo-input"
                        type="text"
                        value={promoInput}
                        onChange={(e) => {
                          setPromoInput(e.target.value);
                          if (promoError) setPromoError("");
                        }}
                        placeholder="Masukkan kode promo"
                        className={`flex-1 min-w-0 h-11 px-3.5 bg-[#FAF7F2] border text-sm text-[#2C1A12] placeholder:text-[#5E483C]/65 focus:outline-none rounded-[2px] ${
                          promoError
                            ? "border-[#9E2A2B]"
                            : "border-[#E3D7C7] focus:border-[#4A2511]"
                        }`}
                      />
                      <button
                        type="submit"
                        className="h-11 px-4 bg-[#4A2511] hover:bg-[#3B1D0D] text-[#FAF7F2] text-xs sm:text-sm font-medium rounded-[2px] transition-colors shrink-0 cursor-pointer"
                      >
                        Terapkan
                      </button>
                    </form>

                    {promoError && (
                      <p
                        role="alert"
                        className="mt-2 text-xs font-medium text-[#9E2A2B]"
                      >
                        {promoError}
                      </p>
                    )}

                    <button
                      type="button"
                      onClick={() => handleApplyPromo(ACTIVE_PROMO_CODE)}
                      className="mt-2.5 text-xs text-[#7D581B] hover:text-[#4A2511] underline underline-offset-4 cursor-pointer text-left"
                    >
                      Kode tersedia: {ACTIVE_PROMO_CODE} (Potongan 10%)
                    </button>
                  </>
                )}
              </div>

              <div className="mt-6 space-y-3.5 text-sm">
                <div className="flex items-center justify-between text-[#5E483C]">
                  <span>Subtotal</span>
                  <span className="font-medium text-[#2C1A12]">
                    {formatRupiah(subtotal)}
                  </span>
                </div>

                <div className="flex items-center justify-between text-[#7D581B]">
                  <span>Diskon</span>
                  <span className="font-medium">
                    {discount > 0 ? `-${formatRupiah(discount)}` : "Rp0"}
                  </span>
                </div>

                <div className="flex items-center justify-between text-[#5E483C]">
                  <span>Pengiriman</span>
                  <span className="font-medium text-[#2C1A12]">Gratis</span>
                </div>

                <div className="pt-4 border-t border-[#E3D7C7] flex items-center justify-between text-base">
                  <span className="font-medium text-[#2C1A12]">Total</span>
                  <span className="font-semibold text-[#2C1A12]">
                    {formatRupiah(total)}
                  </span>
                </div>
              </div>

              <Link
                to="/checkout"
                className="mt-6 w-full min-h-[48px] bg-[#4A2511] hover:bg-[#3B1D0D] text-[#FAF7F2] text-sm font-medium rounded-[2px] flex items-center justify-center gap-2 transition-colors"
              >
                <span>Lanjut ke Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <p className="mt-3 text-xs text-[#5E483C] text-center">
                Pembayaran disimulasikan di checkout.
              </p>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
