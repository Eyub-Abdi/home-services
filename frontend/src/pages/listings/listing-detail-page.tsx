import * as React from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  BadgeDollarSign,
  CheckCircle2,
  ImageIcon,
  MapPin,
  Pencil,
  Phone,
  RotateCcw,
  Trash2,
  User,
  XCircle,
} from 'lucide-react';
import { Breadcrumbs } from '@/components/common/breadcrumbs';
import {
  useDeleteListing,
  useListing,
  useModerateListing,
} from '@/hooks/use-listings';
import { ApiError } from '@/lib/api';
import {
  formatDate,
  formatPrice,
  formatRelative,
  LISTING_STATUS_BADGE,
  LISTING_STATUS_LABELS,
  LISTING_TYPE_LABELS,
  SELLER_TYPE_LABELS,
} from '@/lib/format';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { ErrorState } from '@/components/common/states';
import { ConfirmDialog } from '@/components/common/confirm-dialog';
import { ListingFormDialog } from './listing-form-dialog';
import { RejectListingDialog } from './reject-listing-dialog';
import type { Listing, ListingStatus } from '@/types';

export function ListingDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const query = useListing(id);
  const deleteListing = useDeleteListing();
  const moderate = useModerateListing();

  const [editOpen, setEditOpen] = React.useState(false);
  const [confirmOpen, setConfirmOpen] = React.useState(false);
  const [rejectOpen, setRejectOpen] = React.useState(false);

  const listing = query.data;
  const currentLabel = listing?.title ?? (query.isError ? 'Not found' : 'Listing');

  const onConfirmDelete = () => {
    if (!listing) return;
    // Optimistic + deferred delete; leave the detail view for the list, where
    // the undo toast lives out its window.
    deleteListing(listing);
    setConfirmOpen(false);
    navigate('/listings');
  };

  const onModerate = (status: ListingStatus) => {
    if (!listing) return;
    moderate.mutate({ id: listing.id, input: { status } });
  };

  return (
    <div className="space-y-6">
      <Breadcrumbs
        items={[
          { label: 'Home', to: '/' },
          { label: 'Listings', to: '/listings' },
          { label: currentLabel },
        ]}
      />

      {query.isLoading ? (
        <DetailSkeleton />
      ) : query.isError ? (
        <NotFoundOrError error={query.error} onRetry={() => query.refetch()} />
      ) : listing ? (
        <>
          <DetailHeader
            listing={listing}
            onEdit={() => setEditOpen(true)}
            onDelete={() => setConfirmOpen(true)}
            onModerate={onModerate}
            onReject={() => setRejectOpen(true)}
            moderating={moderate.isPending}
          />

          <div className="grid gap-6 lg:grid-cols-3">
            <div className="space-y-6 lg:col-span-2">
              {listing.status === 'rejected' && listing.rejectionReason && (
                <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-4">
                  <p className="text-sm font-semibold text-destructive">
                    Rejected
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {listing.rejectionReason}
                  </p>
                </div>
              )}
              <Gallery listing={listing} />
              <section className="rounded-xl border border-border bg-card p-5">
                <h2 className="text-sm font-semibold text-foreground">Description</h2>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                  {listing.description}
                </p>
              </section>
            </div>

            <SummaryPanel listing={listing} />
          </div>

          <ListingFormDialog
            open={editOpen}
            onOpenChange={setEditOpen}
            listing={listing}
          />
          <RejectListingDialog
            listing={listing}
            open={rejectOpen}
            onOpenChange={setRejectOpen}
          />
          <ConfirmDialog
            open={confirmOpen}
            onOpenChange={setConfirmOpen}
            title="Delete listing?"
            description={
              <>
                This removes{' '}
                <span className="font-medium text-foreground">{listing.title}</span> and
                its photos. You'll have a few seconds to undo before it's permanent.
              </>
            }
            confirmLabel="Delete listing"
            destructive
            onConfirm={onConfirmDelete}
          />
        </>
      ) : null}
    </div>
  );
}

