import { supabase } from '../lib/supabase';

/**
 * Invokes a Supabase Edge Function with a guaranteed fresh JWT.
 *
 * Key guarantees:
 * 1. Uses supabase.auth.getUser() which makes a live server round-trip,
 *    ensuring we never use a stale cached token from getSession().
 * 2. Throws immediately if auth is not ready (user is null or error).
 * 3. Sends both Authorization and apikey headers as required by the
 *    Supabase Edge Function gateway.
 */
export async function invokeEdgeFunction<T>(
  functionName: string,
  payload: Record<string, any>
): Promise<T> {
  // --- Auth Readiness Guard ---
  // getUser() makes a live call to the Supabase Auth server to validate
  // the token. This prevents stale-cache 401s that occur when getSession()
  // is called before onAuthStateChange has fired the INITIAL_SESSION event.
  const { data: { user }, error: userError } = await supabase.auth.getUser();

  if (userError || !user) {
    throw new Error(
      `Auth not ready for Edge Function call '${functionName}': ` +
      (userError?.message ?? 'No authenticated user found.')
    );
  }

  // --- Get fresh session for access_token ---
  // After confirming user is live, retrieve the session for the token.
  const { data: { session }, error: sessionError } = await supabase.auth.getSession();

  if (sessionError || !session) {
    throw new Error(
      `Could not retrieve session for Edge Function call '${functionName}': ` +
      (sessionError?.message ?? 'Session is null. Please log in again.')
    );
  }

  // --- Project URL Guard ---
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
  if (!supabaseUrl) {
    throw new Error('VITE_SUPABASE_URL is not defined in environment.');
  }

  const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
  if (!supabaseAnonKey) {
    throw new Error('VITE_SUPABASE_ANON_KEY is not defined in environment.');
  }

  // --- Edge Function Invocation ---
  // Authorization: Bearer <JWT>  — authenticates the request
  // apikey: <anon key>           — required by the Supabase gateway
  const response = await fetch(
    `${supabaseUrl}/functions/v1/${functionName}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${session.access_token}`,
        'apikey': supabaseAnonKey,
      },
      body: JSON.stringify(payload),
    }
  );

  if (!response.ok) {
    const text = await response.text();
    throw new Error(
      `Edge Function '${functionName}' failed (${response.status}): ${text}`
    );
  }

  return response.json() as Promise<T>;
}
