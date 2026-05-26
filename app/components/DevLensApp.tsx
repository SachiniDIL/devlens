"use client";

import { useState, useCallback, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchUser, fetchUserRepos } from "../lib/github";
import { getDevBookmarks, toggleDevBookmarkInStorage, SavedDev } from "../lib/bookmarks";
import Sidebar from "./Sidebar";
import RepositoriesTab from "./RepositoriesTab";
import LanguagesTab from "./LanguagesTab";
import ActivityTab from "./ActivityTab";
import { BookmarkDrawer, BookmarkButton } from "./BookmarkDrawer";

export default function DevLensApp({ initialUsername }: { initialUsername: string }) {
  const router = useRouter();
  const queryClient = useQueryClient();

  const [tab, setTab] = useState("repositories");
  const [input, setInput] = useState(initialUsername);
  const [username, setUsername] = useState(initialUsername);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    setUsername(initialUsername);
    setInput(initialUsername);
  }, [initialUsername]);

  const {
    data: user,
    isPending: userLoading,
    error: userError,
  } = useQuery({
    queryKey: ["user", username],
    queryFn: () => fetchUser(username),
    retry: false,
  });

  const {
    data: reposData,
    isPending: reposLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: ["repos", username],
    queryFn: ({ pageParam }) => fetchUserRepos(username, pageParam as number),
    initialPageParam: 1,
    getNextPageParam: (lastPage, _all, lastPageParam) =>
      lastPage.length === 10 ? (lastPageParam as number) + 1 : undefined,
  });

  const repos = reposData?.pages.flat() ?? [];

  const topLanguages = useMemo(() => {
    const tally: Record<string, number> = {};
    repos.forEach((r) => {
      if (!r.language) return;
      const weight = 1 + Math.log10((r.stargazers_count || 0) + 1);
      tally[r.language] = (tally[r.language] ?? 0) + weight;
    });
    const total = Object.values(tally).reduce((a, b) => a + b, 0) || 1;
    return Object.entries(tally)
      .map(([name, w]) => ({ name, pct: Math.round((w / total) * 100) }))
      .sort((a, b) => b.pct - a.pct)
      .slice(0, 6);
  }, [repos]);

  const { data: devBookmarks = [] } = useQuery({
    queryKey: ["dev-bookmarks"],
    queryFn: getDevBookmarks,
    staleTime: Infinity,
  });

  const isDevSaved = devBookmarks.some((d) => d.login === username);

  const saveDev = useMutation({
    mutationFn: (dev: SavedDev) => Promise.resolve(toggleDevBookmarkInStorage(dev)),
    onMutate: async (dev) => {
      await queryClient.cancelQueries({ queryKey: ["dev-bookmarks"] });
      const prev = queryClient.getQueryData<SavedDev[]>(["dev-bookmarks"]) ?? [];
      const alreadySaved = prev.some((d) => d.login === dev.login);
      queryClient.setQueryData<SavedDev[]>(
        ["dev-bookmarks"],
        alreadySaved ? prev.filter((d) => d.login !== dev.login) : [...prev, dev]
      );
      return { prev };
    },
    onError: (_e, _v, ctx) => {
      if (ctx?.prev) queryClient.setQueryData(["dev-bookmarks"], ctx.prev);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["dev-bookmarks"] }),
  });

  const handleAnalyse = useCallback(() => {
    const trimmed = input.trim();
    if (!trimmed) return;
    setUsername(trimmed);
    router.replace(`/?user=${encodeURIComponent(trimmed)}`);
  }, [input, router]);

  const handleSaveDev = useCallback(() => {
    if (!user) return;
    saveDev.mutate({ login: user.login, name: user.name });
  }, [user, saveDev]);

  const errorMessage =
    userError instanceof Error ? userError.message : userError ? "Failed to load user" : null;

  const tabs = [
    { id: "repositories", label: "Repositories", count: user?.public_repos ?? null },
    { id: "languages", label: "Languages", count: null },
    { id: "activity", label: "Activity", count: null },
  ];

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900">
      <Sidebar
        user={user}
        loading={userLoading}
        topLanguages={topLanguages}
        isSaved={isDevSaved}
        onSaveDev={handleSaveDev}
      />

      {/* Main column */}
      <main className="ml-[280px] min-h-screen">
        {/* Search bar */}
        <div className="sticky top-0 z-20 bg-zinc-50/85 backdrop-blur border-b border-zinc-200">
          <div className="max-w-[1100px] mx-auto px-10 py-5 flex items-center gap-3">
            <div className="relative flex-1 max-w-xl">
              <svg
                viewBox="0 0 16 16"
                className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400"
                fill="currentColor"
              >
                <path d="M11.5 7a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0zm-.82 4.74a6 6 0 111.06-1.06l3.04 3.04a.75.75 0 11-1.06 1.06l-3.04-3.04z" />
              </svg>
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAnalyse()}
                placeholder="Search a developer by GitHub handle…"
                className="w-full pl-10 pr-4 py-2.5 text-[14px] bg-white border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-400 focus:ring-2 focus:ring-zinc-200/60 transition-all"
              />
            </div>
            <button
              type="button"
              onClick={handleAnalyse}
              className="px-4 py-2.5 text-[13px] font-medium bg-zinc-900 text-white rounded-lg hover:bg-zinc-800 transition-colors"
            >
              Analyse
            </button>
            <div className="hidden md:flex items-center gap-1.5 text-[12px] text-zinc-500 ml-2">
              <kbd className="px-1.5 py-0.5 rounded bg-zinc-100 border border-zinc-200 font-mono text-[11px]">
                ⌘
              </kbd>
              <kbd className="px-1.5 py-0.5 rounded bg-zinc-100 border border-zinc-200 font-mono text-[11px]">
                K
              </kbd>
            </div>
          </div>

          {/* Tabs */}
          <div className="max-w-[1100px] mx-auto px-10">
            <div className="flex gap-1 -mb-px">
              {tabs.map((t) => {
                const active = t.id === tab;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTab(t.id)}
                    className={
                      "px-4 py-3 text-[13.5px] font-medium border-b-2 transition-colors flex items-center gap-2 " +
                      (active
                        ? "border-zinc-900 text-zinc-900"
                        : "border-transparent text-zinc-500 hover:text-zinc-800")
                    }
                  >
                    {t.label}
                    {t.count !== null && (
                      <span
                        className={
                          "inline-flex items-center justify-center min-w-[22px] h-5 rounded-full text-[11px] font-semibold px-1.5 tabular-nums " +
                          (active ? "bg-zinc-900 text-white" : "bg-zinc-100 text-zinc-600")
                        }
                      >
                        {t.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="max-w-[1100px] mx-auto px-10 py-8">
          {errorMessage ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center mb-3">
                <svg viewBox="0 0 16 16" className="w-5 h-5 text-red-400" fill="currentColor">
                  <path d="M8 1a7 7 0 100 14A7 7 0 008 1zM7.25 4.75a.75.75 0 011.5 0v3.5a.75.75 0 01-1.5 0v-3.5zM8 10.5a1 1 0 110 2 1 1 0 010-2z" />
                </svg>
              </div>
              <div className="text-sm font-medium text-zinc-800">{errorMessage}</div>
              <div className="text-[12px] text-zinc-500 mt-1">
                Check the GitHub handle and try again.
              </div>
            </div>
          ) : tab === "repositories" ? (
            <>
              <div className="flex items-baseline justify-between mb-5">
                <h1 className="text-lg font-semibold">
                  {userLoading ? (
                    <span className="inline-block h-5 w-48 bg-zinc-200 rounded animate-pulse" />
                  ) : (
                    `${user?.public_repos ?? repos.length} public repositories`
                  )}
                </h1>
                <div className="text-[12px] text-zinc-500">Sorted by recently updated</div>
              </div>
              <RepositoriesTab
                repos={repos}
                loading={reposLoading}
                hasNextPage={!!hasNextPage}
                isFetchingNextPage={isFetchingNextPage}
                onLoadMore={() => fetchNextPage()}
              />
            </>
          ) : tab === "languages" ? (
            <LanguagesTab repos={repos} loading={reposLoading} />
          ) : (
            <ActivityTab username={username} />
          )}
        </div>
      </main>

      {/* Bookmark drawer */}
      <BookmarkDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />

      {/* Floating bookmark FAB */}
      <BookmarkButton count={devBookmarks.length} onClick={() => setDrawerOpen(true)} />
    </div>
  );
}
