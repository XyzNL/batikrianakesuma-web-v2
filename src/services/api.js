import { PRODUCTS, STORE_INFO } from "../data/products";

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");
const REQUEST_TIMEOUT_MS = 6000;

async function fetchWithTimeout(url, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchProducts() {
  if (!API_BASE_URL) {
    return { products: PRODUCTS, source: "catalog" };
  }

  try {
    const res = await fetchWithTimeout(`${API_BASE_URL}/api/products`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const payload = await res.json();
    const list = Array.isArray(payload) ? payload : payload?.data || payload?.products;
    if (Array.isArray(list) && list.length > 0) {
      return { products: list, source: "api" };
    }
  } catch {
    // Fallback otomatis ke katalog lokal 16 SKU jika backend tidak aktif
  }
  return { products: PRODUCTS, source: "catalog" };
}

function buildLocalAssistantReply(message, products = PRODUCTS) {
  const q = message.toLowerCase();

  if (q.includes("formal") || q.includes("resepsi") || q.includes("gala") || q.includes("pesta")) {
    const rec = products.find((p) => p.id === "dress-sutra-batik-tulis-putih-hitam") || products[0];
    return {
      reply:
        "Untuk acara formal atau resepsi, saya merekomendasikan Dress Sutra Batik Tulis Warna Putih Hitam. Motif monokromnya anggun dan mudah dipadukan dengan aksesori netral.",
      product: rec,
      actionType: "product",
    };
  }

  if (q.includes("ukuran") || q.includes("size") || q.includes("dada") || q.includes("pinggang")) {
    const rec = products.find((p) => p.id === "dress-sutra-batik-tulis-putih-hitam") || products[0];
    return {
      reply:
        "Ukur lingkar dada, pinggang, dan pinggul Anda lalu cocokkan dengan Panduan Ukuran (S–XL). Jika berada di antara dua ukuran, pilih ukuran yang lebih lega agar bahan batik jatuh lebih nyaman.",
      product: rec,
      actionType: "size-guide",
    };
  }

  if (q.includes("rawat") || q.includes("cuci") || q.includes("sutra") || q.includes("setrika")) {
    const rec = products.find((p) => p.id === "atasan-blus-sutra-batik-tulis-kuning-kunyit") || products[0];
    return {
      reply:
        "Untuk merawat batik sutra, pilih cuci kering profesional (dry clean) atau cuci tangan lembut memakai sabun lerak. Hindari pemutih, jemur di tempat teduh, dan setrika suhu rendah dari sisi dalam.",
      product: rec,
      actionType: "product",
    };
  }

  if (q.includes("showroom") || q.includes("alamat") || q.includes("bintaro") || q.includes("solo") || q.includes("gerai")) {
    const bintaro = STORE_INFO.showrooms[0];
    const solo = STORE_INFO.showrooms[1];
    return {
      reply: `Anda dapat mengunjungi ${bintaro.shortName} (${bintaro.address}, WA ${bintaro.phoneDisplay}) atau ${solo.shortName} (${solo.address}, WA ${solo.phoneDisplay}). Koleksi kami juga hadir di PIM, Plaza Indonesia, Grand Indonesia, Sarinah, dan Tunjungan Plaza Surabaya.`,
      product: null,
      actionType: "consultation",
    };
  }

  if (q.includes("pre-order") || q.includes("preorder") || q.includes("custom") || q.includes("eksklusif")) {
    const rec = products.find((p) => p.availability === "preorder") || products[products.length - 1];
    return {
      reply:
        "Koleksi Exclusive Silk seperti Silk Monochrome Batik Gown & Long Outer tersedia melalui jalur Pre-Order (By Inquiry) agar motif dan ukuran dapat disesuaikan bersama concierge kami.",
      product: rec,
      actionType: "product",
    };
  }

  if (q.includes("pria") || q.includes("kemeja") || q.includes("bapak") || q.includes("suami")) {
    const rec = products.find((p) => p.category === "Men's") || products[0];
    return {
      reply:
        "Untuk koleksi pria, kami memiliki kemeja batik katun pewarna alam yang sejuk dan rapi untuk kerja maupun acara resmi, mulai dari Rp775.000.",
      product: rec,
      actionType: "product",
    };
  }

  if (q.includes("promo") || q.includes("diskon") || q.includes("kupon")) {
    return {
      reply:
        "Anda dapat mencoba kode promo WARISAN10 pada halaman Tas Belanja atau Checkout untuk mendapatkan simulasi potongan 10% dari subtotal produk.",
      product: null,
      actionType: "none",
    };
  }

  const fallbackRec = products.find((p) => p.id === "dress-sutra-batik-tulis-putih-hitam") || products[0];
  return {
    reply:
      "Tentu, saya siap membantu memilih batik berdasarkan acara, bahan (sutra/katun), ukuran, atau lokasi showroom Batik Riana Kesuma. Ingin mulai dari rekomendasi acara formal atau koleksi harian?",
    product: fallbackRec,
    actionType: "product",
  };
}

export async function sendChatMessage(message, products = PRODUCTS) {
  if (!API_BASE_URL) {
    return { ...buildLocalAssistantReply(message, products), source: "local" };
  }

  try {
    const res = await fetchWithTimeout(`${API_BASE_URL}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message }),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const replyText = data?.reply || data?.answer || data?.response;
    if (replyText) {
      const matchedProduct = data?.productId
        ? products.find((p) => p.id === data.productId) || null
        : null;
      return {
        reply: replyText,
        product: matchedProduct,
        actionType: matchedProduct ? "product" : "none",
        source: "api",
      };
    }
  } catch {
    // Fallback otomatis ke respons terkurasi
  }

  return { ...buildLocalAssistantReply(message, products), source: "local" };
}
