"use client";

import { STUDY_CATEGORIES } from "@/lib/study-categories";

type Props = {
  value: string;
  onChange: (category: string) => void;
};

export function CategoryFilterChips({ value, onChange }: Props) {
  const options = [{ id: "ALL", label: "All" }, ...STUDY_CATEGORIES];

  return (
    <div
      className="flex flex-wrap gap-2"
      role="group"
      aria-label="Filter studies by category"
    >
      {options.map((opt) => {
        const active = value === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onChange(opt.id)}
            className={`tf-chip focus-tf ${active ? "tf-chip-active" : "hover:border-tf-border-strong hover:text-tf-text"}`}
            aria-pressed={active}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}