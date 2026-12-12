import React, {useState} from 'react';
import {Eye, Heart, ShoppingBag} from 'lucide-react';
import {useStore} from '../context/StoreContext';
import type {Product} from '../types';
import {COLOR_SWATCH_MAP, formatPkr, getDiscountedPrice} from '../utils/format';
import {SafeImage} from './SafeImage';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({product}) => {
  const {navigate, wishlistIds, toggleWishlist, setQuickViewProduct, addToCart} = useStore();
  const [selectedColor, setSelectedColor] = useState(product.colors[0] || 'Obsidian');
  const [selectedSize, setSelectedSize] = useState(product.sizes[0] || 'M');

  const isWishlisted = wishlistIds.includes(product.id);
  const finalPrice = getDiscountedPrice(product.pricePkr, product.discountPercent);
  const hasDiscount = product.discountPercent > 0;
  const outOfStock = product.stock <= 0;

  return (
    <article className="group flex flex-col bg-[#141414] border border-white/10 transition-transform duration-200 hover:-translate-y-0.5 hover:border-white/25">
      {/* Image Frame */}
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#1C1C1C]">
        <button
          type="button"
          onClick={() => navigate(`/product/${product.slug}`)}
          className="block w-full h-full cursor-pointer text-left"
          aria-label={`View ${product.name}`}
        >
          <SafeImage
            src={product.images[0]}
            alt={product.name}
            fallbackTitle={product.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            style={{objectPosition: product.imagePosition || 'center center'}}
          />
        </button>

        {/* Single Editorial Tag (Maximum 1 tag per card, sharp rectangular) */}
        {product.badge !== 'None' && (
          <span className="absolute top-3 left-3 bg-[#000000]/90 text-white border border-white/15 px-2.5 py-1 text-[10px] uppercase tracking-[0.16em] font-medium pointer-events-none">
            {product.badge}
          </span>
        )}

        {/* Discount Tag */}
        {hasDiscount && (
          <span className="absolute bottom-3 left-3 bg-[#141414]/95 text-white px-2 py-0.5 text-[11px] font-medium tabular-nums pointer-events-none border border-white/20">
            -{product.discountPercent}%
          </span>
        )}

        {/* Top-right Action Stack */}
        <div className="absolute top-3 right-3 flex flex-col gap-2">
          <button
            type="button"
            onClick={() => void toggleWishlist(product.id)}
            aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
            className={`w-10 h-10 flex items-center justify-center bg-[#141414]/90 border border-white/15 transition-colors cursor-pointer ${
              isWishlisted ? 'text-white' : 'text-[#D4D4D4] hover:text-white'
            }`}
          >
            <Heart className="w-4 h-4" fill={isWishlisted ? 'currentColor' : 'none'} />
          </button>
          <button
            type="button"
            onClick={() => setQuickViewProduct(product)}
            aria-label={`Quick view ${product.name}`}
            className="w-10 h-10 flex items-center justify-center bg-[#141414]/90 border border-white/15 text-[#D4D4D4] hover:bg-white hover:text-[#000000] transition-colors cursor-pointer"
          >
            <Eye className="w-4 h-4" />
          </button>
        </div>

        {/* Hover Quick-Add Strip */}
        <div className="absolute inset-x-3 bottom-3 opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 hidden sm:flex items-center justify-between gap-2 bg-[#141414]/95 backdrop-blur-sm p-2 border border-white/15">
          <div className="flex items-center gap-1 overflow-x-auto">
            {product.sizes.slice(0, 5).map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => setSelectedSize(sz)}
                className={`px-2 py-1 text-[11px] tabular-nums transition-colors cursor-pointer ${
                  selectedSize === sz
                    ? 'bg-white text-[#000000] font-semibold'
                    : 'text-[#D4D4D4] hover:bg-[#262626] hover:text-white'
                }`}
              >
                {sz}
              </button>
            ))}
          </div>
          <button
            type="button"
            disabled={outOfStock}
            onClick={() => addToCart(product, selectedSize, selectedColor, 1)}
            className="px-3 py-1.5 bg-white text-[#000000] text-[11px] uppercase tracking-[0.14em] font-semibold hover:bg-[#D4D4D4] transition-colors whitespace-nowrap shrink-0 disabled:opacity-40 cursor-pointer flex items-center gap-1.5"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            {outOfStock ? 'Sold Out' : 'Add'}
          </button>
        </div>
      </div>

      {/* Product Info */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-[0.14em] text-[#A3A3A3]">
            <span className="truncate">{product.brand}</span>
            <span aria-hidden="true">·</span>
            <span className="capitalize shrink-0">{product.categorySlug}</span>
          </div>
          <button
            type="button"
            onClick={() => navigate(`/product/${product.slug}`)}
            className="text-left text-[15px] font-semibold text-white hover:text-[#D4D4D4] transition-colors line-clamp-1 cursor-pointer"
          >
            {product.name}
          </button>
        </div>

        <div className="space-y-3 pt-1">
          {/* Colors + Sizes summary */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              {product.colors.slice(0, 4).map((color) => {
                const hex = COLOR_SWATCH_MAP[color] || '#3A3A3A';
                return (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setSelectedColor(color)}
                    title={color}
                    aria-label={`Select color ${color}`}
                    className={`w-4 h-4 rounded-full border cursor-pointer transition-transform ${
                      selectedColor === color
                        ? 'ring-1 ring-offset-2 ring-offset-[#141414] ring-white border-white/50'
                        : 'border-white/25'
                    }`}
                    style={{backgroundColor: hex}}
                  />
                );
              })}
            </div>
            <span className="text-[11px] text-[#A3A3A3] tabular-nums">
              {product.sizes.join(' / ')}
            </span>
          </div>

          {/* Price Baseline */}
          <div className="flex items-baseline justify-between gap-2 pt-2 border-t border-white/10">
            <div className="flex items-baseline gap-2">
              <span className="text-[15px] font-semibold text-white tabular-nums">
                {formatPkr(finalPrice)}
              </span>
              {hasDiscount && (
                <span className="text-xs text-[#A3A3A3] line-through tabular-nums">
                  {formatPkr(product.pricePkr)}
                </span>
              )}
            </div>
            <button
              type="button"
              disabled={outOfStock}
              onClick={() => addToCart(product, selectedSize, selectedColor, 1)}
              className="sm:hidden px-3 py-1.5 bg-white text-[#000000] text-[11px] uppercase tracking-[0.14em] font-semibold disabled:opacity-40 cursor-pointer"
            >
              {outOfStock ? 'Sold Out' : 'Add'}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};
