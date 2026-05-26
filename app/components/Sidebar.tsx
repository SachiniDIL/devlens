import { LANG_COLORS } from "../data";
import { GitHubUser, getInitials, formatJoinDate } from "../lib/github";

export default function Sidebar({
  user,
  loading,
  topLanguages,
  isSaved,
  onSaveDev,
}: {
  user: GitHubUser | undefined;
  loading: boolean;
  topLanguages: { name: string; pct: number }[];
  isSaved: boolean;
  onSaveDev: () => void;
}) {
  const initials = user ? getInitials(user.name, user.login) : "??";
  const joinDate = user ? formatJoinDate(user.created_at) : "";

  return (
    <aside className="fixed top-0 left-0 h-screen w-[280px] bg-zinc-950 text-zinc-100 flex flex-col border-r border-zinc-900">
      {/* Brand */}
      <div className="px-6 py-5 border-b border-zinc-900 flex items-center gap-2.5">
        <div className="w-7 h-7 rounded-md bg-emerald-500 flex items-center justify-center">
          <svg viewBox="0 0 20 20" className="w-4 h-4 text-zinc-950" fill="currentColor">
            <path d="M10 2a8 8 0 100 16 8 8 0 000-16zm0 3a5 5 0 110 10 5 5 0 010-10zm0 2.5a2.5 2.5 0 100 5 2.5 2.5 0 000-5z" />
          </svg>
        </div>
        <span className="text-[15px] font-semibold tracking-tight">DevLens</span>
      </div>

      {/* Profile body */}
      <div className="px-6 py-6 flex flex-col items-start">
        {loading ? (
          <>
            <div className="w-20 h-20 rounded-full bg-zinc-800 animate-pulse mb-4" />
            <div className="h-5 w-32 bg-zinc-800 rounded animate-pulse" />
            <div className="h-4 w-24 bg-zinc-800 rounded animate-pulse mt-1" />
            <div className="h-3 w-full bg-zinc-800 rounded animate-pulse mt-4" />
            <div className="h-3 w-4/5 bg-zinc-800 rounded animate-pulse mt-2" />
          </>
        ) : user ? (
          <>
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-emerald-400 to-cyan-500 flex items-center justify-center text-2xl font-semibold text-zinc-950 mb-4">
              {initials}
            </div>
            <div className="text-lg font-semibold leading-tight">{user.name ?? user.login}</div>
            <div className="text-sm text-zinc-400 mt-0.5">@{user.login}</div>
            {user.bio && (
              <p className="text-[13px] text-zinc-300 leading-relaxed mt-4 line-clamp-4">
                {user.bio}
              </p>
            )}

            <button
              type="button"
              onClick={onSaveDev}
              className={
                "mt-3 inline-flex items-center gap-1.5 px-2.5 py-1 text-[12px] rounded-full border transition-colors " +
                (isSaved
                  ? "border-emerald-500 text-emerald-400 bg-emerald-500/10"
                  : "border-zinc-700 text-zinc-400 hover:border-zinc-500 hover:text-zinc-300")
              }
            >
              <svg
                viewBox="0 0 16 16"
                className="w-3 h-3"
                fill={isSaved ? "currentColor" : "none"}
                stroke="currentColor"
                strokeWidth="1.5"
              >
                <path d="M3 2.75A1.75 1.75 0 014.75 1h6.5c.966 0 1.75.784 1.75 1.75v11.5a.75.75 0 01-1.184.614L8 11.41l-3.816 3.454A.75.75 0 013 14.25V2.75z" />
              </svg>
              {isSaved ? "Saved" : "Save developer"}
            </button>

            <div className="text-[12px] text-zinc-500 mt-4 space-y-1.5">
              {user.location && (
                <div className="flex items-center gap-2">
                  <svg viewBox="0 0 16 16" className="w-3.5 h-3.5 fill-current">
                    <path d="M8 0a5 5 0 00-5 5c0 3.5 5 11 5 11s5-7.5 5-11a5 5 0 00-5-5zm0 7a2 2 0 110-4 2 2 0 010 4z" />
                  </svg>
                  <span>{user.location}</span>
                </div>
              )}
              <div className="flex items-center gap-2">
                <svg viewBox="0 0 16 16" className="w-3.5 h-3.5 fill-current">
                  <path d="M4 1.5A1.5 1.5 0 002.5 3v10A1.5 1.5 0 004 14.5h8a1.5 1.5 0 001.5-1.5V5L10 1.5H4zM10 2v3h3" />
                </svg>
                <span>{joinDate}</span>
              </div>
            </div>
          </>
        ) : null}
      </div>

      {/* Followers / following */}
      <div className="px-6 py-4 border-t border-b border-zinc-900 grid grid-cols-2 gap-2">
        {loading ? (
          <>
            <div>
              <div className="h-5 w-16 bg-zinc-800 rounded animate-pulse" />
              <div className="h-3 w-12 bg-zinc-800 rounded animate-pulse mt-1" />
            </div>
            <div>
              <div className="h-5 w-16 bg-zinc-800 rounded animate-pulse" />
              <div className="h-3 w-12 bg-zinc-800 rounded animate-pulse mt-1" />
            </div>
          </>
        ) : user ? (
          <>
            <div>
              <div className="text-lg font-semibold tabular-nums">
                {user.followers.toLocaleString()}
              </div>
              <div className="text-[11px] uppercase tracking-wider text-zinc-500">Followers</div>
            </div>
            <div>
              <div className="text-lg font-semibold tabular-nums">
                {user.following.toLocaleString()}
              </div>
              <div className="text-[11px] uppercase tracking-wider text-zinc-500">Following</div>
            </div>
          </>
        ) : null}
      </div>

      {/* Top languages */}
      <div className="px-6 py-5 flex-1 overflow-y-auto">
        <div className="text-[11px] uppercase tracking-wider text-zinc-500 mb-3">
          Top Languages
        </div>
        {loading ? (
          <div className="flex flex-wrap gap-1.5">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-7 w-20 bg-zinc-800 rounded-full animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {topLanguages.map((lang) => {
              const color = LANG_COLORS[lang.name] || "#888";
              return (
                <span
                  key={lang.name}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-zinc-900 border border-zinc-800 text-[12px] text-zinc-200"
                >
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
                  {lang.name}
                  <span className="text-zinc-500 tabular-nums">{lang.pct}%</span>
                </span>
              );
            })}
          </div>
        )}
      </div>

      <div className="px-6 py-3 border-t border-zinc-900 text-[11px] text-zinc-600">
        DevLens · GitHub Analytics
      </div>
    </aside>
  );
}
