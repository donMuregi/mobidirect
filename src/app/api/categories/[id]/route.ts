import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath, revalidateTag } from 'next/cache';
import { readCategories, writeCategories, readProducts, writeProducts } from '@/lib/db';
import { assertSameOrigin, isAdminAuthenticated } from '@/lib/admin-auth';
import { UpdateCategorySchema } from '@/lib/validation';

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
    const parsed = UpdateCategorySchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid category update.' },
        { status: 400 }
      );
    }

    const body = parsed.data;
    const categories = readCategories();
    const idx = categories.findIndex((c) => c.id === id || c.slug === id);
    if (idx === -1) {
      return NextResponse.json({ error: 'Category not found' }, { status: 404 });
    }

    const existing = categories[idx];
    const nextName = body.name ?? existing.name;
    const nextSlug = body.slug
      ? body.slug
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '')
      : existing.slug;

    const updated = {
      ...existing,
      name: nextName,
      slug: nextSlug || existing.slug,
      description:
        body.description !== undefined ? body.description || undefined : existing.description,
      image: body.image !== undefined ? body.image || undefined : existing.image,
    };

    categories[idx] = updated;
    writeCategories(categories);

    if (updated.slug !== existing.slug) {
      const products = readProducts();
      const synced = products.map((p) =>
        p.category === existing.slug ? { ...p, category: updated.slug } : p
      );
      writeProducts(synced);
      revalidateTag('products', 'max');
    }

    revalidateTag('categories', 'max');
    revalidatePath('/');
    revalidatePath('/shop');

    return NextResponse.json({ category: updated });
  } catch {
    return NextResponse.json({ error: 'Failed to update category' }, { status: 400 });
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
  const categories = readCategories();
  const filtered = categories.filter((c) => c.id !== id && c.slug !== id);
  if (filtered.length === categories.length) {
    return NextResponse.json({ error: 'Category not found' }, { status: 404 });
  }
  writeCategories(filtered);
  revalidateTag('categories', 'max');
  revalidatePath('/');
  revalidatePath('/shop');

  return NextResponse.json({ deleted: true });
}
