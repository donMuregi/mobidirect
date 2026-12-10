import type { CartItem, Product } from './types';

export const FREE_SHIPPING_THRESHOLD_KSH = 50000;
export const STANDARD_SHIPPING_KSH = 500;
export const INSURANCE_RATE = 0.05;

/**
 * Free 1-year phone insurance promo runs through December 25th (inclusive).
 */
export function isChristmasInsuranceFree(now: Date = new Date()): boolean {
  const cutoff = new Date(now.getFullYear(), 11, 25, 23, 59, 59);
  return now <= cutoff;
}

export interface RequestedOrderItem {
  productId: string;
  variationId: string;
  quantity: number;
}

export interface AuthoritativeOrderResult {
  ok: true;
  items: CartItem[];
  subtotal: number;
  shipping: number;
  discount: number;
  insuranceFee: number;
  total: number;
}

export interface AuthoritativeOrderError {
  ok: false;
  status: number;
  error: string;
}

export function calculateAuthoritativeOrder(
  catalog: Product[],
  requestedItems: RequestedOrderItem[],
  options: {
    promoCode?: string;
    includeInsurance?: boolean;
    now?: Date;
  }
): AuthoritativeOrderResult | AuthoritativeOrderError {
  if (!Array.isArray(requestedItems) || requestedItems.length === 0) {
    return { ok: false, status: 400, error: 'Order must contain at least one item.' };
  }

  // Merge duplicate variation lines so stock check is accurate across duplicates
  const mergedQty = new Map<string, { productId: string; variationId: string; quantity: number }>();
  for (const req of requestedItems) {
    if (!Number.isInteger(req.quantity) || req.quantity < 1 || req.quantity > 50) {
      return {
        ok: false,
        status: 400,
        error: 'Each item quantity must be a whole number between 1 and 50.',
      };
    }
    const key = `${req.productId}::${req.variationId}`;
    const existing = mergedQty.get(key);
    if (existing) {
      existing.quantity += req.quantity;
    } else {
      mergedQty.set(key, {
        productId: req.productId,
        variationId: req.variationId,
        quantity: req.quantity,
      });
    }
  }

  const authoritativeItems: CartItem[] = [];
  let subtotal = 0;

  for (const entry of mergedQty.values()) {
    const product = catalog.find((p) => p.id === entry.productId);
    if (!product) {
      return { ok: false, status: 400, error: `Product not found: ${entry.productId}` };
    }
    const variation = product.variations.find((v) => v.id === entry.variationId);
    if (!variation) {
      return {
        ok: false,
        status: 400,
        error: `Selected variation is no longer available for ${product.name}.`,
      };
    }
    if (variation.stock < entry.quantity) {
      return {
        ok: false,
        status: 409,
        error: `Insufficient stock for ${product.name} (${variation.colorName}, ${variation.storage}). Only ${variation.stock} left.`,
      };
    }

    const hasSale =
      product.isOnSale &&
      typeof variation.salePrice === 'number' &&
      variation.salePrice > 0 &&
      variation.salePrice < variation.price;
    const unitPrice = hasSale ? (variation.salePrice as number) : variation.price;
    const originalPrice = hasSale ? variation.price : undefined;

    subtotal += unitPrice * entry.quantity;
    authoritativeItems.push({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      brand: product.brand,
      variationId: variation.id,
      sku: variation.sku,
      colorName: variation.colorName,
      colorHex: variation.colorHex,
      storage: variation.storage,
      ram: variation.ram,
      warranty: variation.warranty,
      image: variation.image,
      unitPrice,
      originalPrice,
      quantity: entry.quantity,
      maxStock: variation.stock,
    });
  }

  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD_KSH ? 0 : STANDARD_SHIPPING_KSH;
  const normalizedPromo = (options.promoCode || '').trim().toUpperCase();
  const discount = normalizedPromo === 'MOBI10' ? Math.round(subtotal * 0.1) : 0;

  const isFreePromo = isChristmasInsuranceFree(options.now);
  const insuranceFee = options.includeInsurance
    ? isFreePromo
      ? 0
      : Math.round(subtotal * INSURANCE_RATE)
    : 0;

  const total = Math.max(0, subtotal + shipping + insuranceFee - discount);

  return {
    ok: true,
    items: authoritativeItems,
    subtotal,
    shipping,
    discount,
    insuranceFee,
    total,
  };
}
