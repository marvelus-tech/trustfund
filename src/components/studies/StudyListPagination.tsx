"use client";

type Pagination = {
  page: number;
  pageSize: number;
  totalPages: number;
  rangeStart: number;
  rangeEnd: number;
  total: number;
};

type Props = {
  pagination: Pagination;
  noun: string;
  onPage: (page: number) => void;
};

export function StudyListPagination({ pagination, noun, onPage }: Props) {
  if (pagination.total <= pagination.pageSize) {
    return pagination.total > 0 ? (
      <p className="text-sm text-[#4a515b]">
        <span className="font-mono font-medium text-tf-text">{pagination.total}</span>{" "}
        {noun}
      </p>
    ) : null;
  }

  const { page, totalPages, rangeStart, rangeEnd, total } = pagination;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e1dcd2] pt-5">
      <p className="text-sm text-[#4a515b]">
        <span className="font-mono font-medium text-tf-text">
          {rangeStart} to {rangeEnd}
        </span>{" "}
        of{" "}
        <span className="font-mono font-medium text-tf-text">{total}</span> {noun}
      </p>
      <nav className="flex items-center gap-1.5" aria-label="Pagination">
        <button
          type="button"
          className="min-h-11 min-w-[38px] rounded-sm border border-[#cfc8ba] bg-white px-2.5 text-sm font-medium disabled:opacity-40"
          disabled={page <= 1}
          onClick={() => onPage(page - 1)}
        >
          Previous
        </button>
        <span
          className="hidden min-h-11 min-w-[38px] items-center justify-center rounded-sm bg-tf-text px-2.5 font-mono text-xs text-white sm:inline-flex"
          aria-current="page"
        >
          {page}
        </span>
        <span className="font-mono text-sm text-[#4a515b] sm:hidden">
          {page} of {totalPages}
        </span>
        <button
          type="button"
          className="min-h-11 min-w-[38px] rounded-sm border border-[#cfc8ba] bg-white px-2.5 text-sm font-medium disabled:opacity-40"
          disabled={page >= totalPages}
          onClick={() => onPage(page + 1)}
        >
          Next
        </button>
      </nav>
    </div>
  );
}

export type StudyListPaginationModel = Pagination;