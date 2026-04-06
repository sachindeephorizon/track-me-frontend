/**
 * 2D Kalman Filter with constant-velocity prediction.
 * Adaptive R scales measurement noise by GPS accuracy.
 * Velocity is decayed when stationary to prevent ghost drift.
 */
export class KalmanFilter2D {
  x: [number, number] | null = null;
  v: [number, number] = [0, 0];
  P: number = 1;
  Q: number = 0.00001;
  R: number = 0.0001;
  stationaryCount: number = 0;

  update(
    measurement: [number, number],
    dt: number,
    accuracy: number,
    isStationary: boolean = false,
  ): [number, number] {
    if (!this.x) {
      this.x = [measurement[0], measurement[1]];
      return this.x;
    }

    if (isStationary) {
      this.stationaryCount++;
      if (this.stationaryCount >= 3) {
        this.v = [0, 0];
      } else {
        this.v = [this.v[0] * 0.2, this.v[1] * 0.2];
      }
    } else {
      this.stationaryCount = 0;
    }

    const predicted: [number, number] = [
      this.x[0] + this.v[0] * dt,
      this.x[1] + this.v[1] * dt,
    ];
    const predictedP = this.P + this.Q;

    const adaptiveR = this.R * Math.max(1, accuracy / 5);
    const K = predictedP / (predictedP + adaptiveR);

    this.x = [
      predicted[0] + K * (measurement[0] - predicted[0]),
      predicted[1] + K * (measurement[1] - predicted[1]),
    ];

    if (dt > 0 && !isStationary) {
      this.v = [
        (this.x[0] - predicted[0] + this.v[0] * dt) / dt,
        (this.x[1] - predicted[1] + this.v[1] * dt) / dt,
      ];
    }

    this.P = (1 - K) * predictedP;
    return this.x;
  }

  reset(): void {
    this.x = null;
    this.v = [0, 0];
    this.P = 1;
    this.stationaryCount = 0;
  }
}
