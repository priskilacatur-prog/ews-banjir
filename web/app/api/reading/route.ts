import { prisma } from "@/lib/prisma";
import { getIO } from "@/lib/socket";
import { getStatus } from "@/lib/status-engine";
import { sendAlert } from "@/lib/notification";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { sensor_id, value } = body;

    if (!sensor_id || value === undefined) {
      return NextResponse.json({ error: "Invalid data" }, { status: 400 });
    }

    const data = await prisma.reading.create({
      data: {
        sensor_id,
        value,
        unit: "cm",
        timestamp: new Date(),
      },
    });

    const status = getStatus(sensor_id, value);
    sendAlert(sensor_id, status, value);

    const io = getIO();
    io.emit("sensor-update", data);

    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}