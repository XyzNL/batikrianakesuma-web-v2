import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CreditCard,
  Package,
  ShieldCheck,
  ShoppingBag,
  Tag,
  Truck,
  X,
} from "lucide-react";
import { ACTIVE_PROMO_CODE, useCart } from "../context/CartContext";
import { formatRupiah } from "../data/products";

const SHIPPING_OPTIONS = [
  {
    id: "reguler",
    name: "Reguler",
    eta: "3–5 hari kerja",
    cost: 0,
    priceLabel: "Gratis",
  },
  {
    id: "cepat",
    name: "Cepat",
    eta: "2–3 hari kerja",
    cost: 35000,
    priceLabel: "Rp35.000",
  },
  {
    id: "ekspres",
    name: "Ekspres",
    eta: "1–2 hari kerja",
    cost: 65000,
    priceLabel: "Rp65.000",
  },
];

const PAYMENT_OPTIONS = [
  {
    id: "va",
    name: "Virtual Account",
    desc: "BCA, Mandiri, BNI, BRI",
  },
  {
    id: "qris",
    name: "QRIS",
    desc: "Pindai melalui aplikasi pembayaran",
  },
  {
    id: "card",
    name: "Kartu Kredit/Debit",
    desc: "Visa dan Mastercard",
  },
];

const SAVED_ADDRESS = {
  nama: "Maya Pratama",
  email: "maya.pratama@gmail.com",
  telepon: "+62 812-8450-1920",
  alamat: "Jl. Bintaro Utama 3A No. 18, Pondok Aren",
  kota: "Tangerang Selatan, Banten",
  kodePos: "15225",
};

const EMPTY_FORM = {
  nama: "",
  email: "",
  telepon: "",
  alamat: "",
  kota: "",
  kodePos: "",
};

function validateAddress(values) {
  const errs = {};
  if (!values.nama.trim()) {
    errs.nama = "Nama lengkap wajib diisi";
  }
  if (!values.email.trim()) {
    errs.email = "Email wajib diisi";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errs.email = "Format email tidak valid";
  }
  const digits = values.telepon.replace(/\D/g, "");
  if (!values.telepon.trim()) {
    errs.telepon = "Nomor WhatsApp wajib diisi";
  } else if (digits.length < 9 || digits.length > 15) {
    errs.telepon = "Nomor WhatsApp tidak valid";
  }
  if (!values.alamat.trim()) {
    errs.alamat = "Alamat lengkap wajib diisi";
  }
  if (!values.kota.trim()) {
    errs.kota = "Kota/Kabupaten wajib diisi";
  }
  if (!values.kodePos.trim()) {
    errs.kodePos = "Kode pos wajib diisi";
  } else if (!/^\d{5}$/.test(values.kodePos.trim())) {
    errs.kodePos = "Kode pos harus 5 digit angka";
  }
  return errs;
}

function generateOrderNumber() {
  const now = new Date();
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  const seq = String(Math.floor(100 + Math.random() * 900));
  return `BRK-${yy}${mm}${dd}-${seq}`;
}

