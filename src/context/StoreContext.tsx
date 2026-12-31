import React, {createContext, useCallback, useContext, useEffect, useMemo, useState} from 'react';
import {onAuthStateChanged, type User} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  auth,
  BOOTSTRAP_ADMIN_EMAILS,
  db,
  handleFirestoreError,
  OperationType,
  signInWithGoogle,
  signOutAccount,
} from '../firebase';
import {
  DEFAULT_COUPONS,
  DEFAULT_STORE_SETTINGS,
  INITIAL_CATEGORIES,
  INITIAL_PRODUCTS,
  INITIAL_REVIEWS,
} from '../data/seedCatalog';
import type {
  CartItem,
  Category,
  Coupon,
  Order,
  OrderStatus,
  OrderTrackingRecord,
  PaymentMethod,
  Product,
  Review,
  SavedAddress,
  StoreSettings,
  UserAccount,
  UserPrivateProfile,
} from '../types';
import {generateOrderNumber, getDiscountedPrice} from '../utils/format';

interface ToastState {
  id: number;
  message: string;
  tone: 'neutral' | 'success' | 'error';
}

interface CheckoutPayload {
  customerName: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  postalCode: string;
  paymentMethod: PaymentMethod;
  couponCode: string;
  discountPkr: number;
}

interface StoreContextValue {
  currentPath: string;
  navigate: (path: string) => void;
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  userAccount: UserAccount | null;
  privateProfile: UserPrivateProfile | null;
  categories: Category[];
  products: Product[];
  reviews: Review[];
  storeSettings: StoreSettings;
  userOrders: Order[];
  cart: CartItem[];
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  quickViewProduct: Product | null;
  setQuickViewProduct: (product: Product | null) => void;
  wishlistIds: string[];
  recentlyViewedIds: string[];
  toast: ToastState | null;
  showToast: (message: string, tone?: 'neutral' | 'success' | 'error') => void;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  addToCart: (product: Product, size: string, color: string, quantity?: number) => void;
  updateCartQty: (productId: string, size: string, color: string, delta: number) => void;
  removeFromCart: (productId: string, size: string, color: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => Promise<void>;
  recordProductView: (productId: string) => void;
  validateCoupon: (code: string, subtotalPkr: number) => Promise<Coupon | null>;
  placeOrder: (payload: CheckoutPayload) => Promise<{orderNumber: string; orderId: string}>;
  trackOrderByNumber: (orderNumber: string) => Promise<OrderTrackingRecord | null>;
  saveProfileInfo: (displayName: string, phone: string, savedAddresses: SavedAddress[]) => Promise<void>;
  submitReview: (product: Product, rating: number, title: string, comment: string) => Promise<void>;
  subscribeNewsletter: (email: string) => Promise<void>;
  submitInquiry: (data: {
    name: string;
    email: string;
    phone: string;
    subject: string;
    message: string;
  }) => Promise<void>;
  seedInitialCatalogToFirestore: () => Promise<void>;
  catalogSeededInFirestore: boolean;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

const CART_STORAGE_KEY = 'sarib_cart_v1';
const WISHLIST_STORAGE_KEY = 'sarib_wishlist_v1';
const RECENT_STORAGE_KEY = 'sarib_recent_v1';

function readJsonStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export const StoreProvider: React.FC<{children: React.ReactNode}> = ({children}) => {
  const [currentPath, setCurrentPath] = useState<string>(() => {
    return window.location.pathname || '/';
  });

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  const [userAccount, setUserAccount] = useState<UserAccount | null>(null);
  const [privateProfile, setPrivateProfile] = useState<UserPrivateProfile | null>(null);

  const [fsCategories, setFsCategories] = useState<Category[]>([]);
  const [fsProducts, setFsProducts] = useState<Product[]>([]);
  const [fsReviews, setFsReviews] = useState<Review[]>([]);
  const [storeSettings, setStoreSettings] = useState<StoreSettings>(DEFAULT_STORE_SETTINGS);
  const [userOrders, setUserOrders] = useState<Order[]>([]);
  const [catalogSeededInFirestore, setCatalogSeededInFirestore] = useState(false);

  const [cart, setCart] = useState<CartItem[]>(() => readJsonStorage<CartItem[]>(CART_STORAGE_KEY, []));
  const [guestWishlist, setGuestWishlist] = useState<string[]>(() =>
    readJsonStorage<string[]>(WISHLIST_STORAGE_KEY, []),
  );
  const [recentlyViewedIds, setRecentlyViewedIds] = useState<string[]>(() =>
    readJsonStorage<string[]>(RECENT_STORAGE_KEY, []),
  );

  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  const showToast = useCallback((message: string, tone: 'neutral' | 'success' | 'error' = 'neutral') => {
    const id = Date.now();
    setToast({id, message, tone});
    window.setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 3400);
  }, []);

  const navigate = useCallback((path: string) => {
    const target = path.startsWith('/') ? path : `/${path}`;
    if (window.location.pathname !== target) {
      window.history.pushState({}, '', target);
    }
    setCurrentPath(target);
    window.scrollTo({top: 0, behavior: 'smooth'});
  }, []);

  useEffect(() => {
    const onPop = () => {
      setCurrentPath(window.location.pathname || '/');
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(guestWishlist));
  }, [guestWishlist]);

  useEffect(() => {
    localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(recentlyViewedIds));
  }, [recentlyViewedIds]);

