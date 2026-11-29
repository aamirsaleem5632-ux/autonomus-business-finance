import { ApiClientError, request } from './client';
import type { HealthResponse } from '../types/health';

const isVercelStaticDemo =
  typeof window !== 'undefined' &&
  window.location.hostname.endsWith('.vercel.app') &&
  !import.meta.env.VITE_API_BASE_URL;

function simulatedHealth(): HealthResponse {
  return {
    status: 'degraded',
    service: 'optifinance-demo',
    version: '0.1.0',
    environment: 'demo-simulated',
    timestamp: new Date().toISOString(),
    uptimeSeconds: 0,
    memory: { heapUsedMB: 0, heapTotalMB: 0, rssMB: 0 },
    database: {
      status: 'unconfigured',
      details: 'Running in frontend simulated demo mode (no backend URL configured).',
    },
  };
}

/**
 * Fetches the backend system health check payload.
 * Routes to GET /api/health
 */
export async function getBackendHealth(): Promise<{ data: HealthResponse; latencyMs: number }> {
  if (import.meta.env.VITE_USE_SIMULATED_DATA === 'true' || isVercelStaticDemo) {
    return { data: simulatedHealth(), latencyMs: 0 };
  }

  const startTime = performance.now();
  try {
    const data = await request<HealthResponse>('/health');
    const latencyMs = Math.round(performance.now() - startTime);
    return { data, latencyMs };
  } catch (error) {
    if (error instanceof ApiClientError && (error.statusCode === 0 || error.statusCode === 404)) {
      return { data: simulatedHealth(), latencyMs: 0 };
    }
    throw error;
  }
}

/**
 * Intentionally calls the error-demo endpoint to verify global exception filter and client error handling.
 * Routes to GET /api/health/error-demo
 */
export async function testErrorHandling(): Promise<void> {
  await request('/health/error-demo');
}
