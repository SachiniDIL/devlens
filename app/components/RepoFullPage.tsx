"use client";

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

export default function RepoFullPage({ owner, name }: { owner: string; name: string }) {
  const router = useRouter();
  const queryClient = useQueryClient();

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

  if (repoLoading) {
    return (
      <div className="min-h-screen bg-zinc-50">
        <div className="max-w-[800px] mx-auto px-10 py-12 animate-pulse space-y-5">
          <div className="h-4 w-20 bg-zinc-200 rounded" />
          <div className="h-7 w-1/2 bg-zinc-200 rounded" />
          <div className="h-4 w-3/4 bg-zinc-200 rounded" />
          <div className="grid grid-cols-4 gap-4 pt-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="space-y-1">
                <div className="h-3 w-10 bg-zinc-200 rounded" />
                <div className="h-5 w-12 bg-zinc-200 rounded" />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!repo) {
    return (
      <div className="min-h-screen bg-zinc-50 flex items-center justify-center">
        <div className="text-zinc-500">Repository not found.</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50">
      <div className="max-w-[800px] mx-auto px-10 py-12">
        <button
          type="button"
          onClick={() => router.back()}
          className="inline-flex items-center gap-1.5 text-[13px] text-zinc-500 hover:text-zinc-800 mb-8 transition-colors"
        >
          <svg viewBox="0 0 16 16" className="w-3.5 h-3.5" fill="currentColor">
            <path d="M7.78 12.53a.75.75 0 01-1.06 0L2.47 8.28a.75.75 0 010-1.06l4.25-4.25a.75.75 0 011.06 1.06L4.81 7h7.44a.75.75 0 010 1.5H4.81l2.97 2.97a.75.75 0 010 1.06z" />
          </svg>
          Back
        </button>

        <div className="bg-white border border-zinc-200 rounded-xl overflow-hidden">
          {/* Header */}
          <div className="px-7 py-6 border-b border-zinc-200">
            <div className="text-[11px] uppercase tracking-wider text-zinc-500 mb-1">
              Repository
            </div>
            <div className="text-2xl font-semibold text-zinc-900">
              {owner} / <span className="text-emerald-600">{name}</span>
            </div>
            {repo.description && (
              <p className="text-[14px] text-zinc-600 mt-3 leading-relaxed">{repo.description}</p>
            )}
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
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: color }}
                    />
                    {repo.language}
                  </span>
                ) : (
                  "—"
                )
              }
            />
          </div>

          <div className="px-7 py-6">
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
              <a
                href={repo.html_url}
                target="_blank"
                rel="noopener noreferrer"
                className="ml-auto inline-flex items-center gap-1.5 text-[12px] text-zinc-500 hover:text-zinc-800 transition-colors"
                onClick={(e) => e.stopPropagation()}
              >
                <svg viewBox="0 0 16 16" className="w-3.5 h-3.5" fill="currentColor">
                  <path d="M7.775 3.275a.75.75 0 001.06 1.06l1.25-1.25a2 2 0 112.83 2.83l-2.5 2.5a2 2 0 01-2.83 0 .75.75 0 00-1.06 1.06 3.5 3.5 0 004.95 0l2.5-2.5a3.5 3.5 0 00-4.95-4.95l-1.25 1.25zm-4.69 9.64a2 2 0 010-2.83l2.5-2.5a2 2 0 012.83 0 .75.75 0 001.06-1.06 3.5 3.5 0 00-4.95 0l-2.5 2.5a3.5 3.5 0 004.95 4.95l1.25-1.25a.75.75 0 00-1.06-1.06l-1.25 1.25a2 2 0 01-2.83 0z" />
                </svg>
                View on GitHub
              </a>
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
                    {readme.slice(0, 3000)}
                    {readme.length > 3000 && "\n\n…"}
                  </pre>
                </div>
              ) : (
                <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-5 text-[13px] text-zinc-400 italic">
                  No README found.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
