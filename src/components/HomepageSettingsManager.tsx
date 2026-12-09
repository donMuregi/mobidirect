'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import {
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Check,
  Image as ImageIcon,
  Flame,
  LayoutTemplate,
  Sparkles,
  Pencil,
  X,
} from 'lucide-react';
import { Category, HeroSlide, HomepageSettings, Product, PromoCard } from '@/lib/types';
import { useStore } from '@/context/StoreContext';

interface HomepageSettingsManagerProps {
  initialSettings: HomepageSettings;
  products: Product[];
  categories: Category[];
}

const BANNER_IMAGE_PRESETS = [
  { label: 'Hero Flagship Trio', url: '/images/hero-flagships.jpg' },
  { label: 'iPhone 17 Pro (Cosmic Orange)', url: '/images/products/iphone-17-pro-orange.jpg' },
  { label: 'iPhone 17 Pro (Titanium)', url: '/images/products/iphone-17-pro-titanium.jpg' },
  { label: 'iPhone 17 (Glacier Blue)', url: '/images/products/iphone-17-blue.jpg' },
  { label: 'Galaxy S25 Ultra (Navy)', url: '/images/products/galaxy-s25-ultra.jpg' },
  { label: 'Galaxy Z Fold 7', url: '/images/products/galaxy-z-fold-7.jpg' },
  { label: 'Google Pixel 10 Pro', url: '/images/products/pixel-10-pro.jpg' },
  { label: 'Nothing Phone (3)', url: '/images/products/nothing-phone-3.jpg' },
  { label: 'MobiPods Pro ANC', url: '/images/products/hot-deal-buds.jpg' },
];

