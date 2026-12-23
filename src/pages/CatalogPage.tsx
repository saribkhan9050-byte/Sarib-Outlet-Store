import React, {useMemo, useState} from 'react';
import {SlidersHorizontal, X} from 'lucide-react';
import {useStore} from '../context/StoreContext';
import type {SortOption} from '../types';
import {ProductCard} from '../components/ProductCard';
import {formatPkr} from '../utils/format';

interface CatalogPageProps {
  mode: 'all' | 'category' | 'new-arrivals' | 'men' | 'collections';
  categorySlug?: string;
}

export const CatalogPage: React.FC<CatalogPageProps> = ({mode, categorySlug}) => {
  const {products, categories, navigate} = useStore();

  const [selectedCategory, setSelectedCategory] = useState<string>(categorySlug || 'all');
  const [selectedSize, setSelectedSize] = useState<string>('all');
  const [selectedColor, setSelectedColor] = useState<string>('all');
  const [selectedBrand, setSelectedBrand] = useState<string>('all');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [maxPrice, setMaxPrice] = useState<number>(30000);
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const effectiveCategory = mode === 'category' && categorySlug ? categorySlug : selectedCategory;

  const activeCategoryObj = categories.find((c) => c.slug === effectiveCategory);

  const pageHeader = useMemo(() => {
    if (mode === 'category' && activeCategoryObj) {
      return {
        kicker: 'Category Collection',
        title: activeCategoryObj.name,
        desc: activeCategoryObj.description,
      };
    }
    if (mode === 'new-arrivals') {
      return {
        kicker: 'All-Season Collection 2026',
        title: 'New Arrivals',
        desc: 'Freshly tailored silhouettes, heavyweight fleece, and hand-lasted leather footwear.',
      };
    }
    if (mode === 'men') {
      return {
        kicker: 'Menswear Studio',
        title: 'Men’s Collection',
        desc: 'Sharp pleated trousers, Egyptian cotton shirts, heavyweight hoodies, and Chelsea boots.',
      };
    }
    if (mode === 'collections') {
      return {
        kicker: 'All Editions',
        title: 'Seasonal Collections',
        desc: 'Explore every SO Store seasonal release.',
      };
    }
    return {
      kicker: 'Complete Catalog',
      title: 'Shop All',
      desc: 'Contemporary luxury garments and footwear delivered across Pakistan.',
    };
  }, [mode, activeCategoryObj]);

  const allSizes = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => p.sizes.forEach((s) => set.add(s)));
    return Array.from(set);
  }, [products]);

  const allColors = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => p.colors.forEach((c) => set.add(c)));
    return Array.from(set);
  }, [products]);

  const allBrands = useMemo(() => {
    return Array.from(new Set(products.map((p) => p.brand)));
  }, [products]);

  const filteredProducts = useMemo(() => {
    let list = [...products];

    if (mode === 'new-arrivals') {
      list = list.filter((p) => p.badge === 'New Arrival' || p.discountPercent > 0);
    }

    if (effectiveCategory !== 'all') {
      list = list.filter((p) => p.categorySlug === effectiveCategory);
    }

    if (selectedSize !== 'all') {
      list = list.filter((p) => p.sizes.includes(selectedSize));
    }

    if (selectedColor !== 'all') {
      list = list.filter((p) => p.colors.includes(selectedColor));
    }

    if (selectedBrand !== 'all') {
      list = list.filter((p) => p.brand === selectedBrand);
    }

    if (inStockOnly) {
      list = list.filter((p) => p.stock > 0);
    }

    list = list.filter((p) => {
      const effectivePrice = Math.round(p.pricePkr * (1 - p.discountPercent / 100));
      return effectivePrice <= maxPrice;
    });

    if (sortBy === 'price-asc') {
      list.sort(
        (a, b) =>
          a.pricePkr * (1 - a.discountPercent / 100) - b.pricePkr * (1 - b.discountPercent / 100),
      );
    } else if (sortBy === 'price-desc') {
      list.sort(
        (a, b) =>
          b.pricePkr * (1 - b.discountPercent / 100) - a.pricePkr * (1 - a.discountPercent / 100),
      );
    } else if (sortBy === 'best-selling') {
      list.sort((a, b) => b.salesCount - a.salesCount);
    } else if (sortBy === 'most-popular') {
      list.sort((a, b) => b.ratingAvg * b.reviewCount - a.ratingAvg * a.reviewCount);
    }

    return list;
  }, [
    products,
    mode,
    effectiveCategory,
    selectedSize,
    selectedColor,
    selectedBrand,
    inStockOnly,
    maxPrice,
    sortBy,
  ]);

  const resetFilters = () => {
    if (mode !== 'category') setSelectedCategory('all');
    setSelectedSize('all');
    setSelectedColor('all');
    setSelectedBrand('all');
    setInStockOnly(false);
    setMaxPrice(30000);
    setSortBy('newest');
  };

  const filterPanel = (
    <div className="space-y-7">
      {mode !== 'category' && (
        <div className="space-y-3">
          <h3 className="text-xs uppercase tracking-[0.18em] font-semibold text-white font-sans">
            Category
          </h3>
          <div className="flex flex-col space-y-1.5 text-sm">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`text-left py-1 cursor-pointer ${
                effectiveCategory === 'all' ? 'font-semibold text-white' : 'text-[#A3A3A3] hover:text-white'
              }`}
            >
              All Categories
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.slug)}
                className={`text-left py-1 cursor-pointer ${
                  effectiveCategory === cat.slug
                    ? 'font-semibold text-white'
                    : 'text-[#A3A3A3] hover:text-white'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Price Range */}
      <div className="space-y-3 pt-4 border-t border-white/10">
        <div className="flex items-center justify-between text-xs">
          <span className="uppercase tracking-[0.18em] font-semibold text-white">Max Price</span>
          <span className="tabular-nums text-[#D4D4D4] font-medium">{formatPkr(maxPrice)}</span>
        </div>
        <input
          type="range"
          min={5000}
          max={30000}
          step={500}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-white cursor-pointer"
        />
      </div>

      {/* Size */}
      <div className="space-y-3 pt-4 border-t border-white/10">
        <h3 className="text-xs uppercase tracking-[0.18em] font-semibold text-white font-sans">
          Size
        </h3>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedSize('all')}
            className={`px-2.5 py-1.5 text-xs border cursor-pointer ${
              selectedSize === 'all'
                ? 'bg-white text-[#000000] border-white font-semibold'
                : 'bg-[#141414] text-[#D4D4D4] border-white/15 hover:border-white'
            }`}
          >
            All
          </button>
          {allSizes.map((sz) => (
            <button
              key={sz}
              type="button"
              onClick={() => setSelectedSize(sz)}
              className={`px-2.5 py-1.5 text-xs border tabular-nums cursor-pointer ${
                selectedSize === sz
                  ? 'bg-white text-[#000000] border-white font-semibold'
                  : 'bg-[#141414] text-[#D4D4D4] border-white/15 hover:border-white'
              }`}
            >
              {sz}
            </button>
          ))}
        </div>
      </div>

      {/* Color */}
      <div className="space-y-3 pt-4 border-t border-white/10">
        <h3 className="text-xs uppercase tracking-[0.18em] font-semibold text-white font-sans">
          Color
        </h3>
        <select
          value={selectedColor}
          onChange={(e) => setSelectedColor(e.target.value)}
          className="w-full bg-[#141414] text-white border border-white/20 px-3 py-2 text-sm focus:outline-none focus:border-white"
        >
          <option value="all">All Colors</option>
          {allColors.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {/* Brand */}
      <div className="space-y-3 pt-4 border-t border-white/10">
        <h3 className="text-xs uppercase tracking-[0.18em] font-semibold text-white font-sans">
          Line / Brand
        </h3>
        <select
          value={selectedBrand}
          onChange={(e) => setSelectedBrand(e.target.value)}
          className="w-full bg-[#141414] text-white border border-white/20 px-3 py-2 text-sm focus:outline-none focus:border-white"
        >
          <option value="all">All SO Store Lines</option>
          {allBrands.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </select>
      </div>

      {/* Availability */}
      <div className="pt-4 border-t border-white/10">
        <label className="flex items-center gap-2.5 text-sm text-[#D4D4D4] cursor-pointer">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => setInStockOnly(e.target.checked)}
            className="w-4 h-4 accent-white"
          />
          <span>In Stock Only</span>
        </label>
      </div>

      <button
        type="button"
        onClick={resetFilters}
        className="w-full py-2.5 border border-white/25 text-white text-xs uppercase tracking-[0.16em] hover:bg-white hover:text-[#000000] transition-colors cursor-pointer"
      >
        Reset Filters
      </button>
    </div>
  );

  return (
    <main className="bg-[#000000] text-white min-h-screen">
      {/* Header Banner */}
      <section className="bg-[#111111] border-b border-white/10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-12 sm:py-16 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs uppercase tracking-[0.2em] text-[#A3A3A3]">{pageHeader.kicker}</p>
            <h1 className="font-display text-4xl sm:text-5xl font-medium text-white">
              {pageHeader.title}
            </h1>
            <p className="text-sm sm:text-base text-[#A3A3A3]">{pageHeader.desc}</p>
          </div>
          {mode === 'category' && (
            <button
              type="button"
              onClick={() => navigate('/shop')}
              className="text-xs uppercase tracking-[0.16em] text-white underline underline-offset-4 hover:text-[#A3A3A3] self-start cursor-pointer"
            >
              Browse All Categories
            </button>
          )}
        </div>
      </section>

      {/* Main Content */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 py-10">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-8 border-b border-white/10">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="lg:hidden inline-flex items-center gap-2 px-4 py-2.5 bg-[#141414] text-white border border-white/20 text-xs uppercase tracking-[0.14em] cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" /> Filters
            </button>
            <p className="text-sm text-[#A3A3A3] tabular-nums">
              Showing <strong className="text-white">{filteredProducts.length}</strong> pieces
            </p>
          </div>

          <div className="flex items-center gap-3">
            <label htmlFor="sort-select" className="text-xs uppercase tracking-[0.14em] text-[#A3A3A3]">
              Sort:
            </label>
            <select
              id="sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="bg-[#141414] text-white border border-white/20 px-3.5 py-2 text-xs uppercase tracking-[0.1em] focus:outline-none focus:border-white"
            >
              <option value="newest">Newest</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="best-selling">Best Selling</option>
              <option value="most-popular">Most Popular</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Desktop Sidebar */}
          <aside className="hidden lg:block lg:col-span-3">{filterPanel}</aside>

          {/* Grid */}
          <div className="lg:col-span-9">
            {filteredProducts.length === 0 ? (
              <div className="bg-[#141414] border border-white/10 p-12 text-center space-y-4">
                <h2 className="font-display text-3xl text-white">No matching pieces found</h2>
                <p className="text-sm text-[#A3A3A3]">
                  Try adjusting your price range, size, or color filters.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="px-6 py-3 bg-white text-[#000000] text-xs uppercase tracking-[0.16em] font-semibold cursor-pointer"
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Mobile Filters Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/75" onClick={() => setMobileFiltersOpen(false)} />
          <div className="relative w-80 max-w-[85vw] bg-[#111111] text-white border-r border-white/15 h-full p-6 overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between pb-4 mb-6 border-b border-white/10">
              <span className="font-display text-2xl font-medium">Refine Catalog</span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="w-9 h-9 flex items-center justify-center text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {filterPanel}
          </div>
        </div>
      )}
    </main>
  );
};
