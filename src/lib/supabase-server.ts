import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

export async function getSupabaseServerClient() {
  const cookieStore = await cookies();
  
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, ...options }) => {
              // @ts-expect-error - Supabase SSR cookie options type mismatch
              cookieStore.set(name, value, options);
            });
          } catch (error) {
            // Cookie setting might fail in some contexts, handle gracefully
            console.warn('Failed to set cookies:', error);
          }
        },
      },
    }
  );
}
