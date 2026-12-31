import React, {useEffect, useMemo, useState} from 'react';
import {
  BarChart3,
  FolderPlus,
  ImagePlus,
  Package,
  Plus,
  Settings,
  ShieldAlert,
  ShoppingBag,
  Tag,
  Trash2,
  Users,
} from 'lucide-react';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import {useStore} from '../context/StoreContext';
import {db, handleFirestoreError, OperationType} from '../firebase';
import type {
  Category,
  Coupon,
  Inquiry,
  Order,
  OrderStatus,
  Product,
  ProductBadge,
  StoreSettings,
  UserAccount,
} from '../types';
import {formatPkr, slugify} from '../utils/format';
import {SafeImage} from '../components/SafeImage';

const ORDER_STATUSES: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled',
];

export const AdminDashboardPage: React.FC = () => {
  const {
    user,
    authReady,
    isAdmin,
    loginWithGoogle,
    products: publicProducts,
    categories: publicCategories,
    storeSettings,
    seedInitialCatalogToFirestore,
    catalogSeededInFirestore,
    showToast,
  } = useStore();

  const [activeTab, setActiveTab] = useState<
    'overview' | 'products' | 'categories' | 'orders' | 'customers' | 'settings'
  >('overview');

  const [allOrders, setAllOrders] = useState<Order[]>([]);
  const [allCustomers, setAllCustomers] = useState<UserAccount[]>([]);
  const [allInquiries, setAllInquiries] = useState<Inquiry[]>([]);
  const [allCoupons, setAllCoupons] = useState<Coupon[]>([]);
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [allCategories, setAllCategories] = useState<Category[]>([]);

  // Product Form State
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [pName, setPName] = useState('');
  const [pCategory, setPCategory] = useState('jackets');
  const [pBrand, setPBrand] = useState('SO STORE');
  const [pPrice, setPPrice] = useState(12500);
  const [pDiscount, setPDiscount] = useState(0);
  const [pStock, setPStock] = useState(20);
  const [pBadge, setPBadge] = useState<ProductBadge>('New Arrival');
  const [pSizes, setPSizes] = useState('S, M, L, XL');
  const [pColors, setPColors] = useState('Obsidian, Oatmeal');
  const [pDesc, setPDesc] = useState('');
  const [pFabric, setPFabric] = useState('100% Organic Combed Cotton');
  const [pImages, setPImages] = useState<string[]>([]);
  const [pImageUrlInput, setPImageUrlInput] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);

  // Category Form State
  const [cName, setCName] = useState('');
  const [cDesc, setCDesc] = useState('');
  const [cImage, setCImage] = useState('');
  const [cOrder, setCOrder] = useState(7);

  // Coupon Form State
  const [couponCode, setCouponCode] = useState('');
  const [couponPct, setCouponPct] = useState(10);
  const [couponMin, setCouponMin] = useState(5000);
  const [couponLabel, setCouponLabel] = useState('Seasonal Offer');

  // Settings Form State
  const [settingsDraft, setSettingsDraft] = useState<StoreSettings>(storeSettings);

  useEffect(() => {
    setSettingsDraft(storeSettings);
  }, [storeSettings]);

  useEffect(() => {
    if (!isAdmin) return;

    const uOrders = onSnapshot(
      collection(db, 'orders'),
      (s) => setAllOrders(s.docs.map((d) => d.data() as Order)),
      (err) => handleFirestoreError(err, OperationType.LIST, 'orders'),
    );
    const uCustomers = onSnapshot(
      collection(db, 'users'),
      (s) => setAllCustomers(s.docs.map((d) => d.data() as UserAccount)),
      (err) => handleFirestoreError(err, OperationType.LIST, 'users'),
    );
    const uInquiries = onSnapshot(
      collection(db, 'inquiries'),
      (s) => setAllInquiries(s.docs.map((d) => d.data() as Inquiry)),
      (err) => handleFirestoreError(err, OperationType.LIST, 'inquiries'),
    );
    const uCoupons = onSnapshot(
      collection(db, 'coupons'),
      (s) => setAllCoupons(s.docs.map((d) => d.data() as Coupon)),
      (err) => handleFirestoreError(err, OperationType.LIST, 'coupons'),
    );
    const uProducts = onSnapshot(
      collection(db, 'products'),
      (s) => setAllProducts(s.docs.map((d) => d.data() as Product)),
      (err) => handleFirestoreError(err, OperationType.LIST, 'products'),
    );
    const uCategories = onSnapshot(
      collection(db, 'categories'),
      (s) => setAllCategories(s.docs.map((d) => d.data() as Category)),
      (err) => handleFirestoreError(err, OperationType.LIST, 'categories'),
    );

    return () => {
      uOrders();
      uCustomers();
      uInquiries();
      uCoupons();
      uProducts();
      uCategories();
    };
  }, [isAdmin]);

  const effectiveProducts = allProducts.length > 0 ? allProducts : publicProducts;
  const effectiveCategories = allCategories.length > 0 ? allCategories : publicCategories;

  const salesMetrics = useMemo(() => {
    const validOrders = allOrders.filter((o) => o.status !== 'Cancelled');
    const revenue = validOrders.reduce((sum, o) => sum + o.totalPkr, 0);
    const pendingCount = allOrders.filter((o) => o.status === 'Pending').length;
    const bestSellers = [...effectiveProducts].sort((a, b) => b.salesCount - a.salesCount).slice(0, 5);
    return {revenue, totalOrders: allOrders.length, pendingCount, bestSellers};
  }, [allOrders, effectiveProducts]);

  const handleUploadFile = async (file: File, target: 'product' | 'category') => {
    if (!user) return;
    setUploadingImage(true);
    try {
      const token = await user.getIdToken();
      const formData = new FormData();
      formData.append('image', file);
      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: {Authorization: `Bearer ${token}`},
        body: formData,
      });
      const data = (await res.json()) as {url?: string; error?: string};
      if (!res.ok || !data.url) {
        throw new Error(data.error || 'Upload failed.');
      }
      if (target === 'product') {
        setPImages((prev) => [...prev, data.url!].slice(0, 8));
      } else {
        setCImage(data.url);
      }
      showToast('Image uploaded successfully.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Image upload failed.', 'error');
    } finally {
      setUploadingImage(false);
    }
  };

  const resetProductForm = () => {
    setEditingProductId(null);
    setPName('');
    setPCategory(effectiveCategories[0]?.slug || 'jackets');
    setPBrand('SO STORE');
    setPPrice(12500);
    setPDiscount(0);
    setPStock(20);
    setPBadge('New Arrival');
    setPSizes('S, M, L, XL');
    setPColors('Obsidian, Oatmeal');
    setPDesc('');
    setPFabric('100% Organic Combed Cotton');
    setPImages([]);
    setPImageUrlInput('');
  };

  const startEditProduct = (prod: Product) => {
    setEditingProductId(prod.id);
    setPName(prod.name);
    setPCategory(prod.categorySlug);
    setPBrand(prod.brand);
    setPPrice(prod.pricePkr);
    setPDiscount(prod.discountPercent);
    setPStock(prod.stock);
    setPBadge(prod.badge);
    setPSizes(prod.sizes.join(', '));
    setPColors(prod.colors.join(', '));
    setPDesc(prod.description);
    setPFabric(prod.fabricDetails);
    setPImages(prod.images);
    setActiveTab('products');
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = editingProductId || `sos-${Date.now()}`;
    const slug = slugify(pName) || id;
    const sizesArr = pSizes
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 12);
    const colorsArr = pColors
      .split(',')
      .map((c) => c.trim())
      .filter(Boolean)
      .slice(0, 12);
    const fallbackImg =
      effectiveCategories.find((c) => c.slug === pCategory)?.imageUrl ||
      '/assets/aistudio/Men_s___Boys_Jackets_2026___Trendy_Winter___Fall_Outerwear___Casual_Style_Inspo_73647a57.jpg';
    const imagesArr = pImages.length > 0 ? pImages.slice(0, 8) : [fallbackImg];

    const payload = {
      id,
      name: pName.trim().slice(0, 140),
      slug,
      categorySlug: slugify(pCategory),
      brand: pBrand.trim().slice(0, 80) || 'SO STORE',
      description: pDesc.trim().slice(0, 2500) || 'Tailored seasonal luxury garment.',
      fabricDetails: pFabric.trim().slice(0, 1000) || 'Premium natural fibers',
      pricePkr: Number(pPrice) || 0,
      discountPercent: Math.min(90, Math.max(0, Number(pDiscount) || 0)),
      sizes: sizesArr.length > 0 ? sizesArr : ['M'],
      colors: colorsArr.length > 0 ? colorsArr : ['Obsidian'],
      images: imagesArr,
      stock: Math.max(0, Number(pStock) || 0),
      badge: pBadge,
      isActive: true,
      salesCount: editingProductId
        ? effectiveProducts.find((p) => p.id === editingProductId)?.salesCount || 0
        : 0,
      ratingAvg: editingProductId
        ? effectiveProducts.find((p) => p.id === editingProductId)?.ratingAvg || 5
        : 5,
      reviewCount: editingProductId
        ? effectiveProducts.find((p) => p.id === editingProductId)?.reviewCount || 0
        : 0,
      updatedAt: serverTimestamp(),
    };

    try {
      if (editingProductId) {
        await updateDoc(doc(db, 'products', id), payload);
        showToast('Product updated in catalog.', 'success');
      } else {
        await setDoc(doc(db, 'products', id), {
          ...payload,
          createdAt: serverTimestamp(),
        });
        showToast('New product added to catalog.', 'success');
      }
      resetProductForm();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `products/${id}`);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'products', id));
      showToast('Product removed.', 'neutral');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `products/${id}`);
    }
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const slug = slugify(cName);
    if (!slug) return;
    const id = `cat-${slug}`;
    try {
      await setDoc(doc(db, 'categories', id), {
        id,
        name: cName.trim().slice(0, 80),
        slug,
        description: cDesc.trim().slice(0, 400) || `Explore ${cName} by SO STORE.`,
        imageUrl:
          cImage.trim() || '/src/assets/images/hero_winter_mens_editorial_1796317890068.jpg',
        imagePosition: 'center center',
        displayOrder: Number(cOrder) || 10,
        isActive: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setCName('');
      setCDesc('');
      setCImage('');
      showToast(`Category "${cName}" created.`, 'success');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `categories/${id}`);
    }
  };

  const handleUpdateOrderStatus = async (order: Order, nextStatus: OrderStatus) => {
    try {
      const batch = writeBatch(db);
      batch.update(doc(db, 'orders', order.id), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
      batch.update(doc(db, 'orderTracking', order.orderNumber), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
      showToast(`Order ${order.orderNumber} updated to ${nextStatus}.`, 'success');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `orders/${order.id}`);
    }
  };

  const handleAddCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = couponCode.trim().toUpperCase().replace(/[^A-Z0-9-]/g, '');
    if (code.length < 2) return;
    try {
      await setDoc(doc(db, 'coupons', code), {
        code,
        discountPercent: Math.min(90, Math.max(1, Number(couponPct))),
        minOrderPkr: Math.max(0, Number(couponMin)),
        isActive: true,
        expiresLabel: couponLabel.trim() || 'Active Offer',
        updatedAt: serverTimestamp(),
      });
      setCouponCode('');
      showToast(`Discount code ${code} created.`, 'success');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `coupons/${code}`);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (settingsDraft.onlinePaymentEnabled) {
        localStorage.removeItem('sarib_admin_disabled_online_pay');
      } else {
        localStorage.setItem('sarib_admin_disabled_online_pay', '1');
      }
      localStorage.setItem('sarib_online_pay_v2', '1');
      await setDoc(doc(db, 'storeSettings', 'config'), {
        ...settingsDraft,
        secondaryWhatsappNumber: (settingsDraft.secondaryWhatsappNumber || '').trim().slice(0, 24),
        freeShippingThresholdPkr: Number(settingsDraft.freeShippingThresholdPkr) || 0,
        standardShippingPkr: Number(settingsDraft.standardShippingPkr) || 0,
        updatedAt: serverTimestamp(),
      });
      showToast('Pakistan storefront settings updated.', 'success');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'storeSettings/config');
    }
  };

  if (!authReady) {
    return (
      <main className="min-h-[65vh] flex items-center justify-center bg-[#000000]">
        <p className="text-sm text-[#A3A3A3]">Verifying administrator session...</p>
      </main>
    );
  }

  if (!user || !isAdmin) {
    return (
      <main className="bg-[#000000] text-white min-h-[75vh] flex items-center justify-center px-4 py-16">
        <div className="max-w-md w-full bg-[#141414] border border-white/15 p-8 sm:p-10 text-center space-y-5">
          <ShieldAlert className="w-10 h-10 mx-auto text-[#D4D4D4]" strokeWidth={1.25} />
          <h1 className="font-display text-3xl font-medium">Authorized Administrator Access</h1>
          <p className="text-sm text-[#A3A3A3] leading-relaxed">
            This management suite is strictly restricted to verified SO STORE administrators.
          </p>
          {!user ? (
            <button
              type="button"
              onClick={() => void loginWithGoogle()}
              className="w-full py-3.5 bg-white text-[#000000] text-xs uppercase tracking-[0.18em] font-semibold hover:bg-[#D4D4D4] transition-colors cursor-pointer"
            >
              Sign In as Administrator
            </button>
          ) : (
            <p className="text-xs text-red-300 bg-red-950/60 border border-red-800/60 p-3">
              Signed in as {user.email}, which does not have administrator privileges.
            </p>
          )}
        </div>
      </main>
    );
  }

  return (
    <main className="bg-[#000000] text-white min-h-screen py-10">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-8">
        {/* Admin Header */}
        <div className="bg-[#141414] border border-white/15 text-white p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[#A3A3A3]">
              SO STORE Executive Suite
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-medium mt-1">
              Storefront Administration
            </h1>
            <p className="text-xs text-[#A3A3A3] mt-1">Authorized: {user.email}</p>
          </div>
          {!catalogSeededInFirestore && (
            <button
              type="button"
              onClick={() => void seedInitialCatalogToFirestore()}
              className="px-5 py-3 bg-white text-[#000000] text-xs uppercase tracking-[0.16em] font-semibold hover:bg-[#D4D4D4] transition-colors cursor-pointer"
            >
              Sync Initial Catalog to Database
            </button>
          )}
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-white/10 pb-4">
          {[
            {id: 'overview', label: 'Sales & Analytics', icon: BarChart3},
            {id: 'products', label: `Products (${effectiveProducts.length})`, icon: Package},
            {id: 'categories', label: `Categories (${effectiveCategories.length})`, icon: FolderPlus},
            {id: 'orders', label: `Orders (${allOrders.length})`, icon: ShoppingBag},
            {id: 'customers', label: 'Customers & Coupons', icon: Users},
            {id: 'settings', label: 'Pakistan Settings', icon: Settings},
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id as typeof activeTab)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs uppercase tracking-[0.14em] whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  activeTab === t.id
                    ? 'bg-white text-[#000000] font-semibold'
                    : 'bg-[#141414] border border-white/15 text-[#A3A3A3] hover:text-white hover:border-white/30'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* 1. Overview & Sales Reports */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <div className="bg-[#141414] border border-white/10 p-6">
                <p className="text-xs uppercase tracking-[0.14em] text-[#A3A3A3]">Total Revenue</p>
                <p className="font-display text-3xl font-medium mt-2 tabular-nums text-white">
                  {formatPkr(salesMetrics.revenue)}
                </p>
              </div>
              <div className="bg-[#141414] border border-white/10 p-6">
                <p className="text-xs uppercase tracking-[0.14em] text-[#A3A3A3]">Total Orders</p>
                <p className="font-display text-3xl font-medium mt-2 tabular-nums text-white">
                  {salesMetrics.totalOrders}
                </p>
              </div>
              <div className="bg-[#141414] border border-white/10 p-6">
                <p className="text-xs uppercase tracking-[0.14em] text-[#A3A3A3]">Pending Dispatch</p>
                <p className="font-display text-3xl font-medium mt-2 tabular-nums text-[#D4D4D4]">
                  {salesMetrics.pendingCount}
                </p>
              </div>
              <div className="bg-[#141414] border border-white/10 p-6">
                <p className="text-xs uppercase tracking-[0.14em] text-[#A3A3A3]">Active Catalog</p>
                <p className="font-display text-3xl font-medium mt-2 tabular-nums text-white">
                  {effectiveProducts.length} SKUs
                </p>
              </div>
            </div>

            <div className="bg-[#141414] border border-white/10 p-6 space-y-4">
              <h2 className="font-display text-2xl font-medium">Best-Selling Products</h2>
              <div className="divide-y divide-white/10">
                {salesMetrics.bestSellers.map((prod) => (
                  <div key={prod.id} className="py-3 flex items-center justify-between gap-4 text-sm">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-12 bg-[#1A1A1A] overflow-hidden shrink-0">
                        <SafeImage src={prod.images[0]} alt={prod.name} className="w-full h-full object-cover" />
                      </div>
                      <div>
                        <p className="font-medium text-white">{prod.name}</p>
                        <p className="text-xs text-[#A3A3A3] capitalize">{prod.categorySlug}</p>
                      </div>
                    </div>
                    <div className="text-right tabular-nums">
                      <p className="font-semibold text-white">{prod.salesCount} sold</p>
                      <p className="text-xs text-[#A3A3A3]">{formatPkr(prod.pricePkr)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 2. Products Management */}
        {activeTab === 'products' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <form
              onSubmit={(e) => void handleSaveProduct(e)}
              className="lg:col-span-5 bg-[#141414] border border-white/10 p-6 space-y-4 h-fit"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl font-medium">
                  {editingProductId ? 'Edit Product' : 'Add New Product'}
                </h2>
                {editingProductId && (
                  <button
                    type="button"
                    onClick={resetProductForm}
                    className="text-xs underline text-[#D4D4D4] hover:text-white cursor-pointer"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>

              <input
                type="text"
                required
                value={pName}
                onChange={(e) => setPName(e.target.value)}
                placeholder="Product Name"
                className="w-full bg-[#111111] border border-white/20 px-3 py-2.5 text-sm text-white placeholder:text-[#737373] focus:outline-none focus:border-white"
              />

              <div className="grid grid-cols-2 gap-3">
                <select
                  value={pCategory}
                  onChange={(e) => setPCategory(e.target.value)}
                  className="border border-white/20 px-3 py-2.5 text-sm bg-[#111111] text-white focus:outline-none focus:border-white"
                >
                  {effectiveCategories.map((c) => (
                    <option key={c.id} value={c.slug} className="bg-[#111111] text-white">
                      {c.name}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={pBrand}
                  onChange={(e) => setPBrand(e.target.value)}
                  placeholder="Line / Brand"
                  className="bg-[#111111] border border-white/20 px-3 py-2.5 text-sm text-white placeholder:text-[#737373] focus:outline-none focus:border-white"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] uppercase text-[#A3A3A3] mb-1">Price (PKR)</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={pPrice}
                    onChange={(e) => setPPrice(Number(e.target.value))}
                    className="w-full bg-[#111111] border border-white/20 px-3 py-2 text-sm text-white tabular-nums focus:outline-none focus:border-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase text-[#A3A3A3] mb-1">Discount %</label>
                  <input
                    type="number"
                    min={0}
                    max={90}
                    value={pDiscount}
                    onChange={(e) => setPDiscount(Number(e.target.value))}
                    className="w-full bg-[#111111] border border-white/20 px-3 py-2 text-sm text-white tabular-nums focus:outline-none focus:border-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase text-[#A3A3A3] mb-1">Stock</label>
                  <input
                    type="number"
                    min={0}
                    value={pStock}
                    onChange={(e) => setPStock(Number(e.target.value))}
                    className="w-full bg-[#111111] border border-white/20 px-3 py-2 text-sm text-white tabular-nums focus:outline-none focus:border-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  value={pSizes}
                  onChange={(e) => setPSizes(e.target.value)}
                  placeholder="Sizes (S, M, L, XL)"
                  className="bg-[#111111] border border-white/20 px-3 py-2.5 text-sm text-white placeholder:text-[#737373] focus:outline-none focus:border-white"
                />
                <input
                  type="text"
                  value={pColors}
                  onChange={(e) => setPColors(e.target.value)}
                  placeholder="Colors (Obsidian, Sand)"
                  className="bg-[#111111] border border-white/20 px-3 py-2.5 text-sm text-white placeholder:text-[#737373] focus:outline-none focus:border-white"
                />
              </div>

              <select
                value={pBadge}
                onChange={(e) => setPBadge(e.target.value as ProductBadge)}
                className="w-full border border-white/20 px-3 py-2.5 text-sm bg-[#111111] text-white focus:outline-none focus:border-white"
              >
                <option value="None" className="bg-[#111111] text-white">Badge: None</option>
                <option value="New Arrival" className="bg-[#111111] text-white">Badge: New Arrival</option>
                <option value="Best Seller" className="bg-[#111111] text-white">Badge: Best Seller</option>
                <option value="Limited Edition" className="bg-[#111111] text-white">Badge: Limited Edition</option>
              </select>

              <textarea
                rows={2}
                value={pDesc}
                onChange={(e) => setPDesc(e.target.value)}
                placeholder="Product editorial description..."
                className="w-full bg-[#111111] border border-white/20 px-3 py-2 text-sm text-white placeholder:text-[#737373] focus:outline-none focus:border-white"
              />

              <input
                type="text"
                value={pFabric}
                onChange={(e) => setPFabric(e.target.value)}
                placeholder="Material & fabric details"
                className="w-full bg-[#111111] border border-white/20 px-3 py-2.5 text-sm text-white placeholder:text-[#737373] focus:outline-none focus:border-white"
              />

              {/* Image Upload */}
              <div className="space-y-2 pt-2 border-t border-white/10">
                <label className="block text-xs uppercase tracking-[0.14em] text-[#A3A3A3]">
                  Product Photography
                </label>
                <div className="flex items-center gap-2">
                  <label className="inline-flex items-center gap-2 px-4 py-2 border border-white/20 text-xs uppercase tracking-[0.12em] text-white cursor-pointer hover:bg-[#262626]">
                    <ImagePlus className="w-4 h-4 text-[#D4D4D4]" />
                    {uploadingImage ? 'Uploading...' : 'Upload Image'}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/avif"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) void handleUploadFile(f, 'product');
                      }}
                    />
                  </label>
                  <input
                    type="url"
                    value={pImageUrlInput}
                    onChange={(e) => setPImageUrlInput(e.target.value)}
                    placeholder="Or paste image URL"
                    className="flex-1 bg-[#111111] border border-white/20 px-2.5 py-2 text-xs text-white placeholder:text-[#737373] focus:outline-none focus:border-white"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (pImageUrlInput.trim()) {
                        setPImages((prev) => [...prev, pImageUrlInput.trim()]);
                        setPImageUrlInput('');
                      }
                    }}
                    className="px-3 py-2 bg-white text-[#000000] text-xs font-semibold hover:bg-[#D4D4D4] cursor-pointer"
                  >
                    Add
                  </button>
                </div>
                {pImages.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {pImages.map((img, i) => (
                      <div key={i} className="relative w-14 h-16 border border-white/15 bg-[#1A1A1A]">
                        <SafeImage src={img} alt="Preview" className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => setPImages((prev) => prev.filter((_, idx) => idx !== i))}
                          className="absolute -top-1 -right-1 w-4 h-4 bg-white text-[#000000] text-[10px] font-bold flex items-center justify-center cursor-pointer"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <button
                type="submit"
                className="w-full py-3.5 bg-white text-[#000000] text-xs uppercase tracking-[0.18em] font-semibold hover:bg-[#D4D4D4] transition-colors cursor-pointer"
              >
                {editingProductId ? 'Update Product' : 'Publish Product'}
              </button>
            </form>

            <div className="lg:col-span-7 bg-[#141414] border border-white/10 divide-y divide-white/10">
              {effectiveProducts.map((prod) => (
                <div key={prod.id} className="p-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-12 h-14 bg-[#1A1A1A] shrink-0 overflow-hidden">
                      <SafeImage src={prod.images[0]} alt={prod.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold truncate text-white">{prod.name}</p>
                      <p className="text-xs text-[#A3A3A3] capitalize tabular-nums">
                        {prod.categorySlug} · {formatPkr(prod.pricePkr)} (-{prod.discountPercent}%) · Stock{' '}
                        {prod.stock}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => startEditProduct(prod)}
                      className="px-3 py-1.5 border border-white/25 text-xs text-white hover:bg-[#262626] cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDeleteProduct(prod.id)}
                      aria-label={`Delete ${prod.name}`}
                      className="p-2 text-[#A3A3A3] hover:text-red-400 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 3. Categories Management (Scalable for Jackets, Watches, Accessories, Bags) */}
        {activeTab === 'categories' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <form
              onSubmit={(e) => void handleAddCategory(e)}
              className="lg:col-span-5 bg-[#141414] border border-white/10 p-6 space-y-4 h-fit"
            >
              <h2 className="font-display text-2xl font-medium">Add New Category</h2>
              <p className="text-xs text-[#A3A3A3]">
                Expand your storefront with Jackets, Accessories, Watches, Bags, or seasonal capsules.
              </p>
              <input
                type="text"
                required
                value={cName}
                onChange={(e) => setCName(e.target.value)}
                placeholder="Category Name (e.g. Jackets, Watches)"
                className="w-full bg-[#111111] border border-white/20 px-3 py-2.5 text-sm text-white placeholder:text-[#737373] focus:outline-none focus:border-white"
              />
              <textarea
                rows={2}
                required
                value={cDesc}
                onChange={(e) => setCDesc(e.target.value)}
                placeholder="Short category editorial description"
                className="w-full bg-[#111111] border border-white/20 px-3 py-2 text-sm text-white placeholder:text-[#737373] focus:outline-none focus:border-white"
              />
              <div className="flex gap-2">
                <label className="inline-flex items-center gap-2 px-4 py-2 border border-white/20 text-xs text-white hover:bg-[#262626] cursor-pointer">
                  <ImagePlus className="w-4 h-4 text-[#D4D4D4]" /> Upload Banner
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) void handleUploadFile(f, 'category');
                    }}
                  />
                </label>
                <input
                  type="number"
                  value={cOrder}
                  onChange={(e) => setCOrder(Number(e.target.value))}
                  placeholder="Order"
                  className="w-24 bg-[#111111] border border-white/20 px-3 py-2 text-sm text-white focus:outline-none focus:border-white"
                />
              </div>
              <input
                type="text"
                value={cImage}
                onChange={(e) => setCImage(e.target.value)}
                placeholder="Banner URL (auto-filled on upload)"
                className="w-full bg-[#111111] border border-white/20 px-3 py-2 text-sm text-white placeholder:text-[#737373] focus:outline-none focus:border-white"
              />
              <button
                type="submit"
                className="w-full py-3.5 bg-white text-[#000000] text-xs uppercase tracking-[0.16em] font-semibold hover:bg-[#D4D4D4] transition-colors cursor-pointer"
              >
                Create Category
              </button>
            </form>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {effectiveCategories.map((cat) => (
                <div key={cat.id} className="bg-[#141414] border border-white/10 p-4 flex gap-4 items-center">
                  <div className="w-20 h-16 bg-[#1A1A1A] shrink-0 overflow-hidden">
                    <SafeImage src={cat.imageUrl} alt={cat.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm text-white">{cat.name}</p>
                    <p className="text-xs text-[#A3A3A3] truncate">/category/{cat.slug}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void deleteDoc(doc(db, 'categories', cat.id))}
                    className="text-[#A3A3A3] hover:text-red-400 p-2 cursor-pointer"
                    aria-label={`Delete ${cat.name}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 4. Orders Management */}
        {activeTab === 'orders' && (
          <div className="bg-[#141414] border border-white/10 divide-y divide-white/10">
            {allOrders.length === 0 ? (
              <div className="p-12 text-center text-sm text-[#A3A3A3]">No orders received yet.</div>
            ) : (
              allOrders.map((ord) => (
                <div key={ord.id} className="p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className="font-mono-num text-sm font-semibold text-white">{ord.orderNumber}</p>
                      <p className="text-sm font-medium mt-0.5 text-white">
                        {ord.customerName} · {ord.phone} · {ord.city}
                      </p>
                      <p className="text-xs text-[#A3A3A3]">
                        {ord.address}{ord.postalCode ? `, ${ord.postalCode}` : ''} · {ord.paymentMethod}
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-base font-semibold tabular-nums text-white">
                        {formatPkr(ord.totalPkr)}
                      </span>
                      <select
                        value={ord.status}
                        onChange={(e) =>
                          void handleUpdateOrderStatus(ord, e.target.value as OrderStatus)
                        }
                        className="border border-white/20 px-3 py-2 text-xs uppercase tracking-[0.1em] bg-[#111111] text-white focus:outline-none focus:border-white"
                      >
                        {ORDER_STATUSES.map((st) => (
                          <option key={st} value={st} className="bg-[#111111] text-white">
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 text-xs text-[#D4D4D4]">
                    {ord.items.map((i, idx) => (
                      <span key={idx} className="px-2.5 py-1 bg-[#1A1A1A] border border-white/10">
                        {i.quantity}× {i.name} ({i.size} / {i.color})
                      </span>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* 5. Customers, Inquiries & Coupons */}
        {activeTab === 'customers' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-6 space-y-6">
              <div className="bg-[#141414] border border-white/10 p-6 space-y-4">
                <h2 className="font-display text-2xl font-medium">Registered Clients ({allCustomers.length})</h2>
                <div className="divide-y divide-white/10 text-sm">
                  {allCustomers.map((c) => (
                    <div key={c.uid} className="py-2.5 flex justify-between">
                      <span className="font-medium text-white">{c.displayName}</span>
                      <span className="text-xs text-[#A3A3A3] tabular-nums">
                        Wishlist: {c.wishlist.length}
                      </span>
                    </div>
                  ))}
                  {allCustomers.length === 0 && (
                    <p className="text-xs text-[#A3A3A3]">No registered customer accounts yet.</p>
                  )}
                </div>
              </div>

              <div className="bg-[#141414] border border-white/10 p-6 space-y-4">
                <h2 className="font-display text-2xl font-medium">Contact Inquiries ({allInquiries.length})</h2>
                <div className="divide-y divide-white/10 text-sm">
                  {allInquiries.map((inq) => (
                    <div key={inq.id} className="py-3 space-y-1">
                      <div className="flex justify-between">
                        <span className="font-semibold text-white">{inq.subject}</span>
                        <button
                          type="button"
                          onClick={() =>
                            void updateDoc(doc(db, 'inquiries', inq.id), {
                              status: inq.status === 'Open' ? 'Resolved' : 'Open',
                            })
                          }
                          className="text-xs underline text-[#D4D4D4] hover:text-white cursor-pointer"
                        >
                          {inq.status}
                        </button>
                      </div>
                      <p className="text-xs text-[#A3A3A3]">
                        {inq.name} ({inq.email})
                      </p>
                      <p className="text-xs text-[#D4D4D4]">{inq.message}</p>
                    </div>
                  ))}
                  {allInquiries.length === 0 && (
                    <p className="text-xs text-[#A3A3A3]">No customer inquiries yet.</p>
                  )}
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 space-y-6">
              <form
                onSubmit={(e) => void handleAddCoupon(e)}
                className="bg-[#141414] border border-white/10 p-6 space-y-4"
              >
                <h2 className="font-display text-2xl font-medium flex items-center gap-2">
                  <Tag className="w-4 h-4 text-[#D4D4D4]" /> Discount Codes
                </h2>
                <div className="grid grid-cols-3 gap-3">
                  <input
                    type="text"
                    required
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    placeholder="CODE (e.g. EID20)"
                    className="bg-[#111111] border border-white/20 px-3 py-2 text-sm uppercase text-white placeholder:text-[#737373] focus:outline-none focus:border-white"
                  />
                  <input
                    type="number"
                    required
                    min={1}
                    max={90}
                    value={couponPct}
                    onChange={(e) => setCouponPct(Number(e.target.value))}
                    placeholder="% Off"
                    className="bg-[#111111] border border-white/20 px-3 py-2 text-sm text-white placeholder:text-[#737373] focus:outline-none focus:border-white"
                  />
                  <input
                    type="number"
                    required
                    min={0}
                    value={couponMin}
                    onChange={(e) => setCouponMin(Number(e.target.value))}
                    placeholder="Min PKR"
                    className="bg-[#111111] border border-white/20 px-3 py-2 text-sm text-white placeholder:text-[#737373] focus:outline-none focus:border-white"
                  />
                </div>
                <input
                  type="text"
                  value={couponLabel}
                  onChange={(e) => setCouponLabel(e.target.value)}
                  placeholder="Campaign description"
                  className="w-full bg-[#111111] border border-white/20 px-3 py-2 text-sm text-white placeholder:text-[#737373] focus:outline-none focus:border-white"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-white text-[#000000] text-xs uppercase tracking-[0.16em] font-semibold hover:bg-[#D4D4D4] transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Save Discount Code
                </button>
              </form>

              <div className="bg-[#141414] border border-white/10 p-6 divide-y divide-white/10">
                {allCoupons.map((c) => (
                  <div key={c.code} className="py-3 flex items-center justify-between text-sm">
                    <div>
                      <p className="font-mono-num font-semibold text-white">{c.code}</p>
                      <p className="text-xs text-[#A3A3A3]">
                        {c.discountPercent}% off · Min {formatPkr(c.minOrderPkr)} · {c.expiresLabel}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void deleteDoc(doc(db, 'coupons', c.code))}
                      className="text-[#A3A3A3] hover:text-red-400 p-2 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 6. Pakistan Store Settings */}
        {activeTab === 'settings' && (
          <form
            onSubmit={(e) => void handleSaveSettings(e)}
            className="max-w-2xl bg-[#141414] border border-white/10 p-6 sm:p-8 space-y-5"
          >
            <h2 className="font-display text-2xl font-medium">Pakistan Shipping &amp; Store Configuration</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs uppercase tracking-[0.14em] text-[#A3A3A3] mb-1.5">
                  Free Delivery Threshold (PKR)
                </label>
                <input
                  type="number"
                  required
                  value={settingsDraft.freeShippingThresholdPkr}
                  onChange={(e) =>
                    setSettingsDraft({...settingsDraft, freeShippingThresholdPkr: Number(e.target.value)})
                  }
                  className="w-full bg-[#111111] border border-white/20 px-3 py-2.5 text-sm text-white tabular-nums focus:outline-none focus:border-white"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-[0.14em] text-[#A3A3A3] mb-1.5">
                  Standard Shipping Fee (PKR)
                </label>
                <input
                  type="number"
                  required
                  value={settingsDraft.standardShippingPkr}
                  onChange={(e) =>
                    setSettingsDraft({...settingsDraft, standardShippingPkr: Number(e.target.value)})
                  }
                  className="w-full bg-[#111111] border border-white/20 px-3 py-2.5 text-sm text-white tabular-nums focus:outline-none focus:border-white"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs uppercase tracking-[0.14em] text-[#A3A3A3] mb-1.5">
                Top Announcement Bar Text
              </label>
              <input
                type="text"
                required
                value={settingsDraft.announcementText}
                onChange={(e) => setSettingsDraft({...settingsDraft, announcementText: e.target.value})}
                className="w-full bg-[#111111] border border-white/20 px-3 py-2.5 text-sm text-white focus:outline-none focus:border-white"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-[0.14em] text-[#A3A3A3] mb-1.5">
                Seasonal Offer Text
              </label>
              <input
                type="text"
                required
                value={settingsDraft.promoOfferText}
                onChange={(e) => setSettingsDraft({...settingsDraft, promoOfferText: e.target.value})}
                className="w-full bg-[#111111] border border-white/20 px-3 py-2.5 text-sm text-white focus:outline-none focus:border-white"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs uppercase tracking-[0.14em] text-[#A3A3A3] mb-1.5">
                  WhatsApp Support Number
                </label>
                <input
                  type="text"
                  required
                  maxLength={24}
                  value={settingsDraft.whatsappNumber}
                  onChange={(e) => setSettingsDraft({...settingsDraft, whatsappNumber: e.target.value})}
                  className="w-full bg-[#111111] border border-white/20 px-3 py-2.5 text-sm text-white focus:outline-none focus:border-white"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-[0.14em] text-[#A3A3A3] mb-1.5">
                  WhatsApp Support Number 2 (Optional)
                </label>
                <input
                  type="text"
                  maxLength={24}
                  value={settingsDraft.secondaryWhatsappNumber || ''}
                  onChange={(e) =>
                    setSettingsDraft({...settingsDraft, secondaryWhatsappNumber: e.target.value})
                  }
                  placeholder="03212170046"
                  className="w-full bg-[#111111] border border-white/20 px-3 py-2.5 text-sm text-white placeholder:text-[#737373] focus:outline-none focus:border-white"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs uppercase tracking-[0.14em] text-[#A3A3A3] mb-1.5">
                Bank Transfer / IBAN Instructions
              </label>
              <textarea
                rows={2}
                required
                value={settingsDraft.bankTransferDetails}
                onChange={(e) =>
                  setSettingsDraft({...settingsDraft, bankTransferDetails: e.target.value})
                }
                className="w-full bg-[#111111] border border-white/20 px-3 py-2 text-sm text-white focus:outline-none focus:border-white"
              />
            </div>
            <label className="flex items-center gap-2.5 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={settingsDraft.onlinePaymentEnabled}
                onChange={(e) =>
                  setSettingsDraft({...settingsDraft, onlinePaymentEnabled: e.target.checked})
                }
                className="w-4 h-4 accent-white"
              />
              <span className="text-white">Enable Online Payment Gateway (JazzCash / EasyPaisa / Cards)</span>
            </label>
            <button
              type="submit"
              className="px-7 py-3.5 bg-white text-[#000000] text-xs uppercase tracking-[0.16em] font-semibold hover:bg-[#D4D4D4] transition-colors cursor-pointer"
            >
              Save Store Settings
            </button>
          </form>
        )}
      </div>
    </main>
  );
};
