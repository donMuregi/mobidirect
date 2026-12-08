import { NextRequest, NextResponse } from 'next/server';
import { readProducts, writeProducts } from '@/lib/db';
import { isAdminAuthenticated } from '@/lib/admin-auth';
import { Product } from '@/lib/types';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get('category');
  const brand = searchParams.get('brand');
  const q = searchParams.get('q')?.trim().toLowerCase();
  const sale = searchParams.get('sale');

  let products = readProducts();

  if (category && category !== 'all') {
    products = products.filter((p) => p.category === category);
  }
  if (brand && brand !== 'all') {
    products = products.filter((p) => p.brand.toLowerCase() === brand.toLowerCase());
  }
  if (sale === 'true') {
    products = products.filter((p) => p.isOnSale);
  }
  if (q) {
    products = products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
    );
  }

  return NextResponse.json({ products });
}

export async function POST(request: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const body = await request.json();
    const products = readProducts();

    if (!body.name || !body.brand || !Array.isArray(body.variations) || body.variations.length === 0) {
      return NextResponse.json(
        { error: 'Name, brand, and at least one variation are required.' },
        { status: 400 }
      );
    }

    const baseSlug = String(body.name)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const uniqueSlug = products.some((p) => p.slug === baseSlug)
      ? `${baseSlug}-${Date.now().toString().slice(-4)}`
      : baseSlug;

    const newProduct: Product = {
      id: `prod-${Date.now()}`,
      slug: uniqueSlug,
      name: String(body.name).trim(),
      brand: String(body.brand).trim(),
      category: body.category || 'smartphones',
      description: String(body.description || '').trim() || 'Premium unlocked device from MobiDirect.',
      longDescription: String(body.longDescription || '').trim() || undefined,
      specs: {
        display: body.specs?.display || '6.5" OLED 120Hz',
        chip: body.specs?.chip || 'Flagship Octa-Core',
        camera: body.specs?.camera || '50MP Pro Triple Camera',
        battery: body.specs?.battery || '5,000 mAh Fast Charge',
      },
      finderSpecs: body.finderSpecs
        ? {
            ramGb: Number(body.finderSpecs.ramGb) || 8,
            storageGb: Number(body.finderSpecs.storageGb) || 128,
            batteryMah: Number(body.finderSpecs.batteryMah) || 5000,
            mainCameraMp: Number(body.finderSpecs.mainCameraMp) || 50,
            selfieCameraMp: Number(body.finderSpecs.selfieCameraMp) || 12,
            has5g: Boolean(body.finderSpecs.has5g),
            screenInches: Number(body.finderSpecs.screenInches) || 6.6,
            performanceTier: Math.min(10, Math.max(1, Number(body.finderSpecs.performanceTier) || 3)),
          }
        : undefined,
      rating: Number(body.rating) || 5.0,
      reviewCount: Number(body.reviewCount) || 1,
      isOnSale: Boolean(body.isOnSale),
      saleBadge: body.saleBadge || (body.isOnSale ? 'Flash Deal' : undefined),
      saleEndsAt: body.isOnSale
        ? body.saleEndsAt || new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString()
        : undefined,
      isFeatured: Boolean(body.isFeatured),
      isBestseller: Boolean(body.isBestseller ?? true),
      isHotDeal: Boolean(body.isHotDeal),
      soldCount: Number(body.soldCount) || 12,
      variations: body.variations.map(
        (
          v: {
            id?: string;
            sku?: string;
            colorName?: string;
            colorHex?: string;
            storage?: string;
            ram?: string;
            price?: number;
            salePrice?: number;
            stock?: number;
            image?: string;
          },
          idx: number
        ) => ({
          id: v.id || `var-${Date.now()}-${idx}`,
          sku: v.sku || `MD-${uniqueSlug.slice(0, 6).toUpperCase()}-${idx + 1}`,
          colorName: v.colorName || 'Titanium',
          colorHex: v.colorHex || '#1F2937',
          storage: v.storage || '256GB',
          ram: v.ram || '8GB',
          price: Number(v.price) || 799,
          salePrice: v.salePrice ? Number(v.salePrice) : undefined,
          stock: Number(v.stock ?? 10),
          image: v.image || '/images/products/iphone-17-pro-titanium.jpg',
        })
      ),
      createdAt: new Date().toISOString(),
    };

    const updated = [newProduct, ...products];
    writeProducts(updated);

    return NextResponse.json({ product: newProduct }, { status: 201 });
  } catch (err) {
    console.error('POST /api/products error:', err);
    return NextResponse.json({ error: 'Invalid product payload' }, { status: 400 });
  }
}
