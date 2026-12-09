import { NextRequest, NextResponse } from 'next/server';
import { readOrders, writeOrders } from '@/lib/db';
import { assertSameOrigin, isAdminAuthenticated } from '@/lib/admin-auth';
import { UpdateOrderStatusSchema } from '@/lib/validation';

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: 'Forbidden origin.' }, { status: 403 });
  }
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const { id } = await context.params;
    const raw = await request.json();
    const parsed = UpdateOrderStatusSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid order status.' }, { status: 400 });
    }

    const orders = readOrders();
    const idx = orders.findIndex((o) => o.id === id);
    if (idx === -1) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    orders[idx] = { ...orders[idx], status: parsed.data.status };
    writeOrders(orders);
    return NextResponse.json({ order: orders[idx] });
  } catch {
    return NextResponse.json({ error: 'Failed to update order' }, { status: 400 });
  }
}
