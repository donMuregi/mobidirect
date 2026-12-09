import assert from 'node:assert/strict';
import {
  calculateAuthoritativeOrder,
  isChristmasInsuranceFree,
} from '../src/lib/pricing.ts';

const MOCK_CATALOG = [
  {
    id: 'p1',
    slug: 'galaxy-a26',
    name: 'Samsung Galaxy A26 5G',
    brand: 'Samsung',
    category: 'smartphones',
    description: '',
    specs: { display: '', chip: '', camera: '', battery: '' },
    rating: 5,
    reviewCount: 1,
    isOnSale: true,
    isFeatured: false,
    isBestseller: true,
    createdAt: '',
    variations: [
      {
        id: 'v1',
        sku: 'SKU-1',
        colorName: 'Navy',
        colorHex: '#003B73',
        storage: '128GB',
        price: 35000,
        salePrice: 30000,
        stock: 5,
        image: '/images/products/galaxy-s25-ultra.jpg',
      },
    ],
  },
];

// 1. Authoritative sale price + Christmas free insurance (before Dec 25)
{
  const dec10 = new Date(2026, 11, 10, 12, 0, 0);
  assert.equal(isChristmasInsuranceFree(dec10), true);
  const res = calculateAuthoritativeOrder(
    MOCK_CATALOG,
    [{ productId: 'p1', variationId: 'v1', quantity: 1 }],
    { includeInsurance: true, now: dec10 }
  );
  assert.equal(res.ok, true);
  if (res.ok) {
    assert.equal(res.subtotal, 30000);
    assert.equal(res.shipping, 500);
    assert.equal(res.insuranceFee, 0);
    assert.equal(res.total, 30500);
  }
  console.log('PASS Pricing 1: Christmas free insurance');
}

// 2. Post-Christmas insurance charges 5% + free shipping over 50,000 + MOBI10 promo
{
  const dec26 = new Date(2026, 11, 26, 9, 0, 0);
  assert.equal(isChristmasInsuranceFree(dec26), false);
  const res = calculateAuthoritativeOrder(
    MOCK_CATALOG,
    [{ productId: 'p1', variationId: 'v1', quantity: 2 }],
    { includeInsurance: true, promoCode: 'MOBI10', now: dec26 }
  );
  assert.equal(res.ok, true);
  if (res.ok) {
    assert.equal(res.subtotal, 60000);
    assert.equal(res.shipping, 0);
    assert.equal(res.insuranceFee, 3000); // 5% of 60,000
    assert.equal(res.discount, 6000); // 10% of 60,000
    assert.equal(res.total, 57000);
  }
  console.log('PASS Pricing 2: 5% insurance + promo + free shipping');
}

// 3. Rejects negative / excessive quantities
{
  const neg = calculateAuthoritativeOrder(
    MOCK_CATALOG,
    [{ productId: 'p1', variationId: 'v1', quantity: -2 }],
    {}
  );
  assert.equal(neg.ok, false);

  const overStock = calculateAuthoritativeOrder(
    MOCK_CATALOG,
    [{ productId: 'p1', variationId: 'v1', quantity: 10 }],
    {}
  );
  assert.equal(overStock.ok, false);
  if (!overStock.ok) assert.equal(overStock.status, 409);
  console.log('PASS Pricing 3: Rejects tampered & out-of-stock quantities');
}

console.log('ALL PRICING SECURITY TESTS PASSED!');
