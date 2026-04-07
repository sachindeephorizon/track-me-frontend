/** Coordinate pair */
export interface LatLng {
  latitude: number;
  longitude: number;
}

/** User object returned by the auth API */
export interface User {
  id: string | number;
  name: string;
  email: string;
}

/** Raw GPS location from expo-location */
export interface RawLocation {
  coords: {
    latitude: number;
    longitude: number;
    accuracy: number | null;
    altitude: number | null;
    altitudeAccuracy: number | null;
    heading: number | null;
    speed: number | null;
  };
  timestamp: number;
}

/** Raw GPS ping forwarded to the backend (no client-side filtering) */
export interface RawPing {
  lat: number;
  lng: number;
  accuracy: number | null;
  timestamp: number;
}

/** Smoothed location returned by the backend after server-side Kalman */
export interface SmoothedLocation {
  latitude: number;
  longitude: number;
  speed: number;
  accuracy: number | null;
  moving: boolean;
  timestamp: number;
}

/** Response shape from sendPing */
export interface PingResult {
  ok: boolean;
  status: 'synced' | 'filtered' | 'rate_limited' | 'server_error' | 'offline' | 'error';
  smoothed?: SmoothedLocation;
}

/** Auth API response */
export interface AuthResponse {
  ok?: boolean;
  token?: string;
  user?: User;
  error?: string;
}

/** getMe API response */
export interface GetMeResponse {
  ok?: boolean;
  user?: User;
  error?: string;
}

/** Session distance response */
export interface SessionDistanceResponse {
  ok: boolean;
  distance: number;
}

/** Debug log entry */
export interface LogEntry {
  time: string;
  level: 'info' | 'warn' | 'error';
  message: string;
  id: number;
}
