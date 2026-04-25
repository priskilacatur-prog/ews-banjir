import { prisma } from "../lib/prisma";

setInterval(async () => {
  const sensors = await prisma.sensor.findMany();

  for (const s of sensors) {
    const last = await prisma.reading.findFirst({
      where: { sensor_id: s.id },
      orderBy: { timestamp: "desc" },
    });

    if (!last) continue;

    const diff = Date.now() - new Date(last.timestamp).getTime();

    if (diff > 3 * 60 * 1000) {
      console.log(`⚠️ SENSOR OFFLINE: ${s.id}`);
    }
  }
}, 60 * 1000);