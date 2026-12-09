import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath, revalidateTag } from 'next/cache';
import { readHomepageSettings, writeHomepageSettings } from '@/lib/db';
import { assertSameOrigin, isAdminAuthenticated } from '@/lib/admin-auth';
import { HomepageSettingsSchema } from '@/lib/validation';
import { HomepageSettings } from '@/lib/types';

export async function GET() {
  const settings = readHomepageSettings();
  return NextResponse.json({ settings });
}

export async function PUT(request: NextRequest) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: 'Forbidden origin.' }, { status: 403 });
  }
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const raw = await request.json();
    const parsed = HomepageSettingsSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid homepage settings payload.' },
        { status: 400 }
      );
    }

    const body = parsed.data;
    const current = readHomepageSettings();

    const updated: HomepageSettings = {
      heroSlides: body.heroSlides
        ? body.heroSlides.map((s, idx) => ({
            id: s.id || `slide-${Date.now()}-${idx}`,
            tabLabel: s.tabLabel,
            title: s.title,
            subtitle: s.subtitle,
            ctaText: s.ctaText,
            ctaHref: s.ctaHref || '/shop',
            image: s.image || '/images/hero-flagships.jpg',
            mobileImage: s.mobileImage || undefined,
            bgClass: s.bgClass || 'bg-[#F2F4F7]',
            fullBleed: Boolean(s.fullBleed),
          }))
        : current.heroSlides,
      sidebarCategorySlugs: body.sidebarCategorySlugs ?? current.sidebarCategorySlugs,
      promoCards: body.promoCards
        ? body.promoCards.map((c, idx) => ({
            id: c.id || `pcard-${Date.now()}-${idx}`,
            badgeText: c.badgeText,
            badgeColor: c.badgeColor,
            title: c.title,
            subtitle: c.subtitle,
            image: c.image || '/images/products/iphone-17-pro-orange.jpg',
            href: c.href || '/shop',
            theme: c.theme,
          }))
        : current.promoCards,
      hotDealProductIds: body.hotDealProductIds ?? current.hotDealProductIds,
      hotDealBadgeText: body.hotDealBadgeText ?? current.hotDealBadgeText,
      bestsellerProductIds: body.bestsellerProductIds ?? current.bestsellerProductIds,
      flashSaleProductIds: body.flashSaleProductIds ?? current.flashSaleProductIds,
      promoBanner: body.promoBanner
        ? {
            enabled: body.promoBanner.enabled,
            eyebrow: body.promoBanner.eyebrow,
            title: body.promoBanner.title,
            subtitle: body.promoBanner.subtitle,
            ctaText: body.promoBanner.ctaText || 'Shop Now',
            ctaHref: body.promoBanner.ctaHref || '/shop',
            image: body.promoBanner.image || '/images/hero-flagships.jpg',
            theme: body.promoBanner.theme,
          }
        : current.promoBanner,
    };

    writeHomepageSettings(updated);
    revalidateTag('homepage', 'max');
    revalidatePath('/');

    return NextResponse.json({ settings: updated });
  } catch (err) {
    console.error('PUT /api/homepage-settings error:', err);
    return NextResponse.json({ error: 'Failed to save homepage settings' }, { status: 400 });
  }
}
