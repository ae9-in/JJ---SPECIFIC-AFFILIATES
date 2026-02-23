import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response("ok", {
      headers: corsHeaders,
    });
  }

  try {
    // Extract JWT from Authorization header
    const authHeader = req.headers.get("Authorization") || "";
    const token = authHeader.replace("Bearer ", "");

    if (!token) {
      console.warn("[create-payment] No Authorization token provided");
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: "Unauthorized - missing token" 
        }),
        {
          status: 401,
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        }
      );
    }

    // Verify user with Supabase
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") || "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || ""
    );

    const { data: { user }, error: authError } = await supabase.auth.getUser(token);

    if (authError || !user) {
      console.warn("[create-payment] Invalid token:", authError?.message);
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: "Unauthorized - invalid token" 
        }),
        {
          status: 401,
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        }
      );
    }

    console.log("[create-payment] User authenticated:", user.email);

    // Parse request body
    const { order_id, amount } = await req.json();

    if (!order_id || !amount) {
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: "Missing order_id or amount" 
        }),
        {
          status: 400,
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        }
      );
    }

    // Get Razorpay credentials from environment
    const razorpayKeyId = Deno.env.get("RAZORPAY_KEY_ID");
    const razorpayKeySecret = Deno.env.get("RAZORPAY_KEY_SECRET");

    if (!razorpayKeyId || !razorpayKeySecret) {
      console.error("[create-payment] Razorpay credentials not configured");
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: "Payment service configuration error" 
        }),
        {
          status: 500,
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        }
      );
    }

    // Create Razorpay order
    console.log("[create-payment] Creating Razorpay order for order_id:", order_id, "amount:", amount);

    const razorpayResponse = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": "Basic " + btoa(`${razorpayKeyId}:${razorpayKeySecret}`),
      },
      body: JSON.stringify({
        amount: amount, // amount in paise
        currency: "INR",
        receipt: order_id,
        notes: {
          order_id: order_id,
          user_id: user.id,
        },
      }),
    });

    if (!razorpayResponse.ok) {
      const errorText = await razorpayResponse.text();
      console.error("[create-payment] Razorpay API error:", razorpayResponse.status, errorText);
      
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: `Razorpay API error: ${razorpayResponse.status}` 
        }),
        {
          status: razorpayResponse.status,
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        }
      );
    }

    const razorpayOrder = await razorpayResponse.json();

    console.log("[create-payment] Razorpay order created:", razorpayOrder.id);

    // Return success response with Razorpay order ID
    return new Response(
      JSON.stringify({
        success: true,
        razorpayOrderId: razorpayOrder.id,
      }),
      {
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  } catch (err) {
    console.error("[create-payment] Error:", err.message);
    
    return new Response(
      JSON.stringify({
        success: false,
        error: `Server error: ${err.message}`,
      }),
      {
        status: 500,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  }
});
