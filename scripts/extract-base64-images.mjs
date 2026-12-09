import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

const DATA_DIR = path.join(process.cwd(), 'data');
const UPLOAD_DIR = path.join(process.cwd(), 'public', 'images', 'uploads');
const FILES = ['homepage-settings.json', 'categories.json', 'products.json'];

fs.mkdirSync(UPLOAD_DIR, { recursive: true });

let extracted = 0;

async function walkAndExtract(node) {
  if (typeof node === 'string' && node.startsWith('data:image/')) {
    const match = node.match(/^data:image\/[a-zA-Z0-9+.-]+;base64,(.+)$/);
    if (!match) return node;
    const raw = Buffer.from(match[1], 'base64');
    const hash = crypto.createHash('sha1').update(raw).digest('hex').slice(0, 12);
    const filename = `migrated-${hash}.webp`;
    const outPath = path.join(UPLOAD_DIR, filename);

    if (!fs.existsSync(outPath)) {
      const optimized = await sharp(raw)
        .rotate()
        .resize({ width: 1400, withoutEnlargement: true })
        .webp({ quality: 82 })
        .toBuffer();
      fs.writeFileSync(outPath, optimized);
    }
    extracted += 1;
    return `/images/uploads/${filename}`;
  }

  if (Array.isArray(node)) {
    const out = [];
    for (const item of node) out.push(await walkAndExtract(item));
    return out;
  }

  if (node && typeof node === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(node)) {
      out[k] = await walkAndExtract(v);
    }
    return out;
  }

  return node;
}

for (const file of FILES) {
  const full = path.join(DATA_DIR, file);
  if (!fs.existsSync(full)) continue;
  const before = fs.statSync(full).size;
  const parsed = JSON.parse(fs.readFileSync(full, 'utf-8'));
  const updated = await walkAndExtract(parsed);
  fs.writeFileSync(full, JSON.stringify(updated, null, 2), 'utf-8');
  const after = fs.statSync(full).size;
  console.log(`${file}: ${before} bytes -> ${after} bytes`);
}

console.log(`Total base64 images extracted to public/images/uploads/: ${extracted}`);
