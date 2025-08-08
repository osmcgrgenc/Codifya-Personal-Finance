import { getSupabaseServerClient } from './supabase-server';

/**
 * Get authenticated user (secure)
 * Uses getUser() which validates the token with Supabase Auth server
 */
export async function getUser() {
  const supabase = await getSupabaseServerClient();
  const { data } = await supabase.auth.getUser();
  return data.user;
}

/**
 * Get session for authenticated user (secure)
 * First validates user, then returns session if valid
 */
export async function getSession() {
  const supabase = await getSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  console.log({user});
  if (!user) {
    return null;
  }
  
  // If user is valid, get the session
  const { data: { session } } = await supabase.auth.getSession();
  return session;
}