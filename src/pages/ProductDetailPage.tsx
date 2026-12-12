import React, {useEffect, useMemo, useState} from 'react';
import {
  ArrowLeft,
  Check,
  Heart,
  Minus,
  Plus,
  RotateCcw,
  Ruler,
  ShieldCheck,
  Star,
  Truck,
  X,
  ZoomIn,
} from 'lucide-react';
import {useStore} from '../context/StoreContext';
import {ProductCard} from '../components/ProductCard';
import {SafeImage} from '../components/SafeImage';
import {COLOR_SWATCH_MAP, formatPkr, getDiscountedPrice} from '../utils/format';

interface ProductDetailPageProps {
  slug: string;
}

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({slug}) => {
  const {
    products,
    reviews,
    navigate,
    addToCart,
    wishlistIds,
    toggleWishlist,
    recordProductView,
    storeSettings,
    user,
    loginWithGoogle,
    submitReview,
  } = useStore();

  const product = useMemo(() => {
    return products.find((p) => p.slug === slug) || products[0];
  }, [products, slug]);

  const [selectedAngle, setSelectedAngle] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [zoomActive, setZoomActive] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({x: 50, y: 50});
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);

  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [reviewBusy, setReviewBusy] = useState(false);

  useEffect(() => {
    if (product) {
      setSelectedSize(product.sizes[0] || 'M');
      setSelectedColor(product.colors[0] || 'Obsidian');
      setSelectedAngle(0);
      setQuantity(1);
      setZoomActive(false);
      recordProductView(product.id);
    }
  }, [product, recordProductView]);

  const productReviews = useMemo(() => {
    if (!product) return [];
    return reviews.filter((r) => r.productId === product.id);
  }, [reviews, product]);

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    const sameCategory = products.filter(
      (p) => p.categorySlug === product.categorySlug && p.id !== product.id,
    );
    const others = products.filter(
      (p) => p.categorySlug !== product.categorySlug && p.id !== product.id,
    );
    return [...sameCategory, ...others].slice(0, 4);
  }, [products, product]);

  if (!product) {
    return (
      <main className="bg-[#000000] text-white max-w-[1440px] mx-auto px-4 sm:px-8 py-20 text-center space-y-4">
        <h1 className="font-display text-4xl">Piece not found</h1>
        <button
          type="button"
          onClick={() => navigate('/shop')}
          className="px-6 py-3 bg-white text-[#000000] text-xs uppercase tracking-[0.16em] font-semibold cursor-pointer"
        >
          Return to Catalog
        </button>
      </main>
    );
  }

  const finalPrice = getDiscountedPrice(product.pricePkr, product.discountPercent);
  const isWishlisted = wishlistIds.includes(product.id);
  const isFootwear = product.categorySlug === 'shoes';

  // Build 4 angles: Primary Studio, Detail Texture Zoom, Secondary Lookbook, Technical Silhouette Spec
  const primaryImg = product.images[0] || '';
  const secondaryImg = product.images[1] || product.images[0] || '';

  const angles = [
    {label: 'Studio View', type: 'image' as const, src: primaryImg, scale: 1, pos: product.imagePosition || 'center center'},
    {label: 'Fabric Detail', type: 'image' as const, src: primaryImg, scale: 1.45, pos: 'center center'},
    {label: 'Editorial Drape', type: 'image' as const, src: secondaryImg, scale: 1, pos: 'center top'},
    {label: 'Atelier Pattern', type: 'spec' as const, src: '', scale: 1, pos: 'center center'},
  ];

  const currentAngle = angles[selectedAngle] || angles[0];

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!zoomActive) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    setZoomOrigin({x, y});
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewTitle.trim() || !reviewComment.trim()) return;
    setReviewBusy(true);
    try {
      await submitReview(product, reviewRating, reviewTitle, reviewComment);
      setReviewTitle('');
      setReviewComment('');
      setReviewRating(5);
    } finally {
      setReviewBusy(false);
    }
  };

  return (
    <main className="bg-[#000000] text-white pb-24">
      {/* Breadcrumb */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-6 pb-4 flex items-center gap-2 text-xs text-[#A3A3A3]">
        <button
          type="button"
          onClick={() => navigate('/shop')}
          className="inline-flex items-center gap-1.5 hover:text-white cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Catalog
        </button>
        <span aria-hidden="true">/</span>
        <button
          type="button"
          onClick={() => navigate(`/category/${product.categorySlug}`)}
          className="capitalize hover:text-white cursor-pointer"
        >
          {product.categorySlug}
        </button>
        <span aria-hidden="true">/</span>
        <span className="text-white truncate">{product.name}</span>
      </div>

      {/* Main PDP Split */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 py-4 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        {/* Left: Sticky Multi-Angle Gallery with Zoom */}
        <div className="lg:col-span-7 lg:sticky lg:top-28 space-y-4">
          <div
            onMouseMove={handleMouseMove}
            onClick={() => currentAngle.type === 'image' && setZoomActive((z) => !z)}
            className={`relative aspect-[4/5] w-full bg-[#141414] overflow-hidden border border-white/10 ${
              currentAngle.type === 'image' ? 'cursor-zoom-in' : ''
            }`}
          >
            {currentAngle.type === 'image' ? (
              <SafeImage
                src={currentAngle.src}
                alt={`${product.name} - ${currentAngle.label}`}
                className="w-full h-full object-cover transition-transform duration-300"
                style={{
                  objectPosition: currentAngle.pos,
                  transformOrigin: zoomActive ? `${zoomOrigin.x}% ${zoomOrigin.y}%` : 'center center',
                  transform: `scale(${zoomActive ? 2.1 : currentAngle.scale})`,
                }}
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-10 bg-[#141414] text-white">
                <svg viewBox="0 0 280 280" className="w-64 h-64 text-white" fill="none">
                  <rect x="20" y="20" width="240" height="240" stroke="#A3A3A3" strokeDasharray="4 4" strokeWidth="1" />
                  {isFootwear ? (
                    <>
                      <path
                        d="M55 185C65 185 95 188 135 188C178 188 215 182 224 170C228 164 222 152 204 148C175 142 150 120 138 92L92 98C90 124 72 150 56 164C48 172 48 185 55 185Z"
                        stroke="currentColor"
                        strokeWidth="1.5"
                      />
                      <line x1="55" y1="205" x2="225" y2="205" stroke="#A3A3A3" strokeWidth="1" />
                      <text x="140" y="222" textAnchor="middle" fill="#A3A3A3" fontSize="10" letterSpacing="2">
                        BLAKE-STITCHED OUTSOLE · EU {product.sizes.join('-')}
                      </text>
                    </>
                  ) : (
                    <>
                      <path
                        d="M95 58L140 74L185 58L228 84L212 128L190 116V222H90V116L68 128L52 84L95 58Z"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinejoin="round"
                      />
                      <line x1="90" y1="145" x2="190" y2="145" stroke="#A3A3A3" strokeDasharray="3 3" strokeWidth="1" />
                      <line x1="140" y1="74" x2="140" y2="222" stroke="#A3A3A3" strokeDasharray="3 3" strokeWidth="1" />
                      <text x="140" y="244" textAnchor="middle" fill="#A3A3A3" fontSize="10" letterSpacing="2">
                        ARCHITECTURAL TAILORED BLOCK · {product.sizes.join(' / ')}
                      </text>
                    </>
                  )}
                </svg>
                <p className="text-xs uppercase tracking-[0.18em] text-[#A3A3A3] mt-4">
                  SO Store Technical Specification
                </p>
              </div>
            )}

            {currentAngle.type === 'image' && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setZoomActive((z) => !z);
                }}
                className="absolute bottom-4 right-4 px-3 py-2 bg-[#141414]/95 border border-white/20 text-xs flex items-center gap-1.5 text-white cursor-pointer"
              >
                <ZoomIn className="w-3.5 h-3.5" />
                {zoomActive ? 'Reset Zoom' : 'Click to Zoom'}
              </button>
            )}
          </div>

          {/* Angle Thumbnails */}
          <div className="grid grid-cols-4 gap-3">
            {angles.map((ang, idx) => (
              <button
                key={ang.label}
                type="button"
                onClick={() => {
                  setSelectedAngle(idx);
                  setZoomActive(false);
                }}
                className={`p-2 text-left border transition-colors cursor-pointer bg-[#141414] ${
                  selectedAngle === idx ? 'border-white' : 'border-white/15 hover:border-white/40'
                }`}
              >
                <div className="aspect-[4/3] bg-[#1C1C1C] overflow-hidden mb-1.5 flex items-center justify-center">
                  {ang.type === 'image' ? (
                    <SafeImage
                      src={ang.src}
                      alt={ang.label}
                      className="w-full h-full object-cover"
                      style={{
                        objectPosition: ang.pos,
                        transform: `scale(${ang.scale})`,
                      }}
                    />
                  ) : (
                    <Ruler className="w-5 h-5 text-[#D4D4D4]" />
                  )}
                </div>
                <span className="block text-[11px] uppercase tracking-[0.1em] text-white truncate">
                  {ang.label}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Right: Contiguous Sticky Purchase Module */}
        <div className="lg:col-span-5 lg:sticky lg:top-28 bg-[#141414] border border-white/10 p-6 sm:p-8 space-y-6">
          <div className="space-y-2 border-b border-white/10 pb-5">
            <div className="flex items-center justify-between gap-2 text-xs uppercase tracking-[0.16em] text-[#A3A3A3]">
              <span>
                {product.brand} <span aria-hidden="true">·</span>{' '}
                <span className="capitalize">{product.categorySlug}</span>
              </span>
              {product.badge !== 'None' && (
                <span className="text-white font-semibold">{product.badge}</span>
              )}
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-medium text-white leading-tight">
              {product.name}
            </h1>

            <div className="flex items-center gap-3 pt-1">
              <div className="flex items-center gap-1 text-[#D4D4D4]">
                {Array.from({length: 5}).map((_, i) => (
                  <Star
                    key={i}
                    className="w-3.5 h-3.5"
                    fill={i < Math.round(product.ratingAvg) ? 'currentColor' : 'none'}
                  />
                ))}
              </div>
              <span className="text-xs text-[#A3A3A3] tabular-nums">
                {product.ratingAvg.toFixed(1)} ({productReviews.length} reviews)
              </span>
            </div>

            <div className="flex items-baseline gap-3 pt-2">
              <span className="text-2xl font-semibold tabular-nums text-white">
                {formatPkr(finalPrice)}
              </span>
              {product.discountPercent > 0 && (
                <>
                  <span className="text-base text-[#A3A3A3] line-through tabular-nums">
                    {formatPkr(product.pricePkr)}
                  </span>
                  <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#D4D4D4]">
                    Save {product.discountPercent}%
                  </span>
                </>
              )}
            </div>
          </div>

          <p className="text-sm text-[#A3A3A3] leading-relaxed">{product.description}</p>

          {/* Color Selector */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs uppercase tracking-[0.14em]">
              <span className="text-[#A3A3A3]">
                Color: <strong className="text-white">{selectedColor}</strong>
              </span>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {product.colors.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setSelectedColor(c)}
                  className={`flex items-center gap-2 px-3.5 py-2 border text-xs cursor-pointer transition-colors ${
                    selectedColor === c
                      ? 'border-white bg-[#262626] text-white font-semibold'
                      : 'border-white/15 bg-[#1A1A1A] text-[#D4D4D4] hover:border-white/40'
                  }`}
                >
                  <span
                    className="w-4 h-4 rounded-full border border-white/30"
                    style={{backgroundColor: COLOR_SWATCH_MAP[c] || '#3A3A3A'}}
                  />
                  {c}
                </button>
              ))}
            </div>
          </div>

          {/* Size Selector & Size Guide */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="uppercase tracking-[0.14em] text-[#A3A3A3]">
                Select Size: <strong className="text-white">{selectedSize}</strong>
              </span>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(true)}
                className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.12em] text-[#D4D4D4] underline underline-offset-4 hover:text-white cursor-pointer"
              >
                <Ruler className="w-3.5 h-3.5" /> Size Guide
              </button>
            </div>
            <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
              {product.sizes.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSelectedSize(s)}
                  className={`h-11 border text-xs font-medium tabular-nums cursor-pointer transition-colors ${
                    selectedSize === s
                      ? 'bg-white text-[#000000] border-white font-semibold'
                      : 'bg-[#1A1A1A] text-white border-white/15 hover:border-white'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Quantity & Primary Actions */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center border border-white/20 h-12 bg-[#1A1A1A]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="w-10 h-full flex items-center justify-center hover:bg-[#262626] cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-10 text-center text-sm font-medium tabular-nums">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                  aria-label="Increase quantity"
                  className="w-10 h-full flex items-center justify-center hover:bg-[#262626] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                disabled={product.stock <= 0}
                onClick={() => addToCart(product, selectedSize, selectedColor, quantity)}
                className="flex-1 h-12 bg-white text-[#000000] text-xs uppercase tracking-[0.18em] font-semibold hover:bg-[#D4D4D4] transition-colors disabled:opacity-40 cursor-pointer"
              >
                {product.stock <= 0 ? 'Sold Out' : 'Add to Bag'}
              </button>

              <button
                type="button"
                onClick={() => void toggleWishlist(product.id)}
                aria-label="Save to wishlist"
                className={`w-12 h-12 flex items-center justify-center border border-white/20 bg-[#1A1A1A] cursor-pointer ${
                  isWishlisted ? 'text-white border-white' : 'text-[#A3A3A3] hover:text-white'
                }`}
              >
                <Heart className="w-4 h-4" fill={isWishlisted ? 'currentColor' : 'none'} />
              </button>
            </div>

            <button
              type="button"
              disabled={product.stock <= 0}
              onClick={() => {
                addToCart(product, selectedSize, selectedColor, quantity);
                navigate('/checkout');
              }}
              className="w-full h-12 border border-white/30 text-white text-xs uppercase tracking-[0.18em] font-semibold hover:bg-white hover:text-[#000000] transition-colors disabled:opacity-40 cursor-pointer"
            >
              Buy Now
            </button>

            <p className="text-xs text-[#A3A3A3] flex items-center gap-2 pt-1">
              <Check className="w-3.5 h-3.5 text-[#D4D4D4]" />
              {product.stock > 0
                ? `${product.stock} pieces available for immediate Pakistan dispatch`
                : 'Currently out of stock'}
            </p>
          </div>

          {/* Fabric, Delivery & Returns */}
          <div className="pt-4 border-t border-white/10 space-y-4 text-xs text-[#A3A3A3]">
            <div>
              <h2 className="font-sans text-xs uppercase tracking-[0.16em] text-white font-semibold mb-1">
                Material &amp; Fabric Craft
              </h2>
              <p className="leading-relaxed">{product.fabricDetails}</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div className="p-3 bg-[#1A1A1A] border border-white/10 space-y-1">
                <div className="flex items-center gap-1.5 text-white font-semibold uppercase tracking-[0.12em]">
                  <Truck className="w-3.5 h-3.5 text-[#D4D4D4]" /> Delivery
                </div>
                <p>
                  2–4 working days across Karachi, Lahore, Islamabad &amp; nationwide. Free over{' '}
                  {formatPkr(storeSettings.freeShippingThresholdPkr)}.
                </p>
              </div>
              <div className="p-3 bg-[#1A1A1A] border border-white/10 space-y-1">
                <div className="flex items-center gap-1.5 text-white font-semibold uppercase tracking-[0.12em]">
                  <RotateCcw className="w-3.5 h-3.5 text-[#D4D4D4]" /> Returns
                </div>
                <p>14-day unworn exchange or refund with Cash on Delivery pickup.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Customer Reviews Section */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-16 mt-12 border-t border-white/10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-4 space-y-4">
            <p className="text-xs uppercase tracking-[0.2em] text-[#A3A3A3]">Verified Feedback</p>
            <h2 className="font-display text-3xl sm:text-4xl font-medium text-white">Client Reviews</h2>
            <p className="text-sm text-[#A3A3A3]">
              Average rating <strong className="text-white tabular-nums">{product.ratingAvg.toFixed(1)} / 5.0</strong> across{' '}
              <span className="tabular-nums">{productReviews.length}</span> verified assessments.
            </p>

            {/* Write a review */}
            <div className="bg-[#141414] border border-white/10 p-6 space-y-4 mt-4">
              <h3 className="font-sans text-xs uppercase tracking-[0.16em] font-semibold text-white">
                Share Your Experience
              </h3>
              {!user ? (
                <div className="space-y-3">
                  <p className="text-xs text-[#A3A3A3]">
                    Sign in to publish a verified customer review for this garment.
                  </p>
                  <button
                    type="button"
                    onClick={() => void loginWithGoogle()}
                    className="px-5 py-2.5 bg-white text-[#000000] text-xs uppercase tracking-[0.14em] font-semibold hover:bg-[#D4D4D4] cursor-pointer"
                  >
                    Sign In to Review
                  </button>
                </div>
              ) : (
                <form onSubmit={(e) => void handleReviewSubmit(e)} className="space-y-3">
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setReviewRating(star)}
                        className="p-1 text-[#D4D4D4] cursor-pointer"
                        aria-label={`Rate ${star} stars`}
                      >
                        <Star className="w-4 h-4" fill={star <= reviewRating ? 'currentColor' : 'none'} />
                      </button>
                    ))}
                  </div>
                  <input
                    type="text"
                    required
                    value={reviewTitle}
                    onChange={(e) => setReviewTitle(e.target.value)}
                    placeholder="Headline (e.g., Exceptional weight & fit)"
                    className="w-full bg-[#1A1A1A] text-white border border-white/20 px-3 py-2 text-sm placeholder:text-[#737373] focus:outline-none focus:border-white"
                  />
                  <textarea
                    required
                    rows={3}
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Describe fabric feel, sizing, and finish..."
                    className="w-full bg-[#1A1A1A] text-white border border-white/20 px-3 py-2 text-sm placeholder:text-[#737373] focus:outline-none focus:border-white"
                  />
                  <button
                    type="submit"
                    disabled={reviewBusy}
                    className="w-full py-2.5 bg-white text-[#000000] text-xs uppercase tracking-[0.16em] font-semibold hover:bg-[#D4D4D4] transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {reviewBusy ? 'Publishing...' : 'Submit Review'}
                  </button>
                </form>
              )}
            </div>
          </div>

          <div className="lg:col-span-8 space-y-4">
            {productReviews.length === 0 ? (
              <div className="bg-[#141414] border border-white/10 p-8 text-sm text-[#A3A3A3]">
                Be the first client to review the {product.name}.
              </div>
            ) : (
              productReviews.map((rev) => (
                <article key={rev.id} className="bg-[#141414] border border-white/10 p-6 space-y-2">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-1 text-[#D4D4D4]">
                      {Array.from({length: 5}).map((_, i) => (
                        <Star
                          key={i}
                          className="w-3.5 h-3.5"
                          fill={i < rev.rating ? 'currentColor' : 'none'}
                        />
                      ))}
                    </div>
                    {rev.verifiedPurchase && (
                      <span className="text-[11px] uppercase tracking-[0.14em] text-[#D4D4D4] flex items-center gap-1">
                        <ShieldCheck className="w-3.5 h-3.5" /> Verified Client
                      </span>
                    )}
                  </div>
                  <h3 className="font-sans text-base font-semibold text-white">{rev.title}</h3>
                  <p className="text-sm text-[#A3A3A3] leading-relaxed">{rev.comment}</p>
                  <p className="text-xs text-[#A3A3A3] pt-1">{rev.authorName}</p>
                </article>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Related Products */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-16 mt-12 border-t border-white/10">
        <div className="mb-8">
          <p className="text-xs uppercase tracking-[0.2em] text-[#A3A3A3] mb-1">Complete the Look</p>
          <h2 className="font-display text-3xl font-medium text-white">Related Pieces</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {relatedProducts.map((rel) => (
            <ProductCard key={rel.id} product={rel} />
          ))}
        </div>
      </section>

      {/* Size Guide Modal */}
      {sizeGuideOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80" role="dialog" aria-modal="true" aria-label="Size Guide">
          <div className="bg-[#141414] text-white max-w-xl w-full p-6 sm:p-8 border border-white/20 shadow-2xl space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-white/15">
              <h2 className="font-display text-2xl font-medium">
                {isFootwear ? 'Footwear Size Guide (EU / UK)' : 'Garment Size Guide (Inches)'}
              </h2>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(false)}
                aria-label="Close size guide"
                className="w-9 h-9 flex items-center justify-center text-white hover:text-[#A3A3A3] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {isFootwear ? (
              <table className="w-full text-sm text-left tabular-nums">
                <thead className="border-b border-white/15 text-xs uppercase text-[#A3A3A3]">
                  <tr>
                    <th className="py-2">EU Size</th>
                    <th className="py-2">UK Size</th>
                    <th className="py-2">Foot Length (cm)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {[
                    ['39', '5.5', '24.8'],
                    ['40', '6.5', '25.5'],
                    ['41', '7.5', '26.2'],
                    ['42', '8.0', '26.8'],
                    ['43', '9.0', '27.5'],
                    ['44', '10.0', '28.2'],
                    ['45', '11.0', '29.0'],
                  ].map(([eu, uk, cm]) => (
                    <tr key={eu}>
                      <td className="py-2.5 font-medium">{eu}</td>
                      <td className="py-2.5 text-[#D4D4D4]">{uk}</td>
                      <td className="py-2.5 text-[#D4D4D4]">{cm} cm</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <table className="w-full text-sm text-left tabular-nums">
                <thead className="border-b border-white/15 text-xs uppercase text-[#A3A3A3]">
                  <tr>
                    <th className="py-2">Size</th>
                    <th className="py-2">Chest (in)</th>
                    <th className="py-2">Waist (in)</th>
                    <th className="py-2">Shoulder (in)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {[
                    ['S / 28-30', '38–40', '28–30', '17.5'],
                    ['M / 32', '40–42', '31–32', '18.2'],
                    ['L / 34', '42–44', '33–34', '19.0'],
                    ['XL / 36', '44–46', '35–36', '19.8'],
                  ].map(([s, c, w, sh]) => (
                    <tr key={s}>
                      <td className="py-2.5 font-medium">{s}</td>
                      <td className="py-2.5 text-[#D4D4D4]">{c}</td>
                      <td className="py-2.5 text-[#D4D4D4]">{w}</td>
                      <td className="py-2.5 text-[#D4D4D4]">{sh}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}
    </main>
  );
};
