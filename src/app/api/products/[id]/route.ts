import { NextRequest, NextResponse } from 'next/server';
import { readProducts, writeProducts } from '@/lib/db';
import { isAdminAuthenticated } from '@/lib/admin-auth';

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
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const { id } = await context.params;
    const body = await request.json();
    const products = readProducts();
    const index = products.findIndex((p) => p.id === id || p.slug === id);
    if (index === -1) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    const existing = products[index];
    const updated = {
      ...existing,
      ...body,
      id: existing.id,
      slug: existing.slug,
      specs: body.specs ? { ...existing.specs, ...body.specs } : existing.specs,
      finderSpecs: body.finderSpecs
        ? { ...existing.finderSpecs, ...body.finderSpecs }
        : existing.finderSpecs,
      variations: Array.isArray(body.variations) && body.variations.length > 0
        ? body.variations
        : existing.variations,
    };

    products[index] = updated;
    writeProducts(products);
    return NextResponse.json({ product: updated });
  } catch {
    return NextResponse.json({ error: 'Failed to update product' }, { status: 400 });
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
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
  return NextResponse.json({ deleted: true });
}
