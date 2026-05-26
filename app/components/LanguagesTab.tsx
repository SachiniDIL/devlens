"use client";

import { useMemo } from "react";
import { LANG_COLORS } from "../data";
import { GitHubRepo } from "../lib/github";

function SmallStat({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <div className="text-[11px] uppercase tracking-wider text-zinc-500 mb-1">{label}</div>
      <div className="text-[18px] font-semibold text-zinc-900">{value}</div>
    </div>
  );
}

export default function LanguagesTab({
  repos,
  loading,
}: {
  repos: GitHubRepo[];
  loading?: boolean;
}) {
  const breakdown = useMemo(() => {
    const tally: Record<string, number> = {};
    repos.forEach((r) => {
      if (!r.language) return;
      const weight = 1 + Math.log10((r.stargazers_count || 0) + 1);
      tally[r.language] = (tally[r.language] || 0) + weight;
    });
    const total = Object.values(tally).reduce((a, b) => a + b, 0);
    return Object.entries(tally)
      .map(([name, w]) => ({
        name,
        pct: (w / total) * 100,
        repos: repos.filter((r) => r.language === name).length,
      }))
      .sort((a, b) => b.pct - a.pct);
  }, [repos]);

  const max = breakdown[0]?.pct || 100;

  if (loading) {
    return (
      <div className="bg-white border border-zinc-200 rounded-xl p-7 animate-pulse">
        <div className="h-5 w-40 bg-zinc-100 rounded mb-2" />
        <div className="h-4 w-64 bg-zinc-100 rounded mb-7" />
        <div className="space-y-5">
          {[...Array(4)].map((_, i) => (
            <div key={i}>
              <div className="flex items-center justify-between mb-1.5">
                <div className="h-4 w-24 bg-zinc-100 rounded" />
                <div className="h-4 w-10 bg-zinc-100 rounded" />
              </div>
              <div className="h-3 bg-zinc-100 rounded-full" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border border-zinc-200 rounded-xl p-7">
      <div className="flex items-baseline justify-between mb-1">
        <h2 className="text-base font-semibold text-zinc-900">Language breakdown</h2>
        <span className="text-[12px] text-zinc-500">{repos.length} repositories analysed</span>
      </div>
      <p className="text-[13px] text-zinc-500 mb-7">
        Aggregated across all public repositories, weighted by stargazer count.
      </p>

      <div className="space-y-5">
        {breakdown.map((lang) => {
          const color = LANG_COLORS[lang.name] || "#888";
          const widthPct = (lang.pct / max) * 100;
          return (
            <div key={lang.name}>
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: color }} />
                  <span className="text-[13px] font-medium text-zinc-800">{lang.name}</span>
                  <span className="text-[12px] text-zinc-400">
                    · {lang.repos} {lang.repos === 1 ? "repo" : "repos"}
                  </span>
                </div>
                <span className="text-[13px] tabular-nums text-zinc-700 font-medium">
                  {lang.pct.toFixed(1)}%
                </span>
              </div>
              <div className="h-3 bg-zinc-100 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{ width: `${widthPct}%`, backgroundColor: color }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-8 pt-6 border-t border-zinc-200 grid grid-cols-3 gap-6">
        <SmallStat label="Languages" value={breakdown.length} />
        <SmallStat label="Primary" value={breakdown[0]?.name || "—"} />
        <SmallStat label="Primary share" value={`${(breakdown[0]?.pct || 0).toFixed(0)}%`} />
      </div>
    </div>
  );
}
