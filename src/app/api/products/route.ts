import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath, revalidateTag } from 'next/cache';
import { readProducts, writeProducts } from '@/lib/db';
import { assertSameOrigin, isAdminAuthenticated } from '@/lib/admin-auth';
import { CreateProductSchema } from '@/lib/validation';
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
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: 'Forbidden origin.' }, { status: 403 });
  }
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const raw = await request.json();
    const parsed = CreateProductSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid product payload.' },
        { status: 400 }
      );
    }

    const body = parsed.data;
    const products = readProducts();

    const baseSlug = body.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const uniqueSlug = products.some((p) => p.slug === baseSlug)
      ? `${baseSlug}-${Date.now().toString().slice(-4)}`
      : baseSlug;

    const newProduct: Product = {
      id: `prod-${Date.now()}`,
      slug: uniqueSlug,
      name: body.name,
      brand: body.brand,
      category: body.category,
      description: body.description || 'Premium unlocked device from MobiDirect.',
      longDescription: body.longDescription || undefined,
      specs: {
        display: body.specs?.display || '6.5" OLED 120Hz',
        chip: body.specs?.chip || 'Flagship Octa-Core',
        camera: body.specs?.camera || '50MP Pro Triple Camera',
        battery: body.specs?.battery || '5,000 mAh Fast Charge',
      },
      finderSpecs: body.finderSpecs,
      rating: body.rating ?? 5.0,
      reviewCount: body.reviewCount ?? 1,
      isOnSale: body.isOnSale,
      saleBadge: body.saleBadge || (body.isOnSale ? 'Flash Deal' : undefined),
      saleEndsAt: body.isOnSale
        ? body.saleEndsAt || new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString()
        : undefined,
      isFeatured: body.isFeatured,
      isBestseller: body.isBestseller,
      isHotDeal: body.isHotDeal,
      soldCount: body.soldCount ?? 12,
      variations: body.variations.map((v, idx) => ({
        id: v.id || `var-${Date.now()}-${idx}`,
        sku: v.sku || `MD-${uniqueSlug.slice(0, 6).toUpperCase()}-${idx + 1}`,
        colorName: v.colorName,
        colorHex: v.colorHex,
        storage: v.storage,
        ram: v.ram || '8GB',
        price: v.price,
        salePrice: v.salePrice,
        stock: v.stock,
        image: v.image || '/images/products/iphone-17-pro-titanium.jpg',
      })),
      createdAt: new Date().toISOString(),
    };

    writeProducts([newProduct, ...products]);
    revalidateTag('products', 'max');
    revalidatePath('/');
    revalidatePath('/shop');
    revalidatePath('/phone-finder');

    return NextResponse.json({ product: newProduct }, { status: 201 });
  } catch (err) {
    console.error('POST /api/products error:', err);
    return NextResponse.json({ error: 'Invalid product payload' }, { status: 400 });
  }
}
