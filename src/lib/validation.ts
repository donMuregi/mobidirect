import { z } from 'zod';

const safeHref = z
  .string()
  .trim()
  .max(500)
  .refine(
    (v) => v === '' || v.startsWith('/') || v.startsWith('https://'),
    'Link must start with / or https://'
  );

const safeImageUrl = z
  .string()
  .trim()
  .max(2000)
  .refine(
    (v) => v === '' || v.startsWith('/images/') || v.startsWith('https://'),
    'Image must be a valid /images/... path or https:// URL'
  );

export const ProductVariationSchema = z.object({
  id: z.string().trim().min(1).max(120).optional(),
  sku: z.string().trim().max(80).optional(),
  colorName: z.string().trim().min(1).max(60),
  colorHex: z
    .string()
    .trim()
    .regex(/^#[0-9a-fA-F]{3,8}$/, 'Invalid hex color'),
  storage: z.string().trim().min(1).max(40),
  ram: z.string().trim().max(40).optional(),
  warranty: z.string().trim().max(60).optional(),
  price: z.coerce.number().positive().max(5000000),
  salePrice: z.coerce.number().positive().max(5000000).optional(),
  stock: z.coerce.number().int().min(0).max(100000),
  image: safeImageUrl,
});

export const ProductSpecsSchema = z.object({
  display: z.string().trim().max(160).optional(),
  chip: z.string().trim().max(160).optional(),
  camera: z.string().trim().max(200).optional(),
  battery: z.string().trim().max(160).optional(),
});

export const FinderSpecsSchema = z.object({
  ramGb: z.coerce.number().min(1).max(64),
  storageGb: z.coerce.number().min(16).max(4096),
  batteryMah: z.coerce.number().min(500).max(20000),
  mainCameraMp: z.coerce.number().min(1).max(500),
  selfieCameraMp: z.coerce.number().min(1).max(200),
  has5g: z.boolean(),
  screenInches: z.coerce.number().min(3).max(15),
  performanceTier: z.coerce.number().int().min(1).max(10),
});

export const CreateProductSchema = z.object({
  name: z.string().trim().min(2).max(160),
  brand: z.string().trim().min(1).max(80),
  category: z.string().trim().min(1).max(80).default('smartphones'),
  description: z.string().trim().max(3000).optional().default(''),
  longDescription: z.string().trim().max(12000).optional(),
  specs: ProductSpecsSchema.optional(),
  finderSpecs: FinderSpecsSchema.optional(),
  rating: z.coerce.number().min(0).max(5).optional(),
  reviewCount: z.coerce.number().int().min(0).optional(),
  isOnSale: z.boolean().optional().default(false),
  saleBadge: z.string().trim().max(60).optional(),
  saleEndsAt: z.string().trim().max(80).optional(),
  isFeatured: z.boolean().optional().default(false),
  isBestseller: z.boolean().optional().default(true),
  isHotDeal: z.boolean().optional().default(false),
  soldCount: z.coerce.number().int().min(0).optional(),
  variations: z.array(ProductVariationSchema).min(1).max(40),
});

export const UpdateProductSchema = CreateProductSchema.partial();

export const CategorySchema = z.object({
  name: z.string().trim().min(1).max(80),
  slug: z.string().trim().max(80).optional(),
  description: z.string().trim().max(400).optional(),
  image: safeImageUrl.optional(),
});

export const UpdateCategorySchema = CategorySchema.partial();

export const HeroSlideSchema = z.object({
  id: z.string().trim().max(120).optional(),
  tabLabel: z.string().trim().min(1).max(60),
  title: z.string().trim().max(140).optional().default(''),
  subtitle: z.string().trim().max(240).optional().default(''),
  ctaText: z.string().trim().max(60).optional().default(''),
  ctaHref: safeHref.default('/shop'),
  image: safeImageUrl,
  mobileImage: safeImageUrl.optional(),
  bgClass: z.string().trim().max(60).optional(),
  fullBleed: z.boolean().optional(),
});

export const PromoCardSchema = z.object({
  id: z.string().trim().max(120).optional(),
  badgeText: z.string().trim().max(40).default(''),
  badgeColor: z.enum(['blue', 'red', 'green', 'orange']).default('blue'),
  title: z.string().trim().min(1).max(100),
  subtitle: z.string().trim().max(140).default(''),
  image: safeImageUrl,
  href: safeHref.default('/shop'),
  theme: z
    .enum(['dark-navy', 'light-gray', 'soft-blue', 'obsidian', 'soft-orange'])
    .default('light-gray'),
});

export const PromoBannerSchema = z.object({
  enabled: z.boolean(),
  eyebrow: z.string().trim().max(80).optional().default(''),
  title: z.string().trim().max(140).default(''),
  subtitle: z.string().trim().max(300).optional().default(''),
  ctaText: z.string().trim().max(60).optional().default('Shop Now'),
  ctaHref: safeHref.default('/shop'),
  image: safeImageUrl,
  theme: z.enum(['navy', 'orange', 'light']).default('navy'),
});

export const HomepageSettingsSchema = z.object({
  heroSlides: z.array(HeroSlideSchema).min(1).max(10).optional(),
  sidebarCategorySlugs: z.array(z.string().trim().min(1).max(80)).max(15).optional(),
  promoCards: z.array(PromoCardSchema).max(8).optional(),
  hotDealProductIds: z.array(z.string().trim().min(1).max(120)).max(12).optional(),
  hotDealBadgeText: z.string().trim().max(80).optional(),
  bestsellerProductIds: z.array(z.string().trim().min(1).max(120)).max(30).optional(),
  flashSaleProductIds: z.array(z.string().trim().min(1).max(120)).max(20).optional(),
  promoBanner: PromoBannerSchema.optional(),
});

export const CreateOrderSchema = z.object({
  customer: z.object({
    fullName: z.string().trim().min(2).max(120),
    email: z.string().trim().email().max(160),
    phone: z.string().trim().min(7).max(30),
    address: z.string().trim().min(2).max(240),
    city: z.string().trim().min(1).max(100),
    country: z.string().trim().max(80).default('Kenya'),
    postalCode: z.string().trim().max(30).optional().default(''),
  }),
  mpesaCode: z.string().trim().max(40).optional(),
  promoCode: z.string().trim().max(40).optional(),
  insuranceAdded: z.boolean().optional().default(false),
  items: z
    .array(
      z.object({
        productId: z.string().trim().min(1).max(120),
        variationId: z.string().trim().min(1).max(120),
        quantity: z.coerce.number().int().min(1).max(50),
      })
    )
    .min(1)
    .max(30),
});

export const UpdateOrderStatusSchema = z.object({
  status: z.enum(['Processing', 'Confirmed', 'Shipped', 'Delivered']),
});

export const PriceAlertSchema = z.object({
  phone: z.string().trim().min(9).max(20),
  budget: z.coerce.number().min(1000).max(500000).default(25000),
  use: z.enum(['social', 'gaming', 'business', 'parent', 'student']).default('social'),
  must: z.array(z.string().max(30)).max(10).default([]),
  brands: z.array(z.string().max(60)).max(20).default([]),
  picks: z.array(z.string().max(120)).max(5).default([]),
});
