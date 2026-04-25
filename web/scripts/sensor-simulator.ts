import { PrismaClient } from "@prisma/client";
import { io } from "socket.io-client";

const prisma = new PrismaClient();

const socket = io("http://localhost:3000", {
  path: "/socket.io",
});

const sensors = ["WL-001", "WL-002", "WL-003"];

const waterLevels: Record<string, number> = {
  "WL-001": 80,
  "WL-002": 60,
  "WL-003": 40,
};

function randomChange() {
  return Math.floor(Math.random() * 6) - 2;
}

setInterval(async () => {
  for (const sensor of sensors) {
    waterLevels[sensor] += randomChange();

    if (waterLevels[sensor] < 20) waterLevels[sensor] = 20;
    if (waterLevels[sensor] > 300) waterLevels[sensor] = 300;

    const value = waterLevels[sensor];

    // simpan ke database
    await prisma.reading.create({
      data: {
        sensor_id: sensor,
        value,
        unit: "cm",
        timestamp: new Date(),
      },
    });

    // kirim realtime ke dashboard
    socket.emit("sensor-update", {
      sensor_id: sensor,
      value,
      timestamp: new Date(),
    });

    console.log("📡", sensor, value);
  }
}, 1000);