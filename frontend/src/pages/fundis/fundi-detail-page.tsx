import * as React from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { BadgeCheck, MapPin, Pencil, Phone, ShieldOff, Trash2 } from 'lucide-react';
import { useDeleteFundi, useFundi, useVerifyFundi } from '@/hooks/use-fundis';
import { ApiError } from '@/lib/api';
import { formatDate, formatRelative, initials, TRADE_LABELS } from '@/lib/format';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ErrorState } from '@/components/common/states';
import { ConfirmDialog } from '@/components/common/confirm-dialog';
import { Breadcrumbs } from '@/components/common/breadcrumbs';
import { FundiFormDialog } from './fundi-form-dialog';
import type { Fundi } from '@/types';

export function FundiDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const query = useFundi(id);
  const deleteFundi = useDeleteFundi();
  const verifyFundi = useVerifyFundi();

  const [editOpen, setEditOpen] = React.useState(false);
  const [confirmOpen, setConfirmOpen] = React.useState(false);
  const [unverifyOpen, setUnverifyOpen] = React.useState(false);

  const fundi = query.data;
  const currentLabel = fundi?.name ?? (query.isError ? 'Not found' : 'Fundi');

  const onConfirmDelete = () => {
    if (!fundi) return;
    // Optimistic + deferred delete; leave for the list where the undo toast lives.
    deleteFundi(fundi);
    setConfirmOpen(false);
    navigate('/fundis');
  };

  return (
    <div className="space-y-6">
      <Breadcrumbs
        items={[
          { label: 'Home', to: '/' },
          { label: 'Fundis', to: '/fundis' },
          { label: currentLabel },
        ]}
      />

      {query.isLoading ? (
        <DetailSkeleton />
      ) : query.isError ? (
        <NotFoundOrError error={query.error} onRetry={() => query.refetch()} />
      ) : fundi ? (
        <>
          <DetailHeader
            fundi={fundi}
            onEdit={() => setEditOpen(true)}
            onDelete={() => setConfirmOpen(true)}
            onVerify={(verified) => {
              // Verifying is direct; removing a verification asks first.
              if (verified) {
                verifyFundi.mutate({ id: fundi.id, verified: true });
              } else {
                setUnverifyOpen(true);
              }
            }}
            verifying={verifyFundi.isPending}
          />

          <div className="grid gap-6 lg:grid-cols-3">
            <div className="space-y-6 lg:col-span-2">
              <ProfileCard fundi={fundi} />
              <section className="rounded-xl border border-border bg-card p-5">
                <h2 className="text-sm font-semibold text-foreground">Notes</h2>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                  {fundi.notes?.trim() || 'No notes for this fundi yet.'}
                </p>
              </section>
            </div>

            <SummaryPanel fundi={fundi} />
          </div>

          <FundiFormDialog open={editOpen} onOpenChange={setEditOpen} fundi={fundi} />
          <ConfirmDialog
            open={confirmOpen}
            onOpenChange={setConfirmOpen}
            title="Delete fundi?"
            description={
              <>
                This removes{' '}
                <span className="font-medium text-foreground">{fundi.name}</span> from
                the directory. You'll have a few seconds to undo before it's permanent.
              </>
            }
            confirmLabel="Delete fundi"
            destructive
            onConfirm={onConfirmDelete}
          />
          <ConfirmDialog
            open={unverifyOpen}
            onOpenChange={setUnverifyOpen}
            title="Remove verification?"
            description={
              <>
                <span className="font-medium text-foreground">{fundi.name}</span> will no
                longer appear as a verified fundi. You can verify them again at any time.
              </>
            }
            confirmLabel="Remove verification"
            destructive
            onConfirm={() => {
              verifyFundi.mutate({ id: fundi.id, verified: false });
              setUnverifyOpen(false);
            }}
          />
        </>
      ) : null}
    </div>
  );
}

