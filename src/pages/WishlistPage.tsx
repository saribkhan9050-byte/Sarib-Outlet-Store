import React, {useMemo} from 'react';
import {Heart} from 'lucide-react';
import {useStore} from '../context/StoreContext';
import {ProductCard} from '../components/ProductCard';

export const WishlistPage: React.FC = () => {
  const {products, wishlistIds, navigate} = useStore();

  const savedProducts = useMemo(() => {
    return products.filter((p) => wishlistIds.includes(p.id));
  }, [products, wishlistIds]);

  return (
    <main className="bg-[#000000] text-white min-h-[70vh] py-14">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-8">
        <div className="border-b border-white/10 pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[#A3A3A3] mb-1">Curated Saves</p>
            <h1 className="font-display text-4xl sm:text-5xl font-medium">My Wishlist</h1>
          </div>
          <span className="text-sm text-[#A3A3A3] tabular-nums">
            {savedProducts.length} saved {savedProducts.length === 1 ? 'piece' : 'pieces'}
          </span>
        </div>

        {savedProducts.length === 0 ? (
          <div className="bg-[#141414] border border-white/10 p-14 text-center space-y-4">
            <Heart className="w-10 h-10 mx-auto text-[#A3A3A3]" strokeWidth={1.25} />
            <h2 className="font-display text-3xl">Your wishlist is empty</h2>
            <p className="text-sm text-[#A3A3A3] max-w-md mx-auto">
              Save sweaters, hoodies, tailored shirts, trousers, and footwear while you browse.
            </p>
            <button
              type="button"
              onClick={() => navigate('/shop')}
              className="px-7 py-3.5 bg-white text-[#000000] text-xs uppercase tracking-[0.18em] font-semibold hover:bg-[#D4D4D4] cursor-pointer"
            >
              Explore Collection
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {savedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
};
