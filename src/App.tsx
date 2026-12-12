import React, {useEffect} from 'react';
import {StoreProvider, useStore} from './context/StoreContext';
import {ErrorBoundary} from './components/ErrorBoundary';
import {Header} from './components/Header';
import {Footer} from './components/Footer';
import {CartDrawer} from './components/CartDrawer';
import {SearchModal} from './components/SearchModal';
import {QuickViewModal} from './components/QuickViewModal';
import {WhatsAppSupport} from './components/WhatsAppSupport';
import {HomePage} from './pages/HomePage';
import {CatalogPage} from './pages/CatalogPage';
import {ProductDetailPage} from './pages/ProductDetailPage';
import {WishlistPage} from './pages/WishlistPage';
import {CartPage} from './pages/CartPage';
import {CheckoutPage} from './pages/CheckoutPage';
import {AccountPage} from './pages/AccountPage';
import {AdminDashboardPage} from './pages/AdminDashboardPage';
import {AboutPage, ContactPage, PolicyPage} from './pages/InfoPages';

function AppRouter() {
  const {currentPath, toast, products, categories} = useStore();

  const cleanPath = currentPath.split('?')[0].replace(/\/+$/, '') || '/';

  // Dynamic SEO Title & Meta Description per route
  useEffect(() => {
    let pageTitle = 'SO Store — Modern Luxury Fashion & Footwear';
    let pageDesc =
      'Contemporary luxury fashion house offering refined sweaters, hoodies, tailored shirts, pants, trousers, and handcrafted footwear across Pakistan.';

    if (cleanPath === '/shop') {
      pageTitle = 'Shop All | SO Store';
    } else if (cleanPath === '/new-arrivals') {
      pageTitle = 'New Arrivals | SO Store';
    } else if (cleanPath.startsWith('/category/')) {
      const slug = cleanPath.replace('/category/', '');
      const cat = categories.find((c) => c.slug === slug);
      if (cat) {
        pageTitle = `${cat.name} | SO Store`;
        pageDesc = cat.description;
      }
    } else if (cleanPath.startsWith('/product/')) {
      const slug = cleanPath.replace('/product/', '');
      const prod = products.find((p) => p.slug === slug);
      if (prod) {
        pageTitle = `${prod.name} | SO Store`;
        pageDesc = prod.description;
      }
    } else if (cleanPath === '/checkout') {
      pageTitle = 'Checkout | SO Store';
    } else if (cleanPath === '/admin') {
      pageTitle = 'Admin Dashboard | SO Store';
    }

    document.title = pageTitle;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', pageDesc);
  }, [cleanPath, products, categories]);

  const renderPage = () => {
    if (cleanPath === '/') return <HomePage />;
    if (cleanPath === '/shop') return <CatalogPage key="all" mode="all" />;
    if (cleanPath === '/new-arrivals') return <CatalogPage key="new-arrivals" mode="new-arrivals" />;
    if (cleanPath === '/men') return <CatalogPage key="men" mode="men" />;
    if (cleanPath === '/collections') return <CatalogPage key="collections" mode="collections" />;
    if (cleanPath.startsWith('/category/')) {
      const slug = cleanPath.replace('/category/', '');
      return <CatalogPage key={slug} mode="category" categorySlug={slug} />;
    }
    if (cleanPath.startsWith('/product/')) {
      const slug = cleanPath.replace('/product/', '');
      return <ProductDetailPage key={slug} slug={slug} />;
    }
    if (cleanPath === '/wishlist') return <WishlistPage />;
    if (cleanPath === '/cart') return <CartPage />;
    if (cleanPath === '/checkout') return <CheckoutPage />;
    if (cleanPath === '/account') return <AccountPage />;
    if (cleanPath === '/about') return <AboutPage />;
    if (cleanPath === '/contact') return <ContactPage />;
    if (cleanPath === '/privacy-policy') return <PolicyPage type="privacy" />;
    if (cleanPath === '/return-policy') return <PolicyPage type="returns" />;
    if (cleanPath === '/terms') return <PolicyPage type="terms" />;
    if (cleanPath === '/admin') return <AdminDashboardPage />;
    return <HomePage />;
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#000000] text-white">
      <Header />
      <div className="flex-1">{renderPage()}</div>
      <Footer />
      <CartDrawer />
      <SearchModal />
      <QuickViewModal />
      <WhatsAppSupport />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-5 left-5 z-50 px-5 py-3.5 text-xs tracking-[0.08em] shadow-xl border ${
            toast.tone === 'error'
              ? 'bg-red-950 text-red-100 border-red-700'
              : 'bg-[#141414] text-white border-white/25'
          }`}
        >
          {toast.message}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <StoreProvider>
        <AppRouter />
      </StoreProvider>
    </ErrorBoundary>
  );
}
