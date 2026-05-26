"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchRepo, fetchRepoReadme, formatUpdatedAt } from "../lib/github";
import { getBookmarks, toggleBookmarkInStorage } from "../lib/bookmarks";
import { LANG_COLORS } from "../data";

function Stat({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <div className="text-[11px] uppercase tracking-wider text-zinc-500 mb-1">{label}</div>
      <div className="text-[14px] font-medium text-zinc-900">{value}</div>
    </div>
  );
}

function SlideOverSkeleton() {
  return (
    <div className="animate-pulse p-7 space-y-5">
      <div className="h-4 w-20 bg-zinc-100 rounded" />
      <div className="h-6 w-2/3 bg-zinc-100 rounded" />
      <div className="h-4 w-full bg-zinc-100 rounded" />
      <div className="h-4 w-4/5 bg-zinc-100 rounded" />
      <div className="grid grid-cols-4 gap-4 pt-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="space-y-1">
            <div className="h-3 w-10 bg-zinc-100 rounded" />
            <div className="h-5 w-12 bg-zinc-100 rounded" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function RepoSlideOver({ owner, name }: { owner: string; name: string }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const close = useCallback(() => {
    setVisible(false);
    setTimeout(() => router.back(), 300);
  }, [router]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [close]);

  const { data: repo, isPending: repoLoading } = useQuery({
    queryKey: ["repo", owner, name],
    queryFn: () => fetchRepo(owner, name),
  });

  const { data: readme = "" } = useQuery({
    queryKey: ["readme", owner, name],
    queryFn: () => fetchRepoReadme(owner, name),
    enabled: !!repo,
  });

  const { data: bookmarks = [] } = useQuery({
    queryKey: ["bookmarks"],
    queryFn: getBookmarks,
    staleTime: Infinity,
  });

  const fullName = `${owner}/${name}`;
  const bookmarked = bookmarks.includes(fullName);

  const bookmark = useMutation({
    mutationFn: () => Promise.resolve(toggleBookmarkInStorage(fullName)),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: ["bookmarks"] });
      const prev = queryClient.getQueryData<string[]>(["bookmarks"]) ?? [];
      queryClient.setQueryData<string[]>(
        ["bookmarks"],
        prev.includes(fullName) ? prev.filter((b) => b !== fullName) : [...prev, fullName]
      );
      return { prev };
    },
    onError: (_e, _v, ctx) => {
      if (ctx?.prev) queryClient.setQueryData(["bookmarks"], ctx.prev);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["bookmarks"] }),
  });

  const color = repo ? LANG_COLORS[repo.language ?? ""] ?? "#888" : "#888";

  return (
    <>
      <div
        onClick={close}
        className={
          "fixed inset-0 bg-zinc-950/30 z-30 transition-opacity duration-300 " +
          (visible ? "opacity-100" : "opacity-0 pointer-events-none")
        }
      />
      <div
        className={
          "fixed top-0 right-0 h-screen w-full max-w-[560px] bg-white z-40 shadow-2xl border-l border-zinc-200 flex flex-col transition-transform duration-300 " +
          (visible ? "translate-x-0" : "translate-x-full")
        }
      >
        {repoLoading ? (
          <SlideOverSkeleton />
        ) : !repo ? (
          <div className="p-7 text-zinc-500">Repository not found.</div>
        ) : (
          <>
            {/* Header */}
            <div className="px-7 py-5 border-b border-zinc-200 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="text-[11px] uppercase tracking-wider text-zinc-500 mb-1">
                  Repository
                </div>
                <div className="text-xl font-semibold text-zinc-900 truncate">
                  {owner} / <span className="text-emerald-600">{name}</span>
                </div>
                {repo.description && (
                  <p className="text-[13px] text-zinc-600 mt-2 leading-relaxed">
                    {repo.description}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={close}
                className="shrink-0 p-2 rounded-md text-zinc-500 hover:bg-zinc-100"
                aria-label="Close"
              >
                <svg viewBox="0 0 16 16" className="w-4 h-4" fill="currentColor">
                  <path d="M3.72 3.72a.75.75 0 011.06 0L8 6.94l3.22-3.22a.75.75 0 111.06 1.06L9.06 8l3.22 3.22a.75.75 0 11-1.06 1.06L8 9.06l-3.22 3.22a.75.75 0 01-1.06-1.06L6.94 8 3.72 4.78a.75.75 0 010-1.06z" />
                </svg>
              </button>
            </div>

            {/* Stats */}
            <div className="px-7 py-4 grid grid-cols-4 gap-4 border-b border-zinc-200">
              <Stat label="Stars" value={repo.stargazers_count.toLocaleString()} />
              <Stat label="Forks" value={repo.forks_count} />
              <Stat label="Issues" value={repo.open_issues_count} />
              <Stat
                label="Language"
                value={
                  repo.language ? (
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: color }} />
                      {repo.language}
                    </span>
                  ) : (
                    "—"
                  )
                }
              />
            </div>

            <div className="flex-1 overflow-y-auto px-7 py-6">
              {/* Action row */}
              <div className="flex items-center gap-2 mb-6">
                <button
                  type="button"
                  onClick={() => bookmark.mutate()}
                  className={
                    "inline-flex items-center gap-2 px-3 py-1.5 rounded-md border text-[13px] font-medium transition-colors " +
                    (bookmarked
                      ? "border-emerald-600 text-emerald-700 bg-emerald-50"
                      : "border-zinc-300 text-zinc-700 hover:bg-zinc-50")
                  }
                >
                  <svg
                    viewBox="0 0 16 16"
                    className="w-3.5 h-3.5"
                    fill={bookmarked ? "currentColor" : "none"}
                    stroke="currentColor"
                    strokeWidth="1.5"
                  >
                    <path d="M3 2.75A1.75 1.75 0 014.75 1h6.5c.966 0 1.75.784 1.75 1.75v11.5a.75.75 0 01-1.184.614L8 11.41l-3.816 3.454A.75.75 0 013 14.25V2.75z" />
                  </svg>
                  {bookmarked ? "Bookmarked" : "Bookmark"}
                </button>
                <span className="text-[12px] text-zinc-500 ml-2">
                  {formatUpdatedAt(repo.updated_at)}
                </span>
              </div>

              {/* Topics */}
              {repo.topics.length > 0 && (
                <div className="mb-7">
                  <div className="text-[11px] uppercase tracking-wider text-zinc-500 mb-2">
                    Topics
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {repo.topics.map((t) => (
                      <span
                        key={t}
                        className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[12px] border border-emerald-100"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* README */}
              <div>
                <div className="text-[11px] uppercase tracking-wider text-zinc-500 mb-2 flex items-center gap-2">
                  <svg viewBox="0 0 16 16" className="w-3.5 h-3.5" fill="currentColor">
                    <path d="M0 1.75A.75.75 0 01.75 1h4.253c1.227 0 2.317.59 3 1.501A3.744 3.744 0 0111.006 1h4.245a.75.75 0 01.75.75v10.5a.75.75 0 01-.75.75h-4.507a2.25 2.25 0 00-1.591.659l-.622.621a.75.75 0 01-1.06 0l-.622-.621A2.25 2.25 0 005.258 13H.75a.75.75 0 01-.75-.75V1.75z" />
                  </svg>
                  README.md
                </div>
                {readme ? (
                  <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-5">
                    <pre className="text-[12.5px] leading-relaxed text-zinc-700 font-mono whitespace-pre-wrap">
                      {readme.slice(0, 2000)}
                      {readme.length > 2000 && "\n\n…"}
                    </pre>
                  </div>
                ) : (
                  <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-5 text-[13px] text-zinc-400 italic">
                    No README found.
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
}
