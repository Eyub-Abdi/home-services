import * as React from 'react';
import { useSearchParams } from 'react-router-dom';
import { Target, Plus } from 'lucide-react';
import { useDebounce } from '@/hooks/use-debounce';
import { useDeleteLead, useLeads } from '@/hooks/use-leads';
import type { BuyerLead, BuyerLeadStatus, ListingType } from '@/types';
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
import { BUYER_LEAD_STATUS_LABELS, LISTING_TYPE_LABELS } from '@/lib/format';
import { LeadsTable } from './leads-table';
import { LeadFormDialog } from './lead-form-dialog';

const PAGE_SIZE = 10;
const STATUSES: BuyerLeadStatus[] = ['new', 'matched', 'contacted', 'closed'];

export function LeadsPage() {
  const [searchParams] = useSearchParams();

  const [search, setSearch] = React.useState('');
  const [status, setStatus] = React.useState<BuyerLeadStatus | 'all'>(
    (searchParams.get('status') as BuyerLeadStatus) ?? 'all',
  );
  const [listingType, setListingType] = React.useState<ListingType | 'all'>('all');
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
  }, [debouncedSearch, debouncedArea, status, listingType, sort]);

  const query = useLeads({
    page,
    pageSize: PAGE_SIZE,
    search: debouncedSearch || undefined,
    status: status === 'all' ? undefined : status,
    listingType: listingType === 'all' ? undefined : listingType,
    area: debouncedArea || undefined,
    sortBy: sort.sortBy,
    sortOrder: sort.sortOrder,
  });

  const deleteLead = useDeleteLead();

  const [formOpen, setFormOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<BuyerLead | null>(null);
  const [toDelete, setToDelete] = React.useState<BuyerLead | null>(null);

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };
  const openEdit = (lead: BuyerLead) => {
    setEditing(lead);
    setFormOpen(true);
  };

  const confirmDelete = () => {
    if (!toDelete) return;
    deleteLead(toDelete);
    setToDelete(null);
  };

  const hasFilters =
    !!debouncedSearch || !!debouncedArea || status !== 'all' || listingType !== 'all';
  const leads = query.data?.data ?? [];
  const meta = query.data?.meta;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Buyer leads"
        description="What buyers are looking for — match them to listings."
        actions={
          <Button onClick={openCreate}>
            <Plus className="size-4" />
            New lead
          </Button>
        }
      />

      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search customer, phone, area…"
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
              {Object.entries(LISTING_TYPE_LABELS).map(([v, label]) => (
                <SelectItem key={v} value={v}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select
            value={status}
            onValueChange={(v) => setStatus(v as BuyerLeadStatus | 'all')}
          >
            <SelectTrigger className="md:w-36" aria-label="Filter by status">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              {STATUSES.map((s) => (
                <SelectItem key={s} value={s}>
                  {BUYER_LEAD_STATUS_LABELS[s]}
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

      <div className="rounded-xl border border-border bg-card">
        {query.isError ? (
          <div className="p-4">
            <ErrorState error={query.error} onRetry={() => query.refetch()} />
          </div>
        ) : query.isLoading ? (
          <TableSkeleton />
        ) : leads.length === 0 ? (
          <div className="p-4">
            {hasFilters ? (
              <EmptyState
                icon={Target}
                title="No leads match your filters"
                description="Try adjusting or clearing your search and filters."
                action={
                  <Button
                    variant="outline"
                    onClick={() => {
                      setSearch('');
                      setArea('');
                      setStatus('all');
                      setListingType('all');
                    }}
                  >
                    Clear filters
                  </Button>
                }
              />
            ) : (
              <EmptyState
                icon={Target}
                title="No buyer leads yet"
                description="Buyer requests will appear here. You can also log one manually."
                action={
                  <Button onClick={openCreate}>
                    <Plus className="size-4" />
                    New lead
                  </Button>
                }
              />
            )}
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl">
            <div className={query.isFetching ? 'opacity-60 transition-opacity' : ''}>
              <LeadsTable
                leads={leads}
                sort={sort}
                onSort={setSort}
                onEdit={openEdit}
                onDelete={setToDelete}
              />
            </div>
          </div>
        )}
      </div>

      {meta && leads.length > 0 && (
        <PaginationBar meta={meta} onPageChange={setPage} itemLabel="leads" />
      )}

      <LeadFormDialog open={formOpen} onOpenChange={setFormOpen} lead={editing} />

      <ConfirmDialog
        open={!!toDelete}
        onOpenChange={(o) => !o && setToDelete(null)}
        title="Delete buyer lead?"
        description={
          <>
            This removes the lead from{' '}
            <span className="font-medium text-foreground">{toDelete?.customerName}</span>
            . You'll have a few seconds to undo before it's permanent.
          </>
        }
        confirmLabel="Delete lead"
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
