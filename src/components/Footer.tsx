import React, {useState} from 'react';
import {Instagram} from 'lucide-react';
import {useStore} from '../context/StoreContext';

export const Footer: React.FC = () => {
  const {navigate, subscribeNewsletter, categories, storeSettings} = useStore();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    try {
      await subscribeNewsletter(email);
      setEmail('');
    } catch {
      // handled in context
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="bg-[#000000] text-white border-t border-white/15">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12">
        {/* Brand & Newsletter */}
        <div className="lg:col-span-5 space-y-5">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-3 text-white cursor-pointer"
          >
            <span className="h-20 w-20 sm:h-24 sm:w-24 overflow-hidden bg-[#000000] shrink-0 flex items-center justify-center">
              <img
                src="/assets/aistudio/WhatsApp_Image_2026-12-04_at_6.33.50_AM_c500153e.jpeg"
                alt="SO Store Logo"
                className="w-full h-full object-cover scale-[1.32]"
              />
            </span>
            <span className="font-display text-2xl sm:text-3xl font-semibold tracking-[0.18em] leading-none text-white">
              SO Store
            </span>
          </button>
          <p className="text-sm text-white/70 max-w-md leading-relaxed">
            Contemporary luxury wardrobe and footwear crafted for timeless silhouettes. Dispatched nationwide across Pakistan with Cash on Delivery and white-glove atelier care.
          </p>
          <form onSubmit={(e) => void handleSubscribe(e)} className="pt-2 max-w-md">
            <label htmlFor="newsletter-email" className="block text-xs uppercase tracking-[0.16em] text-[#A3A3A3] mb-2">
              Private Archive &amp; Seasonal Releases
            </label>
            <div className="flex gap-2">
              <input
                id="newsletter-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                className="flex-1 bg-[#141414] border border-white/20 px-4 py-3 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-white"
              />
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-3 bg-white text-[#000000] text-xs font-semibold uppercase tracking-[0.16em] font-[Verdana] hover:bg-[#D4D4D4] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
              >
                {submitting ? 'Joining...' : 'Join'}
              </button>
            </div>
          </form>
        </div>

        {/* Categories */}
        <div className="lg:col-span-2 space-y-3">
          <h3 className="text-xs uppercase tracking-[0.18em] text-[#A3A3A3] font-sans font-semibold">
            Collections
          </h3>
          <ul className="space-y-2.5 text-sm text-white/75">
            <li>
              <button type="button" onClick={() => navigate('/shop')} className="hover:text-white cursor-pointer">
                Shop All
              </button>
            </li>
            <li>
              <button type="button" onClick={() => navigate('/new-arrivals')} className="hover:text-white cursor-pointer">
                New Arrivals
              </button>
            </li>
            {categories.map((cat) => (
              <li key={cat.id}>
                <button
                  type="button"
                  onClick={() => navigate(`/category/${cat.slug}`)}
                  className="hover:text-white cursor-pointer"
                >
                  {cat.name}
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Client Care */}
        <div className="lg:col-span-2 space-y-3">
          <h3 className="text-xs uppercase tracking-[0.18em] text-[#A3A3A3] font-sans font-semibold">
            Client Services
          </h3>
          <ul className="space-y-2.5 text-sm text-white/75">
            <li>
              <button type="button" onClick={() => navigate('/account')} className="hover:text-white cursor-pointer">
                My Account
              </button>
            </li>
            <li>
              <button type="button" onClick={() => navigate('/wishlist')} className="hover:text-white cursor-pointer">
                Wishlist
              </button>
            </li>
            <li>
              <button type="button" onClick={() => navigate('/cart')} className="hover:text-white cursor-pointer">
                Shopping Bag
              </button>
            </li>
            <li>
              <button type="button" onClick={() => navigate('/about')} className="hover:text-white cursor-pointer">
                About Us
              </button>
            </li>
            <li>
              <button type="button" onClick={() => navigate('/contact')} className="hover:text-white cursor-pointer">
                Contact Us
              </button>
            </li>
          </ul>
        </div>

        {/* Policies & Flagship */}
        <div className="lg:col-span-3 space-y-3">
          <h3 className="text-xs uppercase tracking-[0.18em] text-[#A3A3A3] font-sans font-semibold">
            Atelier &amp; Legal
          </h3>
          <ul className="space-y-2.5 text-sm text-white/75">
            <li>
              <button type="button" onClick={() => navigate('/return-policy')} className="hover:text-white cursor-pointer">
                Return &amp; Exchange Policy
              </button>
            </li>
            <li>
              <button type="button" onClick={() => navigate('/privacy-policy')} className="hover:text-white cursor-pointer">
                Privacy Policy
              </button>
            </li>
            <li>
              <button type="button" onClick={() => navigate('/terms')} className="hover:text-white cursor-pointer">
                Terms &amp; Conditions
              </button>
            </li>
          </ul>
          <div className="pt-4 text-xs text-white/60 space-y-1">
            <p>Email: saribkhan1313@gmail.com</p>
            <p>
              WhatsApp Contact: {storeSettings.whatsappNumber}
              {storeSettings.secondaryWhatsappNumber?.trim()
                ? ` / ${storeSettings.secondaryWhatsappNumber.trim()}`
                : ''}
            </p>
            <p className="border-[#ffffff] h-[24px] w-[366px] mt-0! border-none bg-[#000000]">Currency: Pakistani Rupees (PKR)</p>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/55">
          <span>&copy; {new Date().getFullYear()} SO Store. All rights reserved.</span>
          <div className="flex items-center gap-4">
            <a
              href="https://www.instagram.com/k_a_z_a_r_outlet?evlk=MWV1Ymk5dm95d2dvcw=="
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-white transition-colors"
            >
              <Instagram className="w-4 h-4 text-[#D4D4D4]" />
              <span>Instagram</span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
