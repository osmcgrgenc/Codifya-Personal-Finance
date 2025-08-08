import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseServerClient } from '@/lib/supabase-server';

export async function POST(request: NextRequest) {
  try {
    const supabase = await getSupabaseServerClient();
    const { error } = await supabase.auth.signOut();
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.redirect(new URL('/auth/login', request.url));
  } catch (_error) {
    return NextResponse.json({ error: 'Çıkış yapılırken hata oluştu.', errorMessage: _error }, { status: 500 });
  }
}