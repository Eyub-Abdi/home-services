import * as React from 'react';
import { useSearchParams } from 'react-router-dom';
import { Map, Plus } from 'lucide-react';
import { useDebounce } from '@/hooks/use-debounce';
import {
  useDeleteListing,
  useListings,
  useModerateListing,
} from '@/hooks/use-listings';
import { LISTING_STATUS_LABELS } from '@/lib/format';
import type { Listing, ListingStatus, ListingType } from '@/types';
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
import { ListingsTable } from './listings-table';
import { ListingFormDialog } from './listing-form-dialog';
import { RejectListingDialog } from './reject-listing-dialog';

const PAGE_SIZE = 10;

export function ListingsPage() {
  const [searchParams] = useSearchParams();

  const [search, setSearch] = React.useState('');
  const [listingType, setListingType] = React.useState<ListingType | 'all'>(
    (searchParams.get('listingType') as ListingType) ?? 'all',
  );
  const [status, setStatus] = React.useState<ListingStatus | 'all'>(
    (searchParams.get('status') as ListingStatus) ?? 'all',
  );
  const [area, setArea] = React.useState('');
  const [sort, setSort] = React.useState<SortState>({
    sortBy: 'createdAt',
    sortOrder: 'desc',
  });
  const [page, setPage] = React.useState(1);

  const debouncedSearch = useDebounce(search, 300);
  const debouncedArea = useDebounce(area, 300);

  // Reset to page 1 whenever the query changes.
  React.useEffect(() => {
    setPage(1);
  }, [debouncedSearch, debouncedArea, listingType, status, sort]);

  const query = useListings({
    page,
    pageSize: PAGE_SIZE,
    search: debouncedSearch || undefined,
    listingType: listingType === 'all' ? undefined : listingType,
    status: status === 'all' ? undefined : status,
    area: debouncedArea || undefined,
    sortBy: sort.sortBy,
    sortOrder: sort.sortOrder,
  });

  const deleteListing = useDeleteListing();
  const moderate = useModerateListing();

  const [formOpen, setFormOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Listing | null>(null);
  const [toDelete, setToDelete] = React.useState<Listing | null>(null);
  const [toReject, setToReject] = React.useState<Listing | null>(null);

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };
  const openEdit = (listing: Listing) => {
    setEditing(listing);
    setFormOpen(true);
  };

  const confirmDelete = () => {
    if (!toDelete) return;
    // Optimistic + deferred: the row disappears now, with an undo window.
    deleteListing(toDelete);
    setToDelete(null);
  };

  const handleModerate = (listing: Listing, status: ListingStatus) => {
    moderate.mutate({ id: listing.id, input: { status } });
  };

  const hasFilters =
    !!debouncedSearch || !!debouncedArea || listingType !== 'all' || status !== 'all';
  const listings = query.data?.data ?? [];
  const meta = query.data?.meta;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Listings"
        description="Land and houses for sale across Zanzibar."
        actions={
          <Button onClick={openCreate}>
            <Plus className="size-4" />
            New listing
          </Button>
        }
      />

      {/* Filter bar */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search title, area, description…"
          className="md:max-w-xs md:flex-1"
        />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:flex md:items-center">
          <Select
            value={listingType}
            onValueChange={(v) => setListingType(v as ListingType | 'all')}
          >
            <SelectTrigger className="md:w-36" aria-label="Filter by type">
              <SelectValue placeholder="Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All types</SelectItem>
              <SelectItem value="land">Land</SelectItem>
              <SelectItem value="house">House</SelectItem>
            </SelectContent>
          </Select>
          <Select
            value={status}
            onValueChange={(v) => setStatus(v as ListingStatus | 'all')}
          >
            <SelectTrigger className="md:w-36" aria-label="Filter by status">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              {(
                ['pending', 'approved', 'rejected', 'sold'] as ListingStatus[]
              ).map((s) => (
                <SelectItem key={s} value={s}>
                  {LISTING_STATUS_LABELS[s]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Input
            value={area}
            onChange={(e) => setArea(e.target.value)}
            placeholder="Area"
            aria-label="Filter by area"
            className="md:w-36"
          />
        </div>
      </div>

      {/* Content */}
      <div className="rounded-xl border border-border bg-card">
        {query.isError ? (
          <div className="p-4">
            <ErrorState error={query.error} onRetry={() => query.refetch()} />
          </div>
        ) : query.isLoading ? (
          <TableSkeleton />
        ) : listings.length === 0 ? (
          <div className="p-4">
            {hasFilters ? (
              <EmptyState
                icon={Map}
                title="No listings match your filters"
                description="Try adjusting or clearing your search and filters."
                action={
                  <Button
                    variant="outline"
                    onClick={() => {
                      setSearch('');
                      setArea('');
                      setListingType('all');
                      setStatus('all');
                    }}
                  >
                    Clear filters
                  </Button>
                }
              />
            ) : (
              <EmptyState
                icon={Map}
                title="No listings yet"
                description="Add your first land or house listing to get started."
                action={
                  <Button onClick={openCreate}>
                    <Plus className="size-4" />
                    New listing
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
              <ListingsTable
                listings={listings}
                sort={sort}
                onSort={setSort}
                onEdit={openEdit}
                onDelete={setToDelete}
                onModerate={handleModerate}
                onReject={setToReject}
              />
            </div>
          </div>
        )}
      </div>

      {meta && listings.length > 0 && (
        <PaginationBar meta={meta} onPageChange={setPage} itemLabel="listings" />
      )}

      <ListingFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        listing={editing}
      />

      <ConfirmDialog
        open={!!toDelete}
        onOpenChange={(o) => !o && setToDelete(null)}
        title="Delete listing?"
        description={
          <>
            This removes{' '}
            <span className="font-medium text-foreground">{toDelete?.title}</span> and
            its photos. You'll have a few seconds to undo before it's permanent.
          </>
        }
        confirmLabel="Delete listing"
        destructive
        onConfirm={confirmDelete}
      />

      <RejectListingDialog
        listing={toReject}
        open={!!toReject}
        onOpenChange={(o) => !o && setToReject(null)}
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
          <Skeleton className="size-10 shrink-0 rounded-md" />
          <Skeleton className="h-4 flex-1 max-w-[16rem]" />
          <Skeleton className="hidden h-4 w-20 sm:block" />
          <Skeleton className="h-4 w-16" />
          <Skeleton className="ml-auto h-4 w-20" />
        </div>
      ))}
    </div>
  );
}
