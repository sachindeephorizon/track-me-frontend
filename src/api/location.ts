import { BACKEND_URL } from '../config/constants';
import type { PingResult, RawPing, SessionDistanceResponse, SmoothedLocation } from '../types';

/**
 * Send a RAW GPS reading to the backend.
 *
 * The backend runs Kalman filtering, gap detection, stationary detection,
 * and outlier rejection on its side and returns the smoothed location in
 * the response payload. The frontend no longer does any of this locally —
 * it just forwards raw OS readings and trusts the backend.
 *
 * Aborts after 5s to prevent promise pile-up on the ping interval.
 */
export const sendPing = async (
  userId: string,
  raw: RawPing,
): Promise<PingResult> => {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);

  try {
    const res = await fetch(`${BACKEND_URL}/${userId}/ping`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        lat: raw.lat,
        lng: raw.lng,
        accuracy: raw.accuracy,
        timestamp: raw.timestamp,
      }),
      signal: controller.signal,
    });

    if (!res.ok) {
      if (res.status === 429) return { ok: false, status: 'rate_limited' };
      if (res.status >= 500) return { ok: false, status: 'server_error' };
      return { ok: false, status: 'error' };
    }

    const data = await res.json();
    if (data.filtered) {
      return { ok: true, status: 'filtered' };
    }

    const p = data.data;
    const smoothed: SmoothedLocation | undefined = p
      ? {
          latitude: p.lat,
          longitude: p.lng,
          speed: typeof p.speed === 'number' ? p.speed : 0,
          accuracy: typeof p.accuracy === 'number' ? p.accuracy : null,
          moving: !!p.moving,
          timestamp: raw.timestamp,
        }
      : undefined;

    return { ok: true, status: 'synced', smoothed };
  } catch {
    return { ok: false, status: 'offline' };
  } finally {
    clearTimeout(timeout);
  }
};

/**
 * Fetch total distance for the active session from backend.
 */
export const fetchSessionDistance = async (
  userId: string,
): Promise<number | null> => {
  try {
    const res = await fetch(`${BACKEND_URL}/user/${userId}/session-distance`, {
      headers: { 'Content-Type': 'application/json' },
    });
    if (!res.ok) return null;
    const data: SessionDistanceResponse = await res.json();
    return data.ok ? data.distance : null;
  } catch {
    return null;
  }
};

/**
 * Tell backend to flush session from Redis → PostgreSQL.
 * Aborts after 8s — fire-and-forget but shouldn't hang forever.
 */
export const sendStop = async (userId: string): Promise<void> => {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    await fetch(`${BACKEND_URL}/${userId}/stop`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
    });
  } catch {
    // Network error or timeout — ignore, session will expire naturally
  } finally {
    clearTimeout(timeout);
  }
};
