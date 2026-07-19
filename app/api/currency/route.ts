import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const amount = Number(request.nextUrl.searchParams.get('amount') || 1);
  const from = (request.nextUrl.searchParams.get('from') || 'USD').toUpperCase();
  const to = (request.nextUrl.searchParams.get('to') || 'INR').toUpperCase();
  if (!Number.isFinite(amount) || amount < 0) return NextResponse.json({ error: 'Invalid amount.' }, { status: 400 });
  if (from === to) return NextResponse.json({ amount, result: amount, rate: 1, from, to });
  try {
    const response = await fetch(`https://api.frankfurter.dev/v1/latest?base=${encodeURIComponent(from)}&symbols=${encodeURIComponent(to)}`, { next: { revalidate: 3600 } });
    if (!response.ok) throw new Error('Currency service unavailable.');
    const data = await response.json();
    const rate = data.rates?.[to];
    if (!rate) throw new Error('Currency pair is unavailable.');
    return NextResponse.json({ amount, result: amount * rate, rate, from, to, date: data.date });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Conversion failed.' }, { status: 502 });
  }
}