export function HomepageSettingsManager({
  initialSettings,
  products,
  categories,
}: HomepageSettingsManagerProps) {
  const { showToast } = useStore();
  const [settings, setSettings] = useState<HomepageSettings>(initialSettings);
  const [saving, setSaving] = useState(false);

  // Category sidebar picker
  const [selectedSidebarCatAdd, setSelectedSidebarCatAdd] = useState('');

  // Promo Cards (4-card row below hero sliders) form state
  const [showPromoCardForm, setShowPromoCardForm] = useState(false);
  const [editingPromoCardId, setEditingPromoCardId] = useState<string | null>(null);
  const [pcBadgeText, setPcBadgeText] = useState('NEW IN STOCK');
  const [pcBadgeColor, setPcBadgeColor] = useState<PromoCard['badgeColor']>('red');
  const [pcTitle, setPcTitle] = useState('');
  const [pcSubtitle, setPcSubtitle] = useState('');
  const [pcHref, setPcHref] = useState('/shop');
  const [pcImage, setPcImage] = useState('/images/products/iphone-17-pro-orange.jpg');
  const [pcTheme, setPcTheme] = useState<PromoCard['theme']>('light-gray');

  // Slide form state
  const [editingSlideId, setEditingSlideId] = useState<string | null>(null);
  const [showSlideForm, setShowSlideForm] = useState(false);
  const [slideTabLabel, setSlideTabLabel] = useState('');
  const [slideTitle, setSlideTitle] = useState('');
  const [slideSubtitle, setSlideSubtitle] = useState('');
  const [slideCtaText, setSlideCtaText] = useState('Buy Now');
  const [slideCtaHref, setSlideCtaHref] = useState('/shop');
  const [slideImage, setSlideImage] = useState('/images/hero-flagships.jpg');
  const [slideMobileImage, setSlideMobileImage] = useState('');
  const [slideBgClass, setSlideBgClass] = useState('bg-[#F2F4F7]');
  const [slideFullBleed, setSlideFullBleed] = useState(true);

  // Product picker dropdown states
  const [selectedOfferAdd, setSelectedOfferAdd] = useState('');
  const [selectedBestsellerAdd, setSelectedBestsellerAdd] = useState('');
  const [selectedFlashAdd, setSelectedFlashAdd] = useState('');

  const persistSettings = async (next: HomepageSettings, successMsg?: string) => {
    setSaving(true);
    try {
      const res = await fetch('/api/homepage-settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(next),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Could not save homepage settings', 'error');
        return;
      }
      setSettings(data.settings);
      showToast(successMsg || 'Homepage settings saved!', 'success');
    } catch {
      showToast('Network error saving homepage settings', 'error');
    } finally {
      setSaving(false);
    }
  };

  // --- HERO SLIDES HELPERS ---
  const resetSlideForm = () => {
    setEditingSlideId(null);
    setSlideTabLabel('');
    setSlideTitle('');
    setSlideSubtitle('');
    setSlideCtaText('');
    setSlideCtaHref('/shop');
    setSlideImage('/images/hero-flagships.jpg');
    setSlideMobileImage('');
    setSlideBgClass('bg-[#F2F4F7]');
    setSlideFullBleed(true);
  };

  const openEditSlide = (slide: HeroSlide) => {
    setEditingSlideId(slide.id);
    setSlideTabLabel(slide.tabLabel);
    setSlideTitle(slide.title || '');
    setSlideSubtitle(slide.subtitle || '');
    setSlideCtaText(slide.ctaText || '');
    setSlideCtaHref(slide.ctaHref);
    setSlideImage(slide.image);
    setSlideMobileImage(slide.mobileImage || '');
    setSlideBgClass(slide.bgClass || 'bg-[#F2F4F7]');
    setSlideFullBleed(Boolean(slide.fullBleed));
    setShowSlideForm(true);
  };

  const uploadImageFile = async (file: File): Promise<string | null> => {
    const formData = new FormData();
    formData.append('file', file);
    try {
      const res = await fetch('/api/admin/upload', { method: 'POST', body: formData });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Image upload failed', 'error');
        return null;
      }
      showToast('Image uploaded & optimized to WebP!', 'success');
      return data.url as string;
    } catch {
      showToast('Network error uploading image', 'error');
      return null;
    }
  };

  const handleSlideFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await uploadImageFile(file);
    if (url) setSlideImage(url);
  };

  const handleSlideMobileFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await uploadImageFile(file);
    if (url) setSlideMobileImage(url);
  };

  const handleSaveSlide = (e: React.FormEvent) => {
    e.preventDefault();
    if (!slideTabLabel.trim()) return;

    const newSlide: HeroSlide = {
      id: editingSlideId || `slide-${Date.now()}`,
      tabLabel: slideTabLabel.trim(),
      title: slideTitle.trim(),
      subtitle: slideSubtitle.trim(),
      ctaText: slideCtaText.trim(),
      ctaHref: slideCtaHref.trim() || '/shop',
      image: slideImage.trim() || '/images/hero-flagships.jpg',
      mobileImage: slideMobileImage.trim() || undefined,
      bgClass: slideBgClass,
      fullBleed: slideFullBleed,
    };

    const nextSlides = editingSlideId
      ? settings.heroSlides.map((s) => (s.id === editingSlideId ? newSlide : s))
      : [...settings.heroSlides, newSlide];

    const next = { ...settings, heroSlides: nextSlides };
    setSettings(next);
    persistSettings(next, editingSlideId ? 'Slider updated!' : 'New slider added!');
    resetSlideForm();
    setShowSlideForm(false);
  };

  const moveSlide = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= settings.heroSlides.length) return;
    const copy = [...settings.heroSlides];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    setSettings({ ...settings, heroSlides: copy });
  };

  const deleteSlide = (id: string) => {
    if (settings.heroSlides.length <= 1) {
      showToast('At least one hero slider is required', 'error');
      return;
    }
    const next = {
      ...settings,
      heroSlides: settings.heroSlides.filter((s) => s.id !== id),
    };
    setSettings(next);
    persistSettings(next, 'Slider removed');
  };

  // --- ORDERED PRODUCT LIST HELPERS ---
  const moveProductId = (
    key: 'hotDealProductIds' | 'bestsellerProductIds' | 'flashSaleProductIds',
    idx: number,
    dir: -1 | 1
  ) => {
    const list = [...settings[key]];
    const target = idx + dir;
    if (target < 0 || target >= list.length) return;
    [list[idx], list[target]] = [list[target], list[idx]];
    setSettings({ ...settings, [key]: list });
  };

  const removeProductId = (
    key: 'hotDealProductIds' | 'bestsellerProductIds' | 'flashSaleProductIds',
    id: string
  ) => {
    setSettings({ ...settings, [key]: settings[key].filter((item) => item !== id) });
  };

  const addProductId = (
    key: 'hotDealProductIds' | 'bestsellerProductIds' | 'flashSaleProductIds',
    id: string
  ) => {
    if (!id || settings[key].includes(id)) return;
    setSettings({ ...settings, [key]: [...settings[key], id] });
  };

  const getProduct = (id: string) => products.find((p) => p.id === id);

  // --- SIDEBAR CATEGORIES HELPERS ---
  const moveSidebarCategory = (idx: number, dir: -1 | 1) => {
    const list = [...settings.sidebarCategorySlugs];
    const target = idx + dir;
    if (target < 0 || target >= list.length) return;
    [list[idx], list[target]] = [list[target], list[idx]];
    setSettings({ ...settings, sidebarCategorySlugs: list });
  };

  const removeSidebarCategory = (slug: string) => {
    setSettings({
      ...settings,
      sidebarCategorySlugs: settings.sidebarCategorySlugs.filter((s) => s !== slug),
    });
  };

  const addSidebarCategory = (slug: string) => {
    if (!slug || settings.sidebarCategorySlugs.includes(slug)) return;
    setSettings({
      ...settings,
      sidebarCategorySlugs: [...settings.sidebarCategorySlugs, slug],
    });
  };

  // --- PROMO CARDS (BELOW HERO) HELPERS ---
  const resetPromoCardForm = () => {
    setEditingPromoCardId(null);
    setPcBadgeText('NEW IN STOCK');
    setPcBadgeColor('red');
    setPcTitle('');
    setPcSubtitle('');
    setPcHref('/shop');
    setPcImage('/images/products/iphone-17-pro-orange.jpg');
    setPcTheme('light-gray');
  };

  const openEditPromoCard = (card: PromoCard) => {
    setEditingPromoCardId(card.id);
    setPcBadgeText(card.badgeText);
    setPcBadgeColor(card.badgeColor);
    setPcTitle(card.title);
    setPcSubtitle(card.subtitle);
    setPcHref(card.href);
    setPcImage(card.image);
    setPcTheme(card.theme);
    setShowPromoCardForm(true);
  };

  const handlePromoCardFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await uploadImageFile(file);
    if (url) setPcImage(url);
  };

  const handlePromoBannerFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await uploadImageFile(file);
    if (url) {
      setSettings((prev) => ({
        ...prev,
        promoBanner: { ...prev.promoBanner, image: url },
      }));
    }
  };

  const handleSavePromoCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pcTitle.trim()) return;

    const newCard: PromoCard = {
      id: editingPromoCardId || `pcard-${Date.now()}`,
      badgeText: pcBadgeText.trim(),
      badgeColor: pcBadgeColor,
      title: pcTitle.trim(),
      subtitle: pcSubtitle.trim(),
      href: pcHref.trim() || '/shop',
      image: pcImage.trim() || '/images/products/iphone-17-pro-orange.jpg',
      theme: pcTheme,
    };

    const currentCards = settings.promoCards || [];
    const nextCards = editingPromoCardId
      ? currentCards.map((c) => (c.id === editingPromoCardId ? newCard : c))
      : [...currentCards, newCard];

    const next = { ...settings, promoCards: nextCards };
    setSettings(next);
    persistSettings(next, editingPromoCardId ? 'Promo card updated!' : 'Promo card added!');
    resetPromoCardForm();
    setShowPromoCardForm(false);
  };

  const movePromoCard = (idx: number, dir: -1 | 1) => {
    const list = [...(settings.promoCards || [])];
    const target = idx + dir;
    if (target < 0 || target >= list.length) return;
    [list[idx], list[target]] = [list[target], list[idx]];
    setSettings({ ...settings, promoCards: list });
  };

  const deletePromoCard = (id: string) => {
    const next = {
      ...settings,
      promoCards: (settings.promoCards || []).filter((c) => c.id !== id),
    };
    setSettings(next);
    persistSettings(next, 'Promo card removed');
  };

  const renderOrderedProductManager = (
    title: string,
    description: string,
    listKey: 'hotDealProductIds' | 'bestsellerProductIds' | 'flashSaleProductIds',
    selectedAdd: string,
    setSelectedAdd: (v: string) => void
  ) => {
    const currentIds = settings[listKey].filter((id) => Boolean(getProduct(id)));
    const availableToAdd = products.filter((p) => !currentIds.includes(p.id));

    return (
      <div className="rounded-2xl border border-[#EAECEF] bg-white p-5">
        <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-base font-extrabold text-[#003B73]">{title}</h3>
            <p className="text-xs text-slate-500">{description}</p>
          </div>
          <div className="flex items-center gap-2">
            <select
              value={selectedAdd}
              onChange={(e) => setSelectedAdd(e.target.value)}
              className="rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-xs font-semibold text-slate-700 outline-none focus:border-[#003B73]"
            >
              <option value="">Choose product to add...</option>
              {availableToAdd.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.brand})
                </option>
              ))}
            </select>
            <button
              type="button"
              disabled={!selectedAdd}
              onClick={() => {
                addProductId(listKey, selectedAdd);
                setSelectedAdd('');
              }}
              className="inline-flex items-center gap-1 rounded-xl bg-[#003B73] px-3.5 py-2 text-xs font-bold text-white transition-colors hover:bg-[#E84C0E] disabled:opacity-40"
            >
              <Plus className="h-3.5 w-3.5" />
              Add
            </button>
          </div>
        </div>

        {currentIds.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-200 p-4 text-center text-xs text-slate-500">
            No products selected yet. Add products above to display them in this section.
          </p>
        ) : (
          <div className="space-y-2">
            {currentIds.map((id, idx) => {
              const prod = getProduct(id);
              if (!prod) return null;
              return (
                <div
                  key={id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-[#F8FAFC] px-3.5 py-2.5"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#003B73] text-[11px] font-extrabold text-white">
                      {idx + 1}
                    </span>
                    <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-white p-1">
                      <Image
                        src={prod.variations[0]?.image || '/images/products/iphone-17-pro-titanium.jpg'}
                        alt={prod.name}
                        fill
                        sizes="40px"
                        className="object-contain p-1"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-slate-900">{prod.name}</p>
                      <p className="text-[11px] text-slate-500">
                        {prod.brand} · {prod.category}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveProductId(listKey, idx, -1)}
                      title="Move up"
                      className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:border-[#003B73] hover:text-[#003B73] disabled:opacity-30"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === currentIds.length - 1}
                      onClick={() => moveProductId(listKey, idx, 1)}
                      title="Move down"
                      className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:border-[#003B73] hover:text-[#003B73] disabled:opacity-30"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeProductId(listKey, id)}
                      title="Remove from section"
                      className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-400 hover:border-red-300 hover:text-red-500"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Top Save Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#003B73]/15 bg-[#EEF5FC] px-5 py-4">
        <div className="flex items-center gap-2.5">
          <LayoutTemplate className="h-5 w-5 text-[#003B73]" />
          <div>
            <p className="text-sm font-extrabold text-[#003B73]">Homepage Layout & Merchandising</p>
            <p className="text-xs text-slate-600">
              Manage hero sliders, Hot Deals offer slot, product showcase ordering, and the mid-page promo banner.
            </p>
          </div>
        </div>
        <button
          type="button"
          disabled={saving}
          onClick={() => persistSettings(settings, 'All homepage settings saved & published!')}
          className="inline-flex items-center gap-2 rounded-full bg-[#E84C0E] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-[#D04109] disabled:opacity-60"
        >
          <Check className="h-4 w-4" />
          {saving ? 'Saving...' : 'Save All Changes'}
        </button>
      </div>

      {/* 1. HERO SLIDERS MANAGER */}
      <div className="rounded-2xl border border-[#EAECEF] bg-white p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#E84C0E]" />
            <div>
              <h3 className="text-base font-extrabold text-[#003B73]">Homepage Hero Sliders</h3>
              <p className="text-xs text-slate-500">
                Add, edit, or reorder the featured slides shown in the main homepage hero carousel.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              if (showSlideForm) {
                resetSlideForm();
                setShowSlideForm(false);
              } else {
                resetSlideForm();
                setShowSlideForm(true);
              }
            }}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#003B73] px-4 py-2 text-xs font-bold text-white hover:bg-[#E84C0E] transition-colors"
          >
            {showSlideForm ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
            {showSlideForm ? 'Close Slide Form' : 'Add Slider'}
          </button>
        </div>

        {/* Add/Edit Slide Form */}
        {showSlideForm && (
          <form
            onSubmit={handleSaveSlide}
            className="mb-5 rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4 space-y-3"
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label className="mb-1 block text-[11px] font-bold text-slate-600">Tab Label *</label>
                <input
                  required
                  type="text"
                  value={slideTabLabel}
                  onChange={(e) => setSlideTabLabel(e.target.value)}
                  placeholder="e.g. Pixel 10 Pro"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#003B73]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold text-slate-600">
                  Headline Title (optional)
                </label>
                <input
                  type="text"
                  value={slideTitle}
                  onChange={(e) => setSlideTitle(e.target.value)}
                  placeholder="Leave blank for image-only banner"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#003B73]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold text-slate-600">
                  Subtitle (optional)
                </label>
                <input
                  type="text"
                  value={slideSubtitle}
                  onChange={(e) => setSlideSubtitle(e.target.value)}
                  placeholder="Optional tagline under title"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#003B73]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold text-slate-600">
                  Button Text (optional)
                </label>
                <input
                  type="text"
                  value={slideCtaText}
                  onChange={(e) => setSlideCtaText(e.target.value)}
                  placeholder="Leave blank to hide button"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#003B73]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold text-slate-600">Button Link</label>
                <input
                  type="text"
                  value={slideCtaHref}
                  onChange={(e) => setSlideCtaHref(e.target.value)}
                  placeholder="/product/google-pixel-10-pro"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#003B73]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold text-slate-600">
                  Desktop Banner Image (1320 × 920 px · 10:7)
                </label>
                <div className="flex gap-1.5">
                  <select
                    value={
                      BANNER_IMAGE_PRESETS.some((p) => p.url === slideImage) ? slideImage : ''
                    }
                    onChange={(e) => {
                      if (e.target.value) setSlideImage(e.target.value);
                    }}
                    className="w-1/2 rounded-xl border border-slate-200 bg-white px-2 py-2 text-[11px] outline-none"
                  >
                    <option value="">Presets...</option>
                    {BANNER_IMAGE_PRESETS.map((img) => (
                      <option key={img.url} value={img.url}>
                        {img.label}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={slideImage.startsWith('data:') ? '' : slideImage}
                    onChange={(e) => setSlideImage(e.target.value)}
                    placeholder="/images/..."
                    className="w-1/2 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs outline-none focus:border-[#003B73]"
                  />
                </div>
                <label className="mt-1.5 inline-flex cursor-pointer items-center rounded-lg border border-dashed border-slate-300 bg-white px-2.5 py-1 text-[11px] font-bold text-[#003B73] hover:border-[#E84C0E] hover:text-[#E84C0E]">
                  <span>Upload Desktop Banner</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleSlideFileUpload}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="sm:col-span-2 lg:col-span-3">
                <label className="mb-1 block text-[11px] font-bold text-slate-600">
                  Mobile Banner Image (Optional — Recommended: 800 × 600 px · 4:3)
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  {slideMobileImage && (
                    <div className="relative h-11 w-14 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-white">
                      <Image
                        src={slideMobileImage}
                        alt="Mobile slide preview"
                        fill
                        sizes="56px"
                        className="object-cover"
                      />
                    </div>
                  )}
                  <input
                    type="text"
                    value={slideMobileImage.startsWith('data:') ? '' : slideMobileImage}
                    onChange={(e) => setSlideMobileImage(e.target.value)}
                    placeholder="Optional mobile banner URL (falls back to desktop image if empty)"
                    className="flex-1 min-w-[200px] rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#003B73]"
                  />
                  <label className="inline-flex cursor-pointer items-center rounded-xl border border-dashed border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-[#003B73] hover:border-[#E84C0E] hover:text-[#E84C0E]">
                    <span>Upload Mobile Banner</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleSlideMobileFileUpload}
                      className="hidden"
                    />
                  </label>
                  {slideMobileImage && (
                    <button
                      type="button"
                      onClick={() => setSlideMobileImage('')}
                      className="text-xs font-bold text-red-500 hover:underline"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <div className="flex flex-wrap items-center gap-4 text-xs">
                <label className="inline-flex items-center gap-1.5 font-bold text-[#003B73] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={slideFullBleed}
                    onChange={(e) => setSlideFullBleed(e.target.checked)}
                    className="h-4 w-4 accent-[#E84C0E]"
                  />
                  Fill entire slider (full-bleed banner)
                </label>
                {!slideFullBleed && (
                  <>
                    <span className="font-bold text-slate-600">Background:</span>
                    <label className="inline-flex items-center gap-1 cursor-pointer">
                      <input
                        type="radio"
                        checked={slideBgClass === 'bg-[#F2F4F7]'}
                        onChange={() => setSlideBgClass('bg-[#F2F4F7]')}
                      />
                      Studio Gray
                    </label>
                    <label className="inline-flex items-center gap-1 cursor-pointer">
                      <input
                        type="radio"
                        checked={slideBgClass === 'bg-white'}
                        onChange={() => setSlideBgClass('bg-white')}
                      />
                      Pure White
                    </label>
                  </>
                )}
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#E84C0E] px-5 py-2 text-xs font-bold text-white hover:bg-[#D04109]"
              >
                <Check className="h-3.5 w-3.5" />
                {editingSlideId ? 'Update Slider' : 'Add Slider'}
              </button>
            </div>
          </form>
        )}

        {/* Existing Slides List */}
        <div className="space-y-2.5">
          {settings.heroSlides.map((slide, idx) => (
            <div
              key={slide.id}
              className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-[#F8FAFC] p-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#E84C0E] text-[11px] font-extrabold text-white">
                  {idx + 1}
                </span>
                <div className="relative h-12 w-16 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-white p-1">
                  <Image
                    src={slide.image}
                    alt={slide.title || slide.tabLabel}
                    fill
                    sizes="64px"
                    className="object-contain p-1"
                  />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-slate-900">
                    {slide.title}{' '}
                    <span className="ml-1 rounded bg-[#EEF5FC] px-2 py-0.5 text-[10px] font-bold text-[#003B73]">
                      Tab: {slide.tabLabel}
                    </span>
                  </p>
                  <p className="truncate text-xs text-slate-500">
                    {slide.subtitle} · CTA: {slide.ctaText} ({slide.ctaHref})
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => moveSlide(idx, -1)}
                  className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:border-[#003B73] disabled:opacity-30"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled={idx === settings.heroSlides.length - 1}
                  onClick={() => moveSlide(idx, 1)}
                  className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:border-[#003B73] disabled:opacity-30"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => openEditSlide(slide)}
                  className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:border-[#E84C0E] hover:text-[#E84C0E]"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => deleteSlide(slide.id)}
                  className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-400 hover:border-red-300 hover:text-red-500"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 1B. HERO SIDEBAR CATEGORIES SELECTOR */}
      <div className="rounded-2xl border border-[#EAECEF] bg-white p-5">
        <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-base font-extrabold text-[#003B73]">
              Homepage Sidebar Categories
            </h3>
            <p className="text-xs text-slate-500">
              Choose which categories appear in the left hero sidebar card and arrange their display order.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <select
              value={selectedSidebarCatAdd}
              onChange={(e) => setSelectedSidebarCatAdd(e.target.value)}
              className="rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-xs font-semibold text-slate-700 outline-none focus:border-[#003B73]"
            >
              <option value="">Choose category to add...</option>
              {categories
                .filter((c) => !settings.sidebarCategorySlugs.includes(c.slug))
                .map((c) => (
                  <option key={c.id} value={c.slug}>
                    {c.name}
                  </option>
                ))}
            </select>
            <button
              type="button"
              disabled={!selectedSidebarCatAdd}
              onClick={() => {
                addSidebarCategory(selectedSidebarCatAdd);
                setSelectedSidebarCatAdd('');
              }}
              className="inline-flex items-center gap-1 rounded-xl bg-[#003B73] px-3.5 py-2 text-xs font-bold text-white transition-colors hover:bg-[#E84C0E] disabled:opacity-40"
            >
              <Plus className="h-3.5 w-3.5" />
              Add
            </button>
          </div>
        </div>

        {settings.sidebarCategorySlugs.filter((slug) => categories.some((c) => c.slug === slug))
          .length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-200 p-4 text-center text-xs text-slate-500">
            No sidebar categories selected. Add categories above to show them on the homepage.
          </p>
        ) : (
          <div className="space-y-2">
            {settings.sidebarCategorySlugs
              .map((slug) => categories.find((c) => c.slug === slug))
              .filter((c): c is Category => Boolean(c))
              .map((cat, idx, arr) => (
                <div
                  key={cat.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-[#F8FAFC] px-3.5 py-2.5"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#003B73] text-[11px] font-extrabold text-white">
                      {idx + 1}
                    </span>
                    {cat.image && (
                      <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-white p-1">
                        <Image
                          src={cat.image}
                          alt={cat.name}
                          fill
                          sizes="40px"
                          className="object-contain p-1"
                        />
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-slate-900">{cat.name}</p>
                      <p className="font-mono text-[11px] text-slate-500">/{cat.slug}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveSidebarCategory(idx, -1)}
                      title="Move up"
                      className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:border-[#003B73] hover:text-[#003B73] disabled:opacity-30"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === arr.length - 1}
                      onClick={() => moveSidebarCategory(idx, 1)}
                      title="Move down"
                      className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:border-[#003B73] hover:text-[#003B73] disabled:opacity-30"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeSidebarCategory(cat.slug)}
                      title="Remove from sidebar"
                      className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-400 hover:border-red-300 hover:text-red-500"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
          </div>
        )}
      </div>

      {/* 1C. PROMO FEATURE CARDS (4-CARD ROW BELOW HERO SLIDERS) */}
      <div className="rounded-2xl border border-[#EAECEF] bg-white p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-extrabold text-[#003B73]">
              Promo Feature Cards (Below Hero Sliders)
            </h3>
            <p className="text-xs text-slate-500">
              Add, edit, or reorder the 4 promotional cards displayed directly under the hero slider section.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              if (showPromoCardForm) {
                resetPromoCardForm();
                setShowPromoCardForm(false);
              } else {
                resetPromoCardForm();
                setShowPromoCardForm(true);
              }
            }}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#003B73] px-4 py-2 text-xs font-bold text-white hover:bg-[#E84C0E] transition-colors"
          >
            {showPromoCardForm ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
            {showPromoCardForm ? 'Close Card Form' : 'Add Promo Card'}
          </button>
        </div>

        {showPromoCardForm && (
          <form
            onSubmit={handleSavePromoCard}
            className="mb-5 rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4 space-y-3"
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label className="mb-1 block text-[11px] font-bold text-slate-600">Badge Text</label>
                <input
                  type="text"
                  value={pcBadgeText}
                  onChange={(e) => setPcBadgeText(e.target.value)}
                  placeholder="e.g. MAKE THE UPGRADE"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#003B73]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold text-slate-600">Badge Color</label>
                <select
                  value={pcBadgeColor}
                  onChange={(e) => setPcBadgeColor(e.target.value as PromoCard['badgeColor'])}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold outline-none"
                >
                  <option value="blue">Blue</option>
                  <option value="red">Red</option>
                  <option value="green">Green</option>
                  <option value="orange">Brand Orange</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold text-slate-600">Card Background</label>
                <select
                  value={pcTheme}
                  onChange={(e) => setPcTheme(e.target.value as PromoCard['theme'])}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold outline-none"
                >
                  <option value="dark-navy">Dark Navy Gradient</option>
                  <option value="light-gray">Light Studio Gray</option>
                  <option value="soft-blue">Soft Sky Blue</option>
                  <option value="obsidian">Obsidian Black</option>
                  <option value="soft-orange">Soft Brand Orange</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold text-slate-600">Title *</label>
                <input
                  required
                  type="text"
                  value={pcTitle}
                  onChange={(e) => setPcTitle(e.target.value)}
                  placeholder="e.g. iPhone 17 Series"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#003B73]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold text-slate-600">Subtitle</label>
                <input
                  type="text"
                  value={pcSubtitle}
                  onChange={(e) => setPcSubtitle(e.target.value)}
                  placeholder="e.g. Up to 10% OFF"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#003B73]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold text-slate-600">Link URL</label>
                <input
                  type="text"
                  value={pcHref}
                  onChange={(e) => setPcHref(e.target.value)}
                  placeholder="/product/apple-iphone-17-pro"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#003B73]"
                />
              </div>
              <div className="sm:col-span-2 lg:col-span-3">
                <label className="mb-1 block text-[11px] font-bold text-slate-600">
                  Card Image (Recommended: 640 × 680 px or 800 × 800 px)
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  {pcImage && (
                    <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-white p-1">
                      <Image
                        src={pcImage}
                        alt="Card preview"
                        fill
                        sizes="44px"
                        className="object-contain p-1"
                      />
                    </div>
                  )}
                  <select
                    value={BANNER_IMAGE_PRESETS.some((p) => p.url === pcImage) ? pcImage : ''}
                    onChange={(e) => {
                      if (e.target.value) setPcImage(e.target.value);
                    }}
                    className="flex-1 min-w-[160px] rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none"
                  >
                    <option value="">Choose studio preset...</option>
                    {BANNER_IMAGE_PRESETS.map((img) => (
                      <option key={img.url} value={img.url}>
                        {img.label}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={pcImage.startsWith('data:') ? '' : pcImage}
                    onChange={(e) => setPcImage(e.target.value)}
                    placeholder="Or paste image URL (/images/...)"
                    className="flex-1 min-w-[160px] rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#003B73]"
                  />
                  <label className="inline-flex cursor-pointer items-center rounded-xl border border-dashed border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-[#003B73] transition-colors hover:border-[#E84C0E] hover:text-[#E84C0E]">
                    <span>Upload from Desktop</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePromoCardFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#E84C0E] px-5 py-2 text-xs font-bold text-white hover:bg-[#D04109]"
              >
                <Check className="h-3.5 w-3.5" />
                {editingPromoCardId ? 'Update Promo Card' : 'Add Promo Card'}
              </button>
            </div>
          </form>
        )}

        <div className="space-y-2.5">
          {(settings.promoCards || []).map((card, idx, arr) => (
            <div
              key={card.id}
              className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-[#F8FAFC] p-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#003B73] text-[11px] font-extrabold text-white">
                  {idx + 1}
                </span>
                <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-white p-1">
                  <Image
                    src={card.image}
                    alt={card.title}
                    fill
                    sizes="48px"
                    className="object-contain p-1"
                  />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-slate-900">
                    {card.title}{' '}
                    {card.badgeText && (
                      <span className="ml-1 rounded bg-slate-200 px-2 py-0.5 text-[10px] font-bold uppercase text-slate-700">
                        {card.badgeText}
                      </span>
                    )}
                  </p>
                  <p className="truncate text-xs text-slate-500">
                    {card.subtitle} · Theme: {card.theme} · Link: {card.href}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => movePromoCard(idx, -1)}
                  className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:border-[#003B73] disabled:opacity-30"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled={idx === arr.length - 1}
                  onClick={() => movePromoCard(idx, 1)}
                  className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:border-[#003B73] disabled:opacity-30"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => openEditPromoCard(card)}
                  className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:border-[#E84C0E] hover:text-[#E84C0E]"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => deletePromoCard(card.id)}
                  className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-400 hover:border-red-300 hover:text-red-500"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 2. HOT DEALS / OFFER SLOT */}
      <div className="space-y-3">
        <div className="rounded-2xl border border-[#EAECEF] bg-white p-5">
          <div className="mb-3 flex items-center gap-2">
            <Flame className="h-4 w-4 text-[#E84C0E]" />
            <h3 className="text-base font-extrabold text-[#003B73]">Offer Slot Headline Text</h3>
          </div>
          <input
            type="text"
            value={settings.hotDealBadgeText}
            onChange={(e) => setSettings({ ...settings, hotDealBadgeText: e.target.value })}
            placeholder="e.g. Only today, 25% discount"
            className="w-full max-w-md rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2 text-sm font-semibold outline-none focus:border-[#003B73] focus:bg-white"
          />
        </div>

        {renderOrderedProductManager(
          'Offer Slot Products (Hot Deals Card)',
          'Choose which product(s) appear in the right-hand Hot Deals offer slot and their rotation order.',
          'hotDealProductIds',
          selectedOfferAdd,
          setSelectedOfferAdd
        )}
      </div>

      {/* 3. SHOWCASE SECTIONS ORDERING */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {renderOrderedProductManager(
          'Bestsellers Showcase Products & Order',
          'Pick products and arrange the exact order they appear in "Bestsellers in Category".',
          'bestsellerProductIds',
          selectedBestsellerAdd,
          setSelectedBestsellerAdd
        )}
        {renderOrderedProductManager(
          'Flash Sales Showcase Products & Order',
          'Pick products and arrange the exact order they appear in "Flash Sales & Special Offers".',
          'flashSaleProductIds',
          selectedFlashAdd,
          setSelectedFlashAdd
        )}
      </div>

      {/* 4. PROMO BANNER UNDER BESTSELLERS */}
      <div className="rounded-2xl border border-[#EAECEF] bg-white p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <ImageIcon className="h-4 w-4 text-[#E84C0E]" />
            <div>
              <h3 className="text-base font-extrabold text-[#003B73]">
                Banner Under &ldquo;Bestsellers in Category&rdquo;
              </h3>
              <p className="text-xs text-slate-500">
                Choose the banner artwork, text, link, and color theme displayed directly below Bestsellers.
              </p>
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-800 cursor-pointer">
            <input
              type="checkbox"
              checked={settings.promoBanner.enabled}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  promoBanner: { ...settings.promoBanner, enabled: e.target.checked },
                })
              }
              className="h-4 w-4 accent-[#E84C0E]"
            />
            Show Banner on Homepage
          </label>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Eyebrow Tag</label>
            <input
              type="text"
              value={settings.promoBanner.eyebrow}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  promoBanner: { ...settings.promoBanner, eyebrow: e.target.value },
                })
              }
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-[#003B73]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Banner Title</label>
            <input
              type="text"
              value={settings.promoBanner.title}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  promoBanner: { ...settings.promoBanner, title: e.target.value },
                })
              }
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-[#003B73]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Color Theme</label>
            <select
              value={settings.promoBanner.theme}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  promoBanner: {
                    ...settings.promoBanner,
                    theme: e.target.value as 'navy' | 'orange' | 'light',
                  },
                })
              }
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold outline-none focus:border-[#003B73]"
            >
              <option value="navy">Deep Brand Navy (#003B73)</option>
              <option value="orange">Vibrant Brand Orange (#E84C0E)</option>
              <option value="light">Clean Studio Light (#F6F7F9)</option>
            </select>
          </div>
          <div className="md:col-span-2 lg:col-span-3">
            <label className="mb-1 block text-xs font-bold text-slate-700">Banner Subtitle</label>
            <input
              type="text"
              value={settings.promoBanner.subtitle}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  promoBanner: { ...settings.promoBanner, subtitle: e.target.value },
                })
              }
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-[#003B73]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">CTA Button Text</label>
            <input
              type="text"
              value={settings.promoBanner.ctaText}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  promoBanner: { ...settings.promoBanner, ctaText: e.target.value },
                })
              }
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-[#003B73]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">CTA Link</label>
            <input
              type="text"
              value={settings.promoBanner.ctaHref}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  promoBanner: { ...settings.promoBanner, ctaHref: e.target.value },
                })
              }
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-[#003B73]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Banner Image</label>
            <div className="flex gap-1.5">
              <select
                value={
                  BANNER_IMAGE_PRESETS.some((p) => p.url === settings.promoBanner.image)
                    ? settings.promoBanner.image
                    : ''
                }
                onChange={(e) => {
                  if (e.target.value) {
                    setSettings({
                      ...settings,
                      promoBanner: { ...settings.promoBanner, image: e.target.value },
                    });
                  }
                }}
                className="w-1/2 rounded-xl border border-slate-200 px-2 py-2 text-[11px] outline-none"
              >
                <option value="">Presets...</option>
                {BANNER_IMAGE_PRESETS.map((img) => (
                  <option key={img.url} value={img.url}>
                    {img.label}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={settings.promoBanner.image.startsWith('data:') ? '' : settings.promoBanner.image}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    promoBanner: { ...settings.promoBanner, image: e.target.value },
                  })
                }
                placeholder="/images/..."
                className="w-1/2 rounded-xl border border-slate-200 px-2.5 py-2 text-xs outline-none focus:border-[#003B73]"
              />
            </div>
            <label className="mt-1.5 inline-flex cursor-pointer items-center rounded-lg border border-dashed border-slate-300 bg-white px-2.5 py-1 text-[11px] font-bold text-[#003B73] hover:border-[#E84C0E] hover:text-[#E84C0E]">
              <span>Upload Banner from Desktop</span>
              <input
                type="file"
                accept="image/*"
                onChange={handlePromoBannerFileUpload}
                className="hidden"
              />
            </label>
          </div>
        </div>

        {/* Live Mini Preview */}
        <div className="mt-5">
          <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Live Banner Preview
          </p>
          <div
            className={`flex flex-col items-center justify-between gap-6 overflow-hidden rounded-2xl p-6 sm:flex-row ${
              settings.promoBanner.theme === 'orange'
                ? 'bg-gradient-to-r from-[#E84C0E] to-[#F46B2B] text-white'
                : settings.promoBanner.theme === 'light'
                ? 'border border-[#EAECEF] bg-[#F6F7F9] text-slate-900'
                : 'bg-gradient-to-r from-[#002855] via-[#003B73] to-[#00549E] text-white'
            }`}
          >
            <div className="max-w-lg">
              <h4 className="text-xl font-extrabold">{settings.promoBanner.title}</h4>
              <p
                className={`mt-1 text-xs ${
                  settings.promoBanner.theme === 'light' ? 'text-slate-600' : 'text-white/80'
                }`}
              >
                {settings.promoBanner.subtitle}
              </p>
            </div>
            <div className="relative h-24 w-40 shrink-0 overflow-hidden rounded-xl bg-white/95 p-2 shadow-sm">
              <Image
                src={settings.promoBanner.image}
                alt={settings.promoBanner.title}
                fill
                sizes="160px"
                className="object-contain p-2"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
