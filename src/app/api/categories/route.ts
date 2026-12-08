import { NextRequest, NextResponse } from 'next/server';
import { readCategories, writeCategories } from '@/lib/db';
import { isAdminAuthenticated } from '@/lib/admin-auth';
import { Category } from '@/lib/types';

export async function GET() {
  const categories = readCategories();
  return NextResponse.json({ categories });
}

export async function POST(request: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const body = await request.json();
    const name = String(body.name || '').trim();
    if (!name) {
      return NextResponse.json({ error: 'Category name is required.' }, { status: 400 });
    }

    const categories = readCategories();
    const rawSlug = String(body.slug || name)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const slug = categories.some((c) => c.slug === rawSlug)
      ? `${rawSlug}-${Date.now().toString().slice(-3)}`
      : rawSlug;

    const newCategory: Category = {
      id: `cat-${Date.now()}`,
      slug,
      name,
      description: String(body.description || '').trim() || undefined,
      image: String(body.image || '').trim() || undefined,
    };

    const updated = [...categories, newCategory];
    writeCategories(updated);

    return NextResponse.json({ category: newCategory }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Failed to create category' }, { status: 400 });
  }
}
