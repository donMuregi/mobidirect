export type ProductCategory = string;

export interface Category {
  id: string;
  slug: string;
  name: string;
  description?: string;
  image?: string;
}

export interface HeroSlide {
  id: string;
  tabLabel: string;
  title?: string;
  subtitle?: string;
  ctaText?: string;
  ctaHref: string;
  image: string;
  mobileImage?: string;
  bgClass?: string;
  fullBleed?: boolean;
}

export interface PromoBanner {
  enabled: boolean;
  eyebrow: string;
  title: string;
  subtitle: string;
  ctaText: string;
  ctaHref: string;
  image: string;
  theme: 'navy' | 'orange' | 'light';
}

export interface PromoCard {
  id: string;
  badgeText: string;
  badgeColor: 'blue' | 'red' | 'green' | 'orange';
  title: string;
  subtitle: string;
  image: string;
  href: string;
  theme: 'dark-navy' | 'light-gray' | 'soft-blue' | 'obsidian' | 'soft-orange';
}

export interface HomepageSettings {
  heroSlides: HeroSlide[];
  sidebarCategorySlugs: string[];
  promoCards: PromoCard[];
  hotDealProductIds: string[];
  hotDealBadgeText: string;
  bestsellerProductIds: string[];
  flashSaleProductIds: string[];
  promoBanner: PromoBanner;
}

export interface ProductVariation {
  id: string;
  sku: string;
  colorName: string;
  colorHex: string;
  storage: string;
  ram?: string;
  warranty?: string;
  price: number;
  salePrice?: number;
  stock: number;
  image: string;
}

export interface ProductSpecs {
  display: string;
  chip: string;
  camera: string;
  battery: string;
}

export interface FinderSpecs {
  ramGb: number;
  storageGb: number;
  batteryMah: number;
  mainCameraMp: number;
  selfieCameraMp: number;
  has5g: boolean;
  screenInches: number;
  performanceTier: number; // 1-10
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  brand: string;
  category: ProductCategory;
  description: string;
  longDescription?: string;
  specs: ProductSpecs;
  finderSpecs?: FinderSpecs;
  rating: number;
  reviewCount: number;
  isOnSale: boolean;
  saleBadge?: string;
  saleEndsAt?: string;
  isFeatured: boolean;
  isBestseller: boolean;
  isHotDeal?: boolean;
  soldCount?: number;
  variations: ProductVariation[];
  createdAt: string;
}

export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  brand: string;
  variationId: string;
  sku: string;
  colorName: string;
  colorHex: string;
  storage: string;
  ram?: string;
  warranty?: string;
  image: string;
  unitPrice: number;
  originalPrice?: number;
  quantity: number;
  maxStock: number;
}

export interface OrderCustomer {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  country: string;
  postalCode: string;
}

export type OrderStatus = 'Processing' | 'Confirmed' | 'Shipped' | 'Delivered';

export interface Order {
  id: string;
  orderNumber: string;
  customer: OrderCustomer;
  paymentMethod: 'mpesa';
  mpesaCode?: string;
  insuranceAdded?: boolean;
  insuranceFee?: number;
  items: CartItem[];
  subtotal: number;
  shipping: number;
  discount: number;
  total: number;
  status: OrderStatus;
  createdAt: string;
}

export function getProductPriceRange(product: Product) {
  const activePrices = product.variations.map((v) =>
    product.isOnSale && v.salePrice && v.salePrice < v.price ? v.salePrice : v.price
  );
  const originalPrices = product.variations.map((v) => v.price);
  const minPrice = Math.min(...activePrices);
  const maxPrice = Math.max(...activePrices);
  const minOriginal = Math.min(...originalPrices);
  const hasDiscount = product.isOnSale && minPrice < minOriginal;
  const discountPercent = hasDiscount
    ? Math.round(((minOriginal - minPrice) / minOriginal) * 100)
    : 0;

  return { minPrice, maxPrice, minOriginal, hasDiscount, discountPercent };
}

export function formatCurrency(amount: number): string {
  const formatted = new Intl.NumberFormat('en-KE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
  return `KSH ${formatted}`;
}

export const WHATSAPP_NUMBER =
  process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '254759095561';

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
