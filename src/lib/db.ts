import fs from 'fs';
import path from 'path';
import { unstable_cache } from 'next/cache';
import { Category, HomepageSettings, Order, Product } from './types';
import { SEED_PRODUCTS } from './seed-products';

const DATA_DIR = path.join(process.cwd(), 'data');
const PRODUCTS_FILE = path.join(DATA_DIR, 'products.json');
const ORDERS_FILE = path.join(DATA_DIR, 'orders.json');
const CATEGORIES_FILE = path.join(DATA_DIR, 'categories.json');
const HOMEPAGE_FILE = path.join(DATA_DIR, 'homepage-settings.json');

export const SEED_HOMEPAGE_SETTINGS: HomepageSettings = {
  heroSlides: [
    {
      id: 'slide-flagships',
      tabLabel: 'iPhone 17 Pro',
      title: 'Meet the new Flagship Series',
      subtitle: 'Titanium precision. Pro camera clarity at every angle.',
      ctaText: 'Buy Now',
      ctaHref: '/product/apple-iphone-17-pro',
      image: '/images/hero-flagships.jpg',
      bgClass: 'bg-[#F2F4F7]',
    },
    {
      id: 'slide-galaxy-s25',
      tabLabel: 'Galaxy S25 Ultra',
      title: 'Galaxy S25 Ultra Titanium',
      subtitle: '200MP zoom brilliance with integrated S Pen and Galaxy AI.',
      ctaText: 'Shop Galaxy S25',
      ctaHref: '/product/samsung-galaxy-s25-ultra',
      image: '/images/products/galaxy-s25-ultra.jpg',
      bgClass: 'bg-white',
    },
    {
      id: 'slide-fold-7',
      tabLabel: 'Galaxy Z Fold 7',
      title: 'Unfold Next-Gen Power',
      subtitle: '7.8-inch Dynamic AMOLED canvas. Special launch offer this week.',
      ctaText: 'Explore Fold 7',
      ctaHref: '/product/samsung-galaxy-z-fold-7',
      image: '/images/products/galaxy-z-fold-7.jpg',
      bgClass: 'bg-white',
    },
  ],
  sidebarCategorySlugs: ['flagships', 'smartphones', 'foldables', 'budget', 'accessories'],
  promoCards: [
    {
      id: 'pcard-galaxy',
      badgeText: 'MAKE THE UPGRADE',
      badgeColor: 'blue',
      title: 'Galaxy S25 Series',
      subtitle: '2 Years Warranty',
      image: '/images/products/galaxy-s25-ultra.jpg',
      href: '/product/samsung-galaxy-s25-ultra',
      theme: 'dark-navy',
    },
    {
      id: 'pcard-fold',
      badgeText: 'NEW IN STOCK',
      badgeColor: 'red',
      title: 'Galaxy Z Fold 7',
      subtitle: 'Special Launch Offer',
      image: '/images/products/galaxy-z-fold-7.jpg',
      href: '/product/samsung-galaxy-z-fold-7',
      theme: 'light-gray',
    },
    {
      id: 'pcard-pixel',
      badgeText: 'FRESH DEAL',
      badgeColor: 'green',
      title: 'Pixel 10 Series',
      subtitle: 'Up to 15% OFF',
      image: '/images/products/pixel-10-pro.jpg',
      href: '/product/google-pixel-10-pro',
      theme: 'soft-blue',
    },
    {
      id: 'pcard-iphone',
      badgeText: 'ONE MORE DEAL',
      badgeColor: 'orange',
      title: 'iPhone 17 Series',
      subtitle: 'UP TO 10% OFF',
      image: '/images/products/iphone-17-pro-orange.jpg',
      href: '/product/apple-iphone-17-pro',
      theme: 'obsidian',
    },
  ],
  hotDealProductIds: ['prod-mobipods-pro-anc', 'prod-iphone-17-pro'],
  hotDealBadgeText: 'Only today, 25% discount',
  bestsellerProductIds: [
    'prod-iphone-17-pro',
    'prod-iphone-17-pro-max',
    'prod-galaxy-s25-ultra',
    'prod-galaxy-z-fold-7',
    'prod-pixel-10-pro',
    'prod-iphone-17',
    'prod-nothing-phone-3',
    'prod-pixel-10a',
    'prod-mobipods-pro-anc',
  ],
  flashSaleProductIds: [
    'prod-iphone-17-pro',
    'prod-galaxy-s25-ultra',
    'prod-galaxy-z-fold-7',
    'prod-pixel-10-pro',
  ],
  promoBanner: {
    enabled: true,
    eyebrow: 'LIMITED TIME UPGRADE OFFER',
    title: 'Trade Up to Titanium Flagships',
    subtitle:
      'Get instant savings on unlocked Apple, Samsung, and Google Pixel flagships with 2-year official MobiDirect warranty.',
    ctaText: 'Explore Flagship Deals',
    ctaHref: '/shop?category=flagships',
    image: '/images/hero-flagships.jpg',
    theme: 'navy',
  },
};

