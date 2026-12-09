import fs from 'fs';
import path from 'path';
import { NextRequest, NextResponse } from 'next/server';
import { assertSameOrigin } from '@/lib/admin-auth';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';
import { PriceAlertSchema } from '@/lib/validation';

const DATA_DIR = path.join(process.cwd(), 'data');
const ALERTS_FILE = path.join(DATA_DIR, 'price-alerts.json');

const KENYAN_PHONE_RE = /^(\+?254|0)[17]\d{8}$/;

interface PriceAlertRecord {
  id: string;
  phone: string;
  budget: number;
  use: string;
  must: string[];
  brands: string[];
  picks: string[];
  createdAt: string;
}

export async function POST(request: NextRequest) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: 'Forbidden origin.' }, { status: 403 });
  }

  const ip = getClientIp(request);
  const rl = checkRateLimit(`price-alerts:${ip}`, 10, 10 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: 'Too many requests. Please try again in a few minutes.' },
      { status: 429, headers: { 'Retry-After': String(rl.retryAfterSeconds) } }
    );
  }

  try {
    const raw = await request.json();
    const parsed = PriceAlertSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Please enter a valid Kenyan number, e.g. 0712 345 678.' },
        { status: 400 }
      );
    }

    const rawPhone = parsed.data.phone.replace(/\s+/g, '');
    if (!KENYAN_PHONE_RE.test(rawPhone)) {
      return NextResponse.json(
        { error: 'Please enter a valid Kenyan number, e.g. 0712 345 678.' },
        { status: 400 }
      );
    }

    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }

    let existing: PriceAlertRecord[] = [];
    if (fs.existsSync(ALERTS_FILE)) {
      try {
        existing = JSON.parse(fs.readFileSync(ALERTS_FILE, 'utf-8'));
        if (!Array.isArray(existing)) existing = [];
      } catch {
        existing = [];
      }
    }

    const record: PriceAlertRecord = {
      id: `alert-${Date.now()}`,
      phone: rawPhone,
      budget: parsed.data.budget,
      use: parsed.data.use,
      must: parsed.data.must,
      brands: parsed.data.brands,
      picks: parsed.data.picks,
      createdAt: new Date().toISOString(),
    };

    fs.writeFileSync(ALERTS_FILE, JSON.stringify([record, ...existing], null, 2), 'utf-8');

    return NextResponse.json({ ok: true, id: record.id }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Could not save alert request.' }, { status: 400 });
  }
}
