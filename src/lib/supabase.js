import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

let supabaseClient = null;

if (supabaseUrl && supabaseAnonKey) {
  supabaseClient = createClient(supabaseUrl, supabaseAnonKey);
} else {
  console.error('Supabase environment variables are required. Please check your .env file and deployment settings.');
}

export const supabase = supabaseClient;
export const isSupabaseConfigured = () => Boolean(supabaseUrl && supabaseAnonKey);
