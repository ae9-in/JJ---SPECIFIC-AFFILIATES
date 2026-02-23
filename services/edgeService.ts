import { debugLog } from './debugService';
import { invokeEdgeFunction } from '../utils/edgeInvoke';

/**
 * Edge Service
 *
 * runRapidProcessor — plain fetch, no JWT (payment path)
 * runSmartEndpoint  — JWT-authenticated (future authenticated APIs)
 */

interface EdgeFunctionResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

/**
 * Call rapid-processor without any auth headers.
 * Used by non-payment callers who need rapid-processor directly.
 * (Payments go through paymentService.initiatePayment instead.)
 */
export const runRapidProcessor = async (
  payload: Record<string, any>
): Promise<EdgeFunctionResponse> => {
  try {
    debugLog('Invoking rapid-processor (no auth)', payload);

    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    if (!supabaseUrl) throw new Error('VITE_SUPABASE_URL is not set');

    const response = await fetch(`${supabaseUrl}/functions/v1/rapid-processor`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`rapid-processor error (${response.status}): ${text}`);
    }

    const data = await response.json();
    debugLog('rapid-processor response', data);
    return { success: true, data };
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : String(err);
    debugLog('runRapidProcessor error:', errorMessage);
    return { success: false, error: errorMessage, message: errorMessage };
  }
};

/**
 * Call smart-endpoint with JWT authentication.
 * Kept for future authenticated API use — NOT used in payments.
 */
export const runSmartEndpoint = async (
  payload: Record<string, any>
): Promise<EdgeFunctionResponse> => {
  try {
    debugLog('Invoking smart-endpoint (JWT auth)', payload);
    const data = await invokeEdgeFunction('smart-endpoint', payload);
    debugLog('smart-endpoint response', data);
    return { success: true, data };
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : String(err);
    debugLog('runSmartEndpoint error:', errorMessage);
    return { success: false, error: errorMessage, message: errorMessage };
  }
};

/**
 * Batch invoke multiple Edge Functions in parallel
 */
export const batchInvokeEdgeFunctions = async (
  functions: Array<{
    name: 'rapid-processor' | 'smart-endpoint';
    payload: Record<string, any>;
  }>
): Promise<EdgeFunctionResponse[]> => {
  const promises = functions.map((fn) => {
    if (fn.name === 'rapid-processor') return runRapidProcessor(fn.payload);
    if (fn.name === 'smart-endpoint') return runSmartEndpoint(fn.payload);
    return Promise.resolve({ success: false, error: `Unknown function: ${fn.name}` });
  });

  try {
    return await Promise.all(promises);
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : String(err);
    return [{ success: false, error: errorMessage }];
  }
};

export const edgeService = {
  runRapidProcessor,
  runSmartEndpoint,
  batchInvokeEdgeFunctions,
};

export default edgeService;
