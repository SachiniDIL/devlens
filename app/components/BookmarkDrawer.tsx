"use client";

import { useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getDevBookmarks,
  toggleDevBookmarkInStorage,
  devColor,
  SavedDev,
} from "../lib/bookmarks";
import { getInitials } from "../lib/github";

export function BookmarkDrawer({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const { data: bookmarks = [] } = useQuery({
    queryKey: ["dev-bookmarks"],
    queryFn: getDevBookmarks,
    staleTime: Infinity,
  });

  const remove = useMutation({
    mutationFn: (dev: SavedDev) => Promise.resolve(toggleDevBookmarkInStorage(dev)),
    onMutate: async (dev) => {
      await queryClient.cancelQueries({ queryKey: ["dev-bookmarks"] });
      const prev = queryClient.getQueryData<SavedDev[]>(["dev-bookmarks"]) ?? [];
      queryClient.setQueryData<SavedDev[]>(
        ["dev-bookmarks"],
        prev.filter((d) => d.login !== dev.login)
      );
      return { prev };
    },
    onError: (_e, _v, ctx) => {
      if (ctx?.prev) queryClient.setQueryData(["dev-bookmarks"], ctx.prev);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["dev-bookmarks"] }),
  });

  return (
    <>
      <div
        onClick={onClose}
        className={
          "fixed inset-0 bg-zinc-950/30 z-40 transition-opacity " +
          (open ? "opacity-100" : "opacity-0 pointer-events-none")
        }
      />
      <div
        className={
          "fixed top-0 right-0 h-screen w-full max-w-[400px] bg-white z-50 shadow-2xl border-l border-zinc-200 flex flex-col transition-transform duration-300 " +
          (open ? "translate-x-0" : "translate-x-full")
        }
      >
        <div className="px-6 py-5 border-b border-zinc-200 flex items-center justify-between">
          <div>
            <div className="text-[11px] uppercase tracking-wider text-zinc-500 mb-0.5">Saved</div>
            <div className="text-lg font-semibold text-zinc-900">Bookmarked developers</div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-md text-zinc-500 hover:bg-zinc-100"
            aria-label="Close drawer"
          >
            <svg viewBox="0 0 16 16" className="w-4 h-4" fill="currentColor">
              <path d="M3.72 3.72a.75.75 0 011.06 0L8 6.94l3.22-3.22a.75.75 0 111.06 1.06L9.06 8l3.22 3.22a.75.75 0 11-1.06 1.06L8 9.06l-3.22 3.22a.75.75 0 01-1.06-1.06L6.94 8 3.72 4.78a.75.75 0 010-1.06z" />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          {bookmarks.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <div className="w-12 h-12 mx-auto rounded-full bg-zinc-100 flex items-center justify-center mb-3">
                <svg viewBox="0 0 16 16" className="w-5 h-5 text-zinc-400" fill="currentColor">
                  <path d="M3 2.75A1.75 1.75 0 014.75 1h6.5c.966 0 1.75.784 1.75 1.75v11.5a.75.75 0 01-1.184.614L8 11.41l-3.816 3.454A.75.75 0 013 14.25V2.75z" />
                </svg>
              </div>
              <div className="text-sm font-medium text-zinc-800">No bookmarks yet</div>
              <div className="text-[12px] text-zinc-500 mt-1">
                Search for a developer and save them to come back later.
              </div>
            </div>
          ) : (
            <ul className="divide-y divide-zinc-100">
              {bookmarks.map((b) => (
                <li
                  key={b.login}
                  className="px-6 py-3.5 flex items-center gap-3 hover:bg-zinc-50 group"
                >
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center text-[13px] font-semibold text-white shrink-0"
                    style={{ backgroundColor: devColor(b.login) }}
                  >
                    {getInitials(b.name, b.login)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[14px] font-medium text-zinc-900 truncate">
                      {b.name ?? b.login}
                    </div>
                    <div className="text-[12px] text-zinc-500 truncate">@{b.login}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => remove.mutate(b)}
                    className="opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded-md text-zinc-500 hover:bg-zinc-200 hover:text-zinc-800"
                    aria-label={`Remove ${b.name ?? b.login}`}
                  >
                    <svg viewBox="0 0 16 16" className="w-3.5 h-3.5" fill="currentColor">
                      <path d="M11 1.75V3h2.25a.75.75 0 010 1.5H2.75a.75.75 0 010-1.5H5V1.75C5 .784 5.784 0 6.75 0h2.5C10.216 0 11 .784 11 1.75zM4.496 6.675a.75.75 0 10-1.492.15l.66 6.6A1.75 1.75 0 005.405 15h5.19c.9 0 1.652-.681 1.741-1.576l.66-6.6a.75.75 0 00-1.492-.149l-.66 6.6a.25.25 0 01-.249.225h-5.19a.25.25 0 01-.249-.225l-.66-6.6z" />
                    </svg>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="px-6 py-4 border-t border-zinc-200 text-[12px] text-zinc-500">
          {bookmarks.length} {bookmarks.length === 1 ? "developer" : "developers"} saved
        </div>
      </div>
    </>
  );
}

export function BookmarkButton({
  count,
  onClick,
}: {
  count: number;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="fixed bottom-6 right-6 z-30 bg-zinc-950 text-white rounded-full pl-4 pr-5 py-3 shadow-lg hover:shadow-xl hover:bg-zinc-800 transition-all flex items-center gap-2.5"
    >
      <svg viewBox="0 0 16 16" className="w-4 h-4" fill="currentColor">
        <path d="M3 2.75A1.75 1.75 0 014.75 1h6.5c.966 0 1.75.784 1.75 1.75v11.5a.75.75 0 01-1.184.614L8 11.41l-3.816 3.454A.75.75 0 013 14.25V2.75z" />
      </svg>
      <span className="text-[13px] font-medium">Bookmarks</span>
      <span className="inline-flex items-center justify-center min-w-[20px] h-5 rounded-full bg-emerald-500 text-zinc-950 text-[11px] font-semibold px-1.5 tabular-nums">
        {count}
      </span>
    </button>
  );
}
