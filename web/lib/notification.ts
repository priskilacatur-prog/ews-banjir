let lastAlert: Record<string, number> = {};

export function sendAlert(sensor_id: string, status: string, value: number) {
  const now = Date.now();

  if (lastAlert[sensor_id] && now - lastAlert[sensor_id] < 10 * 60 * 1000) {
    return;
  }

  lastAlert[sensor_id] = now;

  if (status === "WASPADA" || status === "AWAS") {
    console.log(`🚨 ALERT ${sensor_id}: ${status} (${value})`);
  }
}