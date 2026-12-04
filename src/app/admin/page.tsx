import React from 'react';
import { readCategories, readOrders, readProducts } from '@/lib/db';
import { AdminDashboard } from '@/components/AdminDashboard';

export const dynamic = 'force-dynamic';

export default function AdminPage() {
  const products = readProducts();
  const orders = readOrders();
  const categories = readCategories();
  return (
    <AdminDashboard
      initialProducts={products}
      initialOrders={orders}
      initialCategories={categories}
    />
  );
}
