import * as React from 'react';
import { ClipboardList, Plus } from 'lucide-react';
import { useDebounce } from '@/hooks/use-debounce';
import { useDeleteRequest, useRequests } from '@/hooks/use-requests';
import type { FundiRequest, FundiRequestStatus } from '@/types';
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
import { REQUEST_STATUS_LABELS } from '@/lib/format';
import { RequestsTable } from './requests-table';
import { RequestFormDialog } from './request-form-dialog';

const PAGE_SIZE = 10;
const STATUSES: FundiRequestStatus[] = [
  'pending',
  'accepted',
  'rejected',
  'completed',
  'cancelled',
];

export function RequestsPage() {
  const [search, setSearch] = React.useState('');
  const [status, setStatus] = React.useState<FundiRequestStatus | 'all'>('all');
  const [sort, setSort] = React.useState<SortState>({
    sortBy: 'createdAt',
    sortOrder: 'desc',
  });
  const [page, setPage] = React.useState(1);

  const debouncedSearch = useDebounce(search, 300);

  React.useEffect(() => {
    setPage(1);
  }, [debouncedSearch, status, sort]);

  const query = useRequests({
    page,
    pageSize: PAGE_SIZE,
    search: debouncedSearch || undefined,
    status: status === 'all' ? undefined : status,
    sortBy: sort.sortBy,
    sortOrder: sort.sortOrder,
  });

  const deleteRequest = useDeleteRequest();

  const [formOpen, setFormOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<FundiRequest | null>(null);
  const [toDelete, setToDelete] = React.useState<FundiRequest | null>(null);

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };
  const openEdit = (request: FundiRequest) => {
    setEditing(request);
    setFormOpen(true);
  };

  const confirmDelete = () => {
    if (!toDelete) return;
    deleteRequest(toDelete);
    setToDelete(null);
  };

  const hasFilters = !!debouncedSearch || status !== 'all';
  const requests = query.data?.data ?? [];
  const meta = query.data?.meta;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Requests"
        description="Customer requests to fundis — track and manage every job."
        actions={
          <Button onClick={openCreate}>
            <Plus className="size-4" />
            New request
          </Button>
        }
      />

      {/* Filter bar */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search customer, phone, fundi, job…"
          className="md:max-w-xs md:flex-1"
        />
        <Select
          value={status}
          onValueChange={(v) => setStatus(v as FundiRequestStatus | 'all')}
        >
          <SelectTrigger className="md:w-44" aria-label="Filter by status">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            {STATUSES.map((s) => (
              <SelectItem key={s} value={s}>
                {REQUEST_STATUS_LABELS[s]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Content */}
      <div className="rounded-xl border border-border bg-card">
        {query.isError ? (
          <div className="p-4">
            <ErrorState error={query.error} onRetry={() => query.refetch()} />
          </div>
        ) : query.isLoading ? (
          <TableSkeleton />
        ) : requests.length === 0 ? (
          <div className="p-4">
            {hasFilters ? (
              <EmptyState
                icon={ClipboardList}
                title="No requests match your filters"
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
                icon={ClipboardList}
                title="No requests yet"
                description="Customer requests to fundis will appear here. You can also log one manually."
                action={
                  <Button onClick={openCreate}>
                    <Plus className="size-4" />
                    New request
                  </Button>
                }
              />
            )}
          </div>
        ) : (
          <div
            className="overflow-hidden rounded-xl"
            data-fetching={query.isFetching ? '' : undefined}
          >
            <div className={query.isFetching ? 'opacity-60 transition-opacity' : ''}>
              <RequestsTable
                requests={requests}
                sort={sort}
                onSort={setSort}
                onEdit={openEdit}
                onDelete={setToDelete}
              />
            </div>
          </div>
        )}
      </div>

      {meta && requests.length > 0 && (
        <PaginationBar meta={meta} onPageChange={setPage} itemLabel="requests" />
      )}

      <RequestFormDialog open={formOpen} onOpenChange={setFormOpen} request={editing} />

      <ConfirmDialog
        open={!!toDelete}
        onOpenChange={(o) => !o && setToDelete(null)}
        title="Delete request?"
        description={
          <>
            This removes the request from{' '}
            <span className="font-medium text-foreground">{toDelete?.customerName}</span>{' '}
            to{' '}
            <span className="font-medium text-foreground">{toDelete?.fundi.name}</span>.
            You'll have a few seconds to undo before it's permanent.
          </>
        }
        confirmLabel="Delete request"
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
          <Skeleton className="hidden h-4 w-24 sm:block" />
          <Skeleton className="h-5 w-16" />
          <Skeleton className="ml-auto h-4 w-20" />
        </div>
      ))}
    </div>
  );
}