export default function CheckoutPage() {
  const {
    items = [],
    subtotal = 0,
    discount = 0,
    promoCode = "",
    applyPromo,
    removePromo,
    clearCart,
    setIsChatOpen,
  } = useCart();

  const [step, setStep] = useState(1);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  const [shippingId, setShippingId] = useState("reguler");
  const [paymentId, setPaymentId] = useState("va");

  const [promoInput, setPromoInput] = useState("");
  const [promoError, setPromoError] = useState("");

  const [completedOrder, setCompletedOrder] = useState(null);
  const [trackModalOpen, setTrackModalOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") setTrackModalOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const selectedShipping =
    SHIPPING_OPTIONS.find((s) => s.id === shippingId) || SHIPPING_OPTIONS[0];
  const selectedPayment =
    PAYMENT_OPTIONS.find((p) => p.id === paymentId) || PAYMENT_OPTIONS[0];

  const shippingCost = selectedShipping.cost;
  const total = Math.max(0, subtotal - discount + shippingCost);

  const handleFieldChange = (field, value) => {
    const next = { ...form, [field]: value };
    setForm(next);
    if (touched[field] || errors[field]) {
      const nextErrs = validateAddress(next);
      setErrors((prev) => ({ ...prev, [field]: nextErrs[field] }));
    }
  };

  const handleFieldBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const nextErrs = validateAddress(form);
    setErrors((prev) => ({ ...prev, [field]: nextErrs[field] }));
  };

  const handleFillSavedAddress = () => {
    setForm(SAVED_ADDRESS);
    setErrors({});
    setTouched({
      nama: true,
      email: true,
      telepon: true,
      alamat: true,
      kota: true,
      kodePos: true,
    });
  };

  const handleProceedToShipping = (e) => {
    e.preventDefault();
    const validation = validateAddress(form);
    setErrors(validation);
    setTouched({
      nama: true,
      email: true,
      telepon: true,
      alamat: true,
      kota: true,
      kodePos: true,
    });
    if (Object.keys(validation).length > 0) return;
    setStep(2);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleApplyPromo = (codeToApply = promoInput) => {
    const res = applyPromo(codeToApply);
    if (res.success) {
      setPromoError("");
      setPromoInput("");
    } else {
      setPromoError("Kode promo tidak valid");
    }
  };

  const handleCompleteSimulationOrder = () => {
    const orderSnapshot = {
      orderNumber: generateOrderNumber(),
      items: [...items],
      address: { ...form },
      shipping: selectedShipping,
      payment: selectedPayment,
      promoCode,
      subtotal,
      discount,
      shippingCost,
      total,
    };
    setCompletedOrder(orderSnapshot);
    clearCart();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (completedOrder) {
    return (
      <div className="bg-[#FAF7F2] text-[#2C1A12] min-h-[70vh]">
        <div className="max-w-3xl mx-auto px-5 sm:px-10 py-12 sm:py-16">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#F2EAE0] border border-[#E3D7C7] rounded-[2px] text-[11px] uppercase tracking-[0.16em] text-[#7D581B] font-medium">
            <Check className="w-3.5 h-3.5 text-[#4A2511]" />
            <span>Status Pesanan Simulasi (Sandbox)</span>
          </div>

          <h1 className="font-editorial text-4xl sm:text-5xl leading-[1.12] text-[#2C1A12] mt-5 font-normal">
            Terima kasih.
            <br />
            Cerita baru menanti.
          </h1>

          <p className="mt-5 text-xs uppercase tracking-[0.2em] text-[#7D581B] font-semibold">
            No. Pesanan {completedOrder.orderNumber}
          </p>

          <p className="mt-2 text-sm text-[#5E483C] leading-relaxed max-w-xl">
            Simulasi pesanan selesai. Tidak ada pembayaran, pengiriman, atau
            email yang diproses.
          </p>

          <div className="mt-7 flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={() => setTrackModalOpen(true)}
              className="min-h-[46px] px-6 border border-[#D6C7B4] hover:border-[#4A2511] bg-[#FAF7F2] text-sm font-medium text-[#2C1A12] rounded-[2px] transition-colors cursor-pointer"
            >
              Lacak pesanan
            </button>

            <Link
              to="/"
              className="min-h-[46px] px-7 bg-[#4A2511] hover:bg-[#3B1D0D] text-[#FAF7F2] text-sm font-medium rounded-[2px] inline-flex items-center justify-center gap-2 transition-colors"
            >
              <span>Kembali ke Beranda</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <p className="mt-5 text-xs text-[#5E483C]">
            Butuh bantuan?{" "}
            <button
              type="button"
              onClick={() => setIsChatOpen(true)}
              className="text-[#4A2511] underline underline-offset-4 hover:text-[#7D581B] cursor-pointer"
            >
              Asisten Riana selalu siap menemani.
            </button>
          </p>

          <div className="mt-10 pt-8 border-t border-[#E3D7C7] space-y-4">
            {completedOrder.items.map((item) => (
              <div
                key={item.cartKey}
                className="flex items-center gap-4 pb-4 border-b border-[#E3D7C7]/70"
              >
                <div className="w-14 h-[74px] shrink-0 bg-[#F2EAE0] overflow-hidden rounded-[2px]">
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
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-editorial text-base sm:text-lg text-[#2C1A12]">
                    {item.name}
                  </p>
                  <p className="text-xs text-[#5E483C] mt-1">
                    Ukuran {item.size} · Jumlah {item.quantity}
                  </p>
                </div>
                <p className="text-sm font-medium text-[#2C1A12] shrink-0">
                  {formatRupiah(item.price * item.quantity)}
                </p>
              </div>
            ))}
          </div>

          <section className="mt-8 bg-[#F2EAE0] border border-[#E3D7C7] rounded-[2px] p-6 sm:p-8">
            <h2 className="font-editorial text-2xl text-[#2C1A12] font-normal">
              Ringkasan pembelian
            </h2>

            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4 pb-5 border-b border-[#E3D7C7] text-xs sm:text-sm text-[#5E483C]">
              <div>
                <p className="text-[10px] uppercase tracking-[0.18em] text-[#7D581B] font-medium">
                  Alamat Pengiriman
                </p>
                <p className="font-medium text-[#2C1A12] mt-1">
                  {completedOrder.address.nama}
                </p>
                <p className="mt-0.5">{completedOrder.address.alamat}</p>
                <p>
                  {completedOrder.address.kota} {completedOrder.address.kodePos}
                </p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-[0.18em] text-[#7D581B] font-medium">
                  Pengiriman &amp; Pembayaran
                </p>
                <p className="text-[#2C1A12] mt-1">
                  {completedOrder.shipping.name} ({completedOrder.shipping.eta})
                </p>
                <p className="mt-0.5">
                  {completedOrder.payment.name} (Simulasi)
                </p>
              </div>
            </div>

            <div className="mt-5 space-y-2.5 text-sm">
              <div className="flex justify-between text-[#5E483C]">
                <span>Subtotal</span>
                <span className="font-medium text-[#2C1A12]">
                  {formatRupiah(completedOrder.subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-[#7D581B]">
                <span>
                  Diskon
                  {completedOrder.promoCode
                    ? ` (${completedOrder.promoCode})`
                    : ""}
                </span>
                <span className="font-medium">
                  {completedOrder.discount > 0
                    ? `-${formatRupiah(completedOrder.discount)}`
                    : "Rp0"}
                </span>
              </div>
              <div className="flex justify-between text-[#5E483C]">
                <span>Pengiriman</span>
                <span className="font-medium text-[#2C1A12]">
                  {completedOrder.shippingCost === 0
                    ? "Gratis"
                    : formatRupiah(completedOrder.shippingCost)}
                </span>
              </div>
              <div className="pt-3.5 border-t border-[#E3D7C7] flex justify-between text-base">
                <span className="font-medium text-[#2C1A12]">Total</span>
                <span className="font-semibold text-[#2C1A12]">
                  {formatRupiah(completedOrder.total)}
                </span>
              </div>
            </div>
          </section>
        </div>

        {trackModalOpen && (
          <div
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-label="Lacak Pesanan"
          >
            <div
              onClick={() => setTrackModalOpen(false)}
              className="fixed inset-0 bg-[#2C1A12]/60 backdrop-blur-[2px] animate-fade-in"
            />
            <div className="relative z-10 w-full sm:max-w-md bg-[#FAF7F2] border border-[#E3D7C7] rounded-t-xl sm:rounded-[2px] p-6 sm:p-8 animate-slide-up">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="font-editorial text-2xl text-[#2C1A12]">
                    Lacak Pesanan
                  </h2>
                  <p className="text-xs uppercase tracking-[0.18em] text-[#7D581B] font-medium mt-1">
                    {completedOrder.orderNumber}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setTrackModalOpen(false)}
                  aria-label="Tutup pelacakan"
                  className="w-11 h-11 -mt-2 -mr-2 flex items-center justify-center text-[#2C1A12] hover:text-[#7D581B] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <ol className="mt-6 space-y-5">
                <li className="flex gap-3.5">
                  <span className="w-7 h-7 rounded-full bg-[#4A2511] text-[#FAF7F2] flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-4 h-4" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-[#2C1A12]">
                      Pesanan dikonfirmasi
                    </p>
                    <p className="text-xs text-[#5E483C] mt-0.5">
                      Pembayaran simulasi berhasil.
                    </p>
                  </div>
                </li>

                <li className="flex gap-3.5">
                  <span className="w-7 h-7 rounded-full bg-[#F2EAE0] border border-[#4A2511] text-[#4A2511] flex items-center justify-center shrink-0 mt-0.5">
                    <Package className="w-3.5 h-3.5" />
                  </span>
                  <div>
                    <p className="text-sm font-medium text-[#2C1A12]">
                      Sedang disiapkan
                    </p>
                    <p className="text-xs text-[#5E483C] mt-0.5">
                      Tim kami mengemas pilihan Anda.
                    </p>
                  </div>
                </li>

                <li className="flex gap-3.5 opacity-65">
                  <span className="w-7 h-7 rounded-full bg-[#FAF7F2] border border-[#E3D7C7] text-[#5E483C] flex items-center justify-center shrink-0 mt-0.5">
                    <Truck className="w-3.5 h-3.5" />
                  </span>
                  <div>
                    <p className="text-sm font-medium text-[#2C1A12]">
                      Diserahkan ke kurir
                    </p>
                    <p className="text-xs text-[#5E483C] mt-0.5">
                      Nomor resi tampil setelah pengiriman.
                    </p>
                  </div>
                </li>
              </ol>

              <button
                type="button"
                onClick={() => setTrackModalOpen(false)}
                className="mt-7 w-full min-h-[46px] bg-[#4A2511] hover:bg-[#3B1D0D] text-[#FAF7F2] text-sm font-medium rounded-[2px] transition-colors cursor-pointer"
              >
                Kembali ke pesanan
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="bg-[#FAF7F2] text-[#2C1A12] min-h-[65vh]">
        <div className="max-w-xl mx-auto px-6 py-20 text-center">
          <div className="w-12 h-12 mx-auto rounded-full bg-[#F2EAE0] border border-[#E3D7C7] flex items-center justify-center text-[#7D581B]">
            <ShoppingBag className="w-5 h-5" />
          </div>
          <h1 className="font-editorial text-3xl text-[#2C1A12] mt-5 font-normal">
            Tas belanja Anda masih kosong
          </h1>
          <p className="text-sm text-[#5E483C] mt-2">
            Pilih koleksi batik terlebih dahulu sebelum melanjutkan ke checkout.
          </p>
          <Link
            to="/katalog"
            className="mt-7 inline-flex items-center justify-center gap-2 bg-[#4A2511] hover:bg-[#3B1D0D] text-[#FAF7F2] px-7 py-3.5 text-sm font-medium rounded-[2px] transition-colors"
          >
            <span>Jelajahi koleksi</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  const stepsMeta = [
    { num: 1, label: "Alamat" },
    { num: 2, label: "Pengiriman" },
    { num: 3, label: "Pembayaran" },
  ];

  return (
    <div className="bg-[#FAF7F2] text-[#2C1A12] min-h-[70vh]">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-16 pt-8 sm:pt-12 pb-20">
        <Link
          to="/keranjang"
          className="inline-flex items-center gap-2 text-xs sm:text-sm text-[#5E483C] hover:text-[#2C1A12] transition-colors py-1"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Tas belanja</span>
        </Link>

        <h1 className="font-editorial text-4xl sm:text-5xl text-[#2C1A12] mt-3 font-normal">
          Checkout
        </h1>

        <ol className="mt-6 grid grid-cols-3 border-b border-[#E3D7C7]">
          {stepsMeta.map((s) => {
            const isCompleted = step > s.num;
            const isCurrent = step === s.num;
            return (
              <li
                key={s.num}
                className={`pb-3.5 text-xs sm:text-sm flex items-center gap-2 border-b-2 transition-colors ${
                  isCurrent
                    ? "border-[#4A2511] text-[#2C1A12] font-semibold"
                    : isCompleted
                      ? "border-[#B68D40] text-[#7D581B] font-medium"
                      : "border-transparent text-[#5E483C]/75"
                }`}
              >
                {isCompleted ? (
                  <Check className="w-4 h-4 text-[#7D581B] shrink-0" />
                ) : (
                  <span>{s.num}</span>
                )}
                <span>{s.label}</span>
              </li>
            );
          })}
        </ol>

        <div className="mt-9 grid grid-cols-1 lg:grid-cols-[1.35fr_1fr] gap-10 lg:gap-14 items-start">
          <div>
            {step === 1 && (
              <form onSubmit={handleProceedToShipping} noValidate>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-editorial text-2xl sm:text-3xl text-[#2C1A12] font-normal">
                    Alamat pengiriman
                  </h2>
                  <button
                    type="button"
                    onClick={handleFillSavedAddress}
                    className="text-xs font-medium text-[#7D581B] hover:text-[#4A2511] underline underline-offset-4 cursor-pointer"
                  >
                    Isi dari alamat tersimpan
                  </button>
                </div>

                <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                  <div>
                    <label
                      htmlFor="co-nama"
                      className="block text-xs font-medium text-[#5E483C] mb-1.5"
                    >
                      Nama lengkap
                    </label>
                    <input
                      id="co-nama"
                      type="text"
                      value={form.nama}
                      onChange={(e) => handleFieldChange("nama", e.target.value)}
                      onBlur={() => handleFieldBlur("nama")}
                      placeholder="Nama lengkap"
                      className={`w-full h-11 px-3.5 bg-[#F2EAE0]/65 border text-sm text-[#2C1A12] placeholder:text-[#5E483C]/60 focus:outline-none rounded-[2px] ${
                        errors.nama
                          ? "border-[#9E2A2B]"
                          : "border-[#E3D7C7] focus:border-[#4A2511]"
                      }`}
                    />
                    {errors.nama && (
                      <p
                        role="alert"
                        className="mt-1.5 text-xs font-medium text-[#9E2A2B]"
                      >
                        {errors.nama}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="co-email"
                      className="block text-xs font-medium text-[#5E483C] mb-1.5"
                    >
                      Email
                    </label>
                    <input
                      id="co-email"
                      type="email"
                      value={form.email}
                      onChange={(e) =>
                        handleFieldChange("email", e.target.value)
                      }
                      onBlur={() => handleFieldBlur("email")}
                      placeholder="nama@email.com"
                      className={`w-full h-11 px-3.5 bg-[#F2EAE0]/65 border text-sm text-[#2C1A12] placeholder:text-[#5E483C]/60 focus:outline-none rounded-[2px] ${
                        errors.email
                          ? "border-[#9E2A2B]"
                          : "border-[#E3D7C7] focus:border-[#4A2511]"
                      }`}
                    />
                    {errors.email && (
                      <p
                        role="alert"
                        className="mt-1.5 text-xs font-medium text-[#9E2A2B]"
                      >
                        {errors.email}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="co-telepon"
                      className="block text-xs font-medium text-[#5E483C] mb-1.5"
                    >
                      Nomor WhatsApp
                    </label>
                    <input
                      id="co-telepon"
                      type="tel"
                      value={form.telepon}
                      onChange={(e) =>
                        handleFieldChange("telepon", e.target.value)
                      }
                      onBlur={() => handleFieldBlur("telepon")}
                      placeholder="+62 8xx-xxxx-xxxx"
                      className={`w-full h-11 px-3.5 bg-[#F2EAE0]/65 border text-sm text-[#2C1A12] placeholder:text-[#5E483C]/60 focus:outline-none rounded-[2px] ${
                        errors.telepon
                          ? "border-[#9E2A2B]"
                          : "border-[#E3D7C7] focus:border-[#4A2511]"
                      }`}
                    />
                    {errors.telepon && (
                      <p
                        role="alert"
                        className="mt-1.5 text-xs font-medium text-[#9E2A2B]"
                      >
                        {errors.telepon}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="co-alamat"
                      className="block text-xs font-medium text-[#5E483C] mb-1.5"
                    >
                      Alamat lengkap
                    </label>
                    <input
                      id="co-alamat"
                      type="text"
                      value={form.alamat}
                      onChange={(e) =>
                        handleFieldChange("alamat", e.target.value)
                      }
                      onBlur={() => handleFieldBlur("alamat")}
                      placeholder="Nama jalan, nomor rumah, kelurahan"
                      className={`w-full h-11 px-3.5 bg-[#F2EAE0]/65 border text-sm text-[#2C1A12] placeholder:text-[#5E483C]/60 focus:outline-none rounded-[2px] ${
                        errors.alamat
                          ? "border-[#9E2A2B]"
                          : "border-[#E3D7C7] focus:border-[#4A2511]"
                      }`}
                    />
                    {errors.alamat && (
                      <p
                        role="alert"
                        className="mt-1.5 text-xs font-medium text-[#9E2A2B]"
                      >
                        {errors.alamat}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="co-kota"
                      className="block text-xs font-medium text-[#5E483C] mb-1.5"
                    >
                      Kota/Kabupaten
                    </label>
                    <input
                      id="co-kota"
                      type="text"
                      value={form.kota}
                      onChange={(e) => handleFieldChange("kota", e.target.value)}
                      onBlur={() => handleFieldBlur("kota")}
                      placeholder="Kota/Kabupaten, Provinsi"
                      className={`w-full h-11 px-3.5 bg-[#F2EAE0]/65 border text-sm text-[#2C1A12] placeholder:text-[#5E483C]/60 focus:outline-none rounded-[2px] ${
                        errors.kota
                          ? "border-[#9E2A2B]"
                          : "border-[#E3D7C7] focus:border-[#4A2511]"
                      }`}
                    />
                    {errors.kota && (
                      <p
                        role="alert"
                        className="mt-1.5 text-xs font-medium text-[#9E2A2B]"
                      >
                        {errors.kota}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="co-kodepos"
                      className="block text-xs font-medium text-[#5E483C] mb-1.5"
                    >
                      Kode pos
                    </label>
                    <input
                      id="co-kodepos"
                      type="text"
                      inputMode="numeric"
                      maxLength={5}
                      value={form.kodePos}
                      onChange={(e) =>
                        handleFieldChange(
                          "kodePos",
                          e.target.value.replace(/\D/g, ""),
                        )
                      }
                      onBlur={() => handleFieldBlur("kodePos")}
                      placeholder="5 digit kode pos"
                      className={`w-full h-11 px-3.5 bg-[#F2EAE0]/65 border text-sm text-[#2C1A12] placeholder:text-[#5E483C]/60 focus:outline-none rounded-[2px] ${
                        errors.kodePos
                          ? "border-[#9E2A2B]"
                          : "border-[#E3D7C7] focus:border-[#4A2511]"
                      }`}
                    />
                    {errors.kodePos && (
                      <p
                        role="alert"
                        className="mt-1.5 text-xs font-medium text-[#9E2A2B]"
                      >
                        {errors.kodePos}
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-7 space-y-3">
                  <button
                    type="submit"
                    className="w-full min-h-[48px] bg-[#4A2511] hover:bg-[#3B1D0D] text-[#FAF7F2] text-sm font-medium rounded-[2px] flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <span>Lanjut ke pengiriman</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </form>
            )}

            {step === 2 && (
              <div>
                <h2 className="font-editorial text-2xl sm:text-3xl text-[#2C1A12] font-normal">
                  Pilih pengiriman
                </h2>
                <p className="text-sm text-[#5E483C] mt-1">
                  Dikirim ke alamat pilihan Anda.
                </p>

                <div className="mt-5 p-4 sm:p-5 bg-[#F2EAE0]/70 border border-[#E3D7C7] rounded-[2px] text-sm">
                  <p className="font-semibold text-[#2C1A12]">{form.nama}</p>
                  <p className="text-[#5E483C] mt-1">{form.alamat}</p>
                  <p className="text-[#5E483C]">
                    {form.kota} {form.kodePos}
                  </p>
                  <p className="text-xs text-[#5E483C] mt-1">
                    {form.telepon} · {form.email}
                  </p>
                </div>

                <div className="mt-6 space-y-3">
                  {SHIPPING_OPTIONS.map((opt) => {
                    const isSelected = shippingId === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setShippingId(opt.id)}
                        className={`w-full p-4 sm:p-5 rounded-[2px] border text-left flex items-center justify-between gap-4 transition-colors cursor-pointer ${
                          isSelected
                            ? "bg-[#F2EAE0] border-[#E3D7C7] border-l-[3px] border-l-[#4A2511]"
                            : "bg-[#FAF7F2] border-[#E3D7C7] hover:border-[#4A2511]/50"
                        }`}
                      >
                        <div>
                          <p className="text-sm sm:text-base font-medium text-[#2C1A12]">
                            {opt.name}
                          </p>
                          <p className="text-xs text-[#5E483C] mt-0.5">
                            {opt.eta}
                          </p>
                        </div>
                        <p className="text-sm font-semibold text-[#2C1A12] shrink-0">
                          {opt.priceLabel}
                        </p>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-7 space-y-3">
                  <button
                    type="button"
                    onClick={() => {
                      setStep(3);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="w-full min-h-[48px] bg-[#4A2511] hover:bg-[#3B1D0D] text-[#FAF7F2] text-sm font-medium rounded-[2px] flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <span>Lanjut ke pembayaran</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="w-full min-h-[44px] border border-[#E3D7C7] hover:border-[#4A2511] text-sm text-[#2C1A12] rounded-[2px] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Ubah alamat</span>
                  </button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div>
                <h2 className="font-editorial text-2xl sm:text-3xl text-[#2C1A12] font-normal">
                  Metode pembayaran
                </h2>
                <p className="text-sm text-[#5E483C] mt-1">
                  Pilih cara pembayaran yang nyaman untuk Anda.
                </p>

                <div className="mt-6 space-y-3">
                  {PAYMENT_OPTIONS.map((opt) => {
                    const isSelected = paymentId === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setPaymentId(opt.id)}
                        className={`w-full p-4 sm:p-5 rounded-[2px] border text-left flex items-center justify-between gap-4 transition-colors cursor-pointer ${
                          isSelected
                            ? "bg-[#F2EAE0] border-[#E3D7C7] border-l-[3px] border-l-[#4A2511]"
                            : "bg-[#FAF7F2] border-[#E3D7C7] hover:border-[#4A2511]/50"
                        }`}
                      >
                        <div>
                          <p className="text-sm sm:text-base font-medium text-[#2C1A12]">
                            {opt.name}
                          </p>
                          <p className="text-xs text-[#5E483C] mt-0.5">
                            {opt.desc}
                          </p>
                        </div>
                        <CreditCard
                          className={`w-5 h-5 shrink-0 ${
                            isSelected ? "text-[#4A2511]" : "text-[#5E483C]/60"
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>

                <div className="mt-5 p-4 bg-[#F2EAE0]/70 border border-[#E3D7C7] rounded-[2px] flex items-start gap-3">
                  <ShieldCheck className="w-5 h-5 text-[#7D581B] shrink-0 mt-0.5" />
                  <p className="text-xs sm:text-sm text-[#5E483C] leading-relaxed">
                    Simulasi prototipe: tidak ada pembayaran nyata atau data
                    kartu yang diproses.
                  </p>
                </div>

                <div className="mt-7 space-y-3">
                  <button
                    type="button"
                    onClick={handleCompleteSimulationOrder}
                    className="w-full min-h-[50px] bg-[#4A2511] hover:bg-[#3B1D0D] text-[#FAF7F2] text-sm font-medium rounded-[2px] flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <span>Bayar Sekarang (Simulasi)</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="w-full min-h-[44px] border border-[#E3D7C7] hover:border-[#4A2511] text-sm text-[#2C1A12] rounded-[2px] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Kembali ke pengiriman</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          <aside className="bg-[#F2EAE0] border border-[#E3D7C7] rounded-[2px] p-6 sm:p-8 lg:sticky lg:top-28">
            <h2 className="font-editorial text-2xl sm:text-3xl text-[#2C1A12] font-normal">
              Ringkasan pesanan
            </h2>

            <div className="mt-5 space-y-4 pb-5 border-b border-[#E3D7C7]">
              {items.map((item) => (
                <div key={item.cartKey} className="flex gap-3.5 items-start">
                  <div className="w-12 h-16 shrink-0 bg-[#FAF7F2] overflow-hidden rounded-[2px]">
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
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-editorial text-sm sm:text-base text-[#2C1A12] leading-snug line-clamp-2">
                      {item.name}
                    </p>
                    <p className="text-xs text-[#5E483C] mt-0.5">
                      Ukuran {item.size} · Jumlah: {item.quantity}
                    </p>
                    <p className="text-xs sm:text-sm font-medium text-[#2C1A12] mt-1">
                      {formatRupiah(item.price * item.quantity)}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-5 pb-5 border-b border-[#E3D7C7]">
              {promoCode ? (
                <div className="flex items-center justify-between gap-2 px-3 py-2 bg-[#FAF7F2] border border-[#B68D40] rounded-[2px] text-xs">
                  <span className="inline-flex items-center gap-1.5 text-[#2C1A12]">
                    <Tag className="w-3.5 h-3.5 text-[#7D581B]" />
                    <strong>{promoCode}</strong> diterapkan (Potongan 10%)
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      removePromo();
                      setPromoError("");
                    }}
                    aria-label="Hapus kode promo"
                    className="text-[#5E483C] hover:text-[#9E2A2B] p-1 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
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
                      type="text"
                      value={promoInput}
                      onChange={(e) => {
                        setPromoInput(e.target.value);
                        if (promoError) setPromoError("");
                      }}
                      placeholder="Masukkan kode promo"
                      className={`flex-1 min-w-0 h-10 px-3 bg-[#FAF7F2] border text-xs sm:text-sm text-[#2C1A12] placeholder:text-[#5E483C]/65 focus:outline-none rounded-[2px] ${
                        promoError
                          ? "border-[#9E2A2B]"
                          : "border-[#E3D7C7] focus:border-[#4A2511]"
                      }`}
                    />
                    <button
                      type="submit"
                      className="h-10 px-4 bg-[#4A2511] hover:bg-[#3B1D0D] text-[#FAF7F2] text-xs font-medium rounded-[2px] transition-colors shrink-0 cursor-pointer"
                    >
                      Terapkan
                    </button>
                  </form>

                  {promoError && (
                    <p
                      role="alert"
                      className="mt-1.5 text-xs font-medium text-[#9E2A2B]"
                    >
                      {promoError}
                    </p>
                  )}

                  <button
                    type="button"
                    onClick={() => handleApplyPromo(ACTIVE_PROMO_CODE)}
                    className="mt-2 text-xs text-[#7D581B] hover:text-[#4A2511] underline underline-offset-4 cursor-pointer text-left"
                  >
                    Kode tersedia: {ACTIVE_PROMO_CODE} (Potongan 10%)
                  </button>
                </>
              )}
            </div>

            <div className="mt-5 space-y-3 text-sm">
              <div className="flex justify-between text-[#5E483C]">
                <span>Subtotal</span>
                <span className="font-medium text-[#2C1A12]">
                  {formatRupiah(subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-[#7D581B]">
                <span>Diskon</span>
                <span className="font-medium">
                  {discount > 0 ? `-${formatRupiah(discount)}` : "Rp0"}
                </span>
              </div>
              <div className="flex justify-between text-[#5E483C]">
                <span>Pengiriman ({selectedShipping.name})</span>
                <span className="font-medium text-[#2C1A12]">
                  {shippingCost === 0 ? "Gratis" : formatRupiah(shippingCost)}
                </span>
              </div>
              <div className="pt-3.5 border-t border-[#E3D7C7] flex justify-between text-base">
                <span className="font-medium text-[#2C1A12]">Total</span>
                <span className="font-semibold text-[#2C1A12]">
                  {formatRupiah(total)}
                </span>
              </div>
            </div>

            <p className="mt-5 pt-4 border-t border-[#E3D7C7] text-[11px] text-[#5E483C] leading-relaxed">
              Mode Simulasi Pembayaran (Sandbox): tidak memproses transaksi
              finansial nyata.
            </p>
          </aside>
        </div>
      </div>
    </div>
  );
}
