import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { PaginationMeta } from '@/types';

/** Footer pagination for data tables: "X–Y of N" + prev/next. */
export function PaginationBar({
  meta,
  onPageChange,
  itemLabel = 'items',
}: {
  meta: PaginationMeta;
  onPageChange: (page: number) => void;
  itemLabel?: string;
}) {
  const from = meta.total === 0 ? 0 : (meta.page - 1) * meta.pageSize + 1;
  const to = Math.min(meta.page * meta.pageSize, meta.total);

  return (
    <div className="flex flex-col items-center justify-between gap-3 px-1 py-1 sm:flex-row">
      <p className="text-sm text-muted-foreground tabular">
        {meta.total === 0 ? (
          'No results'
        ) : (
          <>
            Showing <span className="font-medium text-foreground">{from}</span>–
            <span className="font-medium text-foreground">{to}</span> of{' '}
            <span className="font-medium text-foreground">{meta.total}</span>{' '}
            {itemLabel}
          </>
        )}
      </p>
      <div className="flex items-center gap-2">
        <span className="text-sm text-muted-foreground tabular">
          Page {meta.page} of {meta.totalPages}
        </span>
        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(meta.page - 1)}
          disabled={!meta.hasPreviousPage}
        >
          <ChevronLeft className="size-4" />
          <span className="sr-only sm:not-sr-only">Previous</span>
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(meta.page + 1)}
          disabled={!meta.hasNextPage}
        >
          <span className="sr-only sm:not-sr-only">Next</span>
          <ChevronRight className="size-4" />
        </Button>
      </div>
    </div>
  );
}
