import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET() {
  const sensors = ["WL-001", "WL-002", "WL-003"];

  const readings = await prisma.reading.findMany({
    where: {
      sensor_id: { in: sensors },
      timestamp: {
        gte: new Date(Date.now() - 24 * 60 * 60 * 1000),
      },
    },
    orderBy: { timestamp: "asc" },
  });

  const data = sensors.map((id) => {
    const sensorData = readings.filter((r) => r.sensor_id === id);

    return {
      sensor_id: id,
      latest: sensorData[sensorData.length - 1] || null,
      last24h: sensorData,
    };
  });

  return NextResponse.json(data);
}