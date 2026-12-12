import React from 'react';
import {Minus, Plus, ShoppingBag, Trash2, X} from 'lucide-react';
import {useStore} from '../context/StoreContext';
import {formatPkr} from '../utils/format';
import {SafeImage} from './SafeImage';

export const CartDrawer: React.FC = () => {
  const {
    cart,
    cartOpen,
    setCartOpen,
    updateCartQty,
    removeFromCart,
    storeSettings,
    navigate,
  } = useStore();

  if (!cartOpen) return null;

  const subtotal = cart.reduce((sum, item) => sum + item.unitPricePkr * item.quantity, 0);
  const threshold = storeSettings.freeShippingThresholdPkr;
  const remainingForFree = Math.max(0, threshold - subtotal);
  const shipping = subtotal === 0 || subtotal >= threshold ? 0 : storeSettings.standardShippingPkr;
  const progressPct = Math.min(100, Math.round((subtotal / Math.max(1, threshold)) * 100));

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Shopping bag">
      <div className="fixed inset-0 bg-black/75 backdrop-blur-[1px]" onClick={() => setCartOpen(false)} />

      <div className="relative w-full max-w-md bg-[#0E0E0E] text-white h-full flex flex-col shadow-2xl border-l border-white/15">
        {/* Header */}
        <div className="px-6 py-5 border-b border-white/10 flex items-center justify-between bg-[#141414]">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-4 h-4 text-white" />
            <h2 className="font-display text-2xl font-medium">Shopping Bag</h2>
            <span className="text-xs text-[#A3A3A3] tabular-nums">
              ({cart.reduce((s, i) => s + i.quantity, 0)})
            </span>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            aria-label="Close shopping bag"
            className="w-10 h-10 flex items-center justify-center text-white hover:text-[#A3A3A3] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Delivery Progress */}
        <div className="px-6 py-3 bg-[#1A1A1A] border-b border-white/10 space-y-2">
          <p className="text-xs text-white/90">
            {remainingForFree === 0
              ? 'Complimentary express delivery across Pakistan unlocked.'
              : `Add ${formatPkr(remainingForFree)} more for complimentary delivery across Pakistan.`}
          </p>
          <div className="w-full h-1 bg-white/15 overflow-hidden">
            <div
              className="h-full bg-white transition-all duration-300"
              style={{width: `${progressPct}%`}}
            />
          </div>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-4">
              <ShoppingBag className="w-10 h-10 text-[#A3A3A3]" strokeWidth={1.25} />
              <div className="space-y-1">
                <p className="font-display text-2xl text-white">Your bag is empty</p>
                <p className="text-sm text-[#A3A3A3]">Explore our winter knitwear, tailored shirts, and footwear.</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setCartOpen(false);
                  navigate('/shop');
                }}
                className="px-6 py-3 bg-white text-[#000000] text-xs uppercase tracking-[0.18em] font-semibold hover:bg-[#D4D4D4] transition-colors cursor-pointer"
              >
                Explore Collection
              </button>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={`${item.productId}-${item.size}-${item.color}`}
                className="flex gap-4 pb-5 border-b border-white/10"
              >
                <button
                  type="button"
                  onClick={() => {
                    setCartOpen(false);
                    navigate(`/product/${item.slug}`);
                  }}
                  className="w-20 h-24 shrink-0 bg-[#1A1A1A] overflow-hidden cursor-pointer"
                >
                  <SafeImage
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover"
                    style={{objectPosition: item.imagePosition || 'center center'}}
                  />
                </button>
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setCartOpen(false);
                          navigate(`/product/${item.slug}`);
                        }}
                        className="text-sm font-semibold text-white text-left truncate hover:text-[#D4D4D4] cursor-pointer"
                      >
                        {item.name}
                      </button>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.productId, item.size, item.color)}
                        aria-label={`Remove ${item.name}`}
                        className="text-[#A3A3A3] hover:text-red-400 p-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="text-xs text-[#A3A3A3] mt-1">
                      Size {item.size} <span aria-hidden="true">·</span> {item.color}
                    </p>
                  </div>

                  <div className="flex items-center justify-between mt-3">
                    <div className="inline-flex items-center border border-white/20 bg-[#141414]">
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.productId, item.size, item.color, -1)}
                        aria-label="Decrease quantity"
                        className="w-8 h-8 flex items-center justify-center hover:bg-[#262626] cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-8 text-center text-xs font-medium tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.productId, item.size, item.color, 1)}
                        aria-label="Increase quantity"
                        className="w-8 h-8 flex items-center justify-center hover:bg-[#262626] cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <span className="text-sm font-semibold tabular-nums text-white">
                      {formatPkr(item.unitPricePkr * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 && (
          <div className="p-6 bg-[#141414] border-t border-white/10 space-y-4">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#A3A3A3]">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatPkr(subtotal)}</span>
              </div>
              <div className="flex justify-between text-[#A3A3A3]">
                <span>Shipping (Pakistan)</span>
                <span className="tabular-nums">
                  {shipping === 0 ? 'Complimentary' : formatPkr(shipping)}
                </span>
              </div>
              <div className="flex justify-between text-base font-semibold text-white pt-2 border-t border-white/10">
                <span>Estimated Total</span>
                <span className="tabular-nums">{formatPkr(subtotal + shipping)}</span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setCartOpen(false);
                  navigate('/cart');
                }}
                className="py-3.5 border border-white/30 text-white text-xs uppercase tracking-[0.16em] font-medium hover:bg-[#262626] transition-colors cursor-pointer"
              >
                View Bag
              </button>
              <button
                type="button"
                onClick={() => {
                  setCartOpen(false);
                  navigate('/checkout');
                }}
                className="py-3.5 bg-white text-[#000000] text-xs uppercase tracking-[0.16em] font-semibold hover:bg-[#D4D4D4] transition-colors cursor-pointer"
              >
                Checkout
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
