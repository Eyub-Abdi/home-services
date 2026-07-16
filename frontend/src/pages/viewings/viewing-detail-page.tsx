import * as React from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { CalendarClock, ImageIcon, MapPin, Pencil, Phone, Trash2, User } from 'lucide-react';
import {
  useDeleteViewing,
  useUpdateViewing,
  useViewing,
} from '@/hooks/use-viewings';
import { ApiError } from '@/lib/api';
import {
  formatDate,
  formatDateTime,
  formatPrice,
  formatRelative,
  LISTING_TYPE_LABELS,
  VIEWING_STATUS_BADGE,
  VIEWING_STATUS_LABELS,
} from '@/lib/format';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ErrorState } from '@/components/common/states';
import { ConfirmDialog } from '@/components/common/confirm-dialog';
import { Breadcrumbs } from '@/components/common/breadcrumbs';
import { ViewingFormDialog } from './viewing-form-dialog';
import type { ViewingRequest, ViewingRequestStatus } from '@/types';

const STATUSES: ViewingRequestStatus[] = [
  'pending',
  'scheduled',
  'completed',
  'cancelled',
];

export function ViewingDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const query = useViewing(id);
  const deleteViewing = useDeleteViewing();

  const [editOpen, setEditOpen] = React.useState(false);
  const [confirmOpen, setConfirmOpen] = React.useState(false);

  const viewing = query.data;
  const currentLabel = viewing?.customerName ?? (query.isError ? 'Not found' : 'Viewing');

  const onConfirmDelete = () => {
    if (!viewing) return;
    deleteViewing(viewing);
    setConfirmOpen(false);
    navigate('/viewings');
  };

  return (
    <div className="space-y-6">
      <Breadcrumbs
        items={[
          { label: 'Home', to: '/' },
          { label: 'Viewings', to: '/viewings' },
          { label: currentLabel },
        ]}
      />

      {query.isLoading ? (
        <DetailSkeleton />
      ) : query.isError ? (
        <NotFoundOrError error={query.error} onRetry={() => query.refetch()} />
      ) : viewing ? (
        <>
          <DetailHeader
            viewing={viewing}
            onEdit={() => setEditOpen(true)}
            onDelete={() => setConfirmOpen(true)}
          />

          <div className="grid gap-6 lg:grid-cols-3">
            <div className="space-y-6 lg:col-span-2">
              <StatusManager viewing={viewing} />
              {viewing.notes && (
                <section className="rounded-xl border border-border bg-card p-5">
                  <h2 className="text-sm font-semibold text-foreground">Notes</h2>
                  <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                    {viewing.notes}
                  </p>
                </section>
              )}
            </div>

            <SummaryPanel viewing={viewing} />
          </div>

          <ViewingFormDialog
            open={editOpen}
            onOpenChange={setEditOpen}
            viewing={viewing}
          />
          <ConfirmDialog
            open={confirmOpen}
            onOpenChange={setConfirmOpen}
            title="Delete viewing request?"
            description={
              <>
                This removes{' '}
                <span className="font-medium text-foreground">
                  {viewing.customerName}
                </span>
                ’s request to view{' '}
                <span className="font-medium text-foreground">
                  {viewing.listing.title}
                </span>
                . You'll have a few seconds to undo before it's permanent.
              </>
            }
            confirmLabel="Delete viewing"
            destructive
            onConfirm={onConfirmDelete}
          />
        </>
      ) : null}
    </div>
  );
}

function DetailHeader({
  viewing,
  onEdit,
  onDelete,
}: {
  viewing: ViewingRequest;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0 space-y-2">
        <Badge variant={VIEWING_STATUS_BADGE[viewing.status]}>
          {VIEWING_STATUS_LABELS[viewing.status]}
        </Badge>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground text-balance">
          {viewing.customerName}
        </h1>
        <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <CalendarClock className="size-4 shrink-0" />
          Prefers {formatDateTime(viewing.preferredDate)}
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <Button variant="outline" onClick={onEdit}>
          <Pencil className="size-4" />
          Edit
        </Button>
        <Button
          variant="outline"
          onClick={onDelete}
          className="text-destructive hover:bg-destructive/5 hover:text-destructive"
        >
          <Trash2 className="size-4" />
          Delete
        </Button>
      </div>
    </div>
  );
}

