import * as React from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ChevronRight, MapPin, Pencil, Phone, Trash2, User } from 'lucide-react';
import {
  useDeleteRequest,
  useRequest,
  useSetRequestStatus,
} from '@/hooks/use-requests';
import { ApiError } from '@/lib/api';
import {
  formatDate,
  formatRelative,
  initials,
  REQUEST_STATUS_BADGE,
  REQUEST_STATUS_LABELS,
  TRADE_LABELS,
} from '@/lib/format';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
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
import { RequestFormDialog } from './request-form-dialog';
import type { FundiRequest, FundiRequestStatus } from '@/types';

const STATUSES: FundiRequestStatus[] = [
  'pending',
  'accepted',
  'rejected',
  'completed',
  'cancelled',
];

export function RequestDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const query = useRequest(id);
  const deleteRequest = useDeleteRequest();

  const [editOpen, setEditOpen] = React.useState(false);
  const [confirmOpen, setConfirmOpen] = React.useState(false);

  const request = query.data;
  const currentLabel = request?.customerName ?? (query.isError ? 'Not found' : 'Request');

  const onConfirmDelete = () => {
    if (!request) return;
    deleteRequest(request);
    setConfirmOpen(false);
    navigate('/requests');
  };

  return (
    <div className="space-y-6">
      <Breadcrumbs
        items={[
          { label: 'Home', to: '/' },
          { label: 'Requests', to: '/requests' },
          { label: currentLabel },
        ]}
      />

      {query.isLoading ? (
        <DetailSkeleton />
      ) : query.isError ? (
        <NotFoundOrError error={query.error} onRetry={() => query.refetch()} />
      ) : request ? (
        <>
          <DetailHeader
            request={request}
            onEdit={() => setEditOpen(true)}
            onDelete={() => setConfirmOpen(true)}
          />

          <div className="grid gap-6 lg:grid-cols-3">
            <div className="space-y-6 lg:col-span-2">
              <StatusManager request={request} />
              <section className="rounded-xl border border-border bg-card p-5">
                <h2 className="text-sm font-semibold text-foreground">Job details</h2>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                  {request.description}
                </p>
              </section>
            </div>

            <SummaryPanel request={request} />
          </div>

          <RequestFormDialog
            open={editOpen}
            onOpenChange={setEditOpen}
            request={request}
          />
          <ConfirmDialog
            open={confirmOpen}
            onOpenChange={setConfirmOpen}
            title="Delete request?"
            description={
              <>
                This removes the request from{' '}
                <span className="font-medium text-foreground">
                  {request.customerName}
                </span>{' '}
                to{' '}
                <span className="font-medium text-foreground">{request.fundi.name}</span>
                . You'll have a few seconds to undo before it's permanent.
              </>
            }
            confirmLabel="Delete request"
            destructive
            onConfirm={onConfirmDelete}
          />
        </>
      ) : null}
    </div>
  );
}

function DetailHeader({
  request,
  onEdit,
  onDelete,
}: {
  request: FundiRequest;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0 space-y-2">
        <Badge variant={REQUEST_STATUS_BADGE[request.status]}>
          {REQUEST_STATUS_LABELS[request.status]}
        </Badge>
        <h1 className="flex flex-wrap items-center gap-x-2 gap-y-1 text-2xl font-semibold tracking-tight text-foreground">
          <span>{request.customerName}</span>
          <ChevronRight className="size-5 text-muted-foreground" />
          <span>{request.fundi.name}</span>
        </h1>
        <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <MapPin className="size-4 shrink-0" />
          {request.area}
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

function StatusManager({ request }: { request: FundiRequest }) {
  const setStatus = useSetRequestStatus();

  return (
    <section className="rounded-xl border border-border bg-card p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-sm font-semibold text-foreground">Status</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Fundis accept or reject from their app — you can override it here.
          </p>
        </div>
        <Select
          value={request.status}
          onValueChange={(v) =>
            setStatus.mutate({ id: request.id, status: v as FundiRequestStatus })
          }
          disabled={setStatus.isPending}
        >
          <SelectTrigger className="sm:w-44" aria-label="Change status">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {STATUSES.map((s) => (
              <SelectItem key={s} value={s}>
                {REQUEST_STATUS_LABELS[s]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </section>
  );
}

function SummaryPanel({ request }: { request: FundiRequest }) {
  const { fundi } = request;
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
            {request.customerName}
          </p>
        </div>
        <a
          href={`tel:${request.customerPhone.replace(/\s+/g, '')}`}
          className="inline-flex items-center gap-2 text-sm font-medium text-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:underline"
        >
          <Phone className="size-4 shrink-0 text-muted-foreground" />
          <span className="tabular">{request.customerPhone}</span>
        </a>
      </div>

      {/* Fundi */}
      <div className="space-y-3 border-t border-border p-5">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Fundi
        </p>
        <Link
          to={`/fundis/${fundi.id}`}
          className="group flex items-center gap-3 focus-visible:outline-none"
        >
          <Avatar className="size-9">
            {fundi.photoUrl && <AvatarImage src={fundi.photoUrl} alt={fundi.name} />}
            <AvatarFallback>{initials(fundi.name)}</AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-foreground group-hover:text-primary group-focus-visible:underline">
              {fundi.name}
            </p>
            <p className="truncate text-xs text-muted-foreground">
              {TRADE_LABELS[fundi.trade]} · {fundi.area}
            </p>
          </div>
        </Link>
        <a
          href={`tel:${fundi.phone.replace(/\s+/g, '')}`}
          className="inline-flex items-center gap-2 text-sm font-medium text-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:underline"
        >
          <Phone className="size-4 shrink-0 text-muted-foreground" />
          <span className="tabular">{fundi.phone}</span>
        </a>
      </div>

      {/* Timeline */}
      <dl className="space-y-2 border-t border-border p-5 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-muted-foreground">Requested</dt>
          <dd className="text-foreground tabular">{formatDate(request.createdAt)}</dd>
        </div>
        {request.respondedAt && (
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">Responded</dt>
            <dd className="text-foreground tabular">
              {formatDate(request.respondedAt)}
            </dd>
          </div>
        )}
        <div className="flex justify-between gap-4">
          <dt className="text-muted-foreground">Updated</dt>
          <dd className="text-foreground tabular">
            {formatRelative(request.updatedAt)}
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
          <h2 className="text-sm font-semibold text-foreground">Request not found</h2>
          <p className="mx-auto max-w-sm text-sm text-muted-foreground">
            It may have been deleted. Head back to the list to find another.
          </p>
        </div>
        <Button asChild variant="outline" size="sm" className="mt-1">
          <Link to="/requests">Back to requests</Link>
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
