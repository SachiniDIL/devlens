"use client";

import { useMemo, useState } from "react";
import { generateHeatmap, HEATMAP_MONTHS } from "../data";

const HEAT_COLORS = ["#ebedf0", "#9be9a8", "#40c463", "#30a14e", "#216e39"];

function bucketize(count: number) {
  if (count <= 0) return 0;
  if (count <= 2) return 1;
  if (count <= 5) return 2;
  if (count <= 9) return 3;
  return 4;
}

function dayName(d: number) {
  return ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][d];
}

function StatTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-white border border-zinc-200 rounded-xl px-5 py-4">
      <div className="text-[11px] uppercase tracking-wider text-zinc-500 mb-1">{label}</div>
      <div className="text-xl font-semibold text-zinc-900 tabular-nums">{value}</div>
    </div>
  );
}

export default function ActivityTab({ username }: { username: string }) {
  const [hover, setHover] = useState<{ w: number; d: number; count: number } | null>(null);

  const heatmap = useMemo(() => generateHeatmap(username), [username]);

  const total = useMemo(() => heatmap.flat().reduce((a, b) => a + b, 0), [heatmap]);

  const longestStreak = useMemo(() => {
    let best = 0;
    let cur = 0;
    heatmap.forEach((week) => {
      week.forEach((d) => {
        if (d > 0) {
          cur += 1;
          best = Math.max(best, cur);
        } else cur = 0;
      });
    });
    return best;
  }, [heatmap]);

  const busiestDay = useMemo(() => {
    let max = 0;
    heatmap.forEach((w) => w.forEach((d) => (max = Math.max(max, d))));
    return max;
  }, [heatmap]);

  const CELL = 12;
  const GAP = 3;
  const ROWS = 7;
  const COLS = 52;
  const gridW = COLS * (CELL + GAP) - GAP;
  const gridH = ROWS * (CELL + GAP) - GAP;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-4">
        <StatTile label="Contributions, last year" value={total.toLocaleString()} />
        <StatTile label="Longest streak" value={`${longestStreak} days`} />
        <StatTile label="Busiest day" value={`${busiestDay} commits`} />
      </div>

      <div className="bg-white border border-zinc-200 rounded-xl p-7">
        <div className="flex items-baseline justify-between mb-5">
          <h2 className="text-base font-semibold text-zinc-900">Contribution activity</h2>
          <span className="text-[12px] text-zinc-500">52 weeks</span>
        </div>

        <div className="overflow-x-auto">
          <div className="inline-block min-w-full">
            {/* Month labels */}
            <div className="relative ml-8" style={{ width: gridW, height: 16 }}>
              {HEATMAP_MONTHS.map((m) => (
                <span
                  key={m.label}
                  className="absolute text-[11px] text-zinc-500"
                  style={{ left: m.week * (CELL + GAP) }}
                >
                  {m.label}
                </span>
              ))}
            </div>

            <div className="flex gap-2">
              {/* Day labels */}
              <div
                className="flex flex-col text-[10px] text-zinc-400"
                style={{ height: gridH, width: 24, gap: GAP, paddingTop: 0 }}
              >
                {["", "Mon", "", "Wed", "", "Fri", ""].map((d, i) => (
                  <div
                    key={i}
                    style={{ height: CELL, lineHeight: `${CELL}px` }}
                    className="tabular-nums"
                  >
                    {d}
                  </div>
                ))}
              </div>

              {/* Cells */}
              <svg width={gridW} height={gridH} className="shrink-0">
                {heatmap.map((week, wIdx) =>
                  week.map((count, dIdx) => {
                    const bucket = bucketize(count);
                    const x = wIdx * (CELL + GAP);
                    const y = dIdx * (CELL + GAP);
                    return (
                      <rect
                        key={`${wIdx}-${dIdx}`}
                        x={x}
                        y={y}
                        width={CELL}
                        height={CELL}
                        rx={2}
                        ry={2}
                        fill={HEAT_COLORS[bucket]}
                        className="cursor-pointer"
                        onMouseEnter={() => setHover({ w: wIdx, d: dIdx, count })}
                        onMouseLeave={() => setHover(null)}
                      />
                    );
                  })
                )}
              </svg>
            </div>

            {/* Hover readout / legend */}
            <div className="ml-8 mt-4 flex items-center justify-between">
              <div className="text-[12px] text-zinc-500 h-5">
                {hover ? (
                  <span>
                    <span className="text-zinc-800 font-medium tabular-nums">{hover.count}</span>{" "}
                    {hover.count === 1 ? "contribution" : "contributions"} · week{" "}
                    {hover.w + 1}, {dayName(hover.d)}
                  </span>
                ) : (
                  <span className="text-zinc-400">Hover a cell for details</span>
                )}
              </div>

              <div className="flex items-center gap-2 text-[11px] text-zinc-500">
                <span>Less</span>
                {HEAT_COLORS.map((c, i) => (
                  <span
                    key={i}
                    className="block w-3 h-3 rounded-sm"
                    style={{ backgroundColor: c }}
                  />
                ))}
                <span>More</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
