'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  Plus,
  Trash2,
  Package,
  Flame,
  DollarSign,
  ExternalLink,
  Layers,
  X,
  Check,
  Search,
  Pencil,
  FolderKanban,
  LogOut,
} from 'lucide-react';
import {
  Category,
  HomepageSettings,
  Order,
  OrderStatus,
  Product,
  formatCurrency,
  getProductPriceRange,
} from '@/lib/types';
import { useStore } from '@/context/StoreContext';
import { HomepageSettingsManager } from './HomepageSettingsManager';

interface AdminDashboardProps {
  initialProducts: Product[];
  initialOrders: Order[];
  initialCategories: Category[];
  initialHomepageSettings: HomepageSettings;
}

const IMAGE_PRESETS = [
  { label: 'iPhone 17 Pro (Cosmic Orange)', url: '/images/products/iphone-17-pro-orange.jpg' },
  { label: 'iPhone 17 Pro (Titanium)', url: '/images/products/iphone-17-pro-titanium.jpg' },
  { label: 'iPhone 17 (Glacier Blue)', url: '/images/products/iphone-17-blue.jpg' },
  { label: 'Galaxy S25 Ultra (Navy)', url: '/images/products/galaxy-s25-ultra.jpg' },
  { label: 'Galaxy Z Fold 7', url: '/images/products/galaxy-z-fold-7.jpg' },
  { label: 'Google Pixel 10 Pro', url: '/images/products/pixel-10-pro.jpg' },
  { label: 'Nothing Phone (3)', url: '/images/products/nothing-phone-3.jpg' },
  { label: 'MobiPods Pro ANC', url: '/images/products/hot-deal-buds.jpg' },
];

interface DraftVariation {
  id?: string;
  sku?: string;
  colorName: string;
  colorHex: string;
  storage: string;
  ram: string;
  price: string;
  salePrice: string;
  stock: string;
  image: string;
}

const EMPTY_VARIATION: DraftVariation = {
  colorName: 'Midnight Navy',
  colorHex: '#003B73',
  storage: '256GB',
  ram: '8GB',
  price: '999',
  salePrice: '',
  stock: '15',
  image: '/images/products/galaxy-s25-ultra.jpg',
};

export function AdminDashboard({
  initialProducts,
  initialOrders,
  initialCategories,
  initialHomepageSettings,
}: AdminDashboardProps) {
  const router = useRouter();
  const { showToast } = useStore();
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [activeTab, setActiveTab] = useState<'products' | 'categories' | 'homepage' | 'orders'>('products');
  const [search, setSearch] = useState('');

  // Product Form State (shared between Add & Edit)
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState('');
  const [brand, setBrand] = useState('Apple');
  const [category, setCategory] = useState<string>(initialCategories[0]?.slug || 'flagships');
  const [description, setDescription] = useState('');
  const [longDescription, setLongDescription] = useState('');
  const [displaySpec, setDisplaySpec] = useState('6.7" Super AMOLED 120Hz');
  const [chipSpec, setChipSpec] = useState('Snapdragon 8 Elite');
  const [cameraSpec, setCameraSpec] = useState('50MP Triple Pro Camera');
  const [batterySpec, setBatterySpec] = useState('5,000 mAh · 45W Fast Charge');
  // Phone Finder structured specs
  const [pfTier, setPfTier] = useState('6');
  const [pfBattery, setPfBattery] = useState('5000');
  const [pfMainCam, setPfMainCam] = useState('50');
  const [pfSelfieCam, setPfSelfieCam] = useState('12');
  const [pfScreen, setPfScreen] = useState('6.7');
  const [pfRam, setPfRam] = useState('8');
  const [pfStorage, setPfStorage] = useState('128');
  const [pfHas5g, setPfHas5g] = useState(true);
  const [isOnSale, setIsOnSale] = useState(false);
  const [saleBadge, setSaleBadge] = useState('Flash Deal');
  const [isBestseller, setIsBestseller] = useState(true);
  const [variations, setVariations] = useState<DraftVariation[]>([{ ...EMPTY_VARIATION }]);

  // Category Form State (shared between Add & Edit)
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [catName, setCatName] = useState('');
  const [catSlug, setCatSlug] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [catImage, setCatImage] = useState('/images/products/iphone-17-pro-orange.jpg');
  const [savingCat, setSavingCat] = useState(false);

  const totalRevenue = orders.reduce((s, o) => s + o.total, 0);
  const saleCount = products.filter((p) => p.isOnSale).length;

  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.brand.toLowerCase().includes(search.toLowerCase())
  );

  const resetProductForm = () => {
    setEditingProductId(null);
    setName('');
    setBrand('Apple');
    setCategory(categories[0]?.slug || 'flagships');
    setDescription('');
    setLongDescription('');
    setDisplaySpec('6.7" Super AMOLED 120Hz');
    setChipSpec('Snapdragon 8 Elite');
    setCameraSpec('50MP Triple Pro Camera');
    setBatterySpec('5,000 mAh · 45W Fast Charge');
    setPfTier('6');
    setPfBattery('5000');
    setPfMainCam('50');
    setPfSelfieCam('12');
    setPfScreen('6.7');
    setPfRam('8');
    setPfStorage('128');
    setPfHas5g(true);
    setIsOnSale(false);
    setSaleBadge('Flash Deal');
    setIsBestseller(true);
    setVariations([{ ...EMPTY_VARIATION }]);
  };

  const openAddProductForm = () => {
    resetProductForm();
    setActiveTab('products');
    setShowProductForm(true);
  };

  const openEditProductForm = (product: Product) => {
    setEditingProductId(product.id);
    setName(product.name);
    setBrand(product.brand);
    setCategory(product.category);
    setDescription(product.description);
    setLongDescription(product.longDescription || '');
    setDisplaySpec(product.specs.display);
    setChipSpec(product.specs.chip);
    setCameraSpec(product.specs.camera);
    setBatterySpec(product.specs.battery);
    setPfTier(String(product.finderSpecs?.performanceTier ?? 6));
    setPfBattery(String(product.finderSpecs?.batteryMah ?? 5000));
    setPfMainCam(String(product.finderSpecs?.mainCameraMp ?? 50));
    setPfSelfieCam(String(product.finderSpecs?.selfieCameraMp ?? 12));
    setPfScreen(String(product.finderSpecs?.screenInches ?? 6.7));
    setPfRam(String(product.finderSpecs?.ramGb ?? 8));
    setPfStorage(String(product.finderSpecs?.storageGb ?? 128));
    setPfHas5g(product.finderSpecs?.has5g ?? true);
    setIsOnSale(product.isOnSale);
    setSaleBadge(product.saleBadge || 'Flash Deal');
    setIsBestseller(product.isBestseller);
    setVariations(
      product.variations.map((v) => ({
        id: v.id,
        sku: v.sku,
        colorName: v.colorName,
        colorHex: v.colorHex,
        storage: v.storage,
        ram: v.ram || '8GB',
        price: String(v.price),
        salePrice: v.salePrice ? String(v.salePrice) : '',
        stock: String(v.stock),
        image: v.image,
      }))
    );
    setActiveTab('products');
    setShowProductForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const addVariationRow = () => {
    setVariations((prev) => [
      ...prev,
      {
        ...EMPTY_VARIATION,
        colorName: 'Cosmic Orange',
        colorHex: '#E84C0E',
        storage: '512GB',
        price: '1149',
        image: '/images/products/iphone-17-pro-orange.jpg',
      },
    ]);
  };

  const updateVariation = (idx: number, field: keyof DraftVariation, value: string) => {
    setVariations((prev) => prev.map((v, i) => (i === idx ? { ...v, [field]: value } : v)));
  };

  const removeVariationRow = (idx: number) => {
    if (variations.length <= 1) return;
    setVariations((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);

    const payload = {
      name,
      brand,
      category,
      description,
      longDescription,
      specs: {
        display: displaySpec,
        chip: chipSpec,
        camera: cameraSpec,
        battery: batterySpec,
      },
      finderSpecs: {
        performanceTier: Math.min(10, Math.max(1, Number(pfTier) || 3)),
        batteryMah: Number(pfBattery) || 5000,
        mainCameraMp: Number(pfMainCam) || 50,
        selfieCameraMp: Number(pfSelfieCam) || 12,
        screenInches: Number(pfScreen) || 6.7,
        ramGb: Number(pfRam) || 8,
        storageGb: Number(pfStorage) || 128,
        has5g: pfHas5g,
      },
      isOnSale,
      saleBadge: isOnSale ? saleBadge : undefined,
      isBestseller,
      isFeatured: true,
      variations: variations.map((v, idx) => ({
        id: v.id || `var-${Date.now()}-${idx}`,
        sku:
          v.sku ||
          `MD-${name.replace(/[^a-z0-9]/gi, '').slice(0, 6).toUpperCase()}-${idx + 1}`,
        colorName: v.colorName,
        colorHex: v.colorHex,
        storage: v.storage,
        ram: v.ram || '8GB',
        price: Number(v.price) || 799,
        salePrice: v.salePrice ? Number(v.salePrice) : undefined,
        stock: Number(v.stock) || 0,
        image: v.image,
      })),
    };

    try {
      const url = editingProductId ? `/api/products/${editingProductId}` : '/api/products';
      const method = editingProductId ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Failed to save product', 'error');
        return;
      }

      if (editingProductId) {
        setProducts((prev) => prev.map((p) => (p.id === editingProductId ? data.product : p)));
        showToast(`Updated "${data.product.name}" successfully!`, 'success');
      } else {
        setProducts((prev) => [data.product, ...prev]);
        showToast(`Added "${data.product.name}" to MobiDirect catalog!`, 'success');
      }

      resetProductForm();
      setShowProductForm(false);
    } catch {
      showToast('Error saving product', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleSale = async (product: Product) => {
    const nextSale = !product.isOnSale;
    const updatedVariations = product.variations.map((v) => ({
      ...v,
      salePrice:
        nextSale && (!v.salePrice || v.salePrice >= v.price)
          ? Math.round(v.price * 0.88)
          : v.salePrice,
    }));

    try {
      const res = await fetch(`/api/products/${product.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          isOnSale: nextSale,
          saleBadge: nextSale ? product.saleBadge || 'Flash Deal' : undefined,
          variations: updatedVariations,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setProducts((prev) => prev.map((p) => (p.id === product.id ? data.product : p)));
        showToast(
          nextSale ? `${product.name} is now on Sale!` : `Removed ${product.name} from Sale`,
          'info'
        );
      }
    } catch {
      showToast('Could not update sale status', 'error');
    }
  };

  const handleDeleteProduct = async (product: Product) => {
    try {
      const res = await fetch(`/api/products/${product.id}`, { method: 'DELETE' });
      if (res.ok) {
        setProducts((prev) => prev.filter((p) => p.id !== product.id));
        if (editingProductId === product.id) {
          resetProductForm();
          setShowProductForm(false);
        }
        showToast(`Deleted "${product.name}"`, 'info');
      }
    } catch {
      showToast('Could not delete product', 'error');
    }
  };

  // Category CRUD Handlers
  const resetCategoryForm = () => {
    setEditingCategoryId(null);
    setCatName('');
    setCatSlug('');
    setCatDesc('');
    setCatImage('/images/products/iphone-17-pro-orange.jpg');
  };

  const startEditCategory = (cat: Category) => {
    setEditingCategoryId(cat.id);
    setCatName(cat.name);
    setCatSlug(cat.slug);
    setCatDesc(cat.description || '');
    setCatImage(cat.image || '');
  };

  const handleCatFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
    try {
      const res = await fetch('/api/admin/upload', { method: 'POST', body: formData });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Image upload failed', 'error');
        return;
      }
      setCatImage(data.url);
      showToast('Category image uploaded & optimized!', 'success');
    } catch {
      showToast('Network error uploading image', 'error');
    }
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) return;
    setSavingCat(true);
    try {
      const url = editingCategoryId
        ? `/api/categories/${editingCategoryId}`
        : '/api/categories';
      const method = editingCategoryId ? 'PATCH' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: catName,
          slug: catSlug || undefined,
          description: catDesc,
          image: catImage,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Could not save category', 'error');
        return;
      }

      if (editingCategoryId) {
        const oldCat = categories.find((c) => c.id === editingCategoryId);
        setCategories((prev) =>
          prev.map((c) => (c.id === editingCategoryId ? data.category : c))
        );
        if (oldCat && oldCat.slug !== data.category.slug) {
          setProducts((prev) =>
            prev.map((p) =>
              p.category === oldCat.slug ? { ...p, category: data.category.slug } : p
            )
          );
        }
        showToast(`Updated category "${data.category.name}"`, 'success');
      } else {
        setCategories((prev) => [...prev, data.category]);
        showToast(`Created category "${data.category.name}"`, 'success');
      }
      resetCategoryForm();
    } catch {
      showToast('Error saving category', 'error');
    } finally {
      setSavingCat(false);
    }
  };

  const handleDeleteCategory = async (cat: Category) => {
    try {
      const res = await fetch(`/api/categories/${cat.id}`, { method: 'DELETE' });
      if (res.ok) {
        setCategories((prev) => prev.filter((c) => c.id !== cat.id));
        if (editingCategoryId === cat.id) resetCategoryForm();
        showToast(`Deleted category "${cat.name}"`, 'info');
      }
    } catch {
      showToast('Could not delete category', 'error');
    }
  };

  const handleOrderStatusChange = async (orderId: string, status: OrderStatus) => {
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (res.ok) {
        setOrders((prev) => prev.map((o) => (o.id === orderId ? data.order : o)));
        showToast(`Order status updated to ${status}`, 'success');
      }
    } catch {
      showToast('Failed to update order status', 'error');
    }
  };

  const getCategoryName = (slug: string) => {
    return categories.find((c) => c.slug === slug)?.name || slug;
  };

  const handleLogout = async () => {
    await fetch('/api/admin/logout', { method: 'POST' });
    showToast('Signed out of Admin Portal', 'info');
    router.push('/admin/login');
    router.refresh();
  };

  return (
    <div className="mx-auto max-w-[1380px] px-4 py-8 sm:px-6">
      {/* Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="inline-block rounded-full bg-[#EEF5FC] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#003B73]">
            MobiDirect Admin Backend
          </span>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
            Store <span className="text-[#E84C0E]">Management</span>
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Add & edit smartphones with multi-color & storage variations, manage categories, flash sales, and customer orders.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              if (showProductForm) {
                resetProductForm();
                setShowProductForm(false);
              } else {
                openAddProductForm();
              }
            }}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#E84C0E] px-5 py-3 text-sm font-bold text-white shadow-md shadow-[#E84C0E]/20 transition-colors hover:bg-[#D04109]"
          >
            {showProductForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            {showProductForm ? 'Close Form' : 'Add New Product'}
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700 transition-colors hover:border-red-300 hover:bg-red-50 hover:text-red-600"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#EAECEF] bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-slate-400">Total Products</span>
            <Package className="h-5 w-5 text-[#003B73]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">{products.length}</p>
        </div>
        <div className="rounded-2xl border border-[#EAECEF] bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-slate-400">Active Sale Deals</span>
            <Flame className="h-5 w-5 text-[#E84C0E]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#E84C0E]">{saleCount}</p>
        </div>
        <div className="rounded-2xl border border-[#EAECEF] bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-slate-400">Categories</span>
            <FolderKanban className="h-5 w-5 text-[#003B73]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">{categories.length}</p>
        </div>
        <div className="rounded-2xl border border-[#EAECEF] bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-slate-400">Gross Revenue</span>
            <DollarSign className="h-5 w-5 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-emerald-600">
            {formatCurrency(totalRevenue)}
          </p>
        </div>
      </div>

      {/* ADD / EDIT PRODUCT FORM WITH VARIATIONS BUILDER */}
      {showProductForm && (
        <form
          onSubmit={handleSaveProduct}
          className="mb-8 rounded-3xl border-2 border-[#003B73]/15 bg-[#F8FAFC] p-6 shadow-sm"
        >
          <div className="mb-5 flex items-center justify-between border-b border-slate-200 pb-4">
            <h2 className="text-lg font-extrabold text-[#003B73]">
              {editingProductId ? `Edit Product: ${name}` : 'Add New Phone / Product'}
            </h2>
            <button
              type="button"
              onClick={() => {
                resetProductForm();
                setShowProductForm(false);
              }}
              className="text-slate-400 hover:text-slate-700"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Product Name *</label>
              <input
                required
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Samsung Galaxy S25+"
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#003B73]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Brand *</label>
              <input
                required
                type="text"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                placeholder="Apple, Samsung, Google..."
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#003B73]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Category *</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-semibold outline-none focus:border-[#003B73]"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.slug}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="md:col-span-3">
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Short Description (Key Features — one bullet per line, e.g. &ldquo;RAM: 8GB, 12GB&rdquo;)
              </label>
              <textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={'RAM: 8GB, 12GB\nInternal Storage: 128GB, 256GB\nDisplay: 6.7 inches, Super AMOLED\nOS: Android 16\nNetwork: 5G'}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-[#003B73]"
              />
            </div>
            <div className="md:col-span-3">
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Long Description (Detailed Overview on PDP)
              </label>
              <textarea
                rows={4}
                value={longDescription}
                onChange={(e) => setLongDescription(e.target.value)}
                placeholder="Full detailed product overview, box contents, highlights, and features displayed below the short description on the product page..."
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-[#003B73]"
              />
            </div>
          </div>

          {/* Specs */}
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <input
              type="text"
              value={displaySpec}
              onChange={(e) => setDisplaySpec(e.target.value)}
              placeholder="Display spec"
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#003B73]"
            />
            <input
              type="text"
              value={chipSpec}
              onChange={(e) => setChipSpec(e.target.value)}
              placeholder="Processor / Chip"
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#003B73]"
            />
            <input
              type="text"
              value={cameraSpec}
              onChange={(e) => setCameraSpec(e.target.value)}
              placeholder="Camera system"
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#003B73]"
            />
            <input
              type="text"
              value={batterySpec}
              onChange={(e) => setBatterySpec(e.target.value)}
              placeholder="Battery & charging"
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#003B73]"
            />
          </div>

          {/* Phone Finder Specs (Performance Tier & Numeric Specs) */}
          <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-4">
            <p className="mb-3 text-xs font-extrabold uppercase tracking-wider text-[#003B73]">
              Phone Finder Scoring Specs (Used by /phone-finder)
            </p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
              <div>
                <label className="mb-1 block text-[11px] font-bold text-slate-600">Perf Tier (1-10)</label>
                <input
                  type="number"
                  min="1"
                  max="10"
                  value={pfTier}
                  onChange={(e) => setPfTier(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-bold outline-none focus:border-[#E84C0E]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold text-slate-600">RAM (GB)</label>
                <input
                  type="number"
                  min="1"
                  value={pfRam}
                  onChange={(e) => setPfRam(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs outline-none focus:border-[#003B73]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold text-slate-600">Storage (GB)</label>
                <input
                  type="number"
                  min="16"
                  value={pfStorage}
                  onChange={(e) => setPfStorage(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs outline-none focus:border-[#003B73]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold text-slate-600">Battery (mAh)</label>
                <input
                  type="number"
                  min="1000"
                  value={pfBattery}
                  onChange={(e) => setPfBattery(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs outline-none focus:border-[#003B73]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold text-slate-600">Main Cam (MP)</label>
                <input
                  type="number"
                  min="1"
                  value={pfMainCam}
                  onChange={(e) => setPfMainCam(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs outline-none focus:border-[#003B73]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold text-slate-600">Selfie (MP)</label>
                <input
                  type="number"
                  min="1"
                  value={pfSelfieCam}
                  onChange={(e) => setPfSelfieCam(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs outline-none focus:border-[#003B73]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold text-slate-600">Screen (in)</label>
                <input
                  type="number"
                  step="0.01"
                  min="4"
                  max="10"
                  value={pfScreen}
                  onChange={(e) => setPfScreen(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs outline-none focus:border-[#003B73]"
                />
              </div>
              <div className="flex items-end pb-1.5">
                <label className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pfHas5g}
                    onChange={(e) => setPfHas5g(e.target.checked)}
                    className="h-4 w-4 accent-[#003B73]"
                  />
                  5G Ready
                </label>
              </div>
            </div>
          </div>

          {/* Sale / Merchandising Toggles */}
          <div className="mt-4 flex flex-wrap items-center gap-5 rounded-2xl bg-white p-4 border border-slate-200">
            <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={isOnSale}
                onChange={(e) => setIsOnSale(e.target.checked)}
                className="h-4 w-4 accent-[#E84C0E]"
              />
              Enable Sale Card / Flash Deal
            </label>
            {isOnSale && (
              <input
                type="text"
                value={saleBadge}
                onChange={(e) => setSaleBadge(e.target.value)}
                placeholder="Badge e.g. Flash Deal"
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold outline-none focus:border-[#E84C0E]"
              />
            )}
            <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={isBestseller}
                onChange={(e) => setIsBestseller(e.target.checked)}
                className="h-4 w-4 accent-[#003B73]"
              />
              Show in Bestsellers
            </label>
          </div>

          {/* Dynamic Variations Builder */}
          <div className="mt-6">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
                <Layers className="h-4 w-4 text-[#E84C0E]" />
                Product Variations (Color, Storage, Price & Stock)
              </h3>
              <button
                type="button"
                onClick={addVariationRow}
                className="inline-flex items-center gap-1 rounded-full bg-[#003B73] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#E84C0E] transition-colors"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Variation
              </button>
            </div>

            <div className="space-y-3">
              {variations.map((v, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-7 items-end"
                >
                  <div>
                    <label className="mb-1 block text-[11px] font-bold text-slate-500">Color Name</label>
                    <input
                      required
                      type="text"
                      value={v.colorName}
                      onChange={(e) => updateVariation(idx, 'colorName', e.target.value)}
                      className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs outline-none focus:border-[#003B73]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-bold text-slate-500">Swatch Color</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={v.colorHex}
                        onChange={(e) => updateVariation(idx, 'colorHex', e.target.value)}
                        className="h-8 w-10 cursor-pointer rounded border border-slate-200"
                      />
                      <span className="font-mono text-[11px] text-slate-500">{v.colorHex}</span>
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-bold text-slate-500">Storage & RAM</label>
                    <div className="flex gap-1.5">
                      <input
                        required
                        type="text"
                        value={v.storage}
                        onChange={(e) => updateVariation(idx, 'storage', e.target.value)}
                        placeholder="256GB"
                        className="w-1/2 rounded-lg border border-slate-200 px-2 py-1.5 text-xs outline-none focus:border-[#003B73]"
                      />
                      <input
                        type="text"
                        value={v.ram}
                        onChange={(e) => updateVariation(idx, 'ram', e.target.value)}
                        placeholder="8GB"
                        className="w-1/2 rounded-lg border border-slate-200 px-2 py-1.5 text-xs outline-none focus:border-[#003B73]"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-bold text-slate-500">Price (KSH)</label>
                    <input
                      required
                      type="number"
                      min="1"
                      value={v.price}
                      onChange={(e) => updateVariation(idx, 'price', e.target.value)}
                      className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs outline-none focus:border-[#003B73]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-bold text-slate-500">Sale Price (KSH)</label>
                    <input
                      type="number"
                      min="1"
                      value={v.salePrice}
                      onChange={(e) => updateVariation(idx, 'salePrice', e.target.value)}
                      placeholder="Optional"
                      className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs outline-none focus:border-[#E84C0E]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-bold text-slate-500">Stock & Image</label>
                    <div className="flex gap-1.5">
                      <input
                        required
                        type="number"
                        min="0"
                        value={v.stock}
                        onChange={(e) => updateVariation(idx, 'stock', e.target.value)}
                        className="w-16 rounded-lg border border-slate-200 px-2 py-1.5 text-xs outline-none"
                      />
                      <select
                        value={v.image}
                        onChange={(e) => updateVariation(idx, 'image', e.target.value)}
                        className="flex-1 min-w-0 rounded-lg border border-slate-200 px-1.5 py-1.5 text-[11px] outline-none"
                      >
                        {IMAGE_PRESETS.map((img) => (
                          <option key={img.url} value={img.url}>
                            {img.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      disabled={variations.length <= 1}
                      onClick={() => removeVariationRow(idx)}
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-400 hover:border-red-300 hover:text-red-500 disabled:opacity-40"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => {
                resetProductForm();
                setShowProductForm(false);
              }}
              className="rounded-full border border-slate-300 px-5 py-2.5 text-xs font-bold text-slate-600 hover:bg-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-full bg-[#E84C0E] px-6 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-[#D04109] disabled:opacity-60"
            >
              <Check className="h-4 w-4" />
              {saving
                ? 'Saving...'
                : editingProductId
                ? 'Save Product Changes'
                : 'Publish Product to Store'}
            </button>
          </div>
        </form>
      )}

      {/* Tabs */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex rounded-full bg-[#F3F4F6] p-1">
          <button
            type="button"
            onClick={() => setActiveTab('products')}
            className={`rounded-full px-5 py-2 text-xs font-bold transition-all ${
              activeTab === 'products'
                ? 'bg-[#003B73] text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Products ({products.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('categories')}
            className={`rounded-full px-5 py-2 text-xs font-bold transition-all ${
              activeTab === 'categories'
                ? 'bg-[#003B73] text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Categories ({categories.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('homepage')}
            className={`rounded-full px-5 py-2 text-xs font-bold transition-all ${
              activeTab === 'homepage'
                ? 'bg-[#003B73] text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Homepage Settings
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('orders')}
            className={`rounded-full px-5 py-2 text-xs font-bold transition-all ${
              activeTab === 'orders'
                ? 'bg-[#003B73] text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Orders ({orders.length})
          </button>
        </div>

        {activeTab === 'products' && (
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter products..."
              className="w-full rounded-full border border-slate-200 bg-white py-2 pl-10 pr-4 text-xs outline-none focus:border-[#003B73]"
            />
          </div>
        )}
      </div>

      {/* PRODUCTS TABLE */}
      {activeTab === 'products' && (
        <div className="overflow-x-auto rounded-2xl border border-[#EAECEF] bg-white">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-[#F8FAFC] text-xs font-bold uppercase text-slate-500">
                <th className="p-4">Product</th>
                <th className="p-4">Category</th>
                <th className="p-4">Variations</th>
                <th className="p-4">Price</th>
                <th className="p-4">Sale Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredProducts.map((p) => {
                const { minPrice, minOriginal, hasDiscount } = getProductPriceRange(p);
                const totalStock = p.variations.reduce((s, v) => s + v.stock, 0);
                return (
                  <tr key={p.id} className="hover:bg-slate-50/70">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-slate-100 bg-white p-1">
                          <Image
                            src={p.variations[0]?.image || '/images/products/iphone-17-pro-titanium.jpg'}
                            alt={p.name}
                            fill
                            sizes="48px"
                            className="object-contain p-1"
                          />
                        </div>
                        <div>
                          <p className="font-bold text-slate-900">{p.name}</p>
                          <p className="text-xs text-slate-500">{p.brand}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                        {getCategoryName(p.category)}
                      </span>
                    </td>
                    <td className="p-4">
                      <p className="text-xs font-bold text-slate-800">
                        {p.variations.length} variant(s)
                      </p>
                      <p className="text-[11px] text-slate-500">{totalStock} units total</p>
                    </td>
                    <td className="p-4">
                      <p className="font-extrabold text-[#003B73]">{formatCurrency(minPrice)}</p>
                      {hasDiscount && (
                        <p className="text-[11px] text-slate-400 line-through">
                          {formatCurrency(minOriginal)}
                        </p>
                      )}
                    </td>
                    <td className="p-4">
                      <button
                        type="button"
                        onClick={() => handleToggleSale(p)}
                        className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold transition-colors ${
                          p.isOnSale
                            ? 'bg-[#FFF4EF] text-[#E84C0E] ring-1 ring-[#E84C0E]/30'
                            : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                        }`}
                      >
                        <Flame className="h-3 w-3" />
                        {p.isOnSale ? 'On Sale' : 'Regular'}
                      </button>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openEditProductForm(p)}
                          title="Edit Product"
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:border-[#E84C0E] hover:bg-[#FFF4EF] hover:text-[#E84C0E]"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <Link
                          href={`/product/${p.slug}`}
                          title="View in Store"
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:border-[#003B73] hover:text-[#003B73]"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDeleteProduct(p)}
                          title="Delete Product"
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-400 hover:border-red-300 hover:text-red-500"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* CATEGORIES TAB (Add & Edit Categories) */}
      {activeTab === 'categories' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Add / Edit Category Form */}
          <form
            onSubmit={handleSaveCategory}
            className="rounded-2xl border border-[#EAECEF] bg-[#F8FAFC] p-5 lg:col-span-4 h-fit"
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-extrabold text-[#003B73]">
                {editingCategoryId ? 'Edit Category' : 'Add New Category'}
              </h2>
              {editingCategoryId && (
                <button
                  type="button"
                  onClick={resetCategoryForm}
                  className="text-xs font-bold text-slate-500 hover:text-slate-800"
                >
                  Cancel
                </button>
              )}
            </div>

            <div className="space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Category Name *
                </label>
                <input
                  required
                  type="text"
                  value={catName}
                  onChange={(e) => setCatName(e.target.value)}
                  placeholder="e.g. Gaming Phones"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#003B73]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Slug (optional)
                </label>
                <input
                  type="text"
                  value={catSlug}
                  onChange={(e) => setCatSlug(e.target.value)}
                  placeholder="e.g. gaming-phones"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-mono outline-none focus:border-[#003B73]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">Description</label>
                <textarea
                  rows={2}
                  value={catDesc}
                  onChange={(e) => setCatDesc(e.target.value)}
                  placeholder="Short description for this category..."
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-[#003B73]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">
                  Category Icon Picture (Sidebar Showcase)
                </label>
                <div className="space-y-2">
                  {catImage && (
                    <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-2.5">
                      <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-slate-100 bg-white p-1">
                        <Image
                          src={catImage}
                          alt="Category preview"
                          fill
                          sizes="56px"
                          className="object-contain p-1"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-slate-800">Selected Picture</p>
                        <button
                          type="button"
                          onClick={() => setCatImage('')}
                          className="text-[11px] font-semibold text-red-500 hover:underline"
                        >
                          Remove picture
                        </button>
                      </div>
                    </div>
                  )}

                  <select
                    value={IMAGE_PRESETS.some((p) => p.url === catImage) ? catImage : ''}
                    onChange={(e) => {
                      if (e.target.value) setCatImage(e.target.value);
                    }}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold outline-none focus:border-[#003B73]"
                  >
                    <option value="">Choose from studio presets...</option>
                    {IMAGE_PRESETS.map((img) => (
                      <option key={img.url} value={img.url}>
                        {img.label}
                      </option>
                    ))}
                  </select>

                  <input
                    type="text"
                    value={catImage.startsWith('data:') ? '' : catImage}
                    onChange={(e) => setCatImage(e.target.value)}
                    placeholder="Or paste image URL (/images/... or https://...)"
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#003B73]"
                  />

                  <label className="flex cursor-pointer items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white px-3 py-2 text-xs font-bold text-[#003B73] transition-colors hover:border-[#E84C0E] hover:text-[#E84C0E]">
                    <span>Upload Picture from Device</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleCatFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <button
                type="submit"
                disabled={savingCat}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#E84C0E] py-2.5 text-xs font-bold text-white shadow-sm hover:bg-[#D04109] disabled:opacity-60"
              >
                <Check className="h-4 w-4" />
                {savingCat
                  ? 'Saving...'
                  : editingCategoryId
                  ? 'Save Category Changes'
                  : 'Add Category'}
              </button>
            </div>
          </form>

          {/* Categories List */}
          <div className="overflow-x-auto rounded-2xl border border-[#EAECEF] bg-white lg:col-span-8">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-[#F8FAFC] text-xs font-bold uppercase text-slate-500">
                  <th className="p-4">Name</th>
                  <th className="p-4">Slug</th>
                  <th className="p-4">Products</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {categories.map((cat) => {
                  const count = products.filter((p) => p.category === cat.slug).length;
                  return (
                    <tr key={cat.id} className="hover:bg-slate-50/70">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          {cat.image ? (
                            <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-slate-100 bg-white p-1">
                              <Image
                                src={cat.image}
                                alt={cat.name}
                                fill
                                sizes="48px"
                                className="object-contain p-1"
                              />
                            </div>
                          ) : (
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-xs font-bold text-slate-400">
                              IMG
                            </div>
                          )}
                          <div>
                            <p className="font-bold text-slate-900">{cat.name}</p>
                            {cat.description && (
                              <p className="text-xs text-slate-500">{cat.description}</p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="p-4 font-mono text-xs text-slate-500">{cat.slug}</td>
                      <td className="p-4">
                        <span className="rounded-full bg-[#EEF5FC] px-2.5 py-0.5 text-xs font-bold text-[#003B73]">
                          {count} item(s)
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => startEditCategory(cat)}
                            title="Edit Category"
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:border-[#E84C0E] hover:bg-[#FFF4EF] hover:text-[#E84C0E]"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteCategory(cat)}
                            title="Delete Category"
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-400 hover:border-red-300 hover:text-red-500"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* HOMEPAGE SETTINGS TAB */}
      {activeTab === 'homepage' && (
        <HomepageSettingsManager
          initialSettings={initialHomepageSettings}
          products={products}
          categories={categories}
        />
      )}

      {/* ORDERS TABLE */}
      {activeTab === 'orders' && (
        <div className="overflow-x-auto rounded-2xl border border-[#EAECEF] bg-white">
          {orders.length === 0 ? (
            <div className="p-12 text-center">
              <p className="text-base font-bold text-slate-900">No orders placed yet</p>
              <p className="mt-1 text-sm text-slate-500">
                Complete a test purchase in the checkout flow to see live orders appear here.
              </p>
            </div>
          ) : (
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-[#F8FAFC] text-xs font-bold uppercase text-slate-500">
                  <th className="p-4">Order #</th>
                  <th className="p-4">Customer</th>
                  <th className="p-4">Items</th>
                  <th className="p-4">Total</th>
                  <th className="p-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {orders.map((ord) => (
                  <tr key={ord.id} className="hover:bg-slate-50/70">
                    <td className="p-4 font-mono font-bold text-[#003B73]">{ord.orderNumber}</td>
                    <td className="p-4">
                      <p className="font-bold text-slate-900">{ord.customer.fullName}</p>
                      <p className="text-xs text-slate-500">
                        {ord.customer.email} · {ord.customer.city}
                      </p>
                    </td>
                    <td className="p-4">
                      {ord.items.map((item) => (
                        <p key={item.variationId} className="text-xs text-slate-700">
                          <strong>{item.quantity}×</strong> {item.name} ({item.colorName}, {item.storage})
                        </p>
                      ))}
                      {ord.insuranceAdded && (
                        <p className="mt-1 text-[11px] font-bold text-emerald-700">
                          + 1-Year Phone Insurance (
                          {ord.insuranceFee && ord.insuranceFee > 0
                            ? formatCurrency(ord.insuranceFee)
                            : 'FREE Promo'}
                          )
                        </p>
                      )}
                      {ord.mpesaCode && (
                        <p className="mt-0.5 font-mono text-[11px] text-[#003B73]">
                          M-Pesa: {ord.mpesaCode}
                        </p>
                      )}
                    </td>
                    <td className="p-4 font-extrabold text-[#E84C0E]">
                      {formatCurrency(ord.total)}
                    </td>
                    <td className="p-4">
                      <select
                        value={ord.status}
                        onChange={(e) =>
                          handleOrderStatusChange(ord.id, e.target.value as OrderStatus)
                        }
                        className="rounded-full border border-slate-200 bg-[#F8FAFC] px-3 py-1 text-xs font-bold text-slate-800 outline-none focus:border-[#003B73]"
                      >
                        <option value="Processing">Processing</option>
                        <option value="Confirmed">Confirmed</option>
                        <option value="Shipped">Shipped</option>
                        <option value="Delivered">Delivered</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}
