import type { Product } from './types';

export type MainUse = 'social' | 'gaming' | 'business' | 'parent' | 'student';
export type MustHave = 'batt' | 'g5' | 'stor' | 'selfie';

export interface FinderPhone {
  id: string;
  slug: string;
  b: string; // Brand
  m: string; // Model
  p: number; // Cash price KSh
  r: number; // RAM GB
  s: number; // Storage GB
  bt: number; // Battery mAh
  c: number; // Main camera MP
  sf: number; // Selfie camera MP
  g: 0 | 1; // 5G
  sc: number; // Screen inches
  pf: number; // Performance tier 1-10
  image: string;
  url: string;
  product?: Product;
  sc_?: number;
}

export interface FinderState {
  bud: number;
  use: MainUse;
  must: MustHave[];
  brands: string[];
}

export interface Ranges {
  c: [number, number];
  sf: [number, number];
  s: [number, number];
  bt: [number, number];
  pf: [number, number];
  r: [number, number];
  sc: [number, number];
  p: [number, number];
}

export type PickEntry =
  | [FinderPhone & { sc_: number }, 'best' | 'value' | 'stretch']
  | [FinderPhone & { sc_: number }, 'rank', number, boolean];

export interface PickResult {
  out: PickEntry[];
  relax: string;
  count: number;
  mode: 'any' | 'brand';
  miss: string[];
}

export const DEFAULT_FINDER_STATE: FinderState = {
  bud: 25000,
  use: 'social',
  must: [],
  brands: [],
};

export const USES: Record<MainUse, Record<string, number>> = {
  social: { cam: 0.35, selfie: 0.25, stor: 0.2, batt: 0.1, perf: 0.1 },
  gaming: { perf: 0.45, ram: 0.25, batt: 0.2, screen: 0.1 },
  business: { batt: 0.3, perf: 0.25, stor: 0.2, g5: 0.15, cam: 0.1 },
  parent: { batt: 0.4, value: 0.35, screen: 0.25 },
  student: { batt: 0.3, stor: 0.25, value: 0.25, cam: 0.2 },
};

export const MUST: Record<MustHave, (x: FinderPhone) => boolean> = {
  batt: (x) => x.bt >= 5500,
  g5: (x) => Boolean(x.g),
  stor: (x) => x.s >= 128,
  selfie: (x) => x.sf >= 16,
};

export const nz = (v: number, a: number, b: number): number => (b > a ? (v - a) / (b - a) : 0);
export const clamp = (v: number): number => Math.min(1, Math.max(0, v));

export function computeRanges(phones: FinderPhone[]): Ranges {
  if (phones.length === 0) {
    return {
      c: [1, 1],
      sf: [1, 1],
      s: [64, 256],
      bt: [4000, 6000],
      pf: [1, 10],
      r: [4, 12],
      sc: [6, 7],
      p: [8000, 90000],
    };
  }
  const mm = (fn: (x: FinderPhone) => number): [number, number] => {
    let min = Infinity;
    let max = -Infinity;
    for (const x of phones) {
      const val = fn(x);
      if (val < min) min = val;
      if (val > max) max = val;
    }
    return [min, max];
  };
  return {
    c: mm((x) => x.c),
    sf: mm((x) => x.sf),
    s: mm((x) => x.s),
    bt: mm((x) => x.bt),
    pf: mm((x) => x.pf),
    r: mm((x) => x.r),
    sc: mm((x) => x.sc),
    p: mm((x) => x.p),
  };
}

export function feat(x: FinderPhone, R: Ranges): Record<string, number> {
  return {
    cam:
      0.5 * nz(Math.log(Math.max(1, x.c)), Math.log(Math.max(1, R.c[0])), Math.log(Math.max(1, R.c[1]))) +
      0.5 * nz(x.pf, R.pf[0], R.pf[1]),
    selfie: nz(x.sf, R.sf[0], R.sf[1]),
    stor: nz(Math.log2(Math.max(1, x.s)), 6, 8),
    batt: nz(x.bt, R.bt[0], R.bt[1]),
    perf: nz(x.pf, R.pf[0], R.pf[1]),
    ram: nz(x.r, R.r[0], R.r[1]),
    screen: nz(x.sc, R.sc[0], R.sc[1]),
    g5: x.g,
    value: 1 - nz(x.p, R.p[0], R.p[1]),
  };
}

export function scorePhone(x: FinderPhone, use: MainUse, R: Ranges): number {
  const f = feat(x, R);
  const w = USES[use];
  let t = 0;
  for (const k in w) {
    t += w[k] * clamp(f[k]);
  }
  return Math.round(t * 100);
}

// Exact port of Section 5 reference implementation
export function pickPhones(P: FinderPhone[], st: FinderState): PickResult {
  const R = computeRanges(P);
  const list = P.map((item) => ({ ...item, sc_: 0 }));
  if (st.brands.length) return pickBrands(list, st, R);

  const ok = (x: FinderPhone) => st.must.map((k) => MUST[k]).every((f) => f(x));
  let pool = list.filter(ok);
  let relax = '';
  if (!pool.some((x) => x.p <= st.bud) && st.must.length) {
    pool = list.slice();
    relax = 'Nothing in budget has all your must-haves, so we relaxed them.';
  }
  pool.forEach((x) => {
    x.sc_ = scorePhone(x, st.use, R);
  });
  const inb = pool.filter((x) => x.p <= st.bud).sort((a, b) => b.sc_ - a.sc_);
  const out: PickEntry[] = [];
  if (inb.length) {
    const best = inb[0];
    out.push([best, 'best']);
    const v = inb
      .filter((x) => x !== best)
      .map((x) => [x, x.sc_ - 40 * (x.p / st.bud)] as const)
      .sort((a, b) => b[1] - a[1])[0];
    if (v) out.push([v[0], 'value']);
    const s = pool
      .filter((x) => x.p > st.bud && x.p <= st.bud * 1.2 && x.sc_ > best.sc_)
      .sort((a, b) => b.sc_ - a.sc_)[0];
    if (s) out.push([s, 'stretch']);
    else {
      const n = inb.filter((x) => !out.some((o) => o[0] === x))[0];
      if (n) out.push([n, 'value']);
    }
  }
  return {
    out,
    relax,
    count: pool.filter((x) => x.p <= st.bud).length,
    mode: 'any',
    miss: [],
  };
}

function pickBrands(
  P: Array<FinderPhone & { sc_: number }>,
  st: FinderState,
  R: Ranges
): PickResult {
  const ok = (x: FinderPhone) => st.must.map((k) => MUST[k]).every((f) => f(x));
  const rows: Array<[FinderPhone & { sc_: number }, boolean]> = [];
  const miss: string[] = [];
  for (const b of st.brands) {
    const c = P.filter((x) => x.b === b && x.p <= st.bud);
    c.forEach((x) => {
      x.sc_ = scorePhone(x, st.use, R);
    });
    let r = c.filter(ok);
    let rel = false;
    if (!r.length && c.length) {
      r = c;
      rel = true;
    }
    if (!r.length) {
      miss.push(b);
      continue;
    }
    r.sort((a, b2) => b2.sc_ - a.sc_ || a.p - b2.p);
    rows.push([r[0], rel]);
  }
  rows.sort((a, b) => b[0].sc_ - a[0].sc_ || a[0].p - b[0].p);
  const nrel = rows.filter((r) => r[1]).length;
  return {
    out: rows.map(([x, rel], i) => [x, 'rank', i, rel]),
    relax: nrel
      ? `${nrel === rows.length ? 'None' : 'Some'} of your brands have nothing in budget with all your must-haves, so those picks are their closest match.`
      : '',
    count: rows.length,
    mode: 'brand',
    miss,
  };
}

export function formatKsh(amount: number): string {
  return `KSh ${Math.round(amount).toLocaleString('en-KE')}`;
}

export function getBudgetBand(bud: number): '<15K' | '15-30K' | '30-50K' | '50K+' {
  if (bud < 15000) return '<15K';
  if (bud < 30000) return '15-30K';
  if (bud < 50000) return '30-50K';
  return '50K+';
}

export function buildWhyLine(
  phone: FinderPhone,
  tag: 'best' | 'value' | 'stretch' | 'rank',
  rankIdx: number,
  use: MainUse,
  relaxed: boolean
): string {
  let lead = '';
  if (tag === 'best') lead = 'Highest match for how you use your phone';
  else if (tag === 'value') lead = 'Most phone for your money';
  else if (tag === 'stretch') lead = 'Worth stretching for';
  else if (tag === 'rank') {
    lead =
      rankIdx === 0
        ? `Best ${phone.b} for you, and your strongest brand option`
        : `Best ${phone.b} in your budget, ranked #${rankIdx + 1}`;
  }

  const reasons: string[] = [];
  if (use === 'gaming' || phone.pf >= 6) {
    reasons.push(`performance tier ${phone.pf}/10`);
  }
  if (phone.bt >= 5500) {
    reasons.push(`${phone.bt.toLocaleString('en-KE')}mAh battery`);
  }
  if (use === 'social' && phone.c >= 50) {
    reasons.push(`${phone.c}MP main camera`);
  }
  if (use === 'social' && phone.sf >= 16) {
    reasons.push(`${phone.sf}MP selfie camera`);
  }
  if (phone.s >= 256) {
    reasons.push(`${phone.s}GB storage`);
  }
  if (phone.g === 1) {
    reasons.push('5G ready');
  }

  const topReasons = reasons.slice(0, 3);
  const detail = topReasons.length > 0 ? topReasons.join(', ') : 'reliable everyday specs';
  const base = `${lead} — ${detail}.`;
  return relaxed ? `${base} Doesn't meet all your must-haves.` : base;
}

function parseFirstNumber(text: string | undefined, fallback: number): number {
  if (!text) return fallback;
  const match = text.replace(/,/g, '').match(/(\d+(?:\.\d+)?)/);
  return match ? Number(match[1]) : fallback;
}

function parseStorageGb(storage: string | undefined): number {
  if (!storage) return 128;
  const upper = storage.toUpperCase();
  const num = parseFirstNumber(upper, 128);
  if (upper.includes('TB')) return num * 1024;
  return num;
}

/**
 * Maps live in-stock store products into FinderPhone records.
 * Excludes out-of-stock products and non-phone accessories.
 * Defaults missing performanceTier to 3 with a console warning (per Spec Section 11).
 */
export function mapProductsToFinderPhones(products: Product[]): FinderPhone[] {
  const result: FinderPhone[] = [];

  for (const prod of products) {
    if (prod.category === 'accessories') continue;

    // Only include variations that are in stock
    const inStockVars = prod.variations.filter((v) => v.stock > 0);
    if (inStockVars.length === 0) continue;

    // Pick lowest active cash price variation among in-stock variations
    const sortedVars = [...inStockVars].sort((a, b) => {
      const pa = prod.isOnSale && a.salePrice && a.salePrice < a.price ? a.salePrice : a.price;
      const pb = prod.isOnSale && b.salePrice && b.salePrice < b.price ? b.salePrice : b.price;
      return pa - pb;
    });
    const bestVar = sortedVars[0];
    const cashPrice =
      prod.isOnSale && bestVar.salePrice && bestVar.salePrice < bestVar.price
        ? bestVar.salePrice
        : bestVar.price;

    const fs = prod.finderSpecs;
    let pf = fs?.performanceTier;
    if (!pf || pf < 1 || pf > 10) {
      console.warn(
        `[PhoneFinder] Missing performanceTier on product "${prod.name}" (${prod.id}); defaulting to 3.`
      );
      pf = 3;
    }

    const ramGb = fs?.ramGb ?? parseFirstNumber(bestVar.ram, 8);
    const storageGb = fs?.storageGb ?? parseStorageGb(bestVar.storage);
    const batteryMah = fs?.batteryMah ?? parseFirstNumber(prod.specs.battery, 5000);
    const mainCameraMp = fs?.mainCameraMp ?? parseFirstNumber(prod.specs.camera, 50);
    const selfieCameraMp = fs?.selfieCameraMp ?? 12;
    const has5g: 0 | 1 = fs?.has5g !== undefined ? (fs.has5g ? 1 : 0) : 1;
    const screenInches = fs?.screenInches ?? parseFirstNumber(prod.specs.display, 6.5);

    const modelName = prod.name.toLowerCase().startsWith(prod.brand.toLowerCase())
      ? prod.name.slice(prod.brand.length).trim()
      : prod.name;

    result.push({
      id: prod.id,
      slug: prod.slug,
      b: prod.brand,
      m: modelName || prod.name,
      p: cashPrice,
      r: ramGb,
      s: storageGb,
      bt: batteryMah,
      c: mainCameraMp,
      sf: selfieCameraMp,
      g: has5g,
      sc: screenInches,
      pf,
      image: bestVar.image,
      url: `/product/${prod.slug}`,
      product: prod,
    });
  }

  return result;
}
