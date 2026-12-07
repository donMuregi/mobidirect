import { NextRequest, NextResponse } from 'next/server';
import { readOrders, writeOrders } from '@/lib/db';
import { isAdminAuthenticated } from '@/lib/admin-auth';

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const { id } = await context.params;
    const body = await request.json();
    const orders = readOrders();
    const idx = orders.findIndex((o) => o.id === id);
    if (idx === -1) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }
    orders[idx] = { ...orders[idx], status: body.status || orders[idx].status };
    writeOrders(orders);
    return NextResponse.json({ order: orders[idx] });
  } catch {
    return NextResponse.json({ error: 'Failed to update order' }, { status: 400 });
  }
}
