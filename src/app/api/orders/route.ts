import { NextRequest, NextResponse } from 'next/server';
import { readOrders, readProducts, writeOrders, writeProducts } from '@/lib/db';
import { isAdminAuthenticated } from '@/lib/admin-auth';
import { Order } from '@/lib/types';

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const orders = readOrders();
  return NextResponse.json({ orders });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    if (!body.customer?.fullName || !body.customer?.email || !Array.isArray(body.items) || body.items.length === 0) {
      return NextResponse.json(
        { error: 'Customer details and cart items are required.' },
        { status: 400 }
      );
    }

    const subtotal = Number(body.subtotal) || 0;
    const shipping = Number(body.shipping) || 0;
    const discount = Number(body.discount) || 0;
    const insuranceAdded = Boolean(body.insuranceAdded);
    const insuranceFee = insuranceAdded ? Number(body.insuranceFee) || 0 : 0;
    const total = Math.max(0, subtotal + shipping + insuranceFee - discount);

    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      orderNumber: `MD-${Math.floor(100000 + Math.random() * 900000)}`,
      customer: body.customer,
      paymentMethod: 'mpesa',
      mpesaCode: body.mpesaCode ? String(body.mpesaCode).trim().toUpperCase() : undefined,
      insuranceAdded,
      insuranceFee,
      items: body.items,
      subtotal,
      shipping,
      discount,
      total,
      status: 'Confirmed',
      createdAt: new Date().toISOString(),
    };

    // Decrement variation stock
    const products = readProducts();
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

    return NextResponse.json({ order: newOrder }, { status: 201 });
  } catch (err) {
    console.error('POST /api/orders error:', err);
    return NextResponse.json({ error: 'Failed to create order' }, { status: 400 });
  }
}
