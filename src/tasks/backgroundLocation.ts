import * as TaskManager from 'expo-task-manager';
import * as SecureStore from 'expo-secure-store';
import { BACKGROUND_TASK, STORAGE_KEY, BACKEND_URL } from '../config/constants';
import type { RawLocation } from '../types';

interface BackgroundLocationData {
  locations: RawLocation[];
}

/**
 * Background location task — forwards RAW GPS readings to the backend.
 *
 * No filtering, no Kalman, no gap detection here. The backend runs all
 * of that server-side and is the single source of truth. Keeping the
 * background task this thin means there's no per-device state to keep
 * in sync with the foreground or the server, and no risk of the OS
 * killing JS mid-filter.
 */
TaskManager.defineTask(
  BACKGROUND_TASK,
  async ({ data, error }: TaskManager.TaskManagerTaskBody<BackgroundLocationData>) => {
    if (error || !data) return;

    try {
      const userId = await SecureStore.getItemAsync(STORAGE_KEY);
      const locations = data.locations ?? [];
      if (!userId || locations.length === 0) return;

      for (const loc of locations) {
        const { latitude, longitude, accuracy } = loc.coords;
        if (typeof latitude !== 'number' || typeof longitude !== 'number') continue;

        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 8000);

        try {
          await fetch(`${BACKEND_URL}/${userId}/ping`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              lat: latitude,
              lng: longitude,
              accuracy: typeof accuracy === 'number' ? accuracy : null,
              timestamp: loc.timestamp,
            }),
            signal: controller.signal,
          });
        } catch {
          // Network error or aborted — next task run will retry
        } finally {
          clearTimeout(timeout);
        }
      }
    } catch (err) {
      console.error('Background sync failed:', err);
    }
  },
);