  // Public Catalog & Store Settings Listeners
  useEffect(() => {
    const unsubCategories = onSnapshot(
      query(collection(db, 'categories'), orderBy('displayOrder', 'asc')),
      (snap) => {
        const rows = snap.docs.map((d) => d.data() as Category);
        setFsCategories(rows);
      },
      (error) => {
        console.error('Categories snapshot error:', error);
      },
    );

    const unsubProducts = onSnapshot(
      collection(db, 'products'),
      (snap) => {
        const rows = snap.docs.map((d) => d.data() as Product);
        setFsProducts(rows);
        const hasLegacyDocs = rows.some(
          (r) =>
            'gender' in r ||
            r.categorySlug?.startsWith('women-') ||
            r.categorySlug?.startsWith('men-') ||
            r.categorySlug === 'sweaters' ||
            String(r.brand || '').toUpperCase().includes('KAZAR'),
        );
        setCatalogSeededInFirestore(rows.length > 0 && !hasLegacyDocs);
      },
      (error) => {
        console.error('Products snapshot error:', error);
      },
    );

    const unsubReviews = onSnapshot(
      collection(db, 'reviews'),
      (snap) => {
        const rows = snap.docs.map((d) => d.data() as Review);
        setFsReviews(rows);
      },
      (error) => {
        console.error('Reviews snapshot error:', error);
      },
    );

    const unsubSettings = onSnapshot(
      doc(db, 'storeSettings', 'config'),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data() as StoreSettings;
          const adminDisabled =
            typeof window !== 'undefined' &&
            localStorage.getItem('sarib_admin_disabled_online_pay') === '1';
          setStoreSettings({
            ...data,
            whatsappNumber:
              data.whatsappNumber === '+923001234567' ? '03415940366' : data.whatsappNumber,
            secondaryWhatsappNumber:
              'secondaryWhatsappNumber' in data
                ? data.secondaryWhatsappNumber || ''
                : DEFAULT_STORE_SETTINGS.secondaryWhatsappNumber,
            announcementText: (data.announcementText || '')
              .replace(/KAZAR/gi, 'SO STORE')
              .replace(/Sarib Outlet Store/gi, 'SO STORE')
              .replace(/SO Store/g, 'SO STORE'),
            promoOfferText: (data.promoOfferText || '')
              .replace(/KAZAR15/gi, 'SARIB15')
              .replace(/KAZAR/gi, 'SO STORE')
              .replace(/Sarib Outlet Store/gi, 'SO STORE')
              .replace(/SO Store/g, 'SO STORE')
              .replace(/Winter Archive/gi, 'All-Season Collection'),
            bankTransferDetails: (data.bankTransferDetails || '')
              .replace(' · Branch: Gulberg III, Lahore', '')
              .replace(/KAZAR Atelier Pvt Ltd/gi, 'MUHAMMAD SARIB')
              .replace(/KAZAR/gi, 'MUHAMMAD SARIB')
              .replace(/SARIB Outlet Store/gi, 'MUHAMMAD SARIB')
              .replace(/SO Store/gi, 'MUHAMMAD SARIB')
              .replace(/Muhammad Sarib/g, 'MUHAMMAD SARIB')
              .replace(/Meezan Bank/gi, 'NBP Bank')
              .replace(/HBL Bank/gi, 'NBP Bank')
              .replace(/PK42MEZN0002810104928172/gi, 'PK88NBPA1429004518559229'),
            onlinePaymentEnabled: adminDisabled ? Boolean(data.onlinePaymentEnabled) : true,
          });
        }
      },
      (error) => {
        console.error('Store settings snapshot error:', error);
      },
    );

