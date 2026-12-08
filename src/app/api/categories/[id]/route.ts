import { NextRequest, NextResponse } from 'next/server';
import { readCategories, writeCategories, readProducts, writeProducts } from '@/lib/db';
import { isAdminAuthenticated } from '@/lib/admin-auth';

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
    const categories = readCategories();
    const idx = categories.findIndex((c) => c.id === id || c.slug === id);
    if (idx === -1) {
      return NextResponse.json({ error: 'Category not found' }, { status: 404 });
    }

    const existing = categories[idx];
    const nextName = String(body.name ?? existing.name).trim();
    if (!nextName) {
      return NextResponse.json({ error: 'Category name cannot be empty' }, { status: 400 });
    }

    const nextSlug = body.slug
      ? String(body.slug)
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '')
      : existing.slug;

    const updated = {
      ...existing,
      name: nextName,
      slug: nextSlug || existing.slug,
      description:
        body.description !== undefined
          ? String(body.description).trim() || undefined
          : existing.description,
      image:
        body.image !== undefined
          ? String(body.image).trim() || undefined
          : existing.image,
    };

    categories[idx] = updated;
    writeCategories(categories);

    // If slug changed, keep products synced
    if (updated.slug !== existing.slug) {
      const products = readProducts();
      const synced = products.map((p) =>
        p.category === existing.slug ? { ...p, category: updated.slug } : p
      );
      writeProducts(synced);
    }

    return NextResponse.json({ category: updated });
  } catch {
    return NextResponse.json({ error: 'Failed to update category' }, { status: 400 });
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
  const categories = readCategories();
  const filtered = categories.filter((c) => c.id !== id && c.slug !== id);
  if (filtered.length === categories.length) {
    return NextResponse.json({ error: 'Category not found' }, { status: 404 });
  }
  writeCategories(filtered);
  return NextResponse.json({ deleted: true });
}
