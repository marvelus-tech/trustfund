"use client";

export function ReportTabNav<T extends string>({
  tabs,
  active,
  onChange,
  ariaLabel = "Report sections",
}: {
  tabs: { id: T; label: string; show?: boolean }[];
  active: T;
  onChange: (id: T) => void;
  ariaLabel?: string;
}) {
  const visible = tabs.filter((t) => t.show !== false);
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className="inline-flex max-w-full flex-wrap rounded-lg border border-tf-line-on-white bg-tf-subtle/90 p-1"
    >
      {visible.map((t) => {
        const selected = active === t.id;
        return (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(t.id)}
            className={`rounded-md px-3 py-1.5 text-sm font-medium transition focus-tf ${
              selected
                ? "bg-tf-surface text-tf-ink shadow-[var(--tf-shadow-1)]"
                : "text-tf-muted hover:text-tf-ink"
            }`}
          >
            {t.label}
          </button>
        );
      })}
    </div>
  );
}