    return () => {
      unsubCategories();
      unsubProducts();
      unsubReviews();
      unsubSettings();
    };
  }, []);

  // Auth Listener & Admin Verification
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      setUser(fbUser);
      if (!fbUser) {
        setIsAdmin(false);
        setUserAccount(null);
        setPrivateProfile(null);
        setUserOrders([]);
        setAuthReady(true);
        return;
      }

      let adminFlag =
        Boolean(fbUser.emailVerified) &&
        Boolean(fbUser.email && BOOTSTRAP_ADMIN_EMAILS.includes(fbUser.email.toLowerCase()));

      if (!adminFlag && fbUser.emailVerified) {
        try {
          const adminSnap = await getDoc(doc(db, 'admins', fbUser.uid));
          if (adminSnap.exists()) {
            adminFlag = true;
          }
        } catch {
          adminFlag = false;
        }
      }
      setIsAdmin(adminFlag);

      // Ensure user profile documents exist
      if (fbUser.emailVerified) {
        try {
          const accountRef = doc(db, 'users', fbUser.uid);
          const accountSnap = await getDoc(accountRef);
          if (!accountSnap.exists()) {
            const newAccount = {
              uid: fbUser.uid,
              displayName: fbUser.displayName || fbUser.email?.split('@')[0] || 'SO STORE Client',
              wishlist: guestWishlist.slice(0, 60),
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            };
            await setDoc(accountRef, newAccount);
          }
          const privRef = doc(db, 'users', fbUser.uid, 'private', 'profile');
          const privSnap = await getDoc(privRef);
          if (!privSnap.exists()) {
            await setDoc(privRef, {
              uid: fbUser.uid,
              email: fbUser.email || '',
              phone: '',
              savedAddresses: [],
              updatedAt: serverTimestamp(),
            });
          }
        } catch (err) {
          console.error('Failed to ensure user profile:', err);
        }
      }

      setAuthReady(true);
    });

    return () => unsub();
  }, []);

  // User-specific Firestore listeners
  useEffect(() => {
    if (!authReady || !user) return;

    const unsubAccount = onSnapshot(
      doc(db, 'users', user.uid),
      (snap) => {
        if (snap.exists()) {
          setUserAccount(snap.data() as UserAccount);
        }
      },
      (err) => handleFirestoreError(err, OperationType.GET, `users/${user.uid}`),
    );

    const unsubPriv = onSnapshot(
      doc(db, 'users', user.uid, 'private', 'profile'),
      (snap) => {
        if (snap.exists()) {
          setPrivateProfile(snap.data() as UserPrivateProfile);
        }
      },
      (err) => handleFirestoreError(err, OperationType.GET, `users/${user.uid}/private/profile`),
    );

    const unsubOrders = onSnapshot(
      query(collection(db, 'orders'), where('userId', '==', user.uid)),
      (snap) => {
        const list = snap.docs.map((d) => d.data() as Order);
        setUserOrders(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'orders'),
    );

    return () => {
      unsubAccount();
      unsubPriv();
      unsubOrders();
    };
  }, [authReady, user]);

  const seedInitialCatalogToFirestore = useCallback(async () => {
    if (!isAdmin) return;
    try {
      const [existingCatsSnap, existingProdsSnap] = await Promise.all([
        getDocs(collection(db, 'categories')),
        getDocs(collection(db, 'products')),
      ]);

      const newCatIds = new Set(INITIAL_CATEGORIES.map((c) => c.id));
      const newProdIds = new Set(INITIAL_PRODUCTS.map((p) => p.id));

      const batch = writeBatch(db);
      for (const oldCat of existingCatsSnap.docs) {
        if (!newCatIds.has(oldCat.id)) {
          batch.delete(oldCat.ref);
        }
      }
      for (const oldProd of existingProdsSnap.docs) {
        if (!newProdIds.has(oldProd.id)) {
          batch.delete(oldProd.ref);
        }
      }
      for (const cat of INITIAL_CATEGORIES) {
        batch.set(doc(db, 'categories', cat.id), {
          ...cat,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      for (const prod of INITIAL_PRODUCTS) {
        batch.set(doc(db, 'products', prod.id), {
          ...prod,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      for (const coupon of DEFAULT_COUPONS) {
        batch.set(doc(db, 'coupons', coupon.code), {
          ...coupon,
          updatedAt: serverTimestamp(),
        });
      }
      batch.set(doc(db, 'storeSettings', 'config'), {
        ...DEFAULT_STORE_SETTINGS,
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
      showToast('Storefront catalog synchronized to database.', 'success');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'products');
    }
  }, [isAdmin, showToast]);

  // Auto-seed catalog once when admin signs in and Firestore is empty or contains legacy docs
  useEffect(() => {
    if (isAdmin && authReady && !catalogSeededInFirestore) {
      getDocs(collection(db, 'products'))
        .then((snap) => {
          const hasLegacyDocs = snap.docs.some((d) => {
            const data = d.data();
            const slug = String(data.categorySlug || '');
            const brand = String(data.brand || '');
            return (
              'gender' in data ||
              slug.startsWith('women-') ||
              slug.startsWith('men-') ||
              brand.toUpperCase().includes('KAZAR')
            );
          });
          if (snap.empty || hasLegacyDocs) {
            void seedInitialCatalogToFirestore();
          }
        })
        .catch(() => {});
    }
  }, [isAdmin, authReady, catalogSeededInFirestore, seedInitialCatalogToFirestore]);

  // Sync legacy storeSettings (e.g. old Meezan Bank / IBAN, disabled online payment, or missing secondary WhatsApp) in Firestore when admin signs in
  useEffect(() => {
    if (isAdmin && authReady) {
      getDoc(doc(db, 'storeSettings', 'config'))
        .then((snap) => {
          if (!snap.exists()) return;
          const data = snap.data();
          const details = String(data.bankTransferDetails || '');
          const needsBankSync =
            details.includes('Meezan') ||
            details.includes('HBL') ||
            details.includes('PK42MEZN0002810104928172') ||
            details.includes('SARIB Outlet Store') ||
            details.includes('SO Store') ||
            details.includes('Muhammad Sarib');
          const needsOnlinePaySync =
            !data.onlinePaymentEnabled &&
            localStorage.getItem('sarib_online_pay_v2') !== '1';
          const needsSecondaryWaSync = !('secondaryWhatsappNumber' in data);
          if (needsBankSync || needsOnlinePaySync || needsSecondaryWaSync) {
            if (needsOnlinePaySync) {
              localStorage.setItem('sarib_online_pay_v2', '1');
            }
            void updateDoc(doc(db, 'storeSettings', 'config'), {
              ...(needsBankSync
                ? {bankTransferDetails: DEFAULT_STORE_SETTINGS.bankTransferDetails}
                : {}),
              ...(needsOnlinePaySync ? {onlinePaymentEnabled: true} : {}),
              ...(needsSecondaryWaSync
                ? {secondaryWhatsappNumber: DEFAULT_STORE_SETTINGS.secondaryWhatsappNumber || ''}
                : {}),
              updatedAt: serverTimestamp(),
            });
          }
        })
        .catch(() => {});
    }
  }, [isAdmin, authReady]);

  const replaceLegacyImg = (url: string) => {
    if (url.includes('hero_winter_editorial_1796317009857.jpg')) {
      return '/src/assets/images/hero_winter_mens_editorial_1796317890068.jpg';
    }
    if (url.includes('cat_pants_trousers_1796317012222.jpg')) {
      return '/src/assets/images/cat_mens_pants_trousers_1796317890767.jpg';
    }
    if (
      url.includes('cat_sweaters_knitwear_1796317011004.jpg') ||
      url.includes('cat_jackets_editorial_1798436097141.jpg')
    ) {
      return '/assets/aistudio/Men_s___Boys_Jackets_2026___Trendy_Winter___Fall_Outerwear___Casual_Style_Inspo_73647a57.jpg';
    }
    if (url.includes('cat_hoodies_street_1796317011053.jpg')) {
      return '/assets/aistudio/Men_s_Casual_Slogan_Print_Letter_Patched_Back_Hoodie_Sweatshirt__Autumn_Winter_Halloween_Party__Fall__College__Campus__Daily_Wear__Holiday_21211c28.jpg';
    }
    return url;
  };

  const replaceLegacyBrand = (brand: string) => {
    return /kazar|so store|sarib outlet store/i.test(brand) ? 'SO STORE' : brand;
  };

  const categories = useMemo(() => {
    const hasSplitDocs = fsCategories.some(
      (c) => 'gender' in c || c.slug.startsWith('women-') || c.slug.startsWith('men-'),
    );
    const source = fsCategories.length > 0 && !hasSplitDocs ? fsCategories : INITIAL_CATEGORIES;
    const jacketCategory = INITIAL_CATEGORIES.find((c) => c.slug === 'jackets')!;
    const mapped = source
      .filter(
        (c) =>
          c.isActive &&
          c.id !== 'cat-trousers' &&
          c.id !== 'cat-shoes' &&
          c.slug !== 'trousers' &&
          c.slug !== 'shoes' &&
          c.name.toLowerCase() !== 'trousers' &&
          c.name.toLowerCase() !== 'shoes',
      )
      .map((c) => {
        if (c.id === 'cat-sweaters' || c.slug === 'sweaters' || c.name.toLowerCase() === 'sweaters') {
          return {...jacketCategory, displayOrder: c.displayOrder};
        }
        if (c.id === 'cat-pants' || c.slug === 'pants') {
          return {
            ...c,
            imageUrl: '/assets/aistudio/Men_loose_fit__brown_lycra_blend_trouser_26ae8e57.jpg',
            imagePosition: 'center 55%',
          };
        }
        if (c.id === 'cat-hoodies' || c.slug === 'hoodies') {
          return {
            ...c,
            imageUrl: '/assets/aistudio/Men_s_Casual_Slogan_Print_Letter_Patched_Back_Hoodie_Sweatshirt__Autumn_Winter_Halloween_Party__Fall__College__Campus__Daily_Wear__Holiday_21211c28.jpg',
            imagePosition: 'center center',
          };
        }
        return {...c, imageUrl: replaceLegacyImg(c.imageUrl)};
      });
    const seen = new Set<string>();
    return mapped
      .filter((c) => {
        if (seen.has(c.slug)) return false;
        seen.add(c.slug);
        return true;
      })
      .sort((a, b) => a.displayOrder - b.displayOrder);
  }, [fsCategories]);

  const products = useMemo(() => {
    const hasSplitDocs = fsProducts.some(
      (p) => 'gender' in p || p.categorySlug.startsWith('women-') || p.categorySlug.startsWith('men-'),
    );
    const source = fsProducts.length > 0 && !hasSplitDocs ? fsProducts : INITIAL_PRODUCTS;
    const hasLegacySweaters = source.some(
      (p) => p.categorySlug === 'sweaters' || p.id.startsWith('kzr-sw-'),
    );
    const jacketSeeds = INITIAL_PRODUCTS.filter((p) => p.categorySlug === 'jackets');
    const filtered = source
      .filter(
        (p) =>
          p.isActive &&
          p.categorySlug !== 'sweaters' &&
          p.categorySlug !== 'trousers' &&
          p.categorySlug !== 'shoes' &&
          !p.id.startsWith('kzr-sw-') &&
          !p.id.startsWith('kzr-tr-') &&
          !p.id.startsWith('kzr-fw-'),
      )
      .map((p) => ({
        ...p,
        brand: replaceLegacyBrand(p.brand),
        images: p.images.map(replaceLegacyImg),
      }));
    if (hasLegacySweaters) {
      const existingIds = new Set(filtered.map((p) => p.id));
      const missingJackets = jacketSeeds.filter((p) => !existingIds.has(p.id));
      return [...missingJackets, ...filtered];
    }
    return filtered;
  }, [fsProducts]);

  const reviews = useMemo(() => {
    return fsReviews.length > 0 ? fsReviews : INITIAL_REVIEWS;
  }, [fsReviews]);

  const wishlistIds = useMemo(() => {
    return user && userAccount ? userAccount.wishlist : guestWishlist;
  }, [user, userAccount, guestWishlist]);

  const loginWithGoogle = useCallback(async () => {
    try {
      await signInWithGoogle();
      showToast('Signed in to your SO STORE account.', 'success');
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Sign-in cancelled.', 'error');
    }
  }, [showToast]);

  const logout = useCallback(async () => {
    await signOutAccount();
    showToast('Signed out cleanly.', 'neutral');
  }, [showToast]);

  const addToCart = useCallback(
    (product: Product, size: string, color: string, quantity = 1) => {
      const unitPrice = getDiscountedPrice(product.pricePkr, product.discountPercent);
      setCart((prev) => {
        const idx = prev.findIndex(
          (item) => item.productId === product.id && item.size === size && item.color === color,
        );
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = {...next[idx], quantity: Math.min(20, next[idx].quantity + quantity)};
          return next;
        }
        return [
          ...prev,
          {
            productId: product.id,
            slug: product.slug,
            name: product.name,
            brand: product.brand,
            categorySlug: product.categorySlug,
            image: product.images[0] || '',
            imagePosition: product.imagePosition,
            unitPricePkr: unitPrice,
            originalPricePkr: product.pricePkr,
            size,
            color,
            quantity,
          },
        ];
      });
      setCartOpen(true);
      showToast(`Added ${product.name} to your bag.`, 'success');
    },
    [showToast],
  );

  const updateCartQty = useCallback((productId: string, size: string, color: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.productId === productId && item.size === size && item.color === color) {
            return {...item, quantity: item.quantity + delta};
          }
          return item;
        })
        .filter((item) => item.quantity > 0),
    );
  }, []);

  const removeFromCart = useCallback((productId: string, size: string, color: string) => {
    setCart((prev) =>
      prev.filter(
        (item) => !(item.productId === productId && item.size === size && item.color === color),
      ),
    );
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const toggleWishlist = useCallback(
    async (productId: string) => {
      const exists = wishlistIds.includes(productId);
      const next = exists
        ? wishlistIds.filter((id) => id !== productId)
        : [productId, ...wishlistIds].slice(0, 60);

      if (user && user.emailVerified) {
        try {
          await updateDoc(doc(db, 'users', user.uid), {
            wishlist: next,
            updatedAt: serverTimestamp(),
          });
          showToast(exists ? 'Removed from wishlist.' : 'Saved to your wishlist.', 'neutral');
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`);
        }
      } else {
        setGuestWishlist(next);
        showToast(exists ? 'Removed from wishlist.' : 'Saved to wishlist.', 'neutral');
      }
    },
    [wishlistIds, user, showToast],
  );

  const recordProductView = useCallback((productId: string) => {
    setRecentlyViewedIds((prev) => {
      const filtered = prev.filter((id) => id !== productId);
      return [productId, ...filtered].slice(0, 6);
    });
  }, []);

  const validateCoupon = useCallback(
    async (code: string, subtotalPkr: number): Promise<Coupon | null> => {
      const normalized = code.trim().toUpperCase();
      if (!normalized || !/^[A-Z0-9-]+$/.test(normalized)) return null;
      try {
        const snap = await getDoc(doc(db, 'coupons', normalized));
        if (snap.exists()) {
          const c = snap.data() as Coupon;
          if (c.isActive && subtotalPkr >= c.minOrderPkr) return c;
          return null;
        }
      } catch {
        // fallback check against default coupons if not yet seeded
      }
      const fallback = DEFAULT_COUPONS.find(
        (c) => c.code === normalized && c.isActive && subtotalPkr >= c.minOrderPkr,
      );
      return fallback || null;
    },
    [],
  );

  const placeOrder = useCallback(
    async (payload: CheckoutPayload): Promise<{orderNumber: string; orderId: string}> => {
      if (cart.length === 0) {
        throw new Error('Your shopping bag is empty.');
      }

      const subtotalPkr = cart.reduce((sum, item) => sum + item.unitPricePkr * item.quantity, 0);
      const shippingPkr =
        subtotalPkr >= storeSettings.freeShippingThresholdPkr
          ? 0
          : storeSettings.standardShippingPkr;
      const discountPkr = Math.min(subtotalPkr, Math.max(0, Math.round(payload.discountPkr)));
      const totalPkr = Math.max(0, subtotalPkr + shippingPkr - discountPkr);

      const orderId = `ord-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const orderNumber = generateOrderNumber();
      const isSignedUser = Boolean(user && user.emailVerified);
      const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

      const orderRecord = {
        id: orderId,
        orderNumber,
        userId: isSignedUser ? user!.uid : 'guest',
        isGuest: !isSignedUser,
        customerName: payload.customerName.trim().slice(0, 120),
        phone: payload.phone.trim().slice(0, 24),
        email: payload.email.trim().slice(0, 160),
        address: payload.address.trim().slice(0, 400),
        city: payload.city.trim().slice(0, 80),
        postalCode: payload.postalCode.trim().slice(0, 20),
        paymentMethod: payload.paymentMethod,
        items: cart.slice(0, 30).map((item) => ({
          productId: item.productId,
          name: item.name,
          size: item.size,
          color: item.color,
          quantity: item.quantity,
          unitPricePkr: item.unitPricePkr,
          image: item.image,
        })),
        subtotalPkr,
        shippingPkr,
        discountPkr,
        totalPkr,
        couponCode: payload.couponCode.trim().toUpperCase().slice(0, 40),
        status: 'Pending' as OrderStatus,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      const trackingRecord = {
        orderNumber,
        orderId,
        status: 'Pending' as OrderStatus,
        city: orderRecord.city,
        itemCount,
        totalPkr,
        paymentMethod: payload.paymentMethod,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      try {
        const batch = writeBatch(db);
        batch.set(doc(db, 'orders', orderId), orderRecord);
        batch.set(doc(db, 'orderTracking', orderNumber), trackingRecord);
        await batch.commit();
        setCart([]);
        showToast(`Order ${orderNumber} confirmed.`, 'success');
        return {orderNumber, orderId};
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `orders/${orderId}`);
      }
    },
    [cart, storeSettings, user, showToast],
  );

  const trackOrderByNumber = useCallback(async (orderNumber: string) => {
    const clean = orderNumber.trim().toUpperCase();
    if (!clean || !/^[A-Z0-9-]+$/.test(clean)) return null;
    try {
      const snap = await getDoc(doc(db, 'orderTracking', clean));
      if (!snap.exists()) return null;
      return snap.data() as OrderTrackingRecord;
    } catch (err) {
      handleFirestoreError(err, OperationType.GET, `orderTracking/${clean}`);
    }
  }, []);

  const saveProfileInfo = useCallback(
    async (displayName: string, phone: string, savedAddresses: SavedAddress[]) => {
      if (!user || !user.emailVerified) throw new Error('Sign in required.');
      try {
        const batch = writeBatch(db);
        batch.update(doc(db, 'users', user.uid), {
          displayName: displayName.trim().slice(0, 120),
          updatedAt: serverTimestamp(),
        });
        batch.update(doc(db, 'users', user.uid, 'private', 'profile'), {
          email: user.email || '',
          phone: phone.trim().slice(0, 24),
          savedAddresses: savedAddresses.slice(0, 10),
          updatedAt: serverTimestamp(),
        });
        await batch.commit();
        showToast('Profile and addresses saved.', 'success');
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`);
      }
    },
    [user, showToast],
  );

  const submitReview = useCallback(
    async (product: Product, rating: number, title: string, comment: string) => {
      if (!user || !user.emailVerified) {
        throw new Error('Please sign in to submit a customer review.');
      }
      const reviewId = `rev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const clampedRating = Math.min(5, Math.max(1, Math.round(rating)));
      const newCount = product.reviewCount + 1;
      const newAvg = Number(
        ((product.ratingAvg * product.reviewCount + clampedRating) / newCount).toFixed(2),
      );

      try {
        const batch = writeBatch(db);
        batch.set(doc(db, 'reviews', reviewId), {
          id: reviewId,
          productId: product.id,
          userId: user.uid,
          authorName: (userAccount?.displayName || user.displayName || 'Verified Client').slice(0, 100),
          rating: clampedRating,
          title: title.trim().slice(0, 120),
          comment: comment.trim().slice(0, 1200),
          verifiedPurchase: userOrders.some((o) =>
            o.items.some((i) => i.productId === product.id),
          ),
          createdAt: serverTimestamp(),
        });

        // Update product rating if persisted in Firestore
        const prodSnap = await getDoc(doc(db, 'products', product.id));
        if (prodSnap.exists()) {
          batch.update(doc(db, 'products', product.id), {
            ratingAvg: newAvg,
            reviewCount: newCount,
            updatedAt: serverTimestamp(),
          });
        }
        await batch.commit();
        showToast('Thank you for your review.', 'success');
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `reviews/${reviewId}`);
      }
    },
    [user, userAccount, userOrders, showToast],
  );

  const subscribeNewsletter = useCallback(
    async (email: string) => {
      const clean = email.trim().toLowerCase();
      if (!clean || !clean.includes('@')) {
        throw new Error('Please enter a valid email address.');
      }
      const id = `sub-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      try {
        await setDoc(doc(db, 'newsletter', id), {
          email: clean.slice(0, 160),
          createdAt: serverTimestamp(),
        });
        showToast('Subscribed to SO STORE Private Archive updates.', 'success');
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `newsletter/${id}`);
      }
    },
    [showToast],
  );

  const submitInquiry = useCallback(
    async (data: {name: string; email: string; phone: string; subject: string; message: string}) => {
      const id = `inq-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      try {
        await setDoc(doc(db, 'inquiries', id), {
          id,
          name: data.name.trim().slice(0, 120),
          email: data.email.trim().slice(0, 160),
          phone: data.phone.trim().slice(0, 24),
          subject: data.subject.trim().slice(0, 160),
          message: data.message.trim().slice(0, 2000),
          status: 'Open',
          createdAt: serverTimestamp(),
        });
        showToast('Your message has been received by our Faisalabad concierge.', 'success');
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `inquiries/${id}`);
      }
    },
    [showToast],
  );

  // Also expose helper to clean unused imports in future
  void deleteDoc;

  const value: StoreContextValue = {
    currentPath,
    navigate,
    user,
    authReady,
    isAdmin,
    userAccount,
    privateProfile,
    categories,
    products,
    reviews,
    storeSettings,
    userOrders,
    cart,
    cartOpen,
    setCartOpen,
    searchOpen,
    setSearchOpen,
    quickViewProduct,
    setQuickViewProduct,
    wishlistIds,
    recentlyViewedIds,
    toast,
    showToast,
    loginWithGoogle,
    logout,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    toggleWishlist,
    recordProductView,
    validateCoupon,
    placeOrder,
    trackOrderByNumber,
    saveProfileInfo,
    submitReview,
    subscribeNewsletter,
    submitInquiry,
    seedInitialCatalogToFirestore,
    catalogSeededInFirestore,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
