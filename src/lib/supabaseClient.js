import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(
  supabaseUrl && 
  supabaseAnonKey && 
  supabaseUrl.trim() !== '' && 
  supabaseAnonKey.trim() !== '' &&
  !supabaseUrl.includes('your-project')
);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: { persistSession: false },
      realtime: { params: { eventsPerSecond: 10 } }
    })
  : null;

export const getSupabaseStatus = () => {
  if (!isSupabaseConfigured) {
    return {
      connected: false,
      mode: 'LOCAL_FALLBACK',
      message: 'Running in Local Reactive Mode (Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env for remote sync)'
    };
  }
  return {
    connected: true,
    mode: 'SUPABASE_CONNECTED',
    message: 'Connected to Supabase Realtime'
  };
};
