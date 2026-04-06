import { GPS } from '../config/constants';
import { getDistance } from './geo';
import type { ProcessedLocation, PrevLocation, RawLocation } from '../types';
import type { KalmanFilter2D } from './KalmanFilter2D';

const WINDOW_SIZE = 5;

interface BufferEntry {
  lat: number;
  lng: number;
}

/**
 * Sliding window — kept for export compatibility but NO LONGER USED
 * in processLocation. Removing it from the pipeline eliminated the
 * position lag on turns that caused scattered/looping points.
 */
export class SlidingWindow {
  private size: number;
  private buffer: BufferEntry[];

  constructor(size: number = WINDOW_SIZE) {
    this.size = size;
    this.buffer = [];
  }

  push(lat: number, lng: number): void {
    this.buffer.push({ lat, lng });
    if (this.buffer.length > this.size) this.buffer.shift();
  }

  average(): { lat: number; lng: number } | null {
    const len = this.buffer.length;
    if (len === 0) return null;
    if (len === 1) return { lat: this.buffer[0].lat, lng: this.buffer[0].lng };
    let totalWeight = 0;
    let latSum = 0;
    let lngSum = 0;
    for (let i = 0; i < len; i++) {
      const weight = i + 1;
      latSum += this.buffer[i].lat * weight;
      lngSum += this.buffer[i].lng * weight;
      totalWeight += weight;
    }
    return { lat: latSum / totalWeight, lng: lngSum / totalWeight };
  }

  reset(): void {
    this.buffer = [];
  }
}

/**
 * Core GPS processor — Kalman filter only, no sliding window.
 */
export const processLocation = (
  loc: RawLocation,
  prev: PrevLocation | null,
  kalman: KalmanFilter2D,
  accelStationary: boolean = false,
  _window: SlidingWindow | null = null,
): ProcessedLocation | null => {
  const { latitude, longitude, accuracy } = loc.coords;
  const ts = loc.timestamp;

  if (!accuracy || accuracy > GPS.MAX_ACCURACY) return null;
  if (!latitude || !longitude) return null;
  if (!ts || ts <= 0) return null;

  const point = { latitude, longitude };

  if (prev) {
    const timeDiff = ts - prev.timestamp;
    if (!timeDiff || timeDiff < GPS.MIN_TIME_MS) return null;

    const dt = timeDiff / 1000;
    const distance = getDistance(prev, point);

    if (distance > GPS.MAX_JUMP) return null;

    const rawSpeed = distance / dt;
    if (rawSpeed > GPS.MAX_SPEED) return null;

    const isStationary = accelStationary || distance < GPS.MIN_MOVEMENT;

    if (isStationary) {
      kalman.update([prev.latitude, prev.longitude], dt, accuracy, true);
      return {
        latitude: prev.latitude,
        longitude: prev.longitude,
        speed: 0,
        accuracy,
        timestamp: ts,
        distance: 0,
        moving: false,
      };
    }

    const filtered = kalman.update([latitude, longitude], dt, accuracy, false);

    const filteredDist = getDistance(prev, {
      latitude: filtered[0],
      longitude: filtered[1],
    });
    const speed = filteredDist / dt;

    return {
      latitude: filtered[0],
      longitude: filtered[1],
      speed: speed < GPS.MIN_SPEED ? 0 : speed,
      accuracy,
      timestamp: ts,
      distance: filteredDist,
      moving: true,
    };
  }

  // First reading — initialize Kalman only
  kalman.update([latitude, longitude], 1, accuracy);

  return {
    latitude,
    longitude,
    speed: 0,
    accuracy,
    timestamp: ts,
    distance: 0,
    moving: false,
  };
};
