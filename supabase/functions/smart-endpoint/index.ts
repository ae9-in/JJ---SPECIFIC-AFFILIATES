import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

serve(async (req) => {
  // Get origin from request
  const origin = req.headers.get("origin") || "";

  // Allow localhost and production domains
  const allowedOrigins = [
    "http://localhost:3000",
    "http://localhost:3001",
    "http://localhost:3003",
    "http://127.0.0.1:3000",
    "http://127.0.0.1:3001",
    "http://127.0.0.1:3003",
  ];

  // Check if origin is allowed
  const isAllowed =
    allowedOrigins.some((allowed) => origin === allowed) ||
    !!origin.match(/^https:\/\/[a-zA-Z0-9.-]+\.(com|in|org)$/);

  const corsHeaders = {
    "Access-Control-Allow-Origin": isAllowed ? origin : "http://localhost:3000",
    "Access-Control-Allow-Headers":
      "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
  };

  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    // ── Auth Guard ────────────────────────────────────────────────────────────
    // Extract JWT from Authorization header
    const authHeader = req.headers.get("Authorization") || "";
    const token = authHeader.replace("Bearer ", "").trim();

    if (!token) {
      console.warn("[smart-endpoint] No Authorization token provided");
      return new Response(
        JSON.stringify({ success: false, error: "Unauthorized - missing token" }),
        {
          status: 401,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // Use service role key so supabase.auth.getUser(token) can verify any
    // user JWT without being restricted by RLS. The key never leaves this
    // function — it is NOT forwarded to the frontend.
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser(token);

    if (authError || !user) {
      console.warn("[smart-endpoint] Invalid JWT:", authError?.message);
      return new Response(
        JSON.stringify({ success: false, error: "Unauthorized - invalid token" }),
        {
          status: 401,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    console.log("[smart-endpoint] User authenticated:", user.email);
    // ── End Auth Guard ────────────────────────────────────────────────────────

    const body = await req.json();

    if (!body) {
      return new Response(
        JSON.stringify({ success: false, error: "Missing request body" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // Core logic — extend as needed
    return new Response(
      JSON.stringify({ success: true }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (err) {
    console.error("[smart-endpoint] Error:", err.message);
    return new Response(
      JSON.stringify({ success: false, error: err.message }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