export const SEED_CATEGORIES: Category[] = [
  {
    id: 'cat-flagships',
    slug: 'flagships',
    name: 'Flagship Phones',
    description: 'Top-tier pro smartphones',
    image: '/images/products/iphone-17-pro-orange.jpg',
  },
  {
    id: 'cat-smartphones',
    slug: 'smartphones',
    name: 'Smartphones',
    description: 'Everyday unlocked smartphones',
    image: '/images/products/iphone-17-blue.jpg',
  },
  {
    id: 'cat-foldables',
    slug: 'foldables',
    name: 'Foldable Phones',
    description: 'Next-gen folding & flip devices',
    image: '/images/products/galaxy-z-fold-7.jpg',
  },
  {
    id: 'cat-budget',
    slug: 'budget',
    name: 'Budget & Value',
    description: 'High-value everyday phones',
    image: '/images/products/pixel-10-pro.jpg',
  },
  {
    id: 'cat-accessories',
    slug: 'accessories',
    name: 'Audio & Accessories',
    description: 'Earbuds, chargers, and gear',
    image: '/images/products/hot-deal-buds.jpg',
  },
];

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

export function readCategories(): Category[] {
  ensureDataDir();
  if (!fs.existsSync(CATEGORIES_FILE)) {
    fs.writeFileSync(CATEGORIES_FILE, JSON.stringify(SEED_CATEGORIES, null, 2), 'utf-8');
    return SEED_CATEGORIES;
  }
  try {
    const raw = fs.readFileSync(CATEGORIES_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as Category[];
    if (!Array.isArray(parsed) || parsed.length === 0) {
      fs.writeFileSync(CATEGORIES_FILE, JSON.stringify(SEED_CATEGORIES, null, 2), 'utf-8');
      return SEED_CATEGORIES;
    }
    return parsed.map((cat) => {
      if (cat.image) return cat;
      const seed = SEED_CATEGORIES.find((s) => s.slug === cat.slug || s.id === cat.id);
      return seed?.image ? { ...cat, image: seed.image } : cat;
    });
  } catch {
    return SEED_CATEGORIES;
  }
}

export function writeCategories(categories: Category[]): void {
  ensureDataDir();
  fs.writeFileSync(CATEGORIES_FILE, JSON.stringify(categories, null, 2), 'utf-8');
}

export function readProducts(): Product[] {
  ensureDataDir();
  if (!fs.existsSync(PRODUCTS_FILE)) {
    fs.writeFileSync(PRODUCTS_FILE, JSON.stringify(SEED_PRODUCTS, null, 2), 'utf-8');
    return SEED_PRODUCTS;
  }
  try {
    const raw = fs.readFileSync(PRODUCTS_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as Product[];
    if (!Array.isArray(parsed) || parsed.length === 0) {
      fs.writeFileSync(PRODUCTS_FILE, JSON.stringify(SEED_PRODUCTS, null, 2), 'utf-8');
      return SEED_PRODUCTS;
    }
    return parsed;
  } catch {
    return SEED_PRODUCTS;
  }
}

export function writeProducts(products: Product[]): void {
  ensureDataDir();
  fs.writeFileSync(PRODUCTS_FILE, JSON.stringify(products, null, 2), 'utf-8');
}

export function getProductBySlug(slug: string): Product | undefined {
  return readProducts().find((p) => p.slug === slug);
}

export function getProductById(id: string): Product | undefined {
  return readProducts().find((p) => p.id === id);
}

export function readOrders(): Order[] {
  ensureDataDir();
  if (!fs.existsSync(ORDERS_FILE)) {
    fs.writeFileSync(ORDERS_FILE, JSON.stringify([], null, 2), 'utf-8');
    return [];
  }
  try {
    const raw = fs.readFileSync(ORDERS_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as Order[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function writeOrders(orders: Order[]): void {
  ensureDataDir();
  fs.writeFileSync(ORDERS_FILE, JSON.stringify(orders, null, 2), 'utf-8');
}

export function readHomepageSettings(): HomepageSettings {
  ensureDataDir();
  if (!fs.existsSync(HOMEPAGE_FILE)) {
    fs.writeFileSync(HOMEPAGE_FILE, JSON.stringify(SEED_HOMEPAGE_SETTINGS, null, 2), 'utf-8');
    return SEED_HOMEPAGE_SETTINGS;
  }
  try {
    const raw = fs.readFileSync(HOMEPAGE_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<HomepageSettings>;
    return {
      heroSlides:
        Array.isArray(parsed.heroSlides) && parsed.heroSlides.length > 0
          ? parsed.heroSlides
          : SEED_HOMEPAGE_SETTINGS.heroSlides,
      sidebarCategorySlugs: Array.isArray(parsed.sidebarCategorySlugs)
        ? parsed.sidebarCategorySlugs
        : SEED_HOMEPAGE_SETTINGS.sidebarCategorySlugs,
      promoCards:
        Array.isArray(parsed.promoCards) && parsed.promoCards.length > 0
          ? parsed.promoCards
          : SEED_HOMEPAGE_SETTINGS.promoCards,
      hotDealProductIds: Array.isArray(parsed.hotDealProductIds)
        ? parsed.hotDealProductIds
        : SEED_HOMEPAGE_SETTINGS.hotDealProductIds,
      hotDealBadgeText: parsed.hotDealBadgeText || SEED_HOMEPAGE_SETTINGS.hotDealBadgeText,
      bestsellerProductIds: Array.isArray(parsed.bestsellerProductIds)
        ? parsed.bestsellerProductIds
        : SEED_HOMEPAGE_SETTINGS.bestsellerProductIds,
      flashSaleProductIds: Array.isArray(parsed.flashSaleProductIds)
        ? parsed.flashSaleProductIds
        : SEED_HOMEPAGE_SETTINGS.flashSaleProductIds,
      promoBanner: parsed.promoBanner
        ? { ...SEED_HOMEPAGE_SETTINGS.promoBanner, ...parsed.promoBanner }
        : SEED_HOMEPAGE_SETTINGS.promoBanner,
    };
  } catch {
    return SEED_HOMEPAGE_SETTINGS;
  }
}

export function writeHomepageSettings(settings: HomepageSettings): void {
  ensureDataDir();
  fs.writeFileSync(HOMEPAGE_FILE, JSON.stringify(settings, null, 2), 'utf-8');
}

export const getCachedProducts = unstable_cache(
  async () => readProducts(),
  ['mobidirect-products'],
  { tags: ['products'], revalidate: 60 }
);

export const getCachedCategories = unstable_cache(
  async () => readCategories(),
  ['mobidirect-categories'],
  { tags: ['categories'], revalidate: 60 }
);

export const getCachedHomepageSettings = unstable_cache(
  async () => readHomepageSettings(),
  ['mobidirect-homepage'],
  { tags: ['homepage'], revalidate: 60 }
);
