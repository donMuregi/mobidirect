import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath, revalidateTag } from 'next/cache';
import { readProducts, writeProducts } from '@/lib/db';
import { assertSameOrigin, isAdminAuthenticated } from '@/lib/admin-auth';
import { UpdateProductSchema } from '@/lib/validation';
import { Product } from '@/lib/types';

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const products = readProducts();
  const product = products.find((p) => p.id === id || p.slug === id);
  if (!product) {
    return NextResponse.json({ error: 'Product not found' }, { status: 404 });
  }
  return NextResponse.json({ product });
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: 'Forbidden origin.' }, { status: 403 });
  }
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const { id } = await context.params;
    const raw = await request.json();
    const parsed = UpdateProductSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid update payload.' },
        { status: 400 }
      );
    }

    const body = parsed.data;
    const products = readProducts();
    const index = products.findIndex((p) => p.id === id || p.slug === id);
    if (index === -1) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    const existing = products[index];
    const updated: Product = {
      ...existing,
      name: body.name ?? existing.name,
      brand: body.brand ?? existing.brand,
      category: body.category ?? existing.category,
      description: body.description ?? existing.description,
      longDescription:
        body.longDescription !== undefined ? body.longDescription : existing.longDescription,
      isOnSale: body.isOnSale ?? existing.isOnSale,
      saleBadge: body.saleBadge !== undefined ? body.saleBadge : existing.saleBadge,
      saleEndsAt: body.saleEndsAt !== undefined ? body.saleEndsAt : existing.saleEndsAt,
      isFeatured: body.isFeatured ?? existing.isFeatured,
      isBestseller: body.isBestseller ?? existing.isBestseller,
      isHotDeal: body.isHotDeal ?? existing.isHotDeal,
      specs: body.specs
        ? {
            display: body.specs.display ?? existing.specs.display,
            chip: body.specs.chip ?? existing.specs.chip,
            camera: body.specs.camera ?? existing.specs.camera,
            battery: body.specs.battery ?? existing.specs.battery,
          }
        : existing.specs,
      finderSpecs: body.finderSpecs ?? existing.finderSpecs,
      variations: body.variations
        ? body.variations.map((v, idx) => ({
            id: v.id || `var-${Date.now()}-${idx}`,
            sku: v.sku || `MD-${existing.slug.slice(0, 6).toUpperCase()}-${idx + 1}`,
            colorName: v.colorName,
            colorHex: v.colorHex,
            storage: v.storage,
            ram: v.ram || '8GB',
            price: v.price,
            salePrice: v.salePrice,
            stock: v.stock,
            image: v.image || '/images/products/iphone-17-pro-titanium.jpg',
          }))
        : existing.variations,
    };

    products[index] = updated;
    writeProducts(products);
    revalidateTag('products', 'max');
    revalidatePath('/');
    revalidatePath('/shop');
    revalidatePath(`/product/${existing.slug}`);
    revalidatePath('/phone-finder');

    return NextResponse.json({ product: updated });
  } catch {
    return NextResponse.json({ error: 'Failed to update product' }, { status: 400 });
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: 'Forbidden origin.' }, { status: 403 });
  }
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const { id } = await context.params;
  const products = readProducts();
  const filtered = products.filter((p) => p.id !== id && p.slug !== id);
  if (filtered.length === products.length) {
    return NextResponse.json({ error: 'Product not found' }, { status: 404 });
  }
  writeProducts(filtered);
  revalidateTag('products', 'max');
  revalidatePath('/');
  revalidatePath('/shop');
  revalidatePath('/phone-finder');

  return NextResponse.json({ deleted: true });
}
