import { createClient } from '@supabase/supabase-js';

// Access Vite environment variables
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Validate that required environment variables are set
if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    'Missing Supabase environment variables. Ensure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are set in .env.local'
  );
}

// STRICT PROJECT CONSISTENCY CHECK
// Ensure we are connecting to the correct Supabase project: anlbejycqabgjnqaatbe
if (!supabaseUrl.includes("anlbejycqabgjnqaatbe")) {
  console.error("CRITICAL: Supabase project mismatch. Expected 'anlbejycqabgjnqaatbe'.");
  throw new Error("Supabase project mismatch: Invalid VITE_SUPABASE_URL. Must match project 'anlbejycqabgjnqaatbe'.");
}

// Initialize and export the Supabase client
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export default supabase;
