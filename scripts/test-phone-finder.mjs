import assert from 'node:assert/strict';
import { pickPhones } from '../src/lib/phone-finder.ts';

const SAMPLE_ROWS = [
  ['itel', 'A90', 8499, 4, 64, 5000, 13, 8, 0, 6.6, 2],
  ['Infinix', 'Smart 10', 10999, 4, 64, 5000, 8, 8, 0, 6.67, 2],
  ['Xiaomi', 'Redmi A5', 11499, 4, 128, 5200, 32, 8, 0, 6.88, 2],
  ['Samsung', 'Galaxy A06', 13499, 4, 64, 5000, 50, 8, 0, 6.7, 3],
  ['Tecno', 'Spark 40', 16499, 4, 128, 5200, 50, 8, 0, 6.67, 4],
  ['Xiaomi', 'Redmi 15C', 17499, 4, 128, 6000, 50, 8, 0, 6.9, 4],
  ['Infinix', 'Hot 60', 18999, 6, 128, 5200, 50, 8, 0, 6.78, 5],
  ['Samsung', 'Galaxy A16', 21999, 4, 128, 5000, 50, 13, 0, 6.7, 4],
  ['Oppo', 'A5', 22499, 6, 128, 6000, 32, 8, 0, 6.67, 4],
  ['Vivo', 'Y29', 22999, 6, 128, 5500, 50, 8, 0, 6.68, 4],
  ['Tecno', 'Pova 7', 24499, 8, 256, 7000, 50, 8, 0, 6.78, 6],
  ['Infinix', 'Note 50', 26999, 8, 256, 5200, 50, 32, 0, 6.78, 6],
  ['Xiaomi', 'Redmi Note 15', 29999, 8, 256, 5800, 108, 20, 0, 6.77, 6],
  ['Tecno', 'Camon 40', 31999, 8, 256, 5200, 50, 32, 0, 6.78, 6],
  ['Samsung', 'Galaxy A26 5G', 32999, 6, 128, 5000, 50, 13, 1, 6.7, 6],
  ['Infinix', 'GT 30 Pro', 37999, 12, 256, 5500, 108, 13, 1, 6.78, 8],
  ['Xiaomi', 'Redmi Note 15 Pro 5G', 42499, 8, 256, 6000, 200, 20, 1, 6.83, 7],
  ['Samsung', 'Galaxy A36 5G', 44999, 8, 256, 5000, 50, 12, 1, 6.7, 7],
  ['Samsung', 'Galaxy A56 5G', 55999, 8, 256, 5000, 50, 12, 1, 6.7, 8],
  ['Samsung', 'Galaxy S25 FE', 84999, 8, 256, 4900, 50, 12, 1, 6.7, 9],
];

const SAMPLE = SAMPLE_ROWS.map(([b, m, p, r, s, bt, c, sf, g, sc, pf], idx) => ({
  id: `s-${idx}`,
  slug: `${b}-${m}`.toLowerCase().replace(/\s+/g, '-'),
  b,
  m,
  p,
  r,
  s,
  bt,
  c,
  sf,
  g,
  sc,
  pf,
  image: '/images/products/iphone-17-blue.jpg',
  url: '#',
}));

const fullName = (x) => `${x.b} ${x.m}`;

// Case 1: bud 25000, social, no must, no brands
{
  const res = pickPhones(SAMPLE, { bud: 25000, use: 'social', must: [], brands: [] });
  assert.equal(res.count, 11);
  assert.equal(res.out.length, 3);
  assert.equal(fullName(res.out[0][0]), 'Tecno Pova 7');
  assert.equal(res.out[0][0].sc_, 56);
  assert.equal(res.out[0][1], 'best');
  assert.equal(fullName(res.out[1][0]), 'Xiaomi Redmi 15C');
  assert.equal(res.out[1][0].sc_, 33);
  assert.equal(res.out[1][1], 'value');
  assert.equal(fullName(res.out[2][0]), 'Infinix Note 50');
  assert.equal(res.out[2][0].p, 26999);
  assert.equal(res.out[2][0].sc_, 72);
  assert.equal(res.out[2][1], 'stretch');
  console.log('PASS Case 1');
}

// Case 2: bud 25000, gaming
{
  const res = pickPhones(SAMPLE, { bud: 25000, use: 'gaming', must: [], brands: [] });
  assert.equal(fullName(res.out[0][0]), 'Tecno Pova 7');
  assert.equal(res.out[0][0].sc_, 64);
  assert.equal(res.out[0][1], 'best');
  assert.equal(fullName(res.out[1][0]), 'Xiaomi Redmi 15C');
  assert.equal(res.out[1][0].sc_, 33);
  assert.equal(res.out[1][1], 'value');
  assert.equal(fullName(res.out[2][0]), 'Infinix Hot 60');
  assert.equal(res.out[2][0].sc_, 34);
  assert.equal(res.out[2][1], 'value');
  console.log('PASS Case 2');
}

