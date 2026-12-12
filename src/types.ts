export type ProductBadge = 'None' | 'New Arrival' | 'Best Seller' | 'Limited Edition';

export type OrderStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Processing'
  | 'Shipped'
  | 'Delivered'
  | 'Cancelled';

export type PaymentMethod = 'Cash on Delivery' | 'Bank Transfer' | 'Online Payment';

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  imageUrl: string;
  imagePosition?: string;
  displayOrder: number;
  isActive: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  categorySlug: string;
  brand: string;
  description: string;
  fabricDetails: string;
  pricePkr: number;
  discountPercent: number;
  sizes: string[];
  colors: string[];
  images: string[];
  imagePosition?: string;
  stock: number;
  badge: ProductBadge;
  isActive: boolean;
  salesCount: number;
  ratingAvg: number;
  reviewCount: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  brand: string;
  categorySlug: string;
  image: string;
  imagePosition?: string;
  unitPricePkr: number;
  originalPricePkr: number;
  size: string;
  color: string;
  quantity: number;
}

export interface SavedAddress {
  id: string;
  label: string;
  recipientName: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
}

export interface UserAccount {
  uid: string;
  displayName: string;
  wishlist: string[];
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface UserPrivateProfile {
  uid: string;
  email: string;
  phone: string;
  savedAddresses: SavedAddress[];
  updatedAt?: unknown;
}

export interface OrderItemRecord {
  productId: string;
  name: string;
  size: string;
  color: string;
  quantity: number;
  unitPricePkr: number;
  image: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  isGuest: boolean;
  customerName: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  postalCode: string;
  paymentMethod: PaymentMethod;
  items: OrderItemRecord[];
  subtotalPkr: number;
  shippingPkr: number;
  discountPkr: number;
  totalPkr: number;
  couponCode: string;
  status: OrderStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface OrderTrackingRecord {
  orderNumber: string;
  orderId: string;
  status: OrderStatus;
  city: string;
  itemCount: number;
  totalPkr: number;
  paymentMethod: PaymentMethod;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Review {
  id: string;
  productId: string;
  userId: string;
  authorName: string;
  rating: number;
  title: string;
  comment: string;
  verifiedPurchase: boolean;
  createdAt?: unknown;
}

export interface Coupon {
  code: string;
  discountPercent: number;
  minOrderPkr: number;
  isActive: boolean;
  expiresLabel: string;
  updatedAt?: unknown;
}

export interface StoreSettings {
  freeShippingThresholdPkr: number;
  standardShippingPkr: number;
  announcementText: string;
  promoOfferText: string;
  whatsappNumber: string;
  secondaryWhatsappNumber?: string;
  bankTransferDetails: string;
  onlinePaymentEnabled: boolean;
  updatedAt?: unknown;
}

export interface Inquiry {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: 'Open' | 'Resolved';
  createdAt?: unknown;
}

export type SortOption =
  | 'newest'
  | 'price-asc'
  | 'price-desc'
  | 'best-selling'
  | 'most-popular';
