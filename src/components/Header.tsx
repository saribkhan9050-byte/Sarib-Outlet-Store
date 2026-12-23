import React, {useState} from 'react';
import {Heart, Menu, Search, ShoppingBag, User, X} from 'lucide-react';
import {useStore} from '../context/StoreContext';

export const Header: React.FC = () => {
  const {
    currentPath,
    navigate,
    storeSettings,
    cart,
    setCartOpen,
    setSearchOpen,
    wishlistIds,
    user,
    isAdmin,
  } = useStore();

  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [offerIndex, setOfferIndex] = useState(0);

  const announcements = [
    storeSettings.announcementText,
    storeSettings.promoOfferText,
    'Cash on Delivery & Express Dispatch Nationwide across Pakistan',
  ];

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleNav = (path: string) => {
    setMobileMenuOpen(false);
    navigate(path);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#000000] text-white border-b border-white/15">
      {/* Slim Dismissible Announcement Bar (<= 36px) */}
      {!bannerDismissed && (
        <div className="bg-[#121212] text-white/85 border-b border-white/10 px-4 h-8 flex items-center justify-between text-[11px] tracking-[0.12em] font-[Arial]">
          <button
            type="button"
            onClick={() => setOfferIndex((i) => (i + 1) % announcements.length)}
            className="mx-auto truncate max-w-[85%] uppercase hover:text-white transition-colors cursor-pointer"
            title="View next announcement"
          >
            {announcements[offerIndex]}
          </button>
          <button
            type="button"
            onClick={() => setBannerDismissed(true)}
            aria-label="Dismiss announcement"
            className="p-1 text-white/60 hover:text-white transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Main 3-Zone Navigation Bar */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 h-[68px] flex items-center justify-between gap-6">
        {/* Zone 1: Mobile Menu Trigger + Logo Emblem & Wordmark */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open navigation menu"
            className="lg:hidden w-10 h-10 flex items-center justify-center text-white cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => handleNav('/')}
            className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span className="h-12 w-12 sm:h-14 sm:w-14 overflow-hidden bg-[#000000] shrink-0 flex items-center justify-center">
              <img
                src="/assets/aistudio/WhatsApp_Image_2026-12-04_at_6.33.50_AM_c500153e.jpeg"
                alt="SO Store"
                className="w-full h-full object-cover scale-[1.35]"
              />
            </span>
            <span className="font-display text-lg sm:text-xl font-medium tracking-[0.14em] text-white hidden sm:inline">
              SO Store
            </span>
          </button>
        </div>

        {/* Zone 2: Clean Single-Line Navigation Links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-4 xl:gap-6 text-[13px] font-medium tracking-[0.06em] text-white/80"
        >
          {[
            {label: 'Home', path: '/'},
            {label: 'Shop', path: '/shop'},
            {label: 'New Arrivals', path: '/new-arrivals'},
            {label: 'Men', path: '/men'},
            {label: 'Collections', path: '/collections'},
            {label: 'About Us', path: '/about'},
            {label: 'Contact', path: '/contact'},
          ].map((link) => {
            const active = currentPath === link.path;
            return (
              <button
                key={link.path}
                type="button"
                onClick={() => handleNav(link.path)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active ? 'text-white' : 'text-white/75 hover:text-white'
                }`}
              >
                {link.label}
                {active && (
                  <span className="absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-white" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Utility Action Icons */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          {isAdmin && (
            <button
              type="button"
              onClick={() => handleNav('/admin')}
              className="hidden sm:inline-flex px-3 py-1.5 text-[11px] uppercase tracking-[0.14em] bg-white text-[#000000] font-semibold hover:bg-[#D4D4D4] transition-colors whitespace-nowrap shrink-0 cursor-pointer mr-1"
            >
              Admin
            </button>
          )}
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Search products"
            className="w-10 h-10 flex items-center justify-center text-white hover:text-[#A3A3A3] transition-colors cursor-pointer"
          >
            <Search className="w-[18px] h-[18px]" />
          </button>
          <button
            type="button"
            onClick={() => handleNav('/account')}
            aria-label={user ? 'My Account' : 'Sign In'}
            className="w-10 h-10 flex items-center justify-center text-white hover:text-[#A3A3A3] transition-colors cursor-pointer relative"
          >
            <User className="w-[18px] h-[18px]" />
            {user && (
              <span className="sr-only">Signed in</span>
            )}
          </button>
          <button
            type="button"
            onClick={() => handleNav('/wishlist')}
            aria-label="Wishlist"
            className="w-10 h-10 flex items-center justify-center text-white hover:text-[#A3A3A3] transition-colors cursor-pointer relative"
          >
            <Heart className="w-[18px] h-[18px]" />
            {wishlistIds.length > 0 && (
              <span className="absolute top-1.5 right-1.5 text-[10px] font-semibold tabular-nums text-white">
                {wishlistIds.length}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            aria-label="Shopping bag"
            className="w-10 h-10 flex items-center justify-center text-white hover:text-[#A3A3A3] transition-colors cursor-pointer relative"
          >
            <ShoppingBag className="w-[18px] h-[18px]" />
            {totalItems > 0 && (
              <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 bg-white text-[#000000] text-[10px] font-semibold flex items-center justify-center tabular-nums">
                {totalItems}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-80 max-w-[85vw] bg-[#000000] text-white h-full flex flex-col justify-between p-6 overflow-y-auto shadow-2xl border-r border-white/15">
            <div className="space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-white/15">
                <span className="inline-flex items-center gap-2.5">
                  <span className="h-12 w-12 overflow-hidden bg-[#000000] shrink-0 flex items-center justify-center">
                    <img
                      src="/assets/aistudio/WhatsApp_Image_2026-12-04_at_6.33.50_AM_c500153e.jpeg"
                      alt="SO Store"
                      className="w-full h-full object-cover scale-[1.35]"
                    />
                  </span>
                  <span className="font-display text-lg font-medium tracking-[0.14em] text-white">
                    SO Store
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close menu"
                  className="w-10 h-10 flex items-center justify-center text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="flex flex-col space-y-1">
                {[
                  {label: 'Home', path: '/'},
                  {label: 'Shop All', path: '/shop'},
                  {label: 'New Arrivals', path: '/new-arrivals'},
                  {label: 'Sweaters', path: '/category/sweaters'},
                  {label: 'Hoodies', path: '/category/hoodies'},
                  {label: 'Shirts', path: '/category/shirts'},
                  {label: 'Pants', path: '/category/pants'},
                  {label: 'Trousers', path: '/category/trousers'},
                  {label: 'Shoes', path: '/category/shoes'},
                  {label: 'Men', path: '/men'},
                  {label: 'Collections', path: '/collections'},
                  {label: 'About Us', path: '/about'},
                  {label: 'Contact Us', path: '/contact'},
                ].map((item) => (
                  <button
                    key={item.path}
                    type="button"
                    onClick={() => handleNav(item.path)}
                    className={`py-2.5 text-left text-sm tracking-wide border-b border-white/10 cursor-pointer ${
                      currentPath === item.path ? 'font-semibold text-white' : 'text-white/75 hover:text-white'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => handleNav('/admin')}
                    className="mt-3 py-3 px-4 bg-white text-[#000000] font-semibold text-xs uppercase tracking-[0.16em] text-center cursor-pointer"
                  >
                    Admin Dashboard
                  </button>
                )}
              </div>
            </div>
            <div className="pt-6 text-xs text-white/60">
              Complimentary delivery above {storeSettings.freeShippingThresholdPkr.toLocaleString()} PKR
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
