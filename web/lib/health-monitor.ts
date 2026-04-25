export function checkSensorHealth(lastSeen: number) {
  const now = Date.now();

  if (now - lastSeen > 3 * 60 * 1000) {
    return "OFFLINE";
  }

  return "ONLINE";
}