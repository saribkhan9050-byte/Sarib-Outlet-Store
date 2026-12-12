import React from 'react';
import {Minus, Plus, ShoppingBag, Trash2} from 'lucide-react';
import {useStore} from '../context/StoreContext';
import {SafeImage} from '../components/SafeImage';
import {formatPkr} from '../utils/format';

export const CartPage: React.FC = () => {
  const {cart, updateCartQty, removeFromCart, storeSettings, navigate} = useStore();

  const subtotal = cart.reduce((sum, item) => sum + item.unitPricePkr * item.quantity, 0);
  const shipping =
    subtotal === 0 || subtotal >= storeSettings.freeShippingThresholdPkr
      ? 0
      : storeSettings.standardShippingPkr;

  return (
    <main className="bg-[#000000] text-white min-h-[70vh] py-14">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-8">
        <div className="border-b border-white/10 pb-6 flex items-end justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[#A3A3A3] mb-1">Your Selection</p>
            <h1 className="font-display text-4xl sm:text-5xl font-medium">Shopping Bag</h1>
          </div>
          <button
            type="button"
            onClick={() => navigate('/shop')}
            className="text-xs uppercase tracking-[0.16em] text-white underline underline-offset-4 hover:text-[#A3A3A3] cursor-pointer"
          >
            Continue Shopping
          </button>
        </div>

        {cart.length === 0 ? (
          <div className="bg-[#141414] border border-white/10 p-14 text-center space-y-4">
            <ShoppingBag className="w-10 h-10 mx-auto text-[#A3A3A3]" strokeWidth={1.25} />
            <h2 className="font-display text-3xl">Your shopping bag is empty</h2>
            <p className="text-sm text-[#A3A3A3]">
              Add knitwear, hoodies, tailored shirts, trousers, or footwear to begin checkout.
            </p>
            <button
              type="button"
              onClick={() => navigate('/shop')}
              className="px-7 py-3.5 bg-white text-[#000000] text-xs uppercase tracking-[0.18em] font-semibold hover:bg-[#D4D4D4] cursor-pointer"
            >
              Shop Collection
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-8 bg-[#141414] border border-white/10 divide-y divide-white/10">
              {cart.map((item) => (
                <div
                  key={`${item.productId}-${item.size}-${item.color}`}
                  className="p-6 flex flex-col sm:flex-row gap-6 items-start sm:items-center justify-between"
                >
                  <div className="flex gap-5 items-center">
                    <button
                      type="button"
                      onClick={() => navigate(`/product/${item.slug}`)}
                      className="w-24 h-28 bg-[#1C1C1C] overflow-hidden shrink-0 cursor-pointer"
                    >
                      <SafeImage
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover"
                        style={{objectPosition: item.imagePosition || 'center center'}}
                      />
                    </button>
                    <div className="space-y-1">
                      <p className="text-[11px] uppercase tracking-[0.14em] text-[#A3A3A3]">
                        {item.brand}
                      </p>
                      <button
                        type="button"
                        onClick={() => navigate(`/product/${item.slug}`)}
                        className="font-medium text-base text-white hover:text-[#D4D4D4] text-left cursor-pointer"
                      >
                        {item.name}
                      </button>
                      <p className="text-xs text-[#A3A3A3]">
                        Size {item.size} <span aria-hidden="true">·</span> {item.color}
                      </p>
                      <p className="text-sm font-medium tabular-nums pt-1 text-white">
                        {formatPkr(item.unitPricePkr)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-6 self-end sm:self-center">
                    <div className="inline-flex items-center border border-white/20 bg-[#1A1A1A]">
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.productId, item.size, item.color, -1)}
                        aria-label="Decrease quantity"
                        className="w-9 h-9 flex items-center justify-center hover:bg-[#262626] cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-9 text-center text-sm tabular-nums">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.productId, item.size, item.color, 1)}
                        aria-label="Increase quantity"
                        className="w-9 h-9 flex items-center justify-center hover:bg-[#262626] cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <span className="text-base font-semibold tabular-nums min-w-[100px] text-right">
                      {formatPkr(item.unitPricePkr * item.quantity)}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.productId, item.size, item.color)}
                      aria-label={`Remove ${item.name}`}
                      className="text-[#A3A3A3] hover:text-red-400 p-2 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <aside className="lg:col-span-4 bg-[#141414] border border-white/10 p-6 sm:p-8 space-y-6 h-fit">
              <h2 className="font-display text-2xl font-medium border-b border-white/10 pb-4">
                Order Summary
              </h2>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between text-[#A3A3A3]">
                  <span>Subtotal</span>
                  <span className="tabular-nums">{formatPkr(subtotal)}</span>
                </div>
                <div className="flex justify-between text-[#A3A3A3]">
                  <span>Delivery (Pakistan)</span>
                  <span className="tabular-nums">
                    {shipping === 0 ? 'Complimentary' : formatPkr(shipping)}
                  </span>
                </div>
                <div className="flex justify-between text-base font-semibold text-white pt-3 border-t border-white/10">
                  <span>Total</span>
                  <span className="tabular-nums">{formatPkr(subtotal + shipping)}</span>
                </div>
              </div>
              <p className="text-xs text-[#A3A3A3]">
                Discount codes can be applied during checkout. Complimentary delivery on orders over{' '}
                {formatPkr(storeSettings.freeShippingThresholdPkr)}.
              </p>
              <button
                type="button"
                onClick={() => navigate('/checkout')}
                className="w-full py-4 bg-white text-[#000000] text-xs uppercase tracking-[0.18em] font-semibold hover:bg-[#D4D4D4] transition-colors cursor-pointer"
              >
                Proceed to Checkout
              </button>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
};
