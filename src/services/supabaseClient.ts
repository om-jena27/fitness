import { createClient } from '@supabase/supabase-js';

// Read Supabase environment variables from Vite env
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase = isSupabaseConfigured 
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

/**
 * Cloud Sync status check & anonymous authentication helper.
 * If credentials are not configured, PeakForm operates in Offline-First LocalStorage mode.
 */
export async function checkCloudConnection(): Promise<{ connected: boolean; userEmail?: string; message: string }> {
  if (!isSupabaseConfigured || !supabase) {
    return {
      connected: false,
      message: 'Running in high-speed Offline-First mode (LocalStorage). Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to enable cloud multi-device sync.'
    };
  }

  try {
    const { data, error } = await supabase.auth.getSession();
    if (error) {
      return { connected: false, message: `Supabase auth check: ${error.message}` };
    }
    return {
      connected: true,
      userEmail: data.session?.user.email,
      message: data.session?.user.email 
        ? `Cloud synced with ${data.session.user.email}` 
        : 'Connected to Supabase (Guest / Anonymous session active).'
    };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown connection error';
    return { connected: false, message };
  }
}
