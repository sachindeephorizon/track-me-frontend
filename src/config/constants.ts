export const BACKEND_URL = 'https://livetracker-production-e412.up.railway.app' as const;
export const BACKGROUND_TASK = 'background-location-task' as const;
export const STORAGE_KEY = 'activeUserId' as const;

// All GPS filtering / thresholds now live server-side. The client only
// needs the OS sample interval for `Location.watchPositionAsync`.
export const GPS: {
  readonly GPS_INTERVAL_MOVING: number;
} = {
  GPS_INTERVAL_MOVING: 5000,
};
