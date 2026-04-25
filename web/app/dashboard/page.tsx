"use client";

import { useEffect, useState } from "react";
import { io } from "socket.io-client";

export default function Dashboard() {
  const [data, setData] = useState<any[]>([]);

useEffect(() => {
  const socket = io("http://localhost:3000", {
    path: "/socket.io",
  });

  
  fetch("/api/sensors")
    .then((res) => res.json())
    .then(setData);

  socket.on("sensor-update", (msg) => {
    setData((prev) =>
      prev.map((s) => {
        if (s.sensor_id === msg.sensor_id) {
          const newPoint = {
            value: msg.value,
            timestamp: Date.now(),
          };

          const oldData = Array.isArray(s.last24h)
            ? s.last24h
            : [];

          const updatedChart = [...oldData, newPoint]
            .sort((a, b) => a.timestamp - b.timestamp)
            .slice(-30);

          return {
            ...s,
            latest: { value: msg.value },
            last24h: updatedChart,
          };
        }
        return s;
      })
    );
  });


  return () => {
    socket.disconnect();
  };
}, []);
  return (
    <div className="p-6 bg-[#07111f] text-white min-h-screen">
      <h1 className="text-2xl font-bold"></h1>

      <div className="grid md:grid-cols-3 gap-4 mt-6">
        {data.map((s) => (
          <div key={s.sensor_id} className="p-4 bg-gray-900 rounded-xl">
            <h2>{s.sensor_id}</h2>
            <p>Tinggi Air: {(s.latest?.value || 0) / 100} meter</p>
          </div>
        ))}
      </div>
    </div>
  );
}