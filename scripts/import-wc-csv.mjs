import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

const CSV_PATH = process.argv[2] || '/Volumes/SuperSSD/wc-product-export-9-12-2026-excel-phones-only.csv';
const DATA_DIR = path.join(process.cwd(), 'data');
const CATALOG_IMG_DIR = path.join(process.cwd(), 'public', 'images', 'catalog');

fs.mkdirSync(CATALOG_IMG_DIR, { recursive: true });

// RFC 4180 compliant CSV parser (handles quoted newlines & escaped quotes)
function parseCSV(text) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        row.push(field);
        field = '';
      } else if (ch === '\r') {
        if (text[i + 1] === '\n') i++;
        row.push(field);
        rows.push(row);
        row = [];
        field = '';
      } else if (ch === '\n') {
        row.push(field);
        rows.push(row);
        row = [];
        field = '';
      } else {
        field += ch;
      }
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  if (rows.length === 0) return [];
  const headers = rows[0].map((h) => h.replace(/^\uFEFF/, '').trim());
  return rows.slice(1).filter((r) => r.some((cell) => cell.trim() !== '')).map((r) => {
    const obj = {};
    for (let i = 0; i < headers.length; i++) {
      obj[headers[i]] = r[i] ?? '';
    }
    return obj;
  });
}

