import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

function clientIp(request: NextRequest) {
  return request.headers.get('x-vercel-forwarded-for')?.split(',')[0]?.trim()
    || request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
    || request.headers.get('x-real-ip')
    || 'unknown';
}

function deviceInfo(ua: string) {
  const device = /mobile|android|iphone|ipad/i.test(ua) ? 'Mobile / Tablet' : 'Desktop';
  const browser = /edg/i.test(ua) ? 'Edge' : /chrome/i.test(ua) ? 'Chrome' : /safari/i.test(ua) ? 'Safari' : /firefox/i.test(ua) ? 'Firefox' : 'Other';
  return { device, browser };
}

export async function GET(request: NextRequest) {
  try {
    const q = request.nextUrl.searchParams.get('q')?.trim() || '';
    const type = request.nextUrl.searchParams.get('type') || 'all';
    const supabase = getSupabaseAdmin();
    let query = supabase.from('calculations').select('*').order('created_at', { ascending: false }).limit(500);
    if (type !== 'all') query = query.eq('calculator_type', type);
    if (q) query = query.or(`expression.ilike.%${q.replaceAll(',', '')}%,result.ilike.%${q.replaceAll(',', '')}%`);
    const { data, error } = await query;
    if (error) throw error;
    return NextResponse.json(data || []);
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Unable to load history.' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    if (!body.expression || body.result === undefined || !body.calculator_type) {
      return NextResponse.json({ error: 'Missing calculation data.' }, { status: 400 });
    }
    const ua = request.headers.get('user-agent') || '';
    const info = deviceInfo(ua);
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase.from('calculations').insert({
      calculator_type: String(body.calculator_type).slice(0, 40),
      expression: String(body.expression).slice(0, 500),
      result: String(body.result).slice(0, 500),
      metadata: body.metadata || {},
      device: info.device,
      browser: info.browser,
      ip_address: clientIp(request)
    }).select().single();
    if (error) throw error;
    return NextResponse.json(data, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Unable to save calculation.' }, { status: 500 });
  }
}
