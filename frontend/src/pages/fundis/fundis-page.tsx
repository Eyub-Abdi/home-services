import * as React from 'react';
import { HardHat, Plus } from 'lucide-react';
import { useDebounce } from '@/hooks/use-debounce';
import { useDeleteFundi, useFundis, useVerifyFundi } from '@/hooks/use-fundis';
import type { Fundi, Trade } from '@/types';
import { TRADE_LABELS } from '@/lib/format';
import { PageHeader } from '@/components/common/page-header';
import { SearchInput } from '@/components/common/search-input';
import { EmptyState, ErrorState } from '@/components/common/states';
import { PaginationBar } from '@/components/common/pagination-bar';
import { ConfirmDialog } from '@/components/common/confirm-dialog';
import type { SortState } from '@/components/common/sortable-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { FundisTable } from './fundis-table';
import { FundiFormDialog } from './fundi-form-dialog';

const PAGE_SIZE = 10;

export function FundisPage() {
  const [search, setSearch] = React.useState('');
  const [trade, setTrade] = React.useState<Trade | 'all'>('all');
  const [area, setArea] = React.useState('');
  const [sort, setSort] = React.useState<SortState>({
    sortBy: 'createdAt',
    sortOrder: 'desc',
  });
  const [page, setPage] = React.useState(1);

  const debouncedSearch = useDebounce(search, 300);
  const debouncedArea = useDebounce(area, 300);

  React.useEffect(() => {
    setPage(1);
  }, [debouncedSearch, debouncedArea, trade, sort]);

  const query = useFundis({
    page,
    pageSize: PAGE_SIZE,
    search: debouncedSearch || undefined,
    trade: trade === 'all' ? undefined : trade,
    area: debouncedArea || undefined,
    sortBy: sort.sortBy,
    sortOrder: sort.sortOrder,
  });

  const deleteFundi = useDeleteFundi();
  const verifyFundi = useVerifyFundi();

  const [formOpen, setFormOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Fundi | null>(null);
  const [toDelete, setToDelete] = React.useState<Fundi | null>(null);
  const [toUnverify, setToUnverify] = React.useState<Fundi | null>(null);

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };
  const openEdit = (fundi: Fundi) => {
    setEditing(fundi);
    setFormOpen(true);
  };

  const confirmDelete = () => {
    if (!toDelete) return;
    // Optimistic + deferred: the row disappears now, with an undo window.
    deleteFundi(toDelete);
    setToDelete(null);
  };

  const hasFilters = !!debouncedSearch || !!debouncedArea || trade !== 'all';
  const fundis = query.data?.data ?? [];
  const meta = query.data?.meta;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Fundis"
        description="Directory of skilled construction workers."
        actions={
          <Button onClick={openCreate}>
            <Plus className="size-4" />
            Add fundi
          </Button>
        }
      />

      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search name, phone, notes…"
          className="md:max-w-xs md:flex-1"
        />
        <div className="grid grid-cols-2 gap-3 md:flex md:items-center">
          <Select value={trade} onValueChange={(v) => setTrade(v as Trade | 'all')}>
            <SelectTrigger className="md:w-40" aria-label="Filter by trade">
              <SelectValue placeholder="Trade" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All trades</SelectItem>
              {Object.entries(TRADE_LABELS).map(([v, label]) => (
                <SelectItem key={v} value={v}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Input
            value={area}
            onChange={(e) => setArea(e.target.value)}
            placeholder="Area"
            aria-label="Filter by area"
            className="md:w-40"
          />
        </div>
      </div>

      <div className="rounded-xl border border-border bg-card">
        {query.isError ? (
          <div className="p-4">
            <ErrorState error={query.error} onRetry={() => query.refetch()} />
          </div>
        ) : query.isLoading ? (
          <TableSkeleton />
        ) : fundis.length === 0 ? (
          <div className="p-4">
            {hasFilters ? (
              <EmptyState
                icon={HardHat}
                title="No fundis match your filters"
                description="Try adjusting or clearing your search and filters."
                action={
                  <Button
                    variant="outline"
                    onClick={() => {
                      setSearch('');
                      setArea('');
                      setTrade('all');
                    }}
                  >
                    Clear filters
                  </Button>
                }
              />
            ) : (
              <EmptyState
                icon={HardHat}
                title="No fundis yet"
                description="Add your first skilled worker to the directory."
                action={
                  <Button onClick={openCreate}>
                    <Plus className="size-4" />
                    Add fundi
                  </Button>
                }
              />
            )}
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl">
            <div className={query.isFetching ? 'opacity-60 transition-opacity' : ''}>
              <FundisTable
                fundis={fundis}
                sort={sort}
                onSort={setSort}
                onEdit={openEdit}
                onDelete={setToDelete}
                onVerify={(fundi, verified) => {
                  // Verifying is a direct action; removing a verification asks first.
                  if (verified) {
                    verifyFundi.mutate({ id: fundi.id, verified: true });
                  } else {
                    setToUnverify(fundi);
                  }
                }}
              />
            </div>
          </div>
        )}
      </div>

      {meta && fundis.length > 0 && (
        <PaginationBar meta={meta} onPageChange={setPage} itemLabel="fundis" />
      )}

      <FundiFormDialog open={formOpen} onOpenChange={setFormOpen} fundi={editing} />

      <ConfirmDialog
        open={!!toDelete}
        onOpenChange={(o) => !o && setToDelete(null)}
        title="Delete fundi?"
        description={
          <>
            This removes{' '}
            <span className="font-medium text-foreground">{toDelete?.name}</span> from
            the directory. You'll have a few seconds to undo before it's permanent.
          </>
        }
        confirmLabel="Delete fundi"
        destructive
        onConfirm={confirmDelete}
      />

      <ConfirmDialog
        open={!!toUnverify}
        onOpenChange={(o) => !o && setToUnverify(null)}
        title="Remove verification?"
        description={
          <>
            <span className="font-medium text-foreground">{toUnverify?.name}</span> will
            no longer appear as a verified fundi. You can verify them again at any time.
          </>
        }
        confirmLabel="Remove verification"
        destructive
        onConfirm={() => {
          if (!toUnverify) return;
          verifyFundi.mutate({ id: toUnverify.id, verified: false });
          setToUnverify(null);
        }}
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
          <Skeleton className="size-9 shrink-0 rounded-full" />
          <Skeleton className="h-4 flex-1 max-w-[12rem]" />
          <Skeleton className="hidden h-4 w-24 sm:block" />
          <Skeleton className="ml-auto h-4 w-20" />
        </div>
      ))}
    </div>
  );
}
