import * as React from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { MapPin, Pencil, Phone, Target, Trash2, User } from 'lucide-react';
import { useDeleteLead, useLead, useUpdateLead } from '@/hooks/use-leads';
import { ApiError } from '@/lib/api';
import {
  BUYER_LEAD_STATUS_BADGE,
  BUYER_LEAD_STATUS_LABELS,
  formatBudgetRange,
  formatDate,
  formatRelative,
  LISTING_TYPE_LABELS,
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
import { LeadFormDialog } from './lead-form-dialog';
import type { BuyerLead, BuyerLeadStatus } from '@/types';

const STATUSES: BuyerLeadStatus[] = ['new', 'matched', 'contacted', 'closed'];

export function LeadDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const query = useLead(id);
  const deleteLead = useDeleteLead();

  const [editOpen, setEditOpen] = React.useState(false);
  const [confirmOpen, setConfirmOpen] = React.useState(false);

  const lead = query.data;
  const currentLabel = lead?.customerName ?? (query.isError ? 'Not found' : 'Lead');

  const onConfirmDelete = () => {
    if (!lead) return;
    deleteLead(lead);
    setConfirmOpen(false);
    navigate('/leads');
  };

  // A ready-made search into listings that match this lead's type + area.
  const matchHref = lead
    ? `/listings?status=approved&listingType=${lead.listingType}`
    : '/listings';

  return (
    <div className="space-y-6">
      <Breadcrumbs
        items={[
          { label: 'Home', to: '/' },
          { label: 'Buyer leads', to: '/leads' },
          { label: currentLabel },
        ]}
      />

      {query.isLoading ? (
        <DetailSkeleton />
      ) : query.isError ? (
        <NotFoundOrError error={query.error} onRetry={() => query.refetch()} />
      ) : lead ? (
        <>
          <DetailHeader
            lead={lead}
            onEdit={() => setEditOpen(true)}
            onDelete={() => setConfirmOpen(true)}
          />

          <div className="grid gap-6 lg:grid-cols-3">
            <div className="space-y-6 lg:col-span-2">
              <StatusManager lead={lead} />
              <section className="rounded-xl border border-border bg-card p-5">
                <div className="flex items-center justify-between gap-4">
                  <h2 className="text-sm font-semibold text-foreground">
                    What they want
                  </h2>
                  <Button asChild variant="outline" size="sm">
                    <Link to={matchHref}>Find matches</Link>
                  </Button>
                </div>
                <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3">
                  <Fact label="Type" value={LISTING_TYPE_LABELS[lead.listingType]} />
                  <Fact label="Area" value={lead.areaPreference} />
                  <Fact
                    label="Budget"
                    value={formatBudgetRange(lead.budgetMin, lead.budgetMax)}
                  />
                  <Fact label="Size" value={lead.sizePreference || '—'} />
                </dl>
              </section>
              {lead.notes && (
                <section className="rounded-xl border border-border bg-card p-5">
                  <h2 className="text-sm font-semibold text-foreground">Notes</h2>
                  <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                    {lead.notes}
                  </p>
                </section>
              )}
            </div>

            <SummaryPanel lead={lead} />
          </div>

          <LeadFormDialog open={editOpen} onOpenChange={setEditOpen} lead={lead} />
          <ConfirmDialog
            open={confirmOpen}
            onOpenChange={setConfirmOpen}
            title="Delete buyer lead?"
            description={
              <>
                This removes the lead from{' '}
                <span className="font-medium text-foreground">
                  {lead.customerName}
                </span>
                . You'll have a few seconds to undo before it's permanent.
              </>
            }
            confirmLabel="Delete lead"
            destructive
            onConfirm={onConfirmDelete}
          />
        </>
      ) : null}
    </div>
  );
}

function DetailHeader({
  lead,
  onEdit,
  onDelete,
}: {
  lead: BuyerLead;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0 space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline">{LISTING_TYPE_LABELS[lead.listingType]}</Badge>
          <Badge variant={BUYER_LEAD_STATUS_BADGE[lead.status]}>
            {BUYER_LEAD_STATUS_LABELS[lead.status]}
          </Badge>
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground text-balance">
          {lead.customerName}
        </h1>
        <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <MapPin className="size-4 shrink-0" />
          {lead.areaPreference}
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

function StatusManager({ lead }: { lead: BuyerLead }) {
  const update = useUpdateLead();
  return (
    <section className="rounded-xl border border-border bg-card p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-sm font-semibold text-foreground">Status</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Move the lead from new through to a match.
          </p>
        </div>
        <Select
          value={lead.status}
          onValueChange={(v) =>
            update.mutate({ id: lead.id, input: { status: v as BuyerLeadStatus } })
          }
          disabled={update.isPending}
        >
          <SelectTrigger className="sm:w-44" aria-label="Change status">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {STATUSES.map((s) => (
              <SelectItem key={s} value={s}>
                {BUYER_LEAD_STATUS_LABELS[s]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </section>
  );
}

function SummaryPanel({ lead }: { lead: BuyerLead }) {
  return (
    <aside className="h-fit space-y-0 rounded-xl border border-border bg-card lg:sticky lg:top-20">
      {/* Customer */}
      <div className="space-y-3 p-5">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Customer
        </p>
        <div className="flex items-center gap-3">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <User className="size-4" />
          </div>
          <p className="min-w-0 truncate text-sm font-medium text-foreground">
            {lead.customerName}
          </p>
        </div>
        <a
          href={`tel:${lead.customerPhone.replace(/\s+/g, '')}`}
          className="inline-flex items-center gap-2 text-sm font-medium text-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:underline"
        >
          <Phone className="size-4 shrink-0 text-muted-foreground" />
          <span className="tabular">{lead.customerPhone}</span>
        </a>
      </div>

      {/* Meta */}
      <dl className="space-y-2 border-t border-border p-5 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-muted-foreground">Added</dt>
          <dd className="text-foreground tabular">{formatDate(lead.createdAt)}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-muted-foreground">Updated</dt>
          <dd className="text-foreground tabular">{formatRelative(lead.updatedAt)}</dd>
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
          <Target className="size-6" />
        </div>
        <div className="space-y-1">
          <h2 className="text-sm font-semibold text-foreground">Lead not found</h2>
          <p className="mx-auto max-w-sm text-sm text-muted-foreground">
            It may have been deleted. Head back to the list to find another.
          </p>
        </div>
        <Button asChild variant="outline" size="sm" className="mt-1">
          <Link to="/leads">Back to leads</Link>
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
        <Skeleton className="h-72 w-full rounded-xl" />
      </div>
    </div>
  );
}
