import { PrismaClient } from "@prisma/client";
import fs from "fs";
import path from "path";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding sensors...");

  // 1. SEED SENSOR (WAJIB sesuai schema)
  await prisma.sensor.createMany({
    data: [
      {
        id: "WL-001",
        name: "Sungai Malinau",
        location: "Malinau Kota",
      },
      {
        id: "WL-002",
        name: "Sungai Sesayap",
        location: "Mentarang",
      },
      {
        id: "WL-003",
        name: "Sungai Bahau",
        location: "Bahau Hulu",
      },
    ],
    skipDuplicates: true,
  });

  console.log("Sensor selesai");

  // 2. SEED READINGS
  const filePath = path.join(process.cwd(), "../readings.json");
  const raw = fs.readFileSync(filePath, "utf-8");
  const data = JSON.parse(raw);

  console.log("Total readings:", data.length);

  await prisma.reading.createMany({
    data: data.map((item: any) => ({
      sensor_id: item.sensor_id,
      value: item.value,
      unit: item.unit,
      timestamp: new Date(item.timestamp),
    })),
    skipDuplicates: true,
  });

  console.log("Seed selesai 🚀");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());