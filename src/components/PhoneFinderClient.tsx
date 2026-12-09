'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Bell, ExternalLink, RotateCcw } from 'lucide-react';
import {
  DEFAULT_FINDER_STATE,
  FinderPhone,
  FinderState,
  MainUse,
  MustHave,
  buildWhyLine,
  formatKsh,
  getBudgetBand,
  pickPhones,
} from '@/lib/phone-finder';
import { useStore } from '@/context/StoreContext';
import { WhatsAppIcon } from './WhatsAppIcon';

interface PhoneFinderClientProps {
  phones: FinderPhone[];
}

const STORAGE_KEY = 'mdFinder';
const KENYAN_PHONE_RE = /^(\+?254|0)[17]\d{8}$/;

const USE_OPTIONS: Array<{ key: MainUse; label: string }> = [
  { key: 'social', label: 'Social & photos' },
  { key: 'gaming', label: 'Gaming' },
  { key: 'business', label: 'Business & calls' },
  { key: 'parent', label: 'Simple phone for a parent' },
  { key: 'student', label: 'Student' },
];

const MUST_OPTIONS: Array<{ key: MustHave; label: string }> = [
  { key: 'batt', label: 'Big battery' },
  { key: 'g5', label: '5G' },
  { key: 'stor', label: '128GB+ storage' },
  { key: 'selfie', label: 'Good selfie camera' },
];

declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown>>;
    gtag?: (...args: unknown[]) => void;
  }
}

function formatLocalSvSe(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(
    d.getMinutes()
  )}:${pad(d.getSeconds())}`;
}

export function PhoneFinderClient({ phones }: PhoneFinderClientProps) {
  const router = useRouter();
  const { addToCart } = useStore();

  const [state, setState] = useState<FinderState>(DEFAULT_FINDER_STATE);
  const [hydrated, setHydrated] = useState(false);

  // Price-drop alert state
  const [alertPhone, setAlertPhone] = useState('');
  const [alertStatus, setAlertStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [alertMsg, setAlertMsg] = useState('');

  const availableBrands = useMemo(() => {
    return Array.from(new Set(phones.map((p) => p.b))).sort((a, b) => a.localeCompare(b));
  }, [phones]);

  // Restore saved state from localStorage key "mdFinder" asynchronously on mount
  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<FinderState>;
          const bud =
            typeof parsed.bud === 'number' && parsed.bud >= 8000 && parsed.bud <= 90000
              ? parsed.bud
              : DEFAULT_FINDER_STATE.bud;
          const use: MainUse = USE_OPTIONS.some((u) => u.key === parsed.use)
            ? (parsed.use as MainUse)
            : DEFAULT_FINDER_STATE.use;
          const must: MustHave[] = Array.isArray(parsed.must)
            ? parsed.must.filter((k): k is MustHave => MUST_OPTIONS.some((m) => m.key === k))
            : [];
          const brands: string[] = Array.isArray(parsed.brands)
            ? parsed.brands.filter((b) => typeof b === 'string' && availableBrands.includes(b))
            : [];
          setState({ bud, use, must, brands });
        }
      } catch {
        // Tolerate missing or blocked storage
      }
      setHydrated(true);
    }, 0);
    return () => clearTimeout(timer);
  }, [availableBrands]);

  // Persist inputs in localStorage key "mdFinder"
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage errors
    }
  }, [state, hydrated]);

  // Instant client-side scoring & picking
  const result = useMemo(() => pickPhones(phones, state), [phones, state]);
  const topCards = useMemo(() => result.out.slice(0, 3), [result.out]);
  const cheapestPrice = useMemo(
    () => (phones.length > 0 ? Math.min(...phones.map((p) => p.p)) : 0),
    [phones]
  );

  // Debounced analytics event (500ms)
  const analyticsTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (!hydrated) return;
    if (analyticsTimer.current) clearTimeout(analyticsTimer.current);

    analyticsTimer.current = setTimeout(() => {
      const payload = {
        event: 'phone_finder_search',
        budget_kes: state.bud,
        budget_band: getBudgetBand(state.bud),
        main_use: state.use,
        must_haves: state.must,
        brands: state.brands.length > 0 ? state.brands : ['Any'],
        brand_ranking:
          result.mode === 'brand' ? result.out.map((entry) => entry[0].b) : null,
        in_budget_count: result.count,
        relaxed: Boolean(result.relax),
        picks: topCards.map((entry) => `${entry[0].b} ${entry[0].m}`),
        ts: formatLocalSvSe(new Date()),
      };

      try {
        if (typeof window !== 'undefined') {
          window.dataLayer = window.dataLayer || [];
          window.dataLayer.push(payload);
          if (typeof window.gtag === 'function') {
            window.gtag('event', 'phone_finder_search', payload);
          }
        }
      } catch {
        // Never break UX on analytics failure
      }
    }, 500);

    return () => {
      if (analyticsTimer.current) clearTimeout(analyticsTimer.current);
    };
  }, [state, result, topCards, hydrated]);

  const toggleMust = (key: MustHave) => {
    setState((prev) => ({
      ...prev,
      must: prev.must.includes(key)
        ? prev.must.filter((k) => k !== key)
        : [...prev.must, key],
    }));
  };

  const toggleBrand = (brand: string) => {
    setState((prev) => ({
      ...prev,
      brands: prev.brands.includes(brand)
        ? prev.brands.filter((b) => b !== brand)
        : [...prev.brands, brand],
    }));
  };

  const selectAnyBrand = () => {
    setState((prev) => ({ ...prev, brands: [] }));
  };

  const handleStartOver = () => {
    setState(DEFAULT_FINDER_STATE);
    setAlertStatus('idle');
    setAlertMsg('');
  };

  const handleBuyPhone = (phone: FinderPhone) => {
    if (phone.product) {
      const inStockVar =
        phone.product.variations.find((v) => v.stock > 0) || phone.product.variations[0];
      if (inStockVar) {
        addToCart(phone.product, inStockVar, 1);
        router.push('/checkout');
        return;
      }
    }
    router.push(phone.url);
  };

  const handleAlertSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = alertPhone.replace(/\s+/g, '');
    if (!KENYAN_PHONE_RE.test(cleaned)) {
      setAlertStatus('error');
      setAlertMsg('Please enter a valid Kenyan number, e.g. 0712 345 678.');
      return;
    }

    setAlertStatus('submitting');
    setAlertMsg('');
    try {
      const res = await fetch('/api/price-alerts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: cleaned,
          budget: state.bud,
          use: state.use,
          must: state.must,
          brands: state.brands,
          picks: topCards.map((entry) => `${entry[0].b} ${entry[0].m}`),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAlertStatus('error');
        setAlertMsg(data.error || 'Please enter a valid Kenyan number, e.g. 0712 345 678.');
        return;
      }
      setAlertStatus('success');
      setAlertMsg("You're on the list.");
      setAlertPhone('');
    } catch {
      setAlertStatus('error');
      setAlertMsg('Could not save your alert right now. Please try again.');
    }
  };

  // Build Summary Line (Section 7)
  const summaryText = useMemo(() => {
    if (result.out.length === 0) return '';
    if (result.mode === 'brand') {
      const rankingStr = result.out
        .map(([phone]) => `${phone.b} ${phone.sc_}%`)
        .join(' › ');
      const missStr =
        result.miss.length > 0
          ? ` No ${result.miss.join(' or ')} phone under ${formatKsh(state.bud)}.`
          : '';
      const relaxStr = result.relax ? ` ${result.relax}` : '';
      return `Your brands, best to least recommended: ${rankingStr}.${relaxStr}${missStr}`;
    }
    const plural = result.count === 1 ? 'phone fits' : 'phones fit';
    const relaxStr = result.relax ? ` ${result.relax}` : '';
    return `${result.count} ${plural} your budget. Here are your top picks.${relaxStr}`;
  }, [result, state.bud]);

  // Share on WhatsApp URL (Section 7)
  const whatsappShareUrl = useMemo(() => {
    const picksList = topCards
      .map(([x]) => `${x.b} ${x.m} (${formatKsh(x.p)})`)
      .join(', ');
    const text = `Mobidirect Phone Finder picked these for me, budget ${formatKsh(state.bud)}: ${picksList}. Try it: https://www.mobidirect.co.ke/phone-finder`;
    return `https://wa.me/?text=${encodeURIComponent(text)}`;
  }, [topCards, state.bud]);

  return (
    <div className="md-finder w-full overflow-x-hidden bg-white py-8 text-slate-900">
      <div className="mx-auto max-w-[1380px] px-4 sm:px-6">
        {/* Clean Page Header (matching Storefront style, no eyebrow pill label) */}
        <div className="mb-8 flex flex-col justify-between gap-3 border-b border-[#EAECEF] pb-6 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              <span className="text-[#E84C0E]">Phone</span> Finder
            </h1>
            <p className="mt-1.5 text-sm text-slate-500">
              Answer 4 quick questions and we&apos;ll match you with the best in-stock phones for your budget.
            </p>
          </div>
          <button
            type="button"
            onClick={handleStartOver}
            className="inline-flex min-h-[44px] items-center gap-1.5 self-start rounded-full border border-[#EAECEF] bg-[#F6F7F9] px-4 text-xs font-bold text-[#003B73] transition-colors hover:border-[#E84C0E] hover:text-[#E84C0E] sm:self-auto"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Start over
          </button>
        </div>

        {/* Main 2-Column Layout: 380px Questions Left, Results Right; Stack < 900px */}
        <div className="grid grid-cols-1 gap-6 min-[900px]:grid-cols-[380px_minmax(0,1fr)] items-start">
          {/* LEFT: 4 QUESTIONS PANEL */}
          <section
            aria-label="Phone Finder Questions"
            className="rounded-2xl border border-[#EAECEF] bg-[#F6F7F9] p-5 sm:p-6 space-y-6"
          >
            {/* Q1: Budget */}
            <div>
              <div className="mb-2.5 flex items-baseline justify-between gap-2">
                <label htmlFor="pf-budget" className="text-sm font-extrabold text-slate-900">
                  1. What&apos;s your budget?
                </label>
                <span className="text-lg font-extrabold text-[#E84C0E]">
                  {formatKsh(state.bud)}
                </span>
              </div>
              <input
                id="pf-budget"
                type="range"
                min={8000}
                max={90000}
                step={500}
                value={state.bud}
                onChange={(e) =>
                  setState((prev) => ({ ...prev, bud: Number(e.target.value) }))
                }
                className="h-2 w-full cursor-pointer appearance-none rounded-full bg-slate-200 accent-[#E84C0E]"
              />
              <div className="mt-2 flex justify-between text-[11px] font-semibold text-slate-500">
                <span>8K</span>
                <span>30K</span>
                <span>60K</span>
                <span>90K</span>
              </div>
            </div>

            {/* Q2: Main Use (Single-select) */}
            <div>
              <p className="mb-2.5 text-sm font-extrabold text-slate-900">
                2. What will you use it for most?
              </p>
              <div className="flex flex-wrap gap-2">
                {USE_OPTIONS.map((opt) => {
                  const pressed = state.use === opt.key;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      aria-pressed={pressed}
                      onClick={() => setState((prev) => ({ ...prev, use: opt.key }))}
                      className={`min-h-[44px] rounded-full border px-4 py-2 text-xs font-bold transition-all ${
                        pressed
                          ? 'border-[#003B73] bg-[#003B73] text-white shadow-xs'
                          : 'border-[#EAECEF] bg-white text-slate-700 hover:border-[#E84C0E] hover:text-[#E84C0E]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Q3: Must-haves (Multi-select) */}
            <div>
              <p className="mb-2.5 text-sm font-extrabold text-slate-900">
                3. Any must-haves?
              </p>
              <div className="flex flex-wrap gap-2">
                {MUST_OPTIONS.map((opt) => {
                  const pressed = state.must.includes(opt.key);
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      aria-pressed={pressed}
                      onClick={() => toggleMust(opt.key)}
                      className={`min-h-[44px] rounded-full border px-4 py-2 text-xs font-bold transition-all ${
                        pressed
                          ? 'border-[#E84C0E] bg-[#E84C0E] text-white shadow-xs'
                          : 'border-[#EAECEF] bg-white text-slate-700 hover:border-[#E84C0E] hover:text-[#E84C0E]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Q4: Preferred Brands (Multi-select + Any) */}
            <div>
              <p className="mb-2.5 text-sm font-extrabold text-slate-900">
                4. Preferred brands?
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  aria-pressed={state.brands.length === 0}
                  onClick={selectAnyBrand}
                  className={`min-h-[44px] rounded-full border px-4 py-2 text-xs font-bold transition-all ${
                    state.brands.length === 0
                      ? 'border-[#003B73] bg-[#003B73] text-white shadow-xs'
                      : 'border-[#EAECEF] bg-white text-slate-700 hover:border-[#E84C0E] hover:text-[#E84C0E]'
                  }`}
                >
                  Any
                </button>
                {availableBrands.map((brand) => {
                  const pressed = state.brands.includes(brand);
                  return (
                    <button
                      key={brand}
                      type="button"
                      aria-pressed={pressed}
                      onClick={() => toggleBrand(brand)}
                      className={`min-h-[44px] rounded-full border px-4 py-2 text-xs font-bold transition-all ${
                        pressed
                          ? 'border-[#003B73] bg-[#003B73] text-white shadow-xs'
                          : 'border-[#EAECEF] bg-white text-slate-700 hover:border-[#E84C0E] hover:text-[#E84C0E]'
                      }`}
                    >
                      {brand}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* RIGHT: RESULTS REGION */}
          <section aria-live="polite" className="space-y-6 min-w-0">
            {/* Empty State */}
            {topCards.length === 0 ? (
              <div className="rounded-2xl border border-[#EAECEF] bg-[#F6F7F9] p-10 text-center">
                <h2 className="text-xl font-extrabold text-slate-900">
                  Nothing under {formatKsh(state.bud)} yet
                </h2>
                <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
                  {result.mode === 'brand'
                    ? `None of ${state.brands.join(', ')} has a phone in this budget. Move the slider up, add a brand or choose Any.`
                    : `Our cheapest phone is ${formatKsh(cheapestPrice)}. Move the slider up or try MobiPlan monthly payments.`}
                </p>
              </div>
            ) : (
              <>
                {/* Summary Line */}
                <p className="text-sm font-semibold leading-relaxed text-slate-600">
                  {summaryText}
                </p>

                {/* Cards: 3-up above 1100px, 1-column with image on left below 1100px */}
                <div className="grid grid-cols-1 gap-4 min-[1100px]:grid-cols-3">
                  {topCards.map((entry, idx) => {
                    const phone = entry[0];
                    const kind = entry[1];
                    const rankIdx = kind === 'rank' ? entry[2] : idx;
                    const isRelaxedFlag = kind === 'rank' ? entry[3] : Boolean(result.relax);
                    const isTopHighlight = idx === 0;

                    let tagLabel = '';
                    if (kind === 'best') tagLabel = `Best for you · ${phone.sc_}% match`;
                    else if (kind === 'value') tagLabel = `Best value · ${phone.sc_}% match`;
                    else if (kind === 'stretch') tagLabel = `Stretch pick · ${phone.sc_}% match`;
                    else
                      tagLabel =
                        rankIdx === 0
                          ? `#1 Recommended · ${phone.sc_}% match`
                          : `#${rankIdx + 1} recommended · ${phone.sc_}% match`;

                    const stretchDiff = kind === 'stretch' ? phone.p - state.bud : 0;
                    const valueSavings =
                      kind === 'value' && state.bud - phone.p >= 1000
                        ? state.bud - phone.p
                        : 0;

                    const whyText = buildWhyLine(
                      phone,
                      kind,
                      rankIdx,
                      state.use,
                      isRelaxedFlag
                    );

                    return (
                      <article
                        key={`${phone.id}-${idx}`}
                        className={`flex flex-row gap-4 rounded-2xl border bg-white p-4 transition-all min-[1100px]:flex-col ${
                          isTopHighlight
                            ? 'border-2 border-[#E84C0E]'
                            : 'border-[#EAECEF] hover:border-[#003B73]/30'
                        }`}
                      >
                        {/* Product Image */}
                        <Link
                          href={phone.url}
                          className="relative flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white p-2 min-[1100px]:h-44 min-[1100px]:w-full"
                        >
                          <Image
                            src={phone.image}
                            alt={`${phone.b} ${phone.m}`}
                            fill
                            sizes="(max-width: 1100px) 112px, 280px"
                            className="object-contain p-2 transition-transform duration-300 hover:scale-105"
                          />
                        </Link>

                        {/* Details */}
                        <div className="flex flex-1 flex-col min-w-0">
                          <span
                            className={`inline-flex w-fit items-center rounded-full px-2.5 py-1 text-[11px] font-bold ${
                              isTopHighlight
                                ? 'bg-[#E84C0E] text-white'
                                : 'bg-[#EEF5FC] text-[#003B73]'
                            }`}
                          >
                            {tagLabel}
                          </span>

                          <p className="mt-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                            {phone.b}
                          </p>
                          <Link
                            href={phone.url}
                            className="text-base font-extrabold leading-snug text-slate-900 transition-colors hover:text-[#E84C0E]"
                          >
                            {phone.m}
                          </Link>

                          <div className="mt-1.5 flex flex-wrap items-baseline gap-2">
                            <span className="text-lg font-extrabold text-[#003B73]">
                              {formatKsh(phone.p)}
                            </span>
                            {stretchDiff > 0 && (
                              <span className="text-xs font-bold text-[#E84C0E]">
                                +{formatKsh(stretchDiff)}
                              </span>
                            )}
                            {valueSavings > 0 && (
                              <span className="text-xs font-bold text-emerald-600">
                                saves {formatKsh(valueSavings)}
                              </span>
                            )}
                          </div>

                          {/* Spec Chips */}
                          <div className="mt-2.5 flex flex-wrap gap-1.5">
                            {[
                              `${phone.r}GB RAM`,
                              `${phone.s}GB`,
                              `${phone.bt}mAh`,
                              `${phone.c}MP`,
                              ...(phone.g ? ['5G'] : []),
                            ].map((spec) => (
                              <span
                                key={spec}
                                className="rounded-md bg-[#F6F7F9] px-2 py-0.5 text-[11px] font-semibold text-slate-600"
                              >
                                {spec}
                              </span>
                            ))}
                          </div>

                          {/* Why Line */}
                          <p className="mt-3 text-xs leading-relaxed text-slate-500">
                            {whyText}
                          </p>

                          {/* Buy Now Button */}
                          <div className="mt-auto pt-4">
                            <button
                              type="button"
                              onClick={() => handleBuyPhone(phone)}
                              className="flex min-h-[44px] w-full items-center justify-center rounded-full bg-[#E84C0E] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-[#D04109]"
                            >
                              Buy now · pay with M-Pesa
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </>
            )}

            {/* EXTRA BLOCKS UNDER THE CARDS */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {/* 1. Price-Drop Alert */}
              <div className="rounded-2xl border border-[#EAECEF] bg-[#F6F7F9] p-5">
                <div className="flex items-center gap-2">
                  <Bell className="h-4 w-4 text-[#E84C0E]" />
                  <h3 className="text-sm font-extrabold text-slate-900">Get a price-drop alert</h3>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  We&apos;ll message you on WhatsApp if any of these phones drop in price.
                </p>
                <form onSubmit={handleAlertSubmit} className="mt-3 flex flex-col gap-2 sm:flex-row">
                  <input
                    type="tel"
                    value={alertPhone}
                    onChange={(e) => setAlertPhone(e.target.value)}
                    placeholder="0712 345 678"
                    aria-label="Kenyan phone number"
                    className="min-h-[44px] flex-1 rounded-full border border-[#EAECEF] bg-white px-4 py-2 text-sm text-slate-900 outline-none focus:border-[#003B73]"
                  />
                  <button
                    type="submit"
                    disabled={alertStatus === 'submitting'}
                    className="min-h-[44px] rounded-full bg-[#003B73] px-5 py-2 text-xs font-bold text-white transition-colors hover:bg-[#E84C0E] disabled:opacity-60"
                  >
                    {alertStatus === 'submitting' ? 'Saving...' : 'Notify me'}
                  </button>
                </form>
                {alertMsg && (
                  <p
                    className={`mt-2 text-xs font-bold ${
                      alertStatus === 'success' ? 'text-emerald-600' : 'text-red-500'
                    }`}
                  >
                    {alertMsg}
                  </p>
                )}
              </div>

              {/* 2. MobiPlan Box + 3. Share on WhatsApp */}
              <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#EAECEF] bg-[#F6F7F9] p-5">
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900">Rather pay monthly?</h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-500">
                    Spread the cost through your SACCO or employer, with no upfront cash, on MobiPlan.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <a
                    href="https://mobiplan.co.ke"
                    target="_blank"
                    rel="noopener"
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[#003B73] px-5 py-2 text-xs font-bold text-white transition-colors hover:bg-[#E84C0E]"
                  >
                    Visit MobiPlan
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>

                  {topCards.length > 0 && (
                    <a
                      href={whatsappShareUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[#25D366] px-5 py-2 text-xs font-bold text-white transition-colors hover:bg-[#1EB858]"
                    >
                      <WhatsAppIcon className="h-4 w-4" />
                      Share on WhatsApp
                    </a>
                  )}
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
