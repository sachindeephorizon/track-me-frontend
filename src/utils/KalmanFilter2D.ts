/**
 * Refined 2D Kalman Filter for GPS Tracking
 * Features: 
 * - Constant-velocity prediction
 * - Adaptive Measurement Noise (R) based on GPS accuracy
 * - Stationary drift prevention (Velocity Decay)
 * - Alpha-smoothed velocity updates to prevent overshooting
 */
export class KalmanFilter2D {
  // State: [Latitude, Longitude]
  private x: [number, number] | null = null;
  // Velocity: [Change in Lat per second, Change in Lon per second]
  private v: [number, number] = [0, 0];
  
  // Covariance and Noise parameters
  private P: number = 1;
  private Q: number = 0.00001; // Process noise (how much we trust the model)
  private R: number = 0.0001;  // Base measurement noise (how much we trust GPS)
  
  // Heuristic tuning
  private stationaryCount: number = 0;
  private readonly velocityAlpha: number = 0.5; // Smoothing factor for velocity (0-1)

  /**
   * Updates the filter with a new GPS measurement.
   * @param measurement [lat, lng]
   * @param dt Time delta in seconds since last update
   * @param accuracy GPS accuracy in meters
   * @param isStationary Optional flag from device motion sensors
   */
  update(
    measurement: [number, number],
    dt: number,
    accuracy: number,
    isStationary: boolean = false,
  ): [number, number] {
    // 1. Initialization
    if (!this.x) {
      this.x = [measurement[0], measurement[1]];
      return this.x;
    }

    // 2. Handle Stationary Logic (Prevents "Ghost Drift")
    if (isStationary) {
      this.stationaryCount++;
      // Rapidly decay velocity if we know we aren't moving
      if (this.stationaryCount >= 3) {
        this.v = [0, 0];
      } else {
        this.v = [this.v[0] * 0.2, this.v[1] * 0.2];
      }
    } else {
      this.stationaryCount = 0;
    }

    // 3. Prediction Step
    // Project state forward: x = x + v * dt
    const predicted: [number, number] = [
      this.x[0] + this.v[0] * dt,
      this.x[1] + this.v[1] * dt,
    ];
    // Project error covariance: P = P + Q
    const predictedP = this.P + this.Q;

    // 4. Adaptive Measurement Noise (R)
    // If accuracy is poor (e.g., 20m), we increase R to trust the prediction more
    const adaptiveR = this.R * Math.max(1, accuracy / 5);

    // 5. Update Step (Correction)
    // Compute Kalman Gain (K)
    const K = predictedP / (predictedP + adaptiveR);

    // Adjust state based on measurement: x = predicted + K * (measured - predicted)
    const newX: [number, number] = [
      predicted[0] + K * (measurement[0] - predicted[0]),
      predicted[1] + K * (measurement[1] - predicted[1]),
    ];

    // 6. Filtered Velocity Update
    // Instead of raw calculation, we blend the new velocity with the old one
    if (dt > 0 && !isStationary) {
      const instantV: [number, number] = [
        (newX[0] - this.x[0]) / dt,
        (newX[1] - this.x[1]) / dt,
      ];

      // Alpha-Beta filtering: v = v + alpha * (measured_v - v)
      this.v = [
        this.v[0] + this.velocityAlpha * (instantV[0] - this.v[0]),
        this.v[1] + this.velocityAlpha * (instantV[1] - this.v[1]),
      ];
    }

    // Finalize state update
    this.x = newX;
    this.P = (1 - K) * predictedP;

    return this.x;
  }

  /**
   * Resets the filter state (useful for significant teleportation/jumps)
   */
  reset(): void {
    this.x = null;
    this.v = [0, 0];
    this.P = 1;
    this.stationaryCount = 0;
  }
}