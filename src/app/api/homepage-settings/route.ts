import { NextRequest, NextResponse } from 'next/server';
import { readHomepageSettings, writeHomepageSettings } from '@/lib/db';
import { isAdminAuthenticated } from '@/lib/admin-auth';
import { HomepageSettings } from '@/lib/types';

export async function GET() {
  const settings = readHomepageSettings();
  return NextResponse.json({ settings });
}

export async function PUT(request: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const body = (await request.json()) as Partial<HomepageSettings>;
    const current = readHomepageSettings();

    const updated: HomepageSettings = {
      heroSlides:
        Array.isArray(body.heroSlides) && body.heroSlides.length > 0
          ? body.heroSlides.map((s, idx) => ({
              id: s.id || `slide-${Date.now()}-${idx}`,
              tabLabel: String(s.tabLabel || `Slide ${idx + 1}`).trim(),
              title: s.title !== undefined ? String(s.title).trim() : '',
              subtitle: s.subtitle !== undefined ? String(s.subtitle).trim() : '',
              ctaText: s.ctaText !== undefined ? String(s.ctaText).trim() : '',
              ctaHref: String(s.ctaHref || '/shop').trim(),
              image: String(s.image || '/images/hero-flagships.jpg').trim(),
              mobileImage: s.mobileImage ? String(s.mobileImage).trim() : undefined,
              bgClass: s.bgClass || 'bg-[#F2F4F7]',
              fullBleed: Boolean(s.fullBleed),
            }))
          : current.heroSlides,
      sidebarCategorySlugs: Array.isArray(body.sidebarCategorySlugs)
        ? body.sidebarCategorySlugs
        : current.sidebarCategorySlugs,
      promoCards: Array.isArray(body.promoCards)
        ? body.promoCards.map((c, idx) => ({
            id: c.id || `pcard-${Date.now()}-${idx}`,
            badgeText: String(c.badgeText || 'FEATURED').trim(),
            badgeColor: c.badgeColor || 'blue',
            title: String(c.title || '').trim(),
            subtitle: String(c.subtitle || '').trim(),
            image: String(c.image || '/images/products/iphone-17-pro-orange.jpg').trim(),
            href: String(c.href || '/shop').trim(),
            theme: c.theme || 'light-gray',
          }))
        : current.promoCards,
      hotDealProductIds: Array.isArray(body.hotDealProductIds)
        ? body.hotDealProductIds
        : current.hotDealProductIds,
      hotDealBadgeText:
        body.hotDealBadgeText !== undefined
          ? String(body.hotDealBadgeText).trim()
          : current.hotDealBadgeText,
      bestsellerProductIds: Array.isArray(body.bestsellerProductIds)
        ? body.bestsellerProductIds
        : current.bestsellerProductIds,
      flashSaleProductIds: Array.isArray(body.flashSaleProductIds)
        ? body.flashSaleProductIds
        : current.flashSaleProductIds,
      promoBanner: body.promoBanner
        ? {
            enabled: Boolean(body.promoBanner.enabled),
            eyebrow: String(body.promoBanner.eyebrow || '').trim(),
            title: String(body.promoBanner.title || '').trim(),
            subtitle: String(body.promoBanner.subtitle || '').trim(),
            ctaText: String(body.promoBanner.ctaText || 'Shop Now').trim(),
            ctaHref: String(body.promoBanner.ctaHref || '/shop').trim(),
            image: String(body.promoBanner.image || '/images/hero-flagships.jpg').trim(),
            theme: body.promoBanner.theme || 'navy',
          }
        : current.promoBanner,
    };

    writeHomepageSettings(updated);
    return NextResponse.json({ settings: updated });
  } catch (err) {
    console.error('PUT /api/homepage-settings error:', err);
    return NextResponse.json({ error: 'Failed to save homepage settings' }, { status: 400 });
  }
}
