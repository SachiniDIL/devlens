"use client";

import { useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { LANG_COLORS } from "../data";
import { GitHubRepo, formatUpdatedAt } from "../lib/github";
import { getBookmarks, toggleBookmarkInStorage } from "../lib/bookmarks";

function RepoCard({ repo, bookmarked }: { repo: GitHubRepo; bookmarked: boolean }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const color = LANG_COLORS[repo.language ?? ""] || "#888";

  const bookmark = useMutation({
    mutationFn: () => Promise.resolve(toggleBookmarkInStorage(repo.full_name)),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: ["bookmarks"] });
      const prev = queryClient.getQueryData<string[]>(["bookmarks"]) ?? [];
      queryClient.setQueryData<string[]>(
        ["bookmarks"],
        prev.includes(repo.full_name)
          ? prev.filter((b) => b !== repo.full_name)
          : [...prev, repo.full_name]
      );
      return { prev };
    },
    onError: (_e, _v, ctx) => {
      if (ctx?.prev) queryClient.setQueryData(["bookmarks"], ctx.prev);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["bookmarks"] }),
  });

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => router.push(`/repo/${repo.owner.login}/${repo.name}`)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          router.push(`/repo/${repo.owner.login}/${repo.name}`);
        }
      }}
      className="text-left bg-white border border-zinc-200 rounded-xl p-5 hover:border-zinc-300 hover:shadow-[0_2px_8px_rgba(0,0,0,0.04)] focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/20 transition-all group flex flex-col cursor-pointer"
    >
      <div className="flex items-start justify-between gap-3 mb-2">
        <div className="flex items-center gap-2 min-w-0">
          <svg viewBox="0 0 16 16" className="w-4 h-4 text-zinc-400 shrink-0" fill="currentColor">
            <path d="M2 2.5A2.5 2.5 0 014.5 0h8.75a.75.75 0 01.75.75v12.5a.75.75 0 01-.75.75h-2.5a.75.75 0 010-1.5h1.75v-2h-8a1 1 0 00-.714 1.7.75.75 0 11-1.072 1.05A2.495 2.495 0 012 11.5v-9zm10.5-1V9h-8c-.356 0-.694.074-1 .208V2.5a1 1 0 011-1h8z" />
          </svg>
          <span className="font-semibold text-[15px] text-zinc-900 truncate group-hover:text-emerald-600 transition-colors">
            {repo.name}
          </span>
        </div>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            bookmark.mutate();
          }}
          className={
            "shrink-0 p-1.5 rounded-md transition-colors " +
            (bookmarked
              ? "text-emerald-600 hover:bg-emerald-50"
              : "text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100")
          }
          aria-label={bookmarked ? "Remove bookmark" : "Add bookmark"}
        >
          <svg
            viewBox="0 0 16 16"
            className="w-4 h-4"
            fill={bookmarked ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth="1.5"
          >
            <path d="M3 2.75A1.75 1.75 0 014.75 1h6.5c.966 0 1.75.784 1.75 1.75v11.5a.75.75 0 01-1.184.614L8 11.41l-3.816 3.454A.75.75 0 013 14.25V2.75z" />
          </svg>
        </button>
      </div>

      <p className="text-[13px] text-zinc-600 leading-relaxed line-clamp-2 mb-5 min-h-[2.6em]">
        {repo.description ?? ""}
      </p>

      <div className="flex items-center gap-4 text-[12px] text-zinc-500 mt-auto flex-wrap">
        {repo.language && (
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: color }} />
            <span className="text-zinc-700">{repo.language}</span>
          </span>
        )}
        <span className="inline-flex items-center gap-1 tabular-nums">
          <svg viewBox="0 0 16 16" className="w-3.5 h-3.5" fill="currentColor">
            <path d="M8 .25a.75.75 0 01.673.418l1.882 3.815 4.21.612a.75.75 0 01.416 1.279l-3.046 2.97.719 4.192a.75.75 0 01-1.088.791L8 12.347l-3.766 1.98a.75.75 0 01-1.088-.79l.72-4.194L.818 6.374a.75.75 0 01.416-1.28l4.21-.611L7.327.668A.75.75 0 018 .25z" />
          </svg>
          {repo.stargazers_count.toLocaleString()}
        </span>
        <span className="inline-flex items-center gap-1 tabular-nums">
          <svg viewBox="0 0 16 16" className="w-3.5 h-3.5" fill="currentColor">
            <path d="M5 5.372V3a2 2 0 114 0v2.372a2 2 0 11-1.5 0V3a.5.5 0 00-1 0v2.372a2 2 0 11-1.5 0zM8 13a2 2 0 110 4 2 2 0 010-4z" />
          </svg>
          {repo.forks_count}
        </span>
        <span className="ml-auto text-zinc-400 text-[11px]">{formatUpdatedAt(repo.updated_at)}</span>
      </div>
    </div>
  );
}

function RepoCardSkeleton() {
  return (
    <div className="bg-white border border-zinc-200 rounded-xl p-5 flex flex-col animate-pulse">
      <div className="flex items-start justify-between gap-3 mb-2">
        <div className="h-4 w-36 bg-zinc-100 rounded" />
        <div className="h-7 w-7 bg-zinc-100 rounded" />
      </div>
      <div className="h-3 w-full bg-zinc-100 rounded mb-2" />
      <div className="h-3 w-4/5 bg-zinc-100 rounded mb-5" />
      <div className="flex gap-4">
        <div className="h-3 w-16 bg-zinc-100 rounded" />
        <div className="h-3 w-10 bg-zinc-100 rounded" />
        <div className="h-3 w-10 bg-zinc-100 rounded" />
      </div>
    </div>
  );
}

export default function RepositoriesTab({
  repos,
  loading,
  hasNextPage,
  isFetchingNextPage,
  onLoadMore,
}: {
  repos: GitHubRepo[];
  loading: boolean;
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  onLoadMore: () => void;
}) {
  const { data: bookmarks = [] } = useQuery({
    queryKey: ["bookmarks"],
    queryFn: getBookmarks,
    staleTime: Infinity,
  });

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[...Array(6)].map((_, i) => (
          <RepoCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (repos.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="w-12 h-12 rounded-full bg-zinc-100 flex items-center justify-center mb-3">
          <svg viewBox="0 0 16 16" className="w-5 h-5 text-zinc-400" fill="currentColor">
            <path d="M2 2.5A2.5 2.5 0 014.5 0h8.75a.75.75 0 01.75.75v12.5a.75.75 0 01-.75.75h-2.5a.75.75 0 010-1.5h1.75v-2h-8a1 1 0 00-.714 1.7.75.75 0 11-1.072 1.05A2.495 2.495 0 012 11.5v-9zm10.5-1V9h-8c-.356 0-.694.074-1 .208V2.5a1 1 0 011-1h8z" />
          </svg>
        </div>
        <div className="text-sm font-medium text-zinc-800">No public repositories</div>
      </div>
    );
  }

  return (
    <div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {repos.map((r) => (
          <RepoCard key={r.id} repo={r} bookmarked={bookmarks.includes(r.full_name)} />
        ))}
      </div>

      {hasNextPage && (
        <div className="mt-6 flex justify-center">
          <button
            type="button"
            onClick={onLoadMore}
            disabled={isFetchingNextPage}
            className="px-5 py-2.5 text-[13px] font-medium border border-zinc-200 rounded-lg hover:bg-white hover:border-zinc-300 transition-colors disabled:opacity-50"
          >
            {isFetchingNextPage ? "Loading…" : "Load more"}
          </button>
        </div>
      )}
    </div>
  );
}
