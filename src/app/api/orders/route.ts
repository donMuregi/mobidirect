import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath, revalidateTag } from 'next/cache';
import { readOrders, readProducts, writeOrders, writeProducts } from '@/lib/db';
import { assertSameOrigin, isAdminAuthenticated } from '@/lib/admin-auth';
import { calculateAuthoritativeOrder } from '@/lib/pricing';
import { CreateOrderSchema } from '@/lib/validation';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';
import { Order } from '@/lib/types';

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const orders = readOrders();
  return NextResponse.json({ orders });
}

export async function POST(request: NextRequest) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: 'Forbidden origin.' }, { status: 403 });
  }

  const ip = getClientIp(request);
  const rl = checkRateLimit(`orders:${ip}`, 10, 10 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: 'Too many order attempts. Please wait a few minutes and try again.' },
      { status: 429, headers: { 'Retry-After': String(rl.retryAfterSeconds) } }
    );
  }

  try {
    const raw = await request.json();
    const parsed = CreateOrderSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid order details.' },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const products = readProducts();

    // Authoritative server-side pricing, promo, insurance & stock check
    const calc = calculateAuthoritativeOrder(products, data.items, {
      promoCode: data.promoCode,
      includeInsurance: data.insuranceAdded,
    });

    if (!calc.ok) {
      return NextResponse.json({ error: calc.error }, { status: calc.status });
    }

    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      orderNumber: `MD-${Math.floor(100000 + Math.random() * 900000)}`,
      customer: data.customer,
      paymentMethod: 'mpesa',
      mpesaCode: data.mpesaCode ? data.mpesaCode.toUpperCase() : undefined,
      insuranceAdded: data.insuranceAdded,
      insuranceFee: calc.insuranceFee,
      items: calc.items,
      subtotal: calc.subtotal,
      shipping: calc.shipping,
      discount: calc.discount,
      total: calc.total,
      status: 'Confirmed',
      createdAt: new Date().toISOString(),
    };

    // Decrement variation stock atomically with validated quantities
    for (const item of newOrder.items) {
      const prod = products.find((p) => p.id === item.productId);
      if (prod) {
        const variation = prod.variations.find((v) => v.id === item.variationId);
        if (variation) {
          variation.stock = Math.max(0, variation.stock - item.quantity);
        }
        prod.soldCount = (prod.soldCount || 0) + item.quantity;
      }
    }
    writeProducts(products);

    const orders = readOrders();
    writeOrders([newOrder, ...orders]);

    revalidateTag('products', 'max');
    revalidatePath('/');
    revalidatePath('/shop');
    revalidatePath('/phone-finder');

    return NextResponse.json({ order: newOrder }, { status: 201 });
  } catch (err) {
    console.error('POST /api/orders error:', err);
    return NextResponse.json({ error: 'Failed to create order' }, { status: 400 });
  }
}
