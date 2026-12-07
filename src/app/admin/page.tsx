import React from 'react';
import { redirect } from 'next/navigation';
import { readCategories, readHomepageSettings, readOrders, readProducts } from '@/lib/db';
import { isAdminAuthenticated } from '@/lib/admin-auth';
import { AdminDashboard } from '@/components/AdminDashboard';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    redirect('/admin/login');
  }

  const products = readProducts();
  const orders = readOrders();
  const categories = readCategories();
  const homepageSettings = readHomepageSettings();
  return (
    <AdminDashboard
      initialProducts={products}
      initialOrders={orders}
      initialCategories={categories}
      initialHomepageSettings={homepageSettings}
    />
  );
}
