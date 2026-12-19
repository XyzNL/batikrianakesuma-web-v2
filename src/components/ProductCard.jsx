import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
import { useCart } from "../context/CartContext";
import { formatProductPrice } from "../data/products";

export default function ProductCard({ product }) {
  const { wishlist = [], toggleWishlist } = useCart();
  const isWishlisted = wishlist.includes(product.id);
  const isPreOrder =
    product.availability === "preorder" || product.price === null;
  const primaryColor = product.colors?.[0]?.name;

  const handleWishlistClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product.id);
  };

  return (
    <article className="group flex flex-col">
      <div className="relative aspect-[4/5] bg-[#F2EAE0] overflow-hidden rounded-[2px]">
        <Link to={`/produk/${product.id}`} className="block w-full h-full">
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
            alt={`${product.name}${primaryColor ? ` (${primaryColor})` : ""}`}
            loading="lazy"
            className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
          />
        </Link>

        <button
          type="button"
          onClick={handleWishlistClick}
          aria-label={
            isWishlisted
              ? `Hapus ${product.name} dari wishlist`
              : `Simpan ${product.name} ke wishlist`
          }
          className="absolute top-3 right-3 w-9 h-9 rounded-full bg-[#FAF7F2]/95 border border-[#E3D7C7]/80 flex items-center justify-center hover:bg-[#FAF7F2] transition-colors cursor-pointer"
        >
          <Heart
            className={`w-4 h-4 stroke-[1.7] transition-transform duration-200 active:scale-90 ${
              isWishlisted
                ? "fill-[#4A2511] text-[#4A2511]"
                : "text-[#2C1A12]"
            }`}
          />
        </button>
      </div>

      <Link to={`/produk/${product.id}`} className="mt-3.5 space-y-1">
        <p className="text-[10px] uppercase tracking-[0.16em] text-[#7D581B] font-medium truncate">
          {product.id} · {product.eyebrow || product.category}
        </p>
        <h3 className="font-editorial text-[15px] sm:text-[17px] leading-snug text-[#2C1A12] group-hover:text-[#7D581B] transition-colors line-clamp-2">
          {product.name}
        </h3>
        {primaryColor && (
          <p className="text-[11px] text-[#5E483C]/85 truncate">
            {primaryColor}
            {product.fabric ? ` · ${product.fabric}` : ""}
          </p>
        )}
        <p
          className={`text-xs sm:text-sm pt-0.5 ${
            isPreOrder
              ? "text-[#7D581B] font-medium"
              : "text-[#2C1A12] font-medium"
          }`}
        >
          {formatProductPrice(product)}
        </p>
        {product.matchReason && (
          <p className="text-[10px] text-[#7D581B]/90 pt-0.5 line-clamp-1">
            {product.matchReason}
          </p>
        )}
      </Link>
    </article>
  );
}
