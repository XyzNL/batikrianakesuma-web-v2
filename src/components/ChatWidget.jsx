import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowRight, MessageSquare, Send, X } from "lucide-react";
import { useCart } from "../context/CartContext";
import { PRODUCTS, formatProductPrice } from "../data/products";
import { sendChatMessage } from "../services/api";

const QUICK_PROMPTS = [
  "Rekomendasi acara formal",
  "Panduan ukuran",
  "Perawatan sutra",
  "Alamat showroom Bintaro",
];

export default function ChatWidget() {
  const {
    products = [],
    isChatOpen,
    setIsChatOpen,
    setIsConsultOpen,
  } = useCart();
  const location = useLocation();
  const catalog = products.length > 0 ? products : PRODUCTS;

  const isCheckout = location.pathname === "/checkout";
  const isProductDetail = location.pathname.startsWith("/produk/");

  const initialProduct =
    catalog.find((p) => p.id === "dress-sutra-batik-tulis-putih-hitam") ||
    catalog[0];

  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [messages, setMessages] = useState([
    {
      sender: "bot",
      text: "Selamat datang! Saya Riana, konsultan batik personal Anda. Ingin mencari koleksi untuk acara formal, panduan ukuran, atau lokasi showroom kami?",
      product: initialProduct,
      actionType: "product",
    },
  ]);

  const endRef = useRef(null);

  useEffect(() => {
    if (isChatOpen) {
      endRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isChatOpen, isSending]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape" && isChatOpen) {
        setIsChatOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isChatOpen, setIsChatOpen]);

  const handleSend = async (rawText) => {
    const clean = rawText.trim();
    if (!clean || isSending) return;

    setMessages((prev) => [...prev, { sender: "user", text: clean }]);
    setInput("");
    setIsSending(true);

    try {
      const response = await sendChatMessage(clean, catalog);
      setMessages((prev) => [
        ...prev,
        {
          sender: "bot",
          text: response.reply,
          product: response.product || null,
          actionType: response.actionType || "none",
        },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <>
      {!isChatOpen && !isCheckout && (
        <>
          <button
            type="button"
            onClick={() => setIsChatOpen(true)}
            aria-label="Buka Asisten Riana"
            className="hidden lg:inline-flex fixed bottom-6 right-6 z-40 items-center gap-2.5 px-5 py-3 rounded-full bg-[#4A2511] hover:bg-[#3B1D0D] text-[#FAF7F2] border border-[#B68D40] text-sm font-medium shadow-md transition-colors cursor-pointer"
          >
            <MessageSquare className="w-4 h-4 text-[#B68D40]" />
            <span>Tanya Asisten Riana</span>
          </button>

          <button
            type="button"
            onClick={() => setIsChatOpen(true)}
            aria-label="Buka Asisten Riana"
            className={`lg:hidden fixed right-4 z-40 w-12 h-12 rounded-full bg-[#4A2511] hover:bg-[#3B1D0D] text-[#FAF7F2] border border-[#B68D40] shadow-md flex items-center justify-center transition-colors cursor-pointer ${
              isProductDetail ? "bottom-24" : "bottom-5"
            }`}
          >
            <MessageSquare className="w-5 h-5 text-[#FAF7F2]" />
          </button>
        </>
      )}

      {isChatOpen && (
        <div
          className="fixed inset-0 z-50 lg:inset-auto lg:bottom-6 lg:right-6 flex items-end lg:items-center justify-center"
          role="dialog"
          aria-modal="true"
          aria-label="Asisten Riana"
        >
          <div
            onClick={() => setIsChatOpen(false)}
            className="fixed inset-0 bg-[#2C1A12]/60 backdrop-blur-[2px] lg:hidden animate-fade-in"
          />

          <div className="relative z-10 w-full h-[86vh] sm:h-[580px] lg:w-[390px] bg-[#FAF7F2] border border-[#E3D7C7] rounded-t-xl lg:rounded-[2px] shadow-2xl flex flex-col overflow-hidden animate-slide-up">
            <div className="px-5 py-4 bg-[#FAF7F2] border-b border-[#E3D7C7] flex items-start justify-between gap-3">
              <div>
                <h2 className="font-editorial text-2xl text-[#2C1A12] leading-tight">
                  Asisten Riana
                </h2>
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#7D581B] font-medium mt-1">
                  Konsultasi Personal
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsChatOpen(false)}
                aria-label="Tutup Asisten Riana"
                className="w-11 h-11 -mt-2 -mr-2 flex items-center justify-center text-[#2C1A12] hover:text-[#7D581B] cursor-pointer"
              >
                <X className="w-5 h-5 stroke-[1.6]" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4 bg-[#FAF7F2]">
              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex flex-col animate-fade-up ${
                    msg.sender === "user" ? "items-end" : "items-start"
                  }`}
                >
                  <div
                    className={`max-w-[88%] px-4 py-3 text-sm leading-relaxed rounded-[2px] ${
                      msg.sender === "user"
                        ? "bg-[#4A2511] text-[#FAF7F2]"
                        : "bg-[#F2EAE0] border border-[#E3D7C7] text-[#2C1A12]"
                    }`}
                  >
                    <p>{msg.text}</p>

                    {msg.sender === "bot" && msg.product && (
                      <Link
                        to={`/produk/${msg.product.id}`}
                        onClick={() => setIsChatOpen(false)}
                        className="mt-3 p-2.5 bg-[#FAF7F2] border border-[#E3D7C7] hover:border-[#4A2511] rounded-[2px] flex items-center gap-3 transition-colors"
                      >
                        <div className="w-11 h-[58px] shrink-0 bg-[#F2EAE0] overflow-hidden rounded-[2px]">
                          <img
                            src={
                              msg.product.images?.[0] ||
                              msg.product.fallbackImage
                            }
                            onError={(e) => {
                              if (
                                msg.product.fallbackImage &&
                                e.currentTarget.src !==
                                  msg.product.fallbackImage
                              ) {
                                e.currentTarget.src = msg.product.fallbackImage;
                              }
                            }}
                            alt={msg.product.name}
                            className="w-full h-full object-cover object-top"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="font-editorial text-xs sm:text-sm text-[#2C1A12] leading-snug line-clamp-2">
                            {msg.product.name}
                          </p>
                          <p className="text-xs font-medium text-[#7D581B] mt-1 inline-flex items-center gap-1">
                            <span>{formatProductPrice(msg.product)}</span>
                            <ArrowRight className="w-3 h-3" />
                          </p>
                        </div>
                      </Link>
                    )}

                    {msg.sender === "bot" &&
                      msg.actionType === "consultation" && (
                        <button
                          type="button"
                          onClick={() => {
                            setIsChatOpen(false);
                            if (setIsConsultOpen) setIsConsultOpen(true);
                          }}
                          className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-[#4A2511] underline underline-offset-4 cursor-pointer"
                        >
                          <span>Lihat Kontak Showroom</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                  </div>
                </div>
              ))}

              {isSending && (
                <div className="flex items-start">
                  <div className="px-4 py-2.5 bg-[#F2EAE0] border border-[#E3D7C7] rounded-[2px] text-xs text-[#5E483C]">
                    Riana sedang menyiapkan rekomendasi...
                  </div>
                </div>
              )}

              <div ref={endRef} />
            </div>

            <div className="px-5 pt-3 pb-2 bg-[#FAF7F2] border-t border-[#E3D7C7]">
              <p className="text-[10px] uppercase tracking-[0.2em] text-[#7D581B] font-medium mb-2">
                Tanyakan Riana
              </p>
              <div className="grid grid-cols-2 gap-2">
                {QUICK_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => handleSend(prompt)}
                    className="min-h-[38px] px-2.5 py-1.5 text-[11px] leading-snug text-center bg-[#F2EAE0]/65 hover:bg-[#F2EAE0] border border-[#E3D7C7] hover:border-[#4A2511] text-[#2C1A12] rounded-[2px] transition-colors cursor-pointer"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend(input);
              }}
              className="p-4 pt-2.5 bg-[#FAF7F2] flex items-center gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Tanyakan tentang batik..."
                className="flex-1 h-11 px-3.5 bg-[#F2EAE0]/60 border border-[#E3D7C7] focus:border-[#4A2511] focus:outline-none text-sm text-[#2C1A12] placeholder:text-[#5E483C]/70 rounded-[2px]"
              />
              <button
                type="submit"
                disabled={isSending || !input.trim()}
                aria-label="Kirim pesan"
                className="w-11 h-11 bg-[#4A2511] hover:bg-[#3B1D0D] disabled:bg-[#E3D7C7] disabled:text-[#7C6A5E] text-[#FAF7F2] rounded-[2px] flex items-center justify-center transition-colors shrink-0 cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
