"use client";

import Link from "next/link";
import { Search } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import {
  StudyListPagination,
  type StudyListPaginationModel,
} from "@/components/studies/StudyListPagination";
import { TesterStudyCard } from "@/components/studies/StudyCard";
import {
  StudyFeedEmptyState,
  StudyFeedErrorState,
  StudyFeedSkeleton,
} from "@/components/tester/StudyFeedStates";
import { canStartDesktopRecording } from "@/lib/browser";
import type { TesterStudyCardDto } from "@/lib/study-card-types";
import { STUDY_CATEGORIES } from "@/lib/study-categories";

type ApiResponse = {
  studies: TesterStudyCardDto[];
  continueStudies: TesterStudyCardDto[];
  pagination: StudyListPaginationModel;
};

const TABS = [{ id: "ALL", label: "All" }, ...STUDY_CATEGORIES];

export function TesterStudyFeed() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const category = searchParams.get("category") ?? "ALL";
  const q = searchParams.get("q") ?? "";
  const sort = searchParams.get("sort") ?? "newest";
  const page = searchParams.get("page") ?? "1";
  const duration = searchParams.get("duration") ?? "";
  const minReward = searchParams.get("minReward") ?? "";
  const deviceOnly = searchParams.get("deviceOnly") === "1";

  const recordingCapable = useMemo(() => {
    if (typeof navigator === "undefined") return false;
    return canStartDesktopRecording(navigator.userAgent).ok;
  }, []);

  const [data, setData] = useState<ApiResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const patchParams = useCallback(
    (patch: Record<string, string | null>) => {
      const next = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(patch)) {
        if (value === null || value === "") next.delete(key);
        else next.set(key, value);
      }
      router.push(`/tester/feed?${next.toString()}`);
    },
    [router, searchParams],
  );

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (category !== "ALL") params.set("category", category);
      if (q) params.set("q", q);
      if (sort) params.set("sort", sort);
      if (page !== "1") params.set("page", page);
      if (duration) params.set("duration", duration);
      if (minReward) params.set("minReward", minReward);
      if (deviceOnly) params.set("deviceOnly", "1");
      if (recordingCapable) params.set("recordingCapable", "1");
      const res = await fetch(`/api/tester/studies?${params.toString()}`);
      if (!res.ok) throw new Error("Could not load studies");
      setData((await res.json()) as ApiResponse);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Load failed");
    } finally {
      setLoading(false);
    }
  }, [category, deviceOnly, duration, minReward, page, q, recordingCapable, sort]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (!loading && data?.pagination.page) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [data?.pagination.page, loading]);

  const filtered =
    category !== "ALL" ||
    Boolean(q) ||
    Boolean(duration) ||
    Boolean(minReward) ||
    deviceOnly;

  return (
    <div className="space-y-5">
      <div
        className="flex gap-1 overflow-x-auto border-b border-[#e1dcd2] pb-0"
        role="tablist"
        aria-label="Category"
      >
        {TABS.map((tab) => {
          const active = category === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              className={`shrink-0 border-b-2 px-3.5 pb-3 pt-1 text-sm font-medium ${
                active
                  ? "border-tf-text text-tf-text"
                  : "border-transparent text-[#4a515b] hover:text-tf-text"
              }`}
              onClick={() => patchParams({ category: tab.id, page: null })}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <label className="flex min-h-11 w-full max-w-md items-center gap-2 rounded-sm border border-[#cfc8ba] bg-white px-3 sm:w-[360px]">
          <Search className="h-4 w-4 shrink-0 text-[#5f6670]" aria-hidden />
          <input
            type="search"
            value={q}
            onChange={(e) => patchParams({ q: e.target.value, page: null })}
            placeholder="Search studies"
            className="h-10 w-full border-0 bg-transparent text-sm outline-none"
          />
        </label>
        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
          <label className="flex min-h-11 items-center gap-2 rounded-sm border border-[#cfc8ba] bg-white px-3 text-sm">
            <span className="text-[#5f6670]">Duration</span>
            <select
              className="min-w-0 flex-1 border-0 bg-transparent font-medium outline-none"
              value={duration}
              onChange={(e) =>
                patchParams({ duration: e.target.value || null, page: null })
              }
            >
              <option value="">Any duration</option>
              <option value="10">Up to 10 min</option>
              <option value="15">Up to 15 min</option>
              <option value="30">Up to 30 min</option>
            </select>
          </label>
          <label className="flex min-h-11 items-center gap-2 rounded-sm border border-[#cfc8ba] bg-white px-3 text-sm">
            <span className="text-[#5f6670]">Reward</span>
            <select
              className="min-w-0 flex-1 border-0 bg-transparent font-medium outline-none"
              value={minReward}
              onChange={(e) =>
                patchParams({ minReward: e.target.value || null, page: null })
              }
            >
              <option value="">Any reward</option>
              <option value="10">10+ USDC</option>
              <option value="20">20+ USDC</option>
              <option value="30">30+ USDC</option>
            </select>
          </label>
          <label className="col-span-2 flex min-h-11 items-center gap-2 rounded-sm border border-[#cfc8ba] bg-white px-3 text-sm sm:col-span-1">
            <span className="text-[#5f6670]">Sort</span>
            <select
              className="min-w-0 flex-1 border-0 bg-transparent font-medium outline-none"
              value={sort}
              onChange={(e) => patchParams({ sort: e.target.value, page: null })}
            >
              <option value="newest">Newest</option>
              <option value="highest_reward">Highest reward</option>
              <option value="shortest_duration">Shortest duration</option>
              <option value="fewest_spots">Fewest spots left</option>
            </select>
          </label>
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm text-[#4a515b]">
        <input
          type="checkbox"
          checked={deviceOnly}
          onChange={(e) =>
            patchParams({ deviceOnly: e.target.checked ? "1" : null, page: null })
          }
          className="h-4 w-4 rounded-sm border-[#cfc8ba]"
        />
        Available on this device only
      </label>

      {data?.continueStudies && data.continueStudies.length > 0 ? (
        <div className="space-y-2 rounded-sm border border-[#cfc8ba] bg-[#eeeae2] px-4 py-3">
          <p className="text-sm font-medium text-tf-text">Continue your test</p>
          <ul className="space-y-1 text-sm">
            {data.continueStudies.map((s) => (
              <li key={s.id}>
                <Link href={s.detailHref} className="text-[#1f5f9e] hover:underline">
                  {s.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {loading ? (
        <StudyFeedSkeleton />
      ) : error ? (
        <StudyFeedErrorState message={error} onRetry={() => void load()} />
      ) : !data || data.studies.length === 0 ? (
        <StudyFeedEmptyState
          filtered={filtered}
          onClear={() =>
            patchParams({
              category: null,
              q: null,
              duration: null,
              minReward: null,
              deviceOnly: null,
              page: null,
            })
          }
        />
      ) : (
        <>
          <div className="tf-study-grid">
            {data.studies.map((s) => (
              <TesterStudyCard key={s.id} study={s} />
            ))}
          </div>
          <StudyListPagination
            pagination={data.pagination}
            noun="studies"
            onPage={(p) => patchParams({ page: String(p) })}
          />
        </>
      )}
    </div>
  );
}