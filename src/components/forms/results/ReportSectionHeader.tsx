"use client";

export function ReportSectionHeader({
  title,
  meta,
  action,
}: {
  title: string;
  meta?: string | null;
  action?: React.ReactNode;
}) {
  return (
    <div className="border-t border-tf-line-on-white pt-4 first:border-t-0 first:pt-0">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-xs font-medium uppercase tracking-[0.12em] text-tf-muted">{title}</h2>
        {action ?? (meta ? <span className="text-xs text-tf-muted">{meta}</span> : null)}
      </div>
    </div>
  );
}