export const BACKEND_URL = 'https://livetracker-production-e412.up.railway.app' as const;
export const BACKGROUND_TASK = 'background-location-task' as const;
export const STORAGE_KEY = 'activeUserId' as const;

export const GPS: {
  readonly MAX_ACCURACY: number;
  readonly MAX_JUMP: number;
  readonly MAX_SPEED: number;
  readonly MIN_MOVEMENT: number;
  readonly MIN_SPEED: number;
  readonly SMOOTH: number;
  readonly MIN_TIME_MS: number;
  readonly STATIONARY_COUNT: number;
  readonly GPS_INTERVAL_MOVING: number;
  readonly GPS_INTERVAL_STATIONARY: number;
} = {
  MAX_ACCURACY: 150,
  MAX_JUMP: 1000,
  MAX_SPEED: 80,
  MIN_MOVEMENT: 2,
  MIN_SPEED: 0.3,
  SMOOTH: 0.3,
  MIN_TIME_MS: 1000,
  STATIONARY_COUNT: 3,
  GPS_INTERVAL_MOVING: 5000,
  GPS_INTERVAL_STATIONARY: 12000,
};
