import React, {useMemo, useState} from 'react';
import {ArrowRight, ShieldCheck, Sparkles, Truck, X} from 'lucide-react';
import {useStore} from '../context/StoreContext';
import {
  IMG_FOOTWEAR,
  IMG_HOODIES,
  IMG_PANTS_TROUSERS,
  IMG_SHIRTS,
  IMG_SWEATERS,
} from '../data/seedCatalog';
import {ProductCard} from '../components/ProductCard';
import {SafeImage} from '../components/SafeImage';

export const HomePage: React.FC = () => {
  const {categories, products, navigate, recentlyViewedIds, storeSettings} = useStore();
  const [activeTab, setActiveTab] = useState<'new' | 'best' | 'offers'>('new');
  const [showWelcomeBanner, setShowWelcomeBanner] = useState(true);

  const curatedProducts = useMemo(() => {
    if (activeTab === 'new') {
      const news = products.filter((p) => p.badge === 'New Arrival');
      return (news.length >= 4 ? news : products).slice(0, 8);
    }
    if (activeTab === 'best') {
      return [...products].sort((a, b) => b.salesCount - a.salesCount).slice(0, 8);
    }
    return products.filter((p) => p.discountPercent > 0).slice(0, 8);
  }, [activeTab, products]);

  const recentlyViewedProducts = useMemo(() => {
    return recentlyViewedIds
      .map((id) => products.find((p) => p.id === id))
      .filter((p): p is NonNullable<typeof p> => Boolean(p))
      .slice(0, 4);
  }, [recentlyViewedIds, products]);

  return (
    <main className="bg-[#000000] text-white">
      {/* Top Homepage Announcement Bar (Black & Gold) */}
      {showWelcomeBanner && (
        <section
          aria-label="Store Announcement"
          className="relative w-full bg-gradient-to-r from-[#000000] via-[#141008] to-[#000000] border-b border-[#D4AF37]/45 text-[#E8C76A]"
        >
          <div className="max-w-[1440px] mx-auto px-10 sm:px-12 py-2.5 sm:py-3 flex items-center justify-center relative min-h-[40px]">
            <div className="flex items-center justify-center gap-4 text-center">
              <span aria-hidden="true" className="hidden md:block w-8 h-px bg-[#D4AF37]/55 shrink-0" />
              <p className="text-xs sm:text-[13px] font-bold not-italic no-underline font-[system-ui] tracking-[0.06em] sm:tracking-[0.12em] leading-snug text-[#F0D37D] text-balance">
                Welcome to Sarib Outlet Store – Premium Fashion at Affordable Prices!
              </p>
              <span aria-hidden="true" className="hidden md:block w-8 h-px bg-[#D4AF37]/55 shrink-0" />
            </div>
            <button
              type="button"
              onClick={() => setShowWelcomeBanner(false)}
              aria-label="Dismiss announcement"
              className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center text-[#D4AF37]/75 hover:text-[#F5DC8E] transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </section>
      )}

      {/* 1. Full-Width Hero Section */}
      <section className="relative min-h-[78vh] lg:min-h-[86vh] w-full overflow-hidden flex items-end bg-[#000000]">
        <video
          src="/assets/aistudio/WhatsApp_Video_2026-12-04_at_9.23.30_AM_cc0c25d3.mp4"
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          aria-label="SO Store showcase video"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        {/* Measured Contrast Scrim (>= 4.5:1 text legibility) */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-black/25" />

        <div className="relative z-10 max-w-[1440px] mx-auto w-full px-4 sm:px-8 py-14 sm:py-20">
          <div className="max-w-2xl space-y-6 text-white">
            <div className="w-[116px] h-[148px] sm:w-[132px] sm:h-[168px] bg-[#000000] border border-white/25 shadow-2xl overflow-hidden flex items-center justify-center p-2">
              <img
                src="/assets/aistudio/WhatsApp_Image_2026-12-04_at_6.33.50_AM_c500153e.jpeg"
                alt="SO Store Logo"
                className="w-full h-full object-contain scale-[1.18]"
              />
            </div>
            <p className="text-xs uppercase tracking-[0.26em] text-[#D4D4D4] font-medium">
              All-Season Collection 2026 · Pakistan
            </p>
            <h1 className="font-display text-4xl sm:text-6xl lg:text-[68px] font-medium tracking-[0.04em] leading-[1.05] text-balance pr-0 -mb-[1px]!">
              STYLE THAT DEFINES YOU
            </h1>
            <p className="text-base sm:text-lg text-white/85 max-w-xl leading-relaxed font-normal">
              Discover Premium Fashion. Experience Exceptional Quality.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => navigate('/shop')}
                className="px-8 py-4 bg-white text-[#000000] text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[#D4D4D4] transition-colors cursor-pointer"
              >
                SHOP NOW
              </button>
              <button
                type="button"
                onClick={() => navigate('/collections')}
                className="px-8 py-4 border border-white/75 text-white text-xs font-semibold uppercase tracking-[0.2em] hover:bg-white hover:text-[#000000] transition-colors cursor-pointer"
              >
                EXPLORE COLLECTION
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Value Commitments Strip */}
      <section className="bg-[#111111] text-white border-y border-white/10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-5 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs tracking-[0.12em] uppercase">
          <div className="flex items-center gap-3">
            <Truck className="w-4 h-4 text-[#D4D4D4] shrink-0" />
            <span className="font-['Times_New_Roman']">Free Delivery Above PKR {storeSettings.freeShippingThresholdPkr.toLocaleString()}</span>
          </div>
          <div className="flex items-center gap-3 md:justify-center">
            <ShieldCheck className="w-4 h-4 text-[#D4D4D4] shrink-0" />
            <span className="font-['Times_New_Roman']">Cash on Delivery &amp; 14-Day Seamless Exchange</span>
          </div>
          <div className="flex items-center gap-3 md:justify-end">
            <Sparkles className="w-4 h-4 text-[#D4D4D4] shrink-0" />
            <span className="font-['Times_New_Roman']">Fine Merino, 500gsm Cotton &amp; Calfskin Craft</span>
          </div>
        </div>
      </section>

      {/* 2. Shopping Categories Grid */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 py-16 sm:py-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[#A3A3A3] mb-2">
              Curated Wardrobe Architecture
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-medium text-white">
              Shop by Category
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('/shop')}
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] font-semibold text-white hover:text-[#A3A3A3] transition-colors cursor-pointer"
          >
            View All Pieces <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((cat) => (
            <div
              key={cat.id}
              onClick={() => navigate(`/category/${cat.slug}`)}
              className="group relative aspect-[4/3] overflow-hidden bg-[#141414] cursor-pointer border border-white/10 hover:border-white/25 transition-colors"
            >
              <SafeImage
                src={cat.imageUrl}
                alt={cat.name}
                fallbackTitle={cat.name}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                style={{objectPosition: cat.imagePosition || 'center center'}}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent transition-opacity" />
              <div className="absolute inset-x-0 bottom-0 p-6 flex items-end justify-between gap-4 text-white">
                <div>
                  <h3 className="font-display text-3xl font-medium tracking-wide">{cat.name}</h3>
                  <p className="text-xs text-white/80 line-clamp-1 mt-1 max-w-xs">{cat.description}</p>
                </div>
                <span className="px-4 py-2 bg-white text-[#000000] text-[11px] font-semibold uppercase tracking-[0.16em] whitespace-nowrap shrink-0 group-hover:bg-[#D4D4D4] transition-colors">
                  Shop Now
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Featured Collection (New Arrivals, Best Sellers, Limited Offers) */}
      <section className="bg-[#111111] border-y border-white/10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-16 sm:py-24">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-[#A3A3A3] mb-2">
                Seasonal Edit
              </p>
              <h2 className="font-display text-3xl sm:text-5xl font-medium text-white">
                Featured Releases
              </h2>
            </div>

            <div className="inline-flex bg-[#1A1A1A] border border-white/15 p-1 self-start">
              {[
                {id: 'new', label: 'New Arrivals'},
                {id: 'best', label: 'Best Sellers'},
                {id: 'offers', label: 'Limited Offers'},
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id as 'new' | 'best' | 'offers')}
                  className={`px-4 py-2 text-xs uppercase tracking-[0.14em] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeTab === tab.id
                      ? 'bg-white text-[#000000] font-semibold'
                      : 'text-[#A3A3A3] hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {curatedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* 4. Editorial Promotional Split & Craftsmanship */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 py-16 sm:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 bg-[#141414] border border-white/10 text-white overflow-hidden">
          <div className="lg:col-span-6 p-8 sm:p-14 flex flex-col justify-between gap-8">
            <div className="space-y-4">
              <p className="text-xs uppercase tracking-[0.22em] text-[#A3A3A3]">
                Atelier Craft · Winter Privilege
              </p>
              <h2 className="font-display text-4xl sm:text-5xl font-medium leading-[1.1] text-balance">
                Elevated Essentials Built for Longevity
              </h2>
              <p className="text-sm sm:text-base text-white/75 leading-relaxed max-w-lg">
                From two-ply Egyptian Giza cotton poplin shirts to 500gsm brushed organic fleece and full-grain calfskin Chelsea boots, every SO Store garment is tailored in small runs with obsessive stitch precision.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-4 py-6 border-y border-white/15">
              <div>
                <p className="font-display text-2xl sm:text-3xl text-white tabular-nums">500gsm</p>
                <p className="text-xs text-[#A3A3A3] mt-1">Combed Terry</p>
              </div>
              <div>
                <p className="font-display text-2xl sm:text-3xl text-white tabular-nums">12-Gauge</p>
                <p className="text-xs text-[#A3A3A3] mt-1">Merino Cashmere</p>
              </div>
              <div>
                <p className="font-display text-2xl sm:text-3xl text-white tabular-nums">14-Day</p>
                <p className="text-xs text-[#A3A3A3] mt-1">Free Exchange</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => navigate('/shop')}
                className="px-7 py-3.5 bg-white text-[#000000] text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[#D4D4D4] transition-colors cursor-pointer"
              >
                Use Code SARIB15
              </button>
              <button
                type="button"
                onClick={() => navigate('/about')}
                className="px-7 py-3.5 border border-white/30 text-white text-xs uppercase tracking-[0.18em] hover:bg-white hover:text-[#000000] transition-colors cursor-pointer"
              >
                Our Craft Story
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 min-h-[360px] relative bg-[#1C1C1C]">
            <SafeImage
              src={IMG_FOOTWEAR}
              alt="Hand-lasted SO Store calfskin Chelsea boots and court sneakers"
              className="w-full h-full object-cover lg:absolute lg:inset-0"
            />
          </div>
        </div>
      </section>

      {/* Recently Viewed (shown only when user has viewed products) */}
      {recentlyViewedProducts.length > 0 && (
        <section className="max-w-[1440px] mx-auto px-4 sm:px-8 pb-16">
          <div className="flex items-end justify-between mb-8">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-[#A3A3A3] mb-1">
                Continue Exploring
              </p>
              <h2 className="font-display text-3xl font-medium text-white">Recently Viewed</h2>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {recentlyViewedProducts.map((prod) => (
              <ProductCard key={prod.id} product={prod} />
            ))}
          </div>
        </section>
      )}

      {/* Instagram Editorial Strip */}
      <section className="border-t border-white/10 bg-[#0A0A0A]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-14">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-[#A3A3A3] mb-1">
                @k_a_z_a_r_outlet
              </p>
              <h2 className="font-display text-3xl font-medium text-white">Styled in Lahore, Karachi &amp; Islamabad</h2>
            </div>
            <a
              href="https://www.instagram.com/k_a_z_a_r_outlet?evlk=MWV1Ymk5dm95d2dvcw=="
              target="_blank"
              rel="noreferrer"
              className="text-xs uppercase tracking-[0.16em] text-white underline underline-offset-4 hover:text-[#A3A3A3]"
            >
              Follow on Instagram
            </a>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {[
              {img: IMG_SWEATERS, label: 'Cashmere Knitwear', slug: 'sweaters'},
              {img: IMG_HOODIES, label: '500gsm Fleece', slug: 'hoodies'},
              {img: IMG_SHIRTS, label: 'Egyptian Poplin', slug: 'shirts'},
              {img: IMG_PANTS_TROUSERS, label: 'Pleated Tailoring', slug: 'trousers'},
              {img: IMG_FOOTWEAR, label: 'Calfskin Footwear', slug: 'shoes'},
            ].map((look) => (
              <button
                key={look.slug}
                type="button"
                onClick={() => navigate(`/category/${look.slug}`)}
                className="group relative aspect-square overflow-hidden bg-[#1A1A1A] border border-white/10 cursor-pointer"
              >
                <SafeImage
                  src={look.img}
                  alt={look.label}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/35 transition-colors flex items-end p-3">
                  <span className="text-white text-xs uppercase tracking-[0.14em] opacity-0 group-hover:opacity-100 transition-opacity">
                    {look.label}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
};
