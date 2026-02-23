import { supabase } from '../lib/supabase';
import { debugLog } from './debugService';

/**
 * Razorpay Payment Service
 *
 * Flow: Frontend → rapid-processor (plain POST, no JWT) → Razorpay Checkout
 * Works for guests, affiliates, and logged-in users — auth state is irrelevant.
 */

// ── Razorpay script loader ────────────────────────────────────────────────────
let _razorpayLoader: Promise<boolean> | null = null;
const RAZORPAY_SRC = 'https://checkout.razorpay.com/v1/checkout.js';

const loadRazorpayScript = (): Promise<boolean> => {
  if (_razorpayLoader) return _razorpayLoader;
  _razorpayLoader = new Promise((resolve) => {
    try {
      if ((window as any).Razorpay) { resolve(true); return; }
      const existing = Array.from(document.getElementsByTagName('script')).find(
        s => s.src && s.src.includes(RAZORPAY_SRC)
      );
      if (existing) {
        existing.addEventListener('load', () => resolve(!!(window as any).Razorpay));
        existing.addEventListener('error', () => resolve(false));
        return;
      }
      const script = document.createElement('script');
      script.src = RAZORPAY_SRC;
      script.async = true;
      script.onload = () => resolve(!!(window as any).Razorpay);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    } catch { resolve(false); }
  });
  return _razorpayLoader;
};

// ── Main entry point ─────────────────────────────────────────────────────────
export const initiatePayment = async (
  orderId: string,
  amount: number // in rupees
): Promise<{ paid: boolean; razorpayOrderId?: string }> => {
  try {
    // 1. Load Razorpay script
    const scriptLoaded = await loadRazorpayScript();
    if (!scriptLoaded) throw new Error('Failed to load Razorpay SDK');

    // 2. Read Key ID: admin localStorage first, then .env
    const razorpayKeyId =
      localStorage.getItem('RAZORPAY_KEY_ID') ||
      import.meta.env.VITE_RAZORPAY_KEY_ID;

    console.log('[Payment] Key ID:', razorpayKeyId);

    if (!razorpayKeyId) {
      throw new Error('Razorpay Key ID not configured. Go to Admin → Settings and enter your Key ID.');
    }

    // 3. Call rapid-processor — plain POST, no Authorization header
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    console.log('[Payment] Calling rapid-processor');

    const res = await fetch(
      `${supabaseUrl}/functions/v1/rapid-processor`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          orderId,
          amount: Math.round(amount * 100), // convert to paise
        }),
      }
    );

    const data = await res.json();
    console.log('[Payment] Razorpay order created:', data);

    if (!data.razorpayOrderId) {
      throw new Error('Failed to create Razorpay order: ' + JSON.stringify(data));
    }

    const { razorpayOrderId } = data;

    if (!(window as any).Razorpay) {
      throw new Error('Razorpay SDK not available');
    }

    // 4. Open Razorpay Checkout immediately
    return await new Promise<{ paid: boolean; razorpayOrderId?: string }>((resolve, reject) => {
      let resolved = false;

      const options: any = {
        key: razorpayKeyId,
        order_id: razorpayOrderId,
        amount: data.amount,
        currency: data.currency || 'INR',
        name: 'Jaya Janardhana',
        description: `Order #${orderId}`,
        theme: { color: '#C5A059' },
        handler: (response: any) => {
          console.log('[Payment] Payment success:', response);
          // Save payment details for the success page
          const paymentData = {
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_order_id:   response.razorpay_order_id,
            razorpay_signature:  response.razorpay_signature,
            amount: data.amount,          // in paise (from rapid-processor)
            timestamp: new Date().toISOString(),
          };
          localStorage.setItem('lastPayment', JSON.stringify(paymentData));
          // Redirect to success page — hash-based routing
          window.location.hash = '/payment/success';
          resolved = true;
          resolve({ paid: true, razorpayOrderId });
        },
        modal: {
          ondismiss: async () => {
            if (resolved) return;
            await new Promise(r => setTimeout(r, 4000));
            const status = await checkOrderStatus(orderId);
            resolved = true;
            resolve({
              paid: !!(status && (status.status === 'COMPLETED' || status.payment_status === 'paid')),
              razorpayOrderId,
            });
          },
        },
      };

      try {
        const rzp = new (window as any).Razorpay(options);
        rzp.on('payment.failed', () => {
          if (!resolved) { resolved = true; resolve({ paid: false, razorpayOrderId }); }
        });
        console.log('[Payment] Razorpay modal opened');
        rzp.open();
      } catch (err) {
        if (!resolved) reject(err);
      }
    });
  } catch (error) {
    debugLog('[Payment] Error:', String(error));
    throw error;
  }
};

// ── Order status poller ───────────────────────────────────────────────────────
export const checkOrderStatus = async (
  orderId: string
): Promise<{ status: string; payment_status?: string } | null> => {
  try {
    const { data, error } = await supabase
      .from('orders')
      .select('status, payment_status')
      .eq('id', orderId)
      .single();
    if (error) return null;
    return data;
  } catch {
    return null;
  }
};

export const paymentService = {
  initiatePayment,
  checkOrderStatus,
  loadRazorpayScript,
  loadRazorpay: loadRazorpayScript,
};

export default paymentService;
