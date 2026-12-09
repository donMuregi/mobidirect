import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath, revalidateTag } from 'next/cache';
import { readCategories, writeCategories } from '@/lib/db';
import { assertSameOrigin, isAdminAuthenticated } from '@/lib/admin-auth';
import { CategorySchema } from '@/lib/validation';
import { Category } from '@/lib/types';

export async function GET() {
  const categories = readCategories();
  return NextResponse.json({ categories });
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
    const parsed = CategorySchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Category name is required.' },
        { status: 400 }
      );
    }

    const body = parsed.data;
    const categories = readCategories();
    const rawSlug = String(body.slug || body.name)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const slug = categories.some((c) => c.slug === rawSlug)
      ? `${rawSlug}-${Date.now().toString().slice(-3)}`
      : rawSlug;

    const newCategory: Category = {
      id: `cat-${Date.now()}`,
      slug,
      name: body.name,
      description: body.description || undefined,
      image: body.image || undefined,
    };

    writeCategories([...categories, newCategory]);
    revalidateTag('categories', 'max');
    revalidatePath('/');
    revalidatePath('/shop');

    return NextResponse.json({ category: newCategory }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Failed to create category' }, { status: 400 });
  }
}
