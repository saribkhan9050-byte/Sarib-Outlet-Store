import React, {useMemo, useState} from 'react';
import {Search, X} from 'lucide-react';
import {useStore} from '../context/StoreContext';
import {formatPkr, getDiscountedPrice} from '../utils/format';
import {SafeImage} from './SafeImage';

export const SearchModal: React.FC = () => {
  const {searchOpen, setSearchOpen, products, categories, navigate} = useStore();
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products.slice(0, 6);
    return products
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.categorySlug.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.fabricDetails.toLowerCase().includes(q) ||
          p.colors.some((c) => c.toLowerCase().includes(q)),
      )
      .slice(0, 8);
  }, [query, products]);

  if (!searchOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-black/80 backdrop-blur-xs" role="dialog" aria-modal="true" aria-label="Search store">
      <div className="bg-[#111111] text-white w-full border-b border-white/15 shadow-2xl">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-8 py-6 space-y-6">
          <div className="flex items-center gap-3 border-b border-white/20 pb-3">
            <Search className="w-5 h-5 text-[#A3A3A3]" />
            <input
              type="search"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search sweaters, hoodies, poplin shirts, cashmere, Chelsea boots..."
              className="flex-1 bg-transparent text-base sm:text-lg text-white placeholder:text-[#737373] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              aria-label="Close search"
              className="w-10 h-10 flex items-center justify-center text-white hover:text-[#A3A3A3] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="uppercase tracking-[0.14em] text-[#A3A3A3] mr-2">Browse:</span>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setSearchOpen(false);
                  navigate(`/category/${cat.slug}`);
                }}
                className="px-3 py-1.5 bg-[#1C1C1C] text-white/90 border border-white/10 hover:bg-white hover:text-[#000000] transition-colors cursor-pointer"
              >
                {cat.name}
              </button>
            ))}
          </div>

          {results.length === 0 ? (
            <p className="py-8 text-sm text-[#A3A3A3]">
              No pieces matched &ldquo;{query}&rdquo;. Try searching for cashmere, hoodie, poplin, trousers, or boots.
            </p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-h-[60vh] overflow-y-auto pb-2">
              {results.map((prod) => (
                <button
                  key={prod.id}
                  type="button"
                  onClick={() => {
                    setSearchOpen(false);
                    navigate(`/product/${prod.slug}`);
                  }}
                  className="text-left group bg-[#181818] border border-white/10 p-2.5 hover:border-white/40 transition-colors cursor-pointer"
                >
                  <div className="aspect-[4/3] bg-[#222222] overflow-hidden mb-2.5">
                    <SafeImage
                      src={prod.images[0]}
                      alt={prod.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      style={{objectPosition: prod.imagePosition || 'center center'}}
                    />
                  </div>
                  <p className="text-[11px] uppercase tracking-[0.12em] text-[#A3A3A3] capitalize">
                    {prod.categorySlug}
                  </p>
                  <p className="text-sm font-medium text-white truncate mt-0.5">{prod.name}</p>
                  <p className="text-xs font-semibold text-[#D4D4D4] tabular-nums mt-1">
                    {formatPkr(getDiscountedPrice(prod.pricePkr, prod.discountPercent))}
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
      <div className="flex-1" onClick={() => setSearchOpen(false)} />
    </div>
  );
};
