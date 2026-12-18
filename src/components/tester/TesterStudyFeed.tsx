"use client";

import { useCallback, useEffect, useState } from "react";

import { CategoryFilterChips } from "@/components/tester/CategoryFilterChips";
import { StudyFeedCard, type FeedStudy } from "@/components/tester/StudyFeedCard";
import {
  StudyFeedEmptyState,
  StudyFeedErrorState,
  StudyFeedSkeleton,
} from "@/components/tester/StudyFeedStates";

export function TesterStudyFeed() {
  const [category, setCategory] = useState("ALL");
  const [studies, setStudies] = useState<FeedStudy[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async (cat: string) => {
    setLoading(true);
    setError(null);
    try {
      const qs = cat !== "ALL" ? `?category=${encodeURIComponent(cat)}` : "";
      const res = await fetch(`/api/tester/studies${qs}`);
      if (!res.ok) {
        throw new Error("Could not load studies");
      }
      const json = (await res.json()) as { studies: FeedStudy[] };
      setStudies(json.studies);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Load failed");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load(category);
  }, [category, load]);

  return (
    <div className="space-y-5">
      <CategoryFilterChips value={category} onChange={setCategory} />
      {loading ? (
        <StudyFeedSkeleton />
      ) : error ? (
        <StudyFeedErrorState message={error} onRetry={() => void load(category)} />
      ) : studies.length === 0 ? (
        <StudyFeedEmptyState filtered={category !== "ALL"} />
      ) : (
        <div className="tf-study-grid">
          {studies.map((s) => (
            <StudyFeedCard key={s.id} study={s} />
          ))}
        </div>
      )}
    </div>
  );
}