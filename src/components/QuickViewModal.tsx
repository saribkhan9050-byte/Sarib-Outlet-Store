import React, {useEffect, useState} from 'react';
import {Heart, X} from 'lucide-react';
import {useStore} from '../context/StoreContext';
import {COLOR_SWATCH_MAP, formatPkr, getDiscountedPrice} from '../utils/format';
import {SafeImage} from './SafeImage';

export const QuickViewModal: React.FC = () => {
  const {
    quickViewProduct,
    setQuickViewProduct,
    addToCart,
    wishlistIds,
    toggleWishlist,
    navigate,
  } = useStore();

  const [size, setSize] = useState('');
  const [color, setColor] = useState('');

  useEffect(() => {
    if (quickViewProduct) {
      setSize(quickViewProduct.sizes[0] || 'M');
      setColor(quickViewProduct.colors[0] || 'Obsidian');
    }
  }, [quickViewProduct]);

  if (!quickViewProduct) return null;

  const finalPrice = getDiscountedPrice(quickViewProduct.pricePkr, quickViewProduct.discountPercent);
  const isWishlisted = wishlistIds.includes(quickViewProduct.id);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs" role="dialog" aria-modal="true" aria-label="Product quick view">
      <div className="bg-[#141414] text-white max-w-3xl w-full grid grid-cols-1 md:grid-cols-2 border border-white/15 shadow-2xl overflow-hidden relative max-h-[90vh] overflow-y-auto">
        <button
          type="button"
          onClick={() => setQuickViewProduct(null)}
          aria-label="Close quick view"
          className="absolute top-3 right-3 z-10 w-10 h-10 bg-[#1A1A1A]/95 flex items-center justify-center border border-white/15 text-white hover:text-[#A3A3A3] cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="aspect-[3/4] md:aspect-auto bg-[#1C1C1C]">
          <SafeImage
            src={quickViewProduct.images[0]}
            alt={quickViewProduct.name}
            className="w-full h-full object-cover"
            style={{objectPosition: quickViewProduct.imagePosition || 'center center'}}
          />
        </div>

        <div className="p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#A3A3A3]">
              <span>{quickViewProduct.brand}</span>
              <span aria-hidden="true">·</span>
              <span className="capitalize">{quickViewProduct.categorySlug}</span>
            </div>

            <h2 className="font-display text-3xl font-medium leading-tight text-white">
              {quickViewProduct.name}
            </h2>

            <div className="flex items-baseline gap-3">
              <span className="text-xl font-semibold tabular-nums text-white">{formatPkr(finalPrice)}</span>
              {quickViewProduct.discountPercent > 0 && (
                <>
                  <span className="text-sm text-[#A3A3A3] line-through tabular-nums">
                    {formatPkr(quickViewProduct.pricePkr)}
                  </span>
                  <span className="text-xs font-medium text-[#D4D4D4]">
                    Save {quickViewProduct.discountPercent}%
                  </span>
                </>
              )}
            </div>

            <p className="text-sm text-[#A3A3A3] leading-relaxed">{quickViewProduct.description}</p>

            {/* Color selector */}
            <div className="space-y-2 pt-2">
              <span className="text-xs uppercase tracking-[0.14em] text-[#A3A3A3]">
                Color: <strong className="font-medium text-white">{color}</strong>
              </span>
              <div className="flex flex-wrap gap-2.5">
                {quickViewProduct.colors.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setColor(c)}
                    className={`flex items-center gap-2 px-3 py-1.5 border text-xs cursor-pointer ${
                      color === c ? 'border-white bg-[#262626] font-medium text-white' : 'border-white/15 bg-[#1A1A1A] text-[#D4D4D4]'
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-white/30"
                      style={{backgroundColor: COLOR_SWATCH_MAP[c] || '#3A3A3A'}}
                    />
                    {c}
                  </button>
                ))}
              </div>
            </div>

            {/* Size selector */}
            <div className="space-y-2">
              <span className="text-xs uppercase tracking-[0.14em] text-[#A3A3A3]">Size</span>
              <div className="flex flex-wrap gap-2">
                {quickViewProduct.sizes.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSize(s)}
                    className={`min-w-[44px] h-10 px-3 border text-xs font-medium tabular-nums cursor-pointer transition-colors ${
                      size === s
                        ? 'bg-white text-[#000000] border-white font-semibold'
                        : 'bg-[#1A1A1A] text-white border-white/15 hover:border-white'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-3 pt-2">
            <div className="flex gap-2">
              <button
                type="button"
                disabled={quickViewProduct.stock <= 0}
                onClick={() => {
                  addToCart(quickViewProduct, size, color, 1);
                  setQuickViewProduct(null);
                }}
                className="flex-1 py-3.5 bg-white text-[#000000] text-xs uppercase tracking-[0.18em] font-semibold hover:bg-[#D4D4D4] transition-colors disabled:opacity-40 cursor-pointer"
              >
                {quickViewProduct.stock <= 0 ? 'Out of Stock' : 'Add to Bag'}
              </button>
              <button
                type="button"
                onClick={() => void toggleWishlist(quickViewProduct.id)}
                aria-label="Toggle wishlist"
                className={`w-12 flex items-center justify-center border border-white/20 bg-[#1A1A1A] cursor-pointer ${
                  isWishlisted ? 'text-white' : 'text-[#A3A3A3] hover:text-white'
                }`}
              >
                <Heart className="w-4 h-4" fill={isWishlisted ? 'currentColor' : 'none'} />
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                const slug = quickViewProduct.slug;
                setQuickViewProduct(null);
                navigate(`/product/${slug}`);
              }}
              className="w-full py-2.5 text-xs uppercase tracking-[0.16em] text-[#D4D4D4] underline underline-offset-4 hover:text-white cursor-pointer"
            >
              View Full Product Details
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
