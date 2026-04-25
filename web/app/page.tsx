"use client";

import { useEffect, useState } from "react";

const meta: any = {
  "WL-001": { name: "Sungai Malinau", lokasi: "Malinau Kota" },
  "WL-002": { name: "Sungai Sesayap", lokasi: "Mentarang" },
  "WL-003": { name: "Sungai Bahau", lokasi: "Bahau Hulu" },
};

const rules: any = {
  "WL-001": { siaga: 2.0, waspada: 2.5, awas: 3.0 },
  "WL-002": { siaga: 1.8, waspada: 2.3, awas: 2.8 },
  "WL-003": { siaga: 1.7, waspada: 2.2, awas: 2.7 },
};

function getStatus(id: string, v: number) {
  const r = rules[id];

  if (v >= r.awas) return "AWAS";
  if (v >= r.waspada) return "WASPADA";
  if (v >= r.siaga) return "SIAGA";
  return "AMAN";
}

function getStatusColor(status: string) {
  if (status === "AWAS") {
    return {
      border: "border-red-500/50",
      bg: "from-red-500/10 to-red-900/5",
      badge: "bg-red-500/20 text-red-300 border-red-500/30",
      line: "#ef4444",
    };
  }

  if (status === "WASPADA") {
    return {
      border: "border-yellow-500/50",
      bg: "from-yellow-500/10 to-yellow-900/5",
      badge: "bg-yellow-500/20 text-yellow-300 border-yellow-500/30",
      line: "#facc15",
    };
  }

  if (status === "SIAGA") {
    return {
      border: "border-orange-500/50",
      bg: "from-orange-500/10 to-orange-900/5",
      badge: "bg-orange-500/20 text-orange-300 border-orange-500/30",
      line: "#fb923c",
    };
  }

  return {
    border: "border-emerald-500/50",
    bg: "from-emerald-500/10 to-emerald-900/5",
    badge: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
    line: "#10b981",
  };
}

export default function Page() {
  const [data, setData] = useState<any[]>([]);

  useEffect(() => {
    fetch("/api/sensors")
      .then((r) => r.json())
      .then(setData);
  }, []);

  const makePoints = (arr: any[]) => {
    if (!arr || !arr.length) return "";

    // convert cm → meter
    const values = arr.map((d) => (d.value || 0) / 100);

    const maxValue = Math.max(...values);
    const minValue = Math.min(...values);

    const padding = 0.2;

    const adjustedMax = maxValue + padding;
    const adjustedMin = Math.max(minValue - padding, 0);

    const step = 280 / (arr.length - 1 || 1);

    return arr
      .map((d, i) => {
        const x = i * step;
        const value = (d.value || 0) / 100;

        const normalized =
          (value - adjustedMin) /
          (adjustedMax - adjustedMin || 1);

        const y = 110 - normalized * 80;

        return `${x},${y}`;
      })
      .join(" ");
  };

  return (
    <div className="min-h-screen bg-[#07111f] text-white p-6">
      {/* HEADER */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-wide">
          EWS BANJIR
        </h1>
        <p className="text-gray-400 text-sm">
          Sistem Monitoring Dini Ketinggian Air Sungai
        </p>
      </div>

      
      <div className="grid md:grid-cols-3 gap-6">
        {data.map((s) => {
          const value = (s.latest?.value || 0) / 100;
          const status = getStatus(s.sensor_id, value);
          const m = meta[s.sensor_id];
          const color = getStatusColor(status);

          return (
            <div
              key={s.sensor_id}
              className={`
                rounded-2xl
                border
                ${color.border}
                bg-gradient-to-b
                ${color.bg}
                backdrop-blur-md
                shadow-xl
                p-5
                hover:scale-[1.02]
                transition-all
                duration-300
              `}
            >
             
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-xs text-slate-400">
                    {s.sensor_id}
                  </p>

                  <h2 className="text-lg font-bold mt-1">
                    {m.name}
                  </h2>

                  <p className="text-sm text-slate-400">
                    {m.lokasi}
                  </p>
                </div>

                <span
                  className={`
                    text-xs
                    px-3
                    py-1
                    rounded-full
                    border
                    font-semibold
                    ${color.badge}
                  `}
                >
                  {status}
                </span>
              </div>

             
              <div className="mt-5">
                <p className="text-sm text-slate-400">
                  Tinggi Muka Air
                </p>

                <div className="flex items-end gap-2">
                  <h1 className="text-4xl font-bold">
                    {value.toFixed(2)}
                  </h1>
                  <span className="text-slate-400 mb-1">
                    meter
                  </span>
                </div>
              </div>

            
              <div className="mt-6">
                <div className="flex justify-between mb-3">
                  <p className="text-sm text-slate-400">
                    Grafik 24 Jam
                  </p>
                  <p className="text-xs text-slate-500">
                    realtime
                  </p>
                </div>

                <div className="bg-black/20 rounded-xl p-3 border border-white/5">
                  <svg
                    width="100%"
                    height="130"
                    viewBox="0 0 280 130"
                    className="overflow-visible"
                  >
                    <defs>
                      <linearGradient
                        id={`gradient-${s.sensor_id}`}
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="0%"
                          stopColor={color.line}
                          stopOpacity="0.45"
                        />
                        <stop
                          offset="100%"
                          stopColor={color.line}
                          stopOpacity="0"
                        />
                      </linearGradient>
                    </defs>

                   
                    {[25, 50, 75, 100].map((y, i) => (
                      <line
                        key={i}
                        x1="0"
                        y1={y}
                        x2="280"
                        y2={y}
                        stroke="rgba(255,255,255,0.08)"
                        strokeDasharray="4"
                      />
                    ))}

                    
                    <polygon
                      fill={`url(#gradient-${s.sensor_id})`}
                      points={`${makePoints(s.last24h)} 280,120 0,120`}
                    />

                
                    <polyline
                      fill="none"
                      stroke={color.line}
                      strokeWidth="3"
                      strokeLinejoin="round"
                      strokeLinecap="round"
                      points={makePoints(s.last24h)}
                    />

                  
                    {s.last24h?.map((d: any, i: number) => {
                      const step =
                        280 / (s.last24h.length - 1 || 1);

                      const values = s.last24h.map(
                        (x: any) => (x.value || 0) / 100
                      );

                      const maxValue = Math.max(...values);
                      const minValue = Math.min(...values);

                      const padding = 0.2;
                      const adjustedMax = maxValue + padding;
                      const adjustedMin = Math.max(
                        minValue - padding,
                        0
                      );

                      const value = (d.value || 0) / 100;

                      const normalized =
                        (value - adjustedMin) /
                        (adjustedMax - adjustedMin || 1);

                      const x = i * step;
                      const y = 110 - normalized * 80;

                      return (
                        <circle
                          key={i}
                          cx={x}
                          cy={y}
                          r="4"
                          fill={color.line}
                        />
                      );
                    })}
                  </svg>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}