export const LANG_COLORS: Record<string, string> = {
  TypeScript: "#3178c6",
  JavaScript: "#f1e05a",
  Python: "#3572A5",
  Rust: "#dea584",
  Go: "#00ADD8",
  Lua: "#000080",
  HTML: "#e34c26",
  CSS: "#563d7c",
  Shell: "#89e051",
  Ruby: "#701516",
  Markdown: "#083fa1",
};

export interface HeatmapMonth {
  label: string;
  week: number;
}

function usernameToSeed(username: string): number {
  let h = 5381;
  for (let i = 0; i < username.length; i++) {
    h = (Math.imul(33, h) ^ username.charCodeAt(i)) >>> 0;
  }
  return h || 1;
}

export function generateHeatmap(username: string): number[][] {
  const weeks = 52;
  const days = 7;
  let s = usernameToSeed(username);
  const rand = () => {
    s = ((s * 1664525 + 1013904223) >>> 0);
    return (s & 0xfffffff) / 0xfffffff;
  };
  const grid: number[][] = [];
  for (let w = 0; w < weeks; w++) {
    const col: number[] = [];
    for (let d = 0; d < days; d++) {
      const isWeekend = d === 0 || d === 6;
      const trend = w / weeks;
      const base = isWeekend ? 0.6 : 2.2;
      const burst = rand() < 0.08 ? 8 : 0;
      const r = rand();
      const count = Math.max(
        0,
        Math.floor(base * (0.4 + trend * 1.4) * (r * r * 6) + burst - (r < 0.25 ? 2 : 0))
      );
      col.push(count);
    }
    grid.push(col);
  }
  return grid;
}

export const HEATMAP_MONTHS: HeatmapMonth[] = [
  { label: "Jun", week: 0 },
  { label: "Jul", week: 4 },
  { label: "Aug", week: 9 },
  { label: "Sep", week: 13 },
  { label: "Oct", week: 18 },
  { label: "Nov", week: 22 },
  { label: "Dec", week: 26 },
  { label: "Jan", week: 31 },
  { label: "Feb", week: 35 },
  { label: "Mar", week: 39 },
  { label: "Apr", week: 44 },
  { label: "May", week: 48 },
];