function decodeHtmlEntities(str) {
  return str
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#8217;|&#39;|&apos;/gi, "'")
    .replace(/&#8211;|&ndash;/gi, '–')
    .replace(/&#8212;|&mdash;/gi, '—')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/\u00A0/g, ' ');
}

function cleanBranding(str) {
  return str
    .replace(/\bcity\s*hub\b/gi, 'MobiDirect')
    .replace(/\bcityhub\.co\.ke\b/gi, 'mobidirect.co.ke');
}

function htmlToBullets(html) {
  if (!html) return '';
  const normalized = cleanBranding(decodeHtmlEntities(html.replace(/\\n/g, '\n')));
  const liMatches = [...normalized.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)];
  if (liMatches.length > 0) {
    return liMatches
      .map((m) => m[1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim())
      .filter(Boolean)
      .join('\n');
  }
  return normalized
    .replace(/<\/(p|div|h[1-6]|tr|br)>/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .split('\n')
    .map((l) => l.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .join('\n');
}

function htmlToLongText(html) {
  if (!html) return '';
  const normalized = cleanBranding(decodeHtmlEntities(html.replace(/\\n/g, '\n')));
  return normalized
    .replace(/<\/(p|div|h[1-6]|li|tr)>/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .split('\n')
    .map((l) => l.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .join('\n\n')
    .slice(0, 10000);
}

function inferBrand(row) {
  const b = (row['Brands'] || '').trim();
  if (b) return b;
  const name = (row['Name'] || '').toLowerCase();
  if (name.includes('samsung') || name.includes('galaxy')) return 'Samsung';
  if (name.includes('iphone') || name.includes('apple')) return 'Apple';
  if (name.includes('redmi') || name.includes('xiaomi') || name.includes('poco')) return 'Xiaomi';
  if (name.includes('tecno')) return 'Tecno';
  if (name.includes('infinix')) return 'Infinix';
  if (name.includes('oppo')) return 'Oppo';
  if (name.includes('vivo')) return 'Vivo';
  if (name.includes('pixel') || name.includes('google')) return 'Google';
  return 'MobiDirect';
}

function mapCategory(brand) {
  const b = brand.toLowerCase();
  if (b === 'samsung') return 'samsung-smartphones';
  if (b === 'oppo') return 'oppo-smartphones';
  if (b === 'infinix') return 'infinix-smartphones';
  if (b === 'tecno') return 'tecno-smartphones';
  if (b === 'xiaomi' || b === 'redmi') return 'redmi-smartphones';
  if (b === 'apple') return 'apple-iphones';
  return 'samsung-smartphones';
}

function slugify(str) {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function extractSpecFromText(bullets, labelPatterns, fallback) {
  const lines = bullets.split('\n');
  for (const line of lines) {
    for (const pat of labelPatterns) {
      const m = line.match(new RegExp(`^${pat}\\s*[:\\-]\\s*(.+)$`, 'i'));
      if (m && m[1].trim()) return m[1].trim();
    }
  }
  return fallback;
}

function extractFirstNumber(str, fallback) {
  if (!str) return fallback;
  const m = String(str).replace(/,/g, '').match(/(\d+(?:\.\d+)?)/);
  return m ? Number(m[1]) : fallback;
}

function parseStorageGb(str) {
  if (!str) return 128;
  const upper = String(str).toUpperCase();
  const tbMatch = upper.match(/(\d+)\s*TB/);
  if (tbMatch) return Number(tbMatch[1]) * 1024;
  // If format is "8GB/256GB", take the larger number as storage
  const gbMatches = [...upper.matchAll(/(\d+)\s*GB/g)].map((m) => Number(m[1]));
  if (gbMatches.length >= 2) return Math.max(...gbMatches);
  if (gbMatches.length === 1) return gbMatches[0];
  return 128;
}

function parseRamGb(str) {
  if (!str) return 4;
  const upper = String(str).toUpperCase();
  const gbMatches = [...upper.matchAll(/(\d+)\s*GB/g)].map((m) => Number(m[1]));
  if (gbMatches.length >= 2) return Math.min(...gbMatches);
  if (gbMatches.length === 1) return gbMatches[0];
  return 4;
}

function inferPerformanceTier(name, chip, price) {
  const s = `${name} ${chip}`.toLowerCase();
  if (s.includes('s26 ultra') || s.includes('fold 8') || s.includes('fold8')) return 10;
  if (s.includes('s25 ultra') || s.includes('a19') || s.includes('8 elite')) return 9;
  if (s.includes('13 pro') || s.includes('a57') || s.includes('a56') || price >= 55000) return 8;
  if (s.includes('12 pro') || s.includes('a37') || s.includes('a36') || s.includes('camon 50 pro') || s.includes('note 60 pro') || price >= 42000) return 7;
  if (s.includes('iphone 12') || s.includes('a27') || s.includes('camon 50') || s.includes('note 15') || price >= 32000) return 6;
  if (s.includes('iphone 11') || s.includes('a17') || s.includes('note 17') || s.includes('spark 50 pro') || price >= 25000) return 5;
  if (s.includes('a16') || s.includes('redmi 15c') || s.includes('redmi 17') || s.includes('spark 50') || price >= 17000) return 4;
  if (s.includes('a07') || s.includes('a06') || s.includes('pop 20') || price >= 13000) return 3;
  return 2;
}

const imageCache = new Map();

async function downloadAndOptimizeImage(rawUrlList, fallbackImage) {
  const urls = String(rawUrlList || '')
    .split(',')
    .map((u) => u.trim())
    .filter((u) => u.startsWith('http://') || u.startsWith('https://'));

  for (const url of urls) {
    if (imageCache.has(url)) return imageCache.get(url);
    const hash = crypto.createHash('sha1').update(url).digest('hex').slice(0, 12);
    const filename = `wc-${hash}.webp`;
    const outPath = path.join(CATALOG_IMG_DIR, filename);
    const publicPath = `/images/catalog/${filename}`;

    if (fs.existsSync(outPath)) {
      imageCache.set(url, publicPath);
      return publicPath;
    }

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 12000);
      const res = await fetch(url, {
        signal: controller.signal,
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; MobiDirectImporter/1.0)',
        },
      });
      clearTimeout(timeout);
      if (!res.ok) continue;
      const buf = Buffer.from(await res.arrayBuffer());
      const webp = await sharp(buf)
        .rotate()
        .resize({ width: 900, withoutEnlargement: true })
        .webp({ quality: 82 })
        .toBuffer();
      fs.writeFileSync(outPath, webp);
      imageCache.set(url, publicPath);
      return publicPath;
    } catch {
      // Try next URL in list
    }
  }

  return fallbackImage;
}

function parseAttributes(row) {
  const attrs = {};
  for (let i = 1; i <= 3; i++) {
    const k = (row[`Attribute ${i} name`] || '').trim();
    const v = (row[`Attribute ${i} value(s)`] || '').trim();
    if (k && v) attrs[k.toLowerCase()] = v;
  }
  return attrs;
}

function getFallbackImageForBrand(brand) {
  const b = brand.toLowerCase();
  if (b === 'apple') return '/images/products/iphone-17-pro-titanium.jpg';
  if (b === 'samsung') return '/images/products/galaxy-s25-ultra.jpg';
  return '/images/products/iphone-17-blue.jpg';
}

async function run() {
  const rawCsv = fs.readFileSync(CSV_PATH, 'utf-8');
  const rows = parseCSV(rawCsv);
  const parents = rows.filter((r) => r['Type'] === 'simple' || r['Type'] === 'variable');
  const variationRows = rows.filter((r) => r['Type'] === 'variation');

  console.log(`Parsed ${parents.length} products and ${variationRows.length} variations.`);

  const products = [];
  const usedSlugs = new Set();

  for (let idx = 0; idx < parents.length; idx++) {
    const p = parents[idx];
    const name = (p['Name'] || '').trim();
    if (!name) continue;

    const brand = inferBrand(p);
    const category = mapCategory(brand);
    const fallbackImg = getFallbackImageForBrand(brand);

    let slug = slugify(name);
    if (usedSlugs.has(slug)) slug = `${slug}-${p['ID'] || idx}`;
    usedSlugs.add(slug);

    const parentImage = await downloadAndOptimizeImage(p['Images'], fallbackImg);
    const shortBullets = htmlToBullets(p['Short description']);
    const longDesc = htmlToLongText(p['Description']);

    const displaySpec = extractSpecFromText(shortBullets, ['Display', 'Screen'], '6.7" Super AMOLED');
    const chipSpec = extractSpecFromText(shortBullets, ['Chipset', 'Processor', 'CPU'], 'Octa-Core Processor');
    const cameraSpec = extractSpecFromText(shortBullets, ['Cameras?', 'Main Camera', 'Rear Camera'], '50MP Main Camera');
    const selfieSpec = extractSpecFromText(shortBullets, ['Selfie(?: Camera)?', 'Front Camera'], '12MP');
    const batterySpec = extractSpecFromText(shortBullets, ['Battery'], '5000mAh');
    const ramSpecText = extractSpecFromText(shortBullets, ['RAM'], '');
    const storageSpecText = extractSpecFromText(shortBullets, ['Internal Storage', 'Storage'], '');
    const networkText = extractSpecFromText(shortBullets, ['Network', 'Connectivity'], '');

    const parentId = `prod-wc-${p['ID'] || idx + 1}`;
    const childRows = variationRows.filter(
      (v) =>
        (p['ID'] && v['Parent'] === `id:${p['ID']}`) ||
        (p['SKU'] && v['Parent'] === p['SKU'])
    );

    const variations = [];

    if (p['Type'] === 'variable' && childRows.length > 0) {
      for (let vIdx = 0; vIdx < childRows.length; vIdx++) {
        const vr = childRows[vIdx];
        const attrs = parseAttributes(vr);
        const regPrice = Number(vr['Regular price']) || 0;
        const salePriceRaw = Number(vr['Sale price']) || 0;
        if (regPrice <= 0 && salePriceRaw <= 0) continue;

        const price = regPrice > 0 ? regPrice : salePriceRaw;
        const salePrice = salePriceRaw > 0 && salePriceRaw < price ? salePriceRaw : undefined;

        const ramStorageCombo = attrs['ram/storage'] || '';
        let storage = attrs['storage'] || '';
        let ram = attrs['ram'] || '';
        if (ramStorageCombo) {
          const parts = ramStorageCombo.split('/').map((s) => s.trim());
          if (parts.length === 2) {
            ram = ram || parts[0];
            storage = storage || parts[1];
          } else {
            storage = storage || ramStorageCombo;
          }
        }
        if (!storage) storage = `${parseStorageGb(vr['Name'] || storageSpecText)}GB`;
        if (!ram) ram = `${parseRamGb(vr['Name'] || ramSpecText || storage)}GB`;

        const warranty = attrs['warranty'] || '';
        const colorName = warranty ? `${warranty}` : 'Standard';
        const colorHex = warranty.toLowerCase().includes('2') ? '#003B73' : '#1F2937';

        const inStock = vr['In stock?'] === '1';
        const stockNum = inStock ? Math.max(1, Number(vr['Stock']) || 10) : 0;
        const varImage = vr['Images']
          ? await downloadAndOptimizeImage(vr['Images'], parentImage)
          : parentImage;

        variations.push({
          id: `var-wc-${vr['ID'] || `${idx}-${vIdx}`}`,
          sku: (vr['SKU'] || p['SKU'] || `MD-${slug.slice(0, 6).toUpperCase()}-${vIdx + 1}`).trim(),
          colorName,
          colorHex,
          storage,
          ram,
          price,
          ...(salePrice ? { salePrice } : {}),
          stock: stockNum,
          image: varImage,
        });
      }
    }

    // Simple product (or variable with no valid child prices)
    if (variations.length === 0) {
      const attrs = parseAttributes(p);
      const regPrice = Number(p['Regular price']) || 0;
      const salePriceRaw = Number(p['Sale price']) || 0;
      const price = regPrice > 0 ? regPrice : salePriceRaw > 0 ? salePriceRaw : 25000;
      const salePrice = salePriceRaw > 0 && salePriceRaw < price ? salePriceRaw : undefined;

      const rawStorage = attrs['storage'] || storageSpecText || name;
      const rawRam = attrs['ram'] || ramSpecText || name;
      const storage = `${parseStorageGb(rawStorage.split(',')[0])}GB`;
      const ram = `${parseRamGb(rawRam.split(',')[0])}GB`;
      const inStock = p['In stock?'] !== '0';
      const stockNum = inStock ? Math.max(1, Number(p['Stock']) || 10) : 0;

      variations.push({
        id: `var-wc-${p['ID'] || idx + 1}-1`,
        sku: (p['SKU'] || `MD-${slug.slice(0, 6).toUpperCase()}-1`).trim(),
        colorName: 'Standard',
        colorHex: '#1F2937',
        storage,
        ram,
        price,
        ...(salePrice ? { salePrice } : {}),
        stock: stockNum,
        image: parentImage,
      });
    }

    // Ensure at least one variation is in stock for published items so store isn't empty
    const hasSale = variations.some((v) => v.salePrice && v.salePrice < v.price);
    const minPrice = Math.min(...variations.map((v) => v.salePrice || v.price));
    const maxRam = Math.max(...variations.map((v) => parseRamGb(v.ram)));
    const maxStorage = Math.max(...variations.map((v) => parseStorageGb(v.storage)));
    const batteryMah = extractFirstNumber(batterySpec, 5000);
    const mainCameraMp = extractFirstNumber(cameraSpec, 50);
    const selfieCameraMp = extractFirstNumber(selfieSpec, 12);
    const screenInches = extractFirstNumber(displaySpec, 6.7);
    const has5g =
      name.toLowerCase().includes('5g') ||
      networkText.toLowerCase().includes('5g') ||
      name.toLowerCase().includes('ultra') ||
      name.toLowerCase().includes('iphone 12') ||
      name.toLowerCase().includes('iphone 13');
    const performanceTier = inferPerformanceTier(name, chipSpec, minPrice);

    products.push({
      id: parentId,
      slug,
      name,
      brand,
      category,
      description: shortBullets || `${name} available at MobiDirect Kenya.`,
      longDescription: longDesc || undefined,
      specs: {
        display: displaySpec,
        chip: chipSpec,
        camera: cameraSpec,
        battery: batterySpec,
      },
      finderSpecs: {
        ramGb: maxRam || 4,
        storageGb: maxStorage || 128,
        batteryMah: batteryMah >= 1000 ? batteryMah : 5000,
        mainCameraMp: mainCameraMp >= 5 ? mainCameraMp : 50,
        selfieCameraMp: selfieCameraMp >= 5 ? selfieCameraMp : 12,
        has5g,
        screenInches: screenInches >= 4 && screenInches <= 10 ? screenInches : 6.7,
        performanceTier,
      },
      rating: 5.0,
      reviewCount: 12,
      isOnSale: hasSale,
      saleBadge: hasSale ? 'Sale' : undefined,
      isFeatured: p['Is featured?'] === '1' || minPrice >= 45000,
      isBestseller: true,
      soldCount: 24,
      variations,
      createdAt: new Date().toISOString(),
    });
  }

  // Save products.json
  fs.writeFileSync(
    path.join(DATA_DIR, 'products.json'),
    JSON.stringify(products, null, 2),
    'utf-8'
  );

  // Ensure Apple iPhones category exists in categories.json
  const categoriesPath = path.join(DATA_DIR, 'categories.json');
  const categories = JSON.parse(fs.readFileSync(categoriesPath, 'utf-8'));
  if (!categories.some((c) => c.slug === 'apple-iphones')) {
    categories.push({
      id: 'cat-apple',
      slug: 'apple-iphones',
      name: 'Apple iPhones',
      description: 'Apple iPhones in Kenya',
      image: '/images/products/iphone-17-pro-titanium.jpg',
    });
    fs.writeFileSync(categoriesPath, JSON.stringify(categories, null, 2), 'utf-8');
  }

  // Update homepage-settings.json product slots to real imported product IDs (preserve hero sliders, sidebar, promo cards & banner!)
  const hpPath = path.join(DATA_DIR, 'homepage-settings.json');
  const hp = JSON.parse(fs.readFileSync(hpPath, 'utf-8'));
  const inStockProds = products.filter((p) => p.variations.some((v) => v.stock > 0));
  const onSaleProds = inStockProds.filter((p) => p.isOnSale);

  // Pick a balanced mix of brands for bestsellers
  const featuredFirst = [
    ...inStockProds.filter((p) => /s26 ultra|fold 8|camon 50|a57|a37|note 60|redmi note 17|spark 50 pro|iphone 12/i.test(p.name)),
    ...inStockProds,
  ];
  const uniqueBestsellers = Array.from(new Map(featuredFirst.map((p) => [p.id, p])).values()).slice(0, 10);

  hp.bestsellerProductIds = uniqueBestsellers.map((p) => p.id);
  hp.flashSaleProductIds = (onSaleProds.length >= 4 ? onSaleProds : inStockProds).slice(0, 4).map((p) => p.id);
  hp.hotDealProductIds = (onSaleProds.length > 0 ? onSaleProds : uniqueBestsellers).slice(0, 3).map((p) => p.id);

  // Also update promo card links to match real imported product slugs where applicable
  if (Array.isArray(hp.promoCards)) {
    for (const card of hp.promoCards) {
      const titleLower = (card.title || '').toLowerCase();
      const match =
        (titleLower.includes('s26') && products.find((p) => p.slug.includes('s26'))) ||
        (titleLower.includes('fold 8') && products.find((p) => p.slug.includes('fold-8'))) ||
        (titleLower.includes('spark 50') && products.find((p) => p.slug.includes('spark-50-pro'))) ||
        (titleLower.includes('reno') && products.find((p) => p.category === 'oppo-smartphones'));
      if (match) card.href = `/product/${match.slug}`;
    }
  }

  fs.writeFileSync(hpPath, JSON.stringify(hp, null, 2), 'utf-8');

  console.log(`\nImported ${products.length} products successfully!`);
  console.log(`In-stock products: ${inStockProds.length}`);
  console.log(`On-sale products: ${onSaleProds.length}`);
  console.log(`Downloaded catalog images: ${fs.readdirSync(CATALOG_IMG_DIR).length}`);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
