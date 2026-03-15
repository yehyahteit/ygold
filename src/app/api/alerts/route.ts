import { NextRequest, NextResponse } from 'next/server';
import { PriceAlert } from '@/types';
import { generateId } from '@/lib/utils';

// In-memory store (replace with DB in production)
const alertStore = new Map<string, PriceAlert>();

export async function GET() {
  const alerts = Array.from(alertStore.values());
  return NextResponse.json({ success: true, data: alerts, timestamp: new Date().toISOString() });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { karat, targetPrice, direction, email } = body;

    if (!karat || !targetPrice || !direction) {
      return NextResponse.json({ success: false, error: 'Missing required fields.' }, { status: 400 });
    }

    const alert: PriceAlert = {
      id: generateId(),
      karat,
      targetPrice: parseFloat(targetPrice),
      direction,
      enabled: true,
      createdAt: new Date().toISOString(),
      email,
    };

    alertStore.set(alert.id, alert);
    return NextResponse.json({ success: true, data: alert, timestamp: new Date().toISOString() });
  } catch {
    return NextResponse.json({ success: false, error: 'Invalid request.' }, { status: 400 });
  }
}

export async function DELETE(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  if (!id || !alertStore.has(id)) {
    return NextResponse.json({ success: false, error: 'Alert not found.' }, { status: 404 });
  }
  alertStore.delete(id);
  return NextResponse.json({ success: true, timestamp: new Date().toISOString() });
}