// Case 3: bud 40000, business, must g5
{
  const res = pickPhones(SAMPLE, { bud: 40000, use: 'business', must: ['g5'], brands: [] });
  assert.equal(res.count, 2);
  assert.equal(fullName(res.out[0][0]), 'Infinix GT 30 Pro');
  assert.equal(res.out[0][0].sc_, 73);
  assert.equal(res.out[0][1], 'best');
  assert.equal(fullName(res.out[1][0]), 'Samsung Galaxy A26 5G');
  assert.equal(res.out[1][0].sc_, 46);
  assert.equal(res.out[1][1], 'value');
  assert.equal(fullName(res.out[2][0]), 'Xiaomi Redmi Note 15 Pro 5G');
  assert.equal(res.out[2][0].p, 42499);
  assert.equal(res.out[2][0].sc_, 77);
  assert.equal(res.out[2][1], 'stretch');
  console.log('PASS Case 3');
}

// Case 4: bud 20000, parent, must batt
{
  const res = pickPhones(SAMPLE, { bud: 20000, use: 'parent', must: ['batt'], brands: [] });
  assert.equal(res.count, 1);
  assert.equal(res.out.length, 1);
  assert.equal(fullName(res.out[0][0]), 'Xiaomi Redmi 15C');
  assert.equal(res.out[0][0].sc_, 77);
  assert.equal(res.out[0][1], 'best');
  console.log('PASS Case 4');
}

// Case 5: bud 30000, student, brands Samsung+Tecno+Xiaomi
{
  const res = pickPhones(SAMPLE, {
    bud: 30000,
    use: 'student',
    must: [],
    brands: ['Samsung', 'Tecno', 'Xiaomi'],
  });
  assert.equal(res.mode, 'brand');
  assert.equal(res.out.length, 3);
  assert.equal(fullName(res.out[0][0]), 'Tecno Pova 7');
  assert.equal(res.out[0][0].sc_, 86);
  assert.equal(fullName(res.out[1][0]), 'Xiaomi Redmi Note 15');
  assert.equal(res.out[1][0].sc_, 70);
  assert.equal(fullName(res.out[2][0]), 'Samsung Galaxy A16');
  assert.equal(res.out[2][0].sc_, 43);
  console.log('PASS Case 5');
}

// Case 6: bud 15000, social, must g5
{
  const res = pickPhones(SAMPLE, { bud: 15000, use: 'social', must: ['g5'], brands: [] });
  assert.ok(res.relax.length > 0);
  assert.equal(fullName(res.out[0][0]), 'Xiaomi Redmi A5');
  assert.equal(res.out[0][0].sc_, 19);
  assert.equal(res.out[0][1], 'best');
  assert.equal(fullName(res.out[1][0]), 'itel A90');
  assert.equal(res.out[1][0].sc_, 3);
  assert.equal(res.out[1][1], 'value');
  assert.equal(fullName(res.out[2][0]), 'Xiaomi Redmi 15C');
  assert.equal(res.out[2][0].sc_, 33);
  assert.equal(res.out[2][1], 'stretch');
  console.log('PASS Case 6');
}

// Case 7: bud 8000, social
{
  const res = pickPhones(SAMPLE, { bud: 8000, use: 'social', must: [], brands: [] });
  assert.equal(res.out.length, 0);
  assert.equal(res.count, 0);
  const cheapest = Math.min(...SAMPLE.map((x) => x.p));
  assert.equal(cheapest, 8499);
  console.log('PASS Case 7');
}

// Case 8: bud 20000, social, must g5, brands Vivo+Samsung
{
  const res = pickPhones(SAMPLE, {
    bud: 20000,
    use: 'social',
    must: ['g5'],
    brands: ['Vivo', 'Samsung'],
  });
  assert.equal(res.out.length, 1);
  assert.equal(fullName(res.out[0][0]), 'Samsung Galaxy A06');
  assert.equal(res.out[0][0].sc_, 14);
  assert.equal(res.out[0][1], 'rank');
  assert.equal(res.out[0][3], true); // relaxed flag
  assert.deepEqual(res.miss, ['Vivo']);
  console.log('PASS Case 8');
}

console.log('ALL 8 GOLDEN TEST CASES PASSED!');
