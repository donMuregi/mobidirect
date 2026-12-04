import fs from 'fs';
import path from 'path';
import { Category, Order, Product } from './types';
import { SEED_PRODUCTS } from './seed-products';

const DATA_DIR = path.join(process.cwd(), 'data');
const PRODUCTS_FILE = path.join(DATA_DIR, 'products.json');
const ORDERS_FILE = path.join(DATA_DIR, 'orders.json');
const CATEGORIES_FILE = path.join(DATA_DIR, 'categories.json');

export const SEED_CATEGORIES: Category[] = [
  { id: 'cat-flagships', slug: 'flagships', name: 'Flagship Phones', description: 'Top-tier pro smartphones' },
  { id: 'cat-smartphones', slug: 'smartphones', name: 'Smartphones', description: 'Everyday unlocked smartphones' },
  { id: 'cat-foldables', slug: 'foldables', name: 'Foldable Phones', description: 'Next-gen folding & flip devices' },
  { id: 'cat-budget', slug: 'budget', name: 'Budget & Value', description: 'High-value everyday phones' },
  { id: 'cat-accessories', slug: 'accessories', name: 'Audio & Accessories', description: 'Earbuds, chargers, and gear' },
];

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

export function readCategories(): Category[] {
  ensureDataDir();
  if (!fs.existsSync(CATEGORIES_FILE)) {
    fs.writeFileSync(CATEGORIES_FILE, JSON.stringify(SEED_CATEGORIES, null, 2), 'utf-8');
    return SEED_CATEGORIES;
  }
  try {
    const raw = fs.readFileSync(CATEGORIES_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as Category[];
    if (!Array.isArray(parsed) || parsed.length === 0) {
      fs.writeFileSync(CATEGORIES_FILE, JSON.stringify(SEED_CATEGORIES, null, 2), 'utf-8');
      return SEED_CATEGORIES;
    }
    return parsed;
  } catch {
    return SEED_CATEGORIES;
  }
}

export function writeCategories(categories: Category[]): void {
  ensureDataDir();
  fs.writeFileSync(CATEGORIES_FILE, JSON.stringify(categories, null, 2), 'utf-8');
}

export function readProducts(): Product[] {
  ensureDataDir();
  if (!fs.existsSync(PRODUCTS_FILE)) {
    fs.writeFileSync(PRODUCTS_FILE, JSON.stringify(SEED_PRODUCTS, null, 2), 'utf-8');
    return SEED_PRODUCTS;
  }
  try {
    const raw = fs.readFileSync(PRODUCTS_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as Product[];
    if (!Array.isArray(parsed) || parsed.length === 0) {
      fs.writeFileSync(PRODUCTS_FILE, JSON.stringify(SEED_PRODUCTS, null, 2), 'utf-8');
      return SEED_PRODUCTS;
    }
    return parsed;
  } catch {
    return SEED_PRODUCTS;
  }
}

export function writeProducts(products: Product[]): void {
  ensureDataDir();
  fs.writeFileSync(PRODUCTS_FILE, JSON.stringify(products, null, 2), 'utf-8');
}

export function getProductBySlug(slug: string): Product | undefined {
  return readProducts().find((p) => p.slug === slug);
}

export function getProductById(id: string): Product | undefined {
  return readProducts().find((p) => p.id === id);
}

export function readOrders(): Order[] {
  ensureDataDir();
  if (!fs.existsSync(ORDERS_FILE)) {
    fs.writeFileSync(ORDERS_FILE, JSON.stringify([], null, 2), 'utf-8');
    return [];
  }
  try {
    const raw = fs.readFileSync(ORDERS_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as Order[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function writeOrders(orders: Order[]): void {
  ensureDataDir();
  fs.writeFileSync(ORDERS_FILE, JSON.stringify(orders, null, 2), 'utf-8');
}