function DetailHeader({
  listing,
  onEdit,
  onDelete,
  onModerate,
  onReject,
  moderating,
}: {
  listing: Listing;
  onEdit: () => void;
  onDelete: () => void;
  onModerate: (status: ListingStatus) => void;
  onReject: () => void;
  moderating: boolean;
}) {
  const { status } = listing;
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0 space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline">{LISTING_TYPE_LABELS[listing.listingType]}</Badge>
          <Badge variant={LISTING_STATUS_BADGE[status]}>
            {LISTING_STATUS_LABELS[status]}
          </Badge>
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground text-balance">
          {listing.title}
        </h1>
        <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <MapPin className="size-4 shrink-0" />
          {listing.area}
        </p>
      </div>
      <div className="flex shrink-0 flex-wrap items-center gap-2">
        {/* Moderation actions, shown per pipeline stage. */}
        {(status === 'pending' || status === 'rejected') && (
          <Button onClick={() => onModerate('approved')} loading={moderating}>
            <CheckCircle2 className="size-4" />
            Approve
          </Button>
        )}
        {(status === 'pending' || status === 'approved') && (
          <Button
            variant="outline"
            onClick={onReject}
            disabled={moderating}
            className="text-destructive hover:bg-destructive/5 hover:text-destructive"
          >
            <XCircle className="size-4" />
            Reject
          </Button>
        )}
        {status === 'approved' && (
          <Button variant="outline" onClick={() => onModerate('sold')} disabled={moderating}>
            <BadgeDollarSign className="size-4" />
            Mark as sold
          </Button>
        )}
        {status === 'sold' && (
          <Button variant="outline" onClick={() => onModerate('approved')} disabled={moderating}>
            <RotateCcw className="size-4" />
            Re-list
          </Button>
        )}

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

function Gallery({ listing }: { listing: Listing }) {
  const photos = listing.photos;
  const [active, setActive] = React.useState(0);

  // Keep the active index valid if the photo set changes (e.g. after an edit).
  React.useEffect(() => {
    setActive((i) => Math.min(i, Math.max(0, photos.length - 1)));
  }, [photos.length]);

  if (photos.length === 0) {
    return (
      <div className="flex aspect-[16/10] w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-muted/40 text-muted-foreground">
        <ImageIcon className="size-8" />
        <p className="text-sm">No photos for this listing</p>
      </div>
    );
  }

  const current = photos[active] ?? photos[0];

  const step = (delta: number) =>
    setActive((i) => (i + delta + photos.length) % photos.length);

  return (
    <div className="space-y-3">
      <div
        role="group"
        aria-label="Listing photos"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') {
            e.preventDefault();
            step(1);
          } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            step(-1);
          }
        }}
        className="overflow-hidden rounded-xl border border-border bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        <img
          src={current.url}
          alt={`${listing.title} — photo ${active + 1} of ${photos.length}`}
          className="aspect-[16/10] w-full object-cover"
        />
      </div>

      {photos.length > 1 && (
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Photo thumbnails">
          {photos.map((photo, i) => {
            const selected = i === active;
            return (
              <button
                key={photo.key}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-label={`View photo ${i + 1}`}
                onClick={() => setActive(i)}
                className={
                  'size-16 overflow-hidden rounded-md border transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background ' +
                  (selected
                    ? 'border-primary ring-2 ring-primary/40'
                    : 'border-border opacity-70 hover:opacity-100')
                }
              >
                <img
                  src={photo.url}
                  alt=""
                  loading="lazy"
                  className="size-full object-cover"
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function SummaryPanel({ listing }: { listing: Listing }) {
  return (
    <aside className="h-fit space-y-0 rounded-xl border border-border bg-card lg:sticky lg:top-20">
      {/* Price */}
      <div className="p-5">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Price
        </p>
        <p className="mt-1 text-2xl font-semibold tracking-tight text-foreground tabular">
          {formatPrice(listing.price)}
        </p>
        {listing.priceNegotiable && (
          <Badge variant="accent" className="mt-2">
            Negotiable
          </Badge>
        )}
      </div>

      {/* Key facts */}
      <dl className="grid grid-cols-2 gap-x-4 gap-y-3 border-t border-border p-5">
        <Fact label="Type" value={LISTING_TYPE_LABELS[listing.listingType]} />
        <Fact label="Status" value={LISTING_STATUS_LABELS[listing.status]} />
        <Fact label="Area" value={listing.area} />
        <Fact label="Size" value={listing.size} />
      </dl>

      {/* Contact */}
      <div className="space-y-4 border-t border-border p-5">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Contact
        </p>
        <div className="flex items-center gap-3">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <User className="size-4" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-foreground">
              {listing.contactName}
            </p>
            <p className="truncate text-xs text-muted-foreground">
              {SELLER_TYPE_LABELS[listing.sellerType]}
            </p>
          </div>
        </div>
        <a
          href={`tel:${listing.contactPhone.replace(/\s+/g, '')}`}
          className="inline-flex items-center gap-2 text-sm font-medium text-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:underline"
        >
          <Phone className="size-4 shrink-0 text-muted-foreground" />
          <span className="tabular">{listing.contactPhone}</span>
        </a>
      </div>

      {/* Meta */}
      <dl className="space-y-2 border-t border-border p-5 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-muted-foreground">Listed</dt>
          <dd className="text-foreground tabular">{formatDate(listing.createdAt)}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-muted-foreground">Updated</dt>
          <dd className="text-foreground tabular">{formatRelative(listing.updatedAt)}</dd>
        </div>
      </dl>
    </aside>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
        {label}
      </dt>
      <dd className="mt-0.5 truncate text-sm font-medium text-foreground">{value}</dd>
    </div>
  );
}

function NotFoundOrError({
  error,
  onRetry,
}: {
  error: unknown;
  onRetry: () => void;
}) {
  const is404 = error instanceof ApiError && error.status === 404;
  if (is404) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border bg-card/50 px-6 py-16 text-center">
        <div className="flex size-12 items-center justify-center rounded-full bg-accent text-accent-foreground">
          <MapPin className="size-6" />
        </div>
        <div className="space-y-1">
          <h2 className="text-sm font-semibold text-foreground">Listing not found</h2>
          <p className="mx-auto max-w-sm text-sm text-muted-foreground">
            It may have been deleted. Head back to the list to find another.
          </p>
        </div>
        <Button asChild variant="outline" size="sm" className="mt-1">
          <Link to="/listings">Back to listings</Link>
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
          <Skeleton className="aspect-[16/10] w-full rounded-xl" />
          <Skeleton className="h-32 w-full rounded-xl" />
        </div>
        <Skeleton className="h-80 w-full rounded-xl" />
      </div>
    </div>
  );
}
