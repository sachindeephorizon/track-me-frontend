/** Coordinate pair used across geo utilities */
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

/** Result of processLocation — the cleaned GPS reading */
export interface ProcessedLocation {
  latitude: number;
  longitude: number;
  speed: number;
  accuracy: number;
  timestamp: number;
  distance: number;
  moving: boolean;
}

/** Minimal previous-location reference used between GPS ticks */
export interface PrevLocation {
  latitude: number;
  longitude: number;
  timestamp: number;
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

/** Response shape from sendPing */
export interface PingResult {
  ok: boolean;
  status: 'synced' | 'filtered' | 'rate_limited' | 'server_error' | 'offline' | 'error';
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
