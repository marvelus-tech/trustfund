"use client";

import { Search } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { OwnerStudyCard } from "@/components/studies/StudyCard";
import {
  StudyListPagination,
  type StudyListPaginationModel,
} from "@/components/studies/StudyListPagination";
import type { OwnerStudyCardDto } from "@/lib/study-card-types";
import {
  StudyFeedEmptyState,
  StudyFeedErrorState,
  StudyFeedSkeleton,
} from "@/components/tester/StudyFeedStates";

type ApiResponse = {
  studies: OwnerStudyCardDto[];
  statusCounts: Record<string, number>;
  pagination: StudyListPaginationModel;
};

const STATUS_TABS = [
  { id: "ALL", label: "All" },
  { id: "DRAFT", label: "Draft" },
  { id: "ACTIVE", label: "Active" },
  { id: "REVIEWING", label: "Reviewing" },
  { id: "COMPLETED", label: "Completed" },
] as const;

export function OwnerStudyFeed() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tab = searchParams.get("tab") ?? "ALL";
  const q = searchParams.get("q") ?? "";
  const sort = searchParams.get("sort") ?? "recently_updated";
  const page = searchParams.get("page") ?? "1";
  const needsReview = searchParams.get("needsReview") === "1";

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
      router.push(`/brand/dashboard?${next.toString()}`);
    },
    [router, searchParams],
  );

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (tab !== "ALL") params.set("tab", tab);
      if (q) params.set("q", q);
      if (sort) params.set("sort", sort);
      if (page !== "1") params.set("page", page);
      if (needsReview) params.set("needsReview", "1");
      const res = await fetch(`/api/brand/studies?${params.toString()}`);
      if (!res.ok) throw new Error("Could not load studies");
      setData((await res.json()) as ApiResponse);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Load failed");
    } finally {
      setLoading(false);
    }
  }, [needsReview, page, q, sort, tab]);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = tab !== "ALL" || Boolean(q) || needsReview;

  return (
    <div className="space-y-5">
      <div
        className="flex gap-4 overflow-x-auto border-b border-[#e1dcd2]"
        role="tablist"
        aria-label="Study status"
      >
        {STATUS_TABS.map((t) => {
          const active = tab === t.id;
          const count = data?.statusCounts[t.id] ?? "";
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={active}
              className={`flex shrink-0 items-center gap-2 border-b-2 pb-3 pt-1 text-sm font-medium ${
                active
                  ? "border-tf-text text-tf-text"
                  : "border-transparent text-[#4a515b] hover:text-tf-text"
              }`}
              onClick={() => patchParams({ tab: t.id === "ALL" ? null : t.id, page: null })}
            >
              {t.label}
              {data ? (
                <span className="font-mono text-[11px] text-[#5f6670]">{count}</span>
              ) : null}
            </button>
          );
        })}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <label className="flex min-h-11 w-full items-center gap-2 rounded-sm border border-[#cfc8ba] bg-white px-3">
          <Search className="h-4 w-4 text-[#5f6670]" aria-hidden />
          <input
            type="search"
            placeholder="Search studies"
            value={q}
            onChange={(e) => patchParams({ q: e.target.value, page: null })}
            className="h-10 w-full border-0 bg-transparent text-sm outline-none"
          />
        </label>
        <div className="flex flex-wrap gap-2">
          <label className="flex min-h-11 items-center gap-2 rounded-sm border border-[#cfc8ba] bg-white px-3 text-sm">
            <span className="text-[#5f6670]">Sort</span>
            <select
              className="border-0 bg-transparent font-medium outline-none"
              value={sort}
              onChange={(e) => patchParams({ sort: e.target.value, page: null })}
            >
              <option value="recently_updated">Recently updated</option>
              <option value="needs_review">Needs review first</option>
              <option value="newest">Newest</option>
              <option value="highest_cost">Highest cost</option>
              <option value="lowest_cost">Lowest cost</option>
            </select>
          </label>
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={needsReview}
          onChange={(e) =>
            patchParams({ needsReview: e.target.checked ? "1" : null, page: null })
          }
        />
        Needs my review
      </label>

      {loading ? (
        <StudyFeedSkeleton />
      ) : error ? (
        <StudyFeedErrorState message={error} onRetry={() => void load()} />
      ) : !data || data.studies.length === 0 ? (
        <StudyFeedEmptyState
          filtered={filtered}
          owner
          onClear={() =>
            patchParams({ tab: null, q: null, needsReview: null, page: null })
          }
        />
      ) : (
        <>
          <div className="tf-study-grid">
            {data.studies.map((s) => (
              <OwnerStudyCard key={s.id} study={s} />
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