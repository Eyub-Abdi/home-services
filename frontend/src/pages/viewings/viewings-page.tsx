import * as React from 'react';
import { useSearchParams } from 'react-router-dom';
import { CalendarClock, Plus } from 'lucide-react';
import { useDebounce } from '@/hooks/use-debounce';
import { useDeleteViewing, useViewings } from '@/hooks/use-viewings';
import type { ViewingRequest, ViewingRequestStatus } from '@/types';
import { PageHeader } from '@/components/common/page-header';
import { SearchInput } from '@/components/common/search-input';
import { EmptyState, ErrorState } from '@/components/common/states';
import { PaginationBar } from '@/components/common/pagination-bar';
import { ConfirmDialog } from '@/components/common/confirm-dialog';
import type { SortState } from '@/components/common/sortable-header';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { VIEWING_STATUS_LABELS } from '@/lib/format';
import { ViewingsTable } from './viewings-table';
import { ViewingFormDialog } from './viewing-form-dialog';

const PAGE_SIZE = 10;
const STATUSES: ViewingRequestStatus[] = [
  'pending',
  'scheduled',
  'completed',
  'cancelled',
];

export function ViewingsPage() {
  const [searchParams] = useSearchParams();

  const [search, setSearch] = React.useState('');
  const [status, setStatus] = React.useState<ViewingRequestStatus | 'all'>(
    (searchParams.get('status') as ViewingRequestStatus) ?? 'all',
  );
  const [sort, setSort] = React.useState<SortState>({
    sortBy: 'createdAt',
    sortOrder: 'desc',
  });
  const [page, setPage] = React.useState(1);

  const debouncedSearch = useDebounce(search, 300);

  React.useEffect(() => {
    setPage(1);
  }, [debouncedSearch, status, sort]);

  const query = useViewings({
    page,
    pageSize: PAGE_SIZE,
    search: debouncedSearch || undefined,
    status: status === 'all' ? undefined : status,
    sortBy: sort.sortBy,
    sortOrder: sort.sortOrder,
  });

  const deleteViewing = useDeleteViewing();

  const [formOpen, setFormOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<ViewingRequest | null>(null);
  const [toDelete, setToDelete] = React.useState<ViewingRequest | null>(null);

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };
  const openEdit = (viewing: ViewingRequest) => {
    setEditing(viewing);
    setFormOpen(true);
  };

  const confirmDelete = () => {
    if (!toDelete) return;
    deleteViewing(toDelete);
    setToDelete(null);
  };

  const hasFilters = !!debouncedSearch || status !== 'all';
  const viewings = query.data?.data ?? [];
  const meta = query.data?.meta;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Viewings"
        description="Buyer requests to view properties — confirm times and track them."
        actions={
          <Button onClick={openCreate}>
            <Plus className="size-4" />
            New viewing
          </Button>
        }
      />

      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search customer, phone, property…"
          className="md:max-w-xs md:flex-1"
        />
        <Select
          value={status}
          onValueChange={(v) => setStatus(v as ViewingRequestStatus | 'all')}
        >
          <SelectTrigger className="md:w-44" aria-label="Filter by status">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            {STATUSES.map((s) => (
              <SelectItem key={s} value={s}>
                {VIEWING_STATUS_LABELS[s]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="rounded-xl border border-border bg-card">
        {query.isError ? (
          <div className="p-4">
            <ErrorState error={query.error} onRetry={() => query.refetch()} />
          </div>
        ) : query.isLoading ? (
          <TableSkeleton />
        ) : viewings.length === 0 ? (
          <div className="p-4">
            {hasFilters ? (
              <EmptyState
                icon={CalendarClock}
                title="No viewings match your filters"
                description="Try adjusting or clearing your search and status filter."
                action={
                  <Button
                    variant="outline"
                    onClick={() => {
                      setSearch('');
                      setStatus('all');
                    }}
                  >
                    Clear filters
                  </Button>
                }
              />
            ) : (
              <EmptyState
                icon={CalendarClock}
                title="No viewing requests yet"
                description="Requests to view properties will appear here. You can also log one manually."
                action={
                  <Button onClick={openCreate}>
                    <Plus className="size-4" />
                    New viewing
                  </Button>
                }
              />
            )}
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl">
            <div className={query.isFetching ? 'opacity-60 transition-opacity' : ''}>
              <ViewingsTable
                viewings={viewings}
                sort={sort}
                onSort={setSort}
                onEdit={openEdit}
                onDelete={setToDelete}
              />
            </div>
          </div>
        )}
      </div>

      {meta && viewings.length > 0 && (
        <PaginationBar meta={meta} onPageChange={setPage} itemLabel="viewings" />
      )}

      <ViewingFormDialog open={formOpen} onOpenChange={setFormOpen} viewing={editing} />

      <ConfirmDialog
        open={!!toDelete}
        onOpenChange={(o) => !o && setToDelete(null)}
        title="Delete viewing request?"
        description={
          <>
            This removes{' '}
            <span className="font-medium text-foreground">{toDelete?.customerName}</span>
            ’s request to view{' '}
            <span className="font-medium text-foreground">
              {toDelete?.listing.title}
            </span>
            . You'll have a few seconds to undo before it's permanent.
          </>
        }
        confirmLabel="Delete viewing"
        destructive
        onConfirm={confirmDelete}
      />
    </div>
  );
}

function TableSkeleton() {
  return (
    <div className="divide-y divide-border">
      <div className="flex items-center gap-4 px-3 py-3">
        <Skeleton className="h-4 w-full max-w-[8rem]" />
      </div>
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 px-3 py-4">
          <Skeleton className="h-4 flex-1 max-w-[14rem]" />
          <Skeleton className="hidden h-4 w-28 sm:block" />
          <Skeleton className="h-5 w-16" />
          <Skeleton className="ml-auto h-4 w-20" />
        </div>
      ))}
    </div>
  );
}
