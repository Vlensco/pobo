import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { INITIAL_POS_ORDERS } from '@/lib/poboData';

const DATA_DIR = path.join(process.cwd(), 'data');
const ORDERS_FILE = path.join(DATA_DIR, 'orders_db.json');

// Helper to get local orders
function getLocalOrders() {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(ORDERS_FILE)) {
      fs.writeFileSync(ORDERS_FILE, JSON.stringify(INITIAL_POS_ORDERS, null, 2));
      return INITIAL_POS_ORDERS;
    }
    const raw = fs.readFileSync(ORDERS_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_POS_ORDERS;
  } catch (e) {
    return INITIAL_POS_ORDERS;
  }
}

// Helper to save local orders
function saveLocalOrders(orders: any[]) {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(ORDERS_FILE, JSON.stringify(orders, null, 2));
  } catch (e) {
    console.error('Error saving local orders data:', e);
  }
}

// GET /api/orders
export async function GET() {
  const orders = getLocalOrders();
  return NextResponse.json({ success: true, orders });
}

// POST /api/orders (Update full list or single order)
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { orders, order } = body;

    let current = getLocalOrders();

    if (Array.isArray(orders)) {
      current = orders;
    } else if (order && order.id) {
      const idx = current.findIndex((o: any) => o.id === order.id);
      if (idx >= 0) {
        current[idx] = { ...current[idx], ...order };
      } else {
        current.unshift(order);
      }
    }

    saveLocalOrders(current);
    return NextResponse.json({ success: true, orders: current });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
