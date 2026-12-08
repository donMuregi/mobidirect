import fs from 'fs';
import path from 'path';
import { NextRequest, NextResponse } from 'next/server';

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
  try {
    const body = await request.json();
    const rawPhone = String(body.phone || '').replace(/\s+/g, '');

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
      budget: Number(body.budget) || 25000,
      use: String(body.use || 'social'),
      must: Array.isArray(body.must) ? body.must : [],
      brands: Array.isArray(body.brands) ? body.brands : [],
      picks: Array.isArray(body.picks) ? body.picks : [],
      createdAt: new Date().toISOString(),
    };

    fs.writeFileSync(ALERTS_FILE, JSON.stringify([record, ...existing], null, 2), 'utf-8');

    return NextResponse.json({ ok: true, id: record.id }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Could not save alert request.' }, { status: 400 });
  }
}