function StatusManager({ viewing }: { viewing: ViewingRequest }) {
  const update = useUpdateViewing();

  const changeStatus = (status: ViewingRequestStatus) => {
    // Scheduling needs a confirmed time — send the preferred date as a sensible
    // default if none is set yet, so the admin can adjust it afterwards.
    const input =
      status === 'scheduled' && !viewing.scheduledDate
        ? { status, scheduledDate: viewing.preferredDate }
        : { status };
    update.mutate({ id: viewing.id, input });
  };

  return (
    <section className="rounded-xl border border-border bg-card p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-sm font-semibold text-foreground">Status</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {viewing.scheduledDate
              ? `Confirmed for ${formatDateTime(viewing.scheduledDate)}.`
              : 'Confirm a time, then mark it scheduled.'}
          </p>
        </div>
        <Select
          value={viewing.status}
          onValueChange={(v) => changeStatus(v as ViewingRequestStatus)}
          disabled={update.isPending}
        >
          <SelectTrigger className="sm:w-44" aria-label="Change status">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {STATUSES.map((s) => (
              <SelectItem key={s} value={s}>
                {VIEWING_STATUS_LABELS[s]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </section>
  );
}

function SummaryPanel({ viewing }: { viewing: ViewingRequest }) {
  const { listing } = viewing;
  return (
    <aside className="h-fit space-y-0 rounded-xl border border-border bg-card lg:sticky lg:top-20">
      {/* Property */}
      <div className="space-y-3 p-5">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Property
        </p>
        <Link
          to={`/listings/${listing.id}`}
          className="group flex items-center gap-3 focus-visible:outline-none"
        >
          <div className="size-12 shrink-0 overflow-hidden rounded-md border border-border bg-muted">
            {listing.coverUrl ? (
              <img src={listing.coverUrl} alt="" className="size-full object-cover" />
            ) : (
              <div className="flex size-full items-center justify-center text-muted-foreground">
                <ImageIcon className="size-4" />
              </div>
            )}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-foreground group-hover:text-primary group-focus-visible:underline">
              {listing.title}
            </p>
            <p className="truncate text-xs text-muted-foreground">
              {LISTING_TYPE_LABELS[listing.listingType]} · {listing.area}
            </p>
          </div>
        </Link>
        <p className="text-sm font-semibold text-foreground tabular">
          {formatPrice(listing.price)}
        </p>
      </div>

      {/* Customer */}
      <div className="space-y-3 border-t border-border p-5">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Customer
        </p>
        <div className="flex items-center gap-3">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <User className="size-4" />
          </div>
          <p className="min-w-0 truncate text-sm font-medium text-foreground">
            {viewing.customerName}
          </p>
        </div>
        <a
          href={`tel:${viewing.customerPhone.replace(/\s+/g, '')}`}
          className="inline-flex items-center gap-2 text-sm font-medium text-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:underline"
        >
          <Phone className="size-4 shrink-0 text-muted-foreground" />
          <span className="tabular">{viewing.customerPhone}</span>
        </a>
      </div>

      {/* Timeline */}
      <dl className="space-y-2 border-t border-border p-5 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-muted-foreground">Preferred</dt>
          <dd className="text-foreground tabular">
            {formatDateTime(viewing.preferredDate)}
          </dd>
        </div>
        {viewing.scheduledDate && (
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">Scheduled</dt>
            <dd className="text-foreground tabular">
              {formatDateTime(viewing.scheduledDate)}
            </dd>
          </div>
        )}
        <div className="flex justify-between gap-4">
          <dt className="text-muted-foreground">Requested</dt>
          <dd className="text-foreground tabular">{formatDate(viewing.createdAt)}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-muted-foreground">Updated</dt>
          <dd className="text-foreground tabular">
            {formatRelative(viewing.updatedAt)}
          </dd>
        </div>
      </dl>
    </aside>
  );
}

function NotFoundOrError({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  const is404 = error instanceof ApiError && error.status === 404;
  if (is404) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border bg-card/50 px-6 py-16 text-center">
        <div className="flex size-12 items-center justify-center rounded-full bg-accent text-accent-foreground">
          <MapPin className="size-6" />
        </div>
        <div className="space-y-1">
          <h2 className="text-sm font-semibold text-foreground">Viewing not found</h2>
          <p className="mx-auto max-w-sm text-sm text-muted-foreground">
            It may have been deleted. Head back to the list to find another.
          </p>
        </div>
        <Button asChild variant="outline" size="sm" className="mt-1">
          <Link to="/viewings">Back to viewings</Link>
        </Button>
      </div>
    );
  }
  return <ErrorState error={error} onRetry={onRetry} />;
}

function DetailSkeleton() {
  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-8 w-2/3 max-w-md" />
        <Skeleton className="h-4 w-32" />
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Skeleton className="h-24 w-full rounded-xl" />
          <Skeleton className="h-32 w-full rounded-xl" />
        </div>
        <Skeleton className="h-80 w-full rounded-xl" />
      </div>
    </div>
  );
}
