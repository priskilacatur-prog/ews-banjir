export function getStatus(sensorId: string, value: number) {
  const rules: any = {
    "WL-001": { siaga: 200, waspada: 250, awas: 300 },
    "WL-002": { siaga: 180, waspada: 230, awas: 280 },
    "WL-003": { siaga: 170, waspada: 220, awas: 270 },
  };

  const r = rules[sensorId];
  if (!r) return "UNKNOWN";

  if (value >= r.awas) return "AWAS";
  if (value >= r.waspada) return "WASPADA";
  if (value >= r.siaga) return "SIAGA";

  return "AMAN";
}