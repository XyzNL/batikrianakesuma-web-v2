import { PRODUCTS, STORE_INFO } from "../data/products";
import { PRODUCT_RECOMMENDATIONS } from "../data/recommendations";

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/+$/, "");
const API_V1_BASE = API_BASE_URL ? `${API_BASE_URL}/api/v1` : "";
const REQUEST_TIMEOUT_MS = 8000;
const SESSION_KEY = "riana_kesuma_session_id_v1";

function normalizeText(value = "") {
  return String(value)
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

function resolveProductImage(rawImageFile, fallbackImage) {
  const clean = String(rawImageFile || "").trim();
  if (!clean) return fallbackImage;
  if (/^https?:\/\//i.test(clean)) return clean;
  const webpFile = clean.replace(/\.(png|jpe?g|webp)$/i, ".webp");
  return `${import.meta.env.BASE_URL}images/products/${webpFile}`;
}

export function getSessionId() {
  try {
    let sid = localStorage.getItem(SESSION_KEY);
    if (!sid) {
      sid = `web-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
      localStorage.setItem(SESSION_KEY, sid);
    }
    return sid;
  } catch {
    return "web-session-default";
  }
}

async function fetchWithTimeout(url, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

function mapCategoryToFrontend(rawCategory = "", isPreOrder = false, name = "") {
  const cat = normalizeText(rawCategory);
  const normName = normalizeText(name);
  if (cat.includes("fashion week")) {
    const tags = ["Women's", "IFW 2026"];
    if (normName.includes("kebaya")) tags.push("Kain & Kebaya");
    return { category: "IFW 2026", tags, eyebrow: "IFW 2026" };
  }
  if (cat.includes("men")) return { category: "Men's", tags: ["Men's"], eyebrow: "MEN'S" };
  if (cat.includes("shawl") || cat.includes("lainnya")) {
    return { category: "Shawls", tags: ["Shawls"], eyebrow: "SHAWLS" };
  }
  if (cat.includes("kebaya") || cat.includes("fabric") || cat.includes("kain")) {
    return { category: "Kain & Kebaya", tags: ["Kain & Kebaya"], eyebrow: "KAIN & KEBAYA" };
  }
  if (cat.includes("casual")) {
    return { category: "Women's", tags: ["Women's"], eyebrow: "WOMEN'S CASUAL" };
  }
  if (isPreOrder || cat.includes("women")) {
    return { category: "Exclusive Silk", tags: ["Women's", "Exclusive Silk"], eyebrow: "EXCLUSIVE SILK" };
  }
  return { category: "Women's", tags: ["Women's"], eyebrow: "WOMEN'S" };
}

export function adaptBackendProduct(raw, index = 0) {
  const rawId = String(raw.id || raw.product_id || raw.recommended_product_id || "");
  const normName = normalizeText(raw.name || raw.nama_produk);

  const localMatch =
    PRODUCTS.find((p) => p.id === rawId) ||
    PRODUCTS.find((p) => normalizeText(p.name) === normName);

  const numericPrice = Number(raw.price ?? raw.harga_min);
  const isPreOrder =
    Boolean(raw.is_pre_order ?? raw.is_preorder) ||
    !Number.isFinite(numericPrice) ||
    numericPrice <= 0;

  const mappedCat = localMatch
    ? {
        category: localMatch.category,
        tags: localMatch.tags,
        eyebrow: localMatch.eyebrow,
      }
    : mapCategoryToFrontend(raw.category || raw.kategori, isPreOrder, raw.name || raw.nama_produk);

  const fallbackPool = PRODUCTS[index % PRODUCTS.length];
  const fallbackImage = localMatch?.images?.[0] || fallbackPool.images[0];
  const primaryImage = resolveProductImage(
    raw.image_url || raw.gambar,
    fallbackImage,
  );

  return {
    id: rawId || localMatch?.id || `BRK-${String(index + 1).padStart(3, "0")}`,
    name:
      (raw.name || raw.nama_produk || localMatch?.name || "Koleksi Batik Riana Kesuma")
        .replace(/[\u2018\u2019]/g, "'"),
    eyebrow: mappedCat.eyebrow,
    category: mappedCat.category,
    tags: mappedCat.tags,
    fabric: raw.material || raw.bahan_utama || localMatch?.fabric || "Batik Pilihan",
    availability: isPreOrder ? "preorder" : "ready",
    price: isPreOrder ? null : numericPrice,
    isStartingPrice: localMatch?.isStartingPrice || false,
    featured: localMatch ? localMatch.featured : index < 8,
    colors: localMatch?.colors || [
      { name: raw.color || raw.warna || "Klasik Solo", hex: "#4A2511" },
    ],
    sizes:
      localMatch?.sizes ||
      (Array.isArray(raw.sizes) && raw.sizes.length > 0
        ? raw.sizes
        : ["XS", "S", "M", "L", "XL", "3L"]),
    material: raw.material || raw.bahan_utama || localMatch?.material || "Batik khas Solo",
    motif: raw.motif || localMatch?.motif || "Batik Solo",
    description: localMatch?.description || raw.description || raw.deskripsi || "",
    care: raw.care_instructions || localMatch?.care || "",
    matchReason: raw.match_reason || null,
    similarityScore: raw.similarity_score ?? null,
    images: [primaryImage],
    fallbackImage,
  };
}

export async function fetchProducts() {
  if (!API_V1_BASE) {
    return { products: PRODUCTS, source: "catalog" };
  }

  try {
    const res = await fetchWithTimeout(`${API_V1_BASE}/products?limit=50`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const payload = await res.json();
    const list = Array.isArray(payload?.data)
      ? payload.data
      : Array.isArray(payload)
        ? payload
        : [];
    if (list.length > 0) {
      return {
        products: list.map((item, idx) => adaptBackendProduct(item, idx)),
        source: "api",
      };
    }
  } catch {
    // Fallback otomatis ke 44 SKU lokal jika backend/DB belum menyala
  }
  return { products: PRODUCTS, source: "catalog" };
}

export function getLocalRecommendations(productId, catalog = PRODUCTS, limit = 3) {
  const entries = PRODUCT_RECOMMENDATIONS[productId] || [];
  const resolved = [];
  for (const rec of entries) {
    const found = catalog.find((p) => p.id === rec.id);
    if (found) {
      resolved.push({
        ...found,
        matchReason: rec.reason || null,
        similarityScore: rec.score ?? null,
      });
    }
    if (resolved.length >= limit) break;
  }
  return resolved;
}

export async function fetchProductRecommendations(
  productId,
  catalog = PRODUCTS,
  limit = 3,
) {
  if (API_V1_BASE && productId) {
    try {
      const res = await fetchWithTimeout(
        `${API_V1_BASE}/products/${encodeURIComponent(productId)}/recommendations?limit=${limit}`,
      );
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const payload = await res.json();
      const recs = payload?.data?.recommendations;
      if (Array.isArray(recs) && recs.length > 0) {
        const mapped = recs.slice(0, limit).map((rec, idx) => {
          const recId = String(rec.id || rec.product_id || rec.recommended_product_id || "");
          const recName = normalizeText(rec.name || rec.nama_produk);
          const existing = catalog.find(
            (p) => p.id === recId || normalizeText(p.name) === recName,
          );
          return existing
            ? {
                ...existing,
                matchReason: rec.match_reason || null,
                similarityScore: rec.similarity_score ?? null,
              }
            : adaptBackendProduct(rec, idx);
        });
        return { items: mapped, source: "api" };
      }
    } catch {
      // Lanjut ke rekomendasi DS lokal di bawah
    }
  }

  return {
    items: getLocalRecommendations(productId, catalog, limit),
    source: "local-ds",
  };
}

function buildLocalAssistantReply(message, products = PRODUCTS) {
  const q = normalizeText(message);

  if (q.includes("formal") || q.includes("resepsi") || q.includes("gala") || q.includes("pesta")) {
    const rec = products.find((p) => p.id === "BRK-040") || products[0];
    return {
      reply:
        "Untuk acara formal atau resepsi, saya merekomendasikan Silk Monochrome Batik Gown (BRK-040) atau koleksi Indonesia Fashion Week 2026 kami yang berkarakter anggun dan berwibawa.",
      product: rec,
      actionType: "product",
    };
  }

  if (q.includes("ukuran") || q.includes("size") || q.includes("dada") || q.includes("pinggang")) {
    const rec = products.find((p) => p.id === "BRK-006") || products[0];
    return {
      reply:
        "Panduan ukuran resmi kami tersedia untuk Wanita (XS–3L dengan LD 92–112 cm, serta All Size Armhole LD 120 cm & Arm Sleeves LD 130 cm) dan Pria (S–5L dengan LD 108–130 cm). Cek rincian lengkapnya di tombol Panduan Ukuran pada halaman produk.",
      product: rec,
      actionType: "size-guide",
    };
  }

  if (q.includes("tukar") || q.includes("retur") || q.includes("kembali")) {
    return {
      reply:
        "Penukaran ukuran untuk produk Ready Stock ukuran standar dapat diajukan maksimal 3 hari sejak barang diterima dalam kondisi label utuh dan belum dipakai. Hubungi concierge kami melalui WhatsApp untuk dibantu prosesnya.",
      product: null,
      actionType: "consultation",
    };
  }

  if (q.includes("rawat") || q.includes("cuci") || q.includes("sutra") || q.includes("setrika")) {
    const rec = products.find((p) => p.id === "BRK-028") || products[0];
    return {
      reply:
        "Untuk merawat batik sutra, pilih cuci kering profesional (dry clean) atau cuci tangan lembut memakai sabun lerak. Hindari pemutih, jemur di tempat teduh, dan setrika suhu rendah dari sisi dalam.",
      product: rec,
      actionType: "product",
    };
  }

  if (q.includes("showroom") || q.includes("alamat") || q.includes("bintaro") || q.includes("solo") || q.includes("gerai") || q.includes("jam")) {
    const bintaro = STORE_INFO.showrooms[0];
    const solo = STORE_INFO.showrooms[1];
    return {
      reply: `Layanan kami buka Senin–Sabtu pukul 09.00–17.00 WIB (Minggu & tanggal merah libur). Anda dapat mengunjungi ${bintaro.shortName} (${bintaro.address}, WA ${bintaro.phoneDisplay}) atau ${solo.shortName} (${solo.address}, WA ${solo.phoneDisplay}), serta gerai di PIM, Plaza Indonesia, Grand Indonesia, Sarinah, dan Tunjungan Plaza Surabaya.`,
      product: null,
      actionType: "consultation",
    };
  }

  if (q.includes("pre-order") || q.includes("preorder") || q.includes("custom") || q.includes("eksklusif")) {
    const rec = products.find((p) => p.id === "BRK-041") || products.find((p) => p.availability === "preorder") || products[0];
    return {
      reply:
        "Koleksi Exclusive Silk seperti Silk Monochrome Batik Gown & Long Outer tersedia melalui jalur Pre-Order (By Inquiry) agar motif dan ukuran dapat disesuaikan bersama concierge kami.",
      product: rec,
      actionType: "product",
    };
  }

  if (q.includes("pria") || q.includes("kemeja") || q.includes("bapak") || q.includes("suami")) {
    const rec = products.find((p) => p.id === "BRK-014") || products.find((p) => p.category === "Men's") || products[0];
    return {
      reply:
        "Untuk koleksi pria, kami memiliki kemeja batik katun pewarna alam (ukuran S–5L) yang sejuk dan rapi untuk kerja maupun acara resmi, mulai dari Rp775.000.",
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

  const fallbackRec = products.find((p) => p.id === "BRK-006") || products[0];
  return {
    reply:
      "Tentu, saya siap membantu memilih dari 44 koleksi batik berdasarkan acara, bahan (sutra/katun), ukuran (Wanita XS–3L/All Size & Pria S–5L), atau lokasi showroom Batik Riana Kesuma. Ingin mulai dari rekomendasi acara formal atau koleksi harian?",
    product: fallbackRec,
    actionType: "product",
  };
}

export async function sendChatMessage(message, products = PRODUCTS) {
  if (!API_V1_BASE) {
    return { ...buildLocalAssistantReply(message, products), source: "local" };
  }

  try {
    const res = await fetchWithTimeout(`${API_V1_BASE}/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Session-Id": getSessionId(),
      },
      body: JSON.stringify({
        message,
        session_id: getSessionId(),
      }),
    });

    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const payload = await res.json();
    const data = payload?.data || payload;
    const replyText = data?.reply || data?.answer || data?.response;

    if (replyText) {
      const firstRec = Array.isArray(data?.recommended_products)
        ? data.recommended_products[0]
        : null;

      let matchedProduct = null;
      if (firstRec) {
        const recId = String(firstRec.id || firstRec.product_id || "");
        const recName = normalizeText(firstRec.name || firstRec.nama_produk);
        matchedProduct =
          products.find((p) => p.id === recId) ||
          products.find((p) => normalizeText(p.name) === recName) ||
          adaptBackendProduct(firstRec, 0);
      }

      return {
        reply: replyText,
        product: matchedProduct,
        actionType: matchedProduct ? "product" : "none",
        source: data?.source || "api",
      };
    }
  } catch {
    // Fallback otomatis jika server backend sedang offline
  }

  return { ...buildLocalAssistantReply(message, products), source: "local" };
}