function DetailHeader({
  fundi,
  onEdit,
  onDelete,
  onVerify,
  verifying,
}: {
  fundi: Fundi;
  onEdit: () => void;
  onDelete: () => void;
  onVerify: (verified: boolean) => void;
  verifying: boolean;
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0 space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="accent">{TRADE_LABELS[fundi.trade]}</Badge>
          {fundi.verified && (
            <Badge variant="success">
              <BadgeCheck className="size-3.5" />
              Verified
            </Badge>
          )}
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground text-balance">
          {fundi.name}
        </h1>
        <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <MapPin className="size-4 shrink-0" />
          {fundi.area}
        </p>
      </div>
      <div className="flex shrink-0 flex-wrap items-center gap-2">
        {fundi.verified ? (
          <Button
            variant="outline"
            onClick={() => onVerify(false)}
            disabled={verifying}
          >
            <ShieldOff className="size-4" />
            Remove verification
          </Button>
        ) : (
          <Button onClick={() => onVerify(true)} loading={verifying}>
            <BadgeCheck className="size-4" />
            Verify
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

function ProfileCard({ fundi }: { fundi: Fundi }) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-xl border border-border bg-card p-6 sm:flex-row sm:items-center">
      <Avatar className="size-24 rounded-xl">
        {fundi.photoUrl && <AvatarImage src={fundi.photoUrl} alt={fundi.name} />}
        <AvatarFallback className="rounded-xl bg-accent text-2xl text-accent-foreground">
          {initials(fundi.name)}
        </AvatarFallback>
      </Avatar>
      <div className="min-w-0 space-y-1 text-center sm:text-left">
        <p className="text-lg font-semibold text-foreground">{fundi.name}</p>
        <p className="text-sm text-muted-foreground">
          {TRADE_LABELS[fundi.trade]} · {fundi.area}
        </p>
        <p className="text-sm text-muted-foreground">
          {fundi.yearsExperience} {fundi.yearsExperience === 1 ? 'year' : 'years'} of
          experience
        </p>
      </div>
    </div>
  );
}

function SummaryPanel({ fundi }: { fundi: Fundi }) {
  return (
    <aside className="h-fit space-y-0 rounded-xl border border-border bg-card lg:sticky lg:top-20">
      {/* Contact */}
      <div className="space-y-3 p-5">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Contact
        </p>
        <a
          href={`tel:${fundi.phone.replace(/\s+/g, '')}`}
          className="inline-flex items-center gap-2 text-sm font-medium text-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:underline"
        >
          <Phone className="size-4 shrink-0 text-muted-foreground" />
          <span className="tabular">{fundi.phone}</span>
        </a>
      </div>

      {/* Key facts */}
      <dl className="grid grid-cols-2 gap-x-4 gap-y-3 border-t border-border p-5">
        <Fact label="Trade" value={TRADE_LABELS[fundi.trade]} />
        <Fact label="Area" value={fundi.area} />
        <Fact
          label="Experience"
          value={`${fundi.yearsExperience} ${fundi.yearsExperience === 1 ? 'yr' : 'yrs'}`}
        />
      </dl>

      {/* Meta */}
      <dl className="space-y-2 border-t border-border p-5 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-muted-foreground">Added</dt>
          <dd className="text-foreground tabular">{formatDate(fundi.createdAt)}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-muted-foreground">Updated</dt>
          <dd className="text-foreground tabular">{formatRelative(fundi.updatedAt)}</dd>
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

function NotFoundOrError({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  const is404 = error instanceof ApiError && error.status === 404;
  if (is404) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border bg-card/50 px-6 py-16 text-center">
        <div className="flex size-12 items-center justify-center rounded-full bg-accent text-accent-foreground">
          <MapPin className="size-6" />
        </div>
        <div className="space-y-1">
          <h2 className="text-sm font-semibold text-foreground">Fundi not found</h2>
          <p className="mx-auto max-w-sm text-sm text-muted-foreground">
            They may have been removed. Head back to the directory to find another.
          </p>
        </div>
        <Button asChild variant="outline" size="sm" className="mt-1">
          <Link to="/fundis">Back to fundis</Link>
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
          <Skeleton className="h-36 w-full rounded-xl" />
          <Skeleton className="h-32 w-full rounded-xl" />
        </div>
        <Skeleton className="h-72 w-full rounded-xl" />
      </div>
    </div>
  );
}
