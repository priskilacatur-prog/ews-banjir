"use client";

import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { useEffect, useState } from "react";

export default function RealtimeChart({ sensorId }: { sensorId: string }) {
  const [data, setData] = useState<any[]>([]);

  const fetchData = async () => {
    const res = await fetch("/api/sensors/realtime");
    const json = await res.json();

    const sensor = json.find((s: any) => s.sensor_id === sensorId);

    if (sensor) {
      setData((prev) => [
        ...prev.slice(-20),
        {
          time: new Date().toLocaleTimeString(),
          value: sensor.value,
        },
      ]);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <XAxis dataKey="time" />
          <YAxis />
          <Tooltip />
          <Line type="monotone" dataKey="value" stroke="#0ea5e9" />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}