import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  BadgeCheck,
  CalendarClock,
  Clock,
  HardHat,
  Home,
  Map,
  Plus,
  Tag,
  Target,
  Trees,
} from 'lucide-react';
import { useListingStats } from '@/hooks/use-listings';
import { useFundiStats } from '@/hooks/use-fundis';
import { useViewingStats } from '@/hooks/use-viewings';
import { useLeadStats } from '@/hooks/use-leads';
import { TRADE_LABELS } from '@/lib/format';
import { PageHeader } from '@/components/common/page-header';
import { ErrorState } from '@/components/common/states';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import type { ListingStats, ListingStatus, Trade } from '@/types';
import { cn } from '@/lib/utils';

const TODAY = new Intl.DateTimeFormat('en-GB', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
}).format(new Date());

export function DashboardPage() {
  const listingStats = useListingStats();
  const fundiStats = useFundiStats();
  const viewingStats = useViewingStats();
  const leadStats = useLeadStats();

  const isLoading = listingStats.isLoading || fundiStats.isLoading;
  const isError = listingStats.isError || fundiStats.isError;

  return (
    <div className="space-y-8">
      <PageHeader
        title="Dashboard"
        description={TODAY}
        actions={
          <>
            <Button asChild variant="outline" size="sm">
              <Link to="/fundis">
                <HardHat className="size-4" />
                Fundis
              </Link>
            </Button>
            <Button asChild size="sm">
              <Link to="/listings">
                <Plus className="size-4" />
                New listing
              </Link>
            </Button>
          </>
        }
      />

      {isError ? (
        <ErrorState
          error={listingStats.error ?? fundiStats.error}
          onRetry={() => {
            listingStats.refetch();
            fundiStats.refetch();
          }}
        />
      ) : (
        <>
          {/* KPI row */}
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatCard
              label="Total listings"
              value={listingStats.data?.total}
              icon={Map}
              loading={isLoading}
              to="/listings"
            />
            <StatCard
              label="Pending review"
              value={listingStats.data?.pending}
              icon={Clock}
              tone="warning"
              loading={isLoading}
              to="/listings?status=pending"
            />
            <StatCard
              label="Approved"
              value={listingStats.data?.approved}
              icon={Tag}
              tone="success"
              loading={isLoading}
              to="/listings?status=approved"
            />
            <StatCard
              label="Fundis"
              value={fundiStats.data?.total}
              icon={HardHat}
              loading={isLoading}
              to="/fundis"
            />
          </div>

          {/* Action-needed row: things waiting on the admin */}
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatCard
              label="Pending viewings"
              value={viewingStats.data?.pending}
              icon={CalendarClock}
              tone="warning"
              loading={viewingStats.isLoading}
              to="/viewings?status=pending"
            />
            <StatCard
              label="New buyer leads"
              value={leadStats.data?.new}
              icon={Target}
              tone="warning"
              loading={leadStats.isLoading}
              to="/leads?status=new"
            />
            <StatCard
              label="Verified fundis"
              value={fundiStats.data?.verified}
              icon={BadgeCheck}
              tone="success"
              loading={isLoading}
              to="/fundis"
            />
            <StatCard
              label="Rejected listings"
              value={listingStats.data?.rejected}
              icon={Tag}
              tone="muted"
              loading={isLoading}
              to="/listings?status=rejected"
            />
          </div>

          <div className="grid items-start gap-6 lg:grid-cols-2">
            {/* Listings breakdown */}
            <Card className="p-6">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <h2 className="text-base font-semibold">Listings overview</h2>
                  <p className="text-sm text-muted-foreground">
                    Status and property type
                  </p>
                </div>
                <Link
                  to="/listings"
                  className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
                >
                  View all <ArrowUpRight className="size-3.5" />
                </Link>
              </div>

              {isLoading ? (
                <div className="space-y-4">
                  <Skeleton className="h-3 w-full" />
                  <Skeleton className="h-24 w-full" />
                </div>
              ) : (
                <div className="space-y-6">
                  <StatusBreakdown stats={listingStats.data} />
                  <div className="grid grid-cols-2 gap-4">
                    <TypeTile
                      icon={Trees}
                      label="Land"
                      value={listingStats.data?.byType.land ?? 0}
                    />
                    <TypeTile
                      icon={Home}
                      label="Houses"
                      value={listingStats.data?.byType.house ?? 0}
                    />
                  </div>
                </div>
              )}
            </Card>

            {/* Fundis by trade */}
            <Card className="p-6">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <h2 className="text-base font-semibold">Fundis by trade</h2>
                  <p className="text-sm text-muted-foreground">
                    Directory coverage across trades
                  </p>
                </div>
                <Link
                  to="/fundis"
                  className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
                >
                  View all <ArrowUpRight className="size-3.5" />
                </Link>
              </div>

              {isLoading ? (
                <div className="space-y-3">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Skeleton key={i} className="h-7 w-full" />
                  ))}
                </div>
              ) : (
                <TradeBars byTrade={fundiStats.data?.byTrade} />
              )}
            </Card>
          </div>
        </>
      )}
    </div>
  );
}

function StatCard({
  label,
  value,
  icon: Icon,
  tone = 'default',
  loading,
  to,
}: {
  label: string;
  value?: number;
  icon: React.ComponentType<{ className?: string }>;
  tone?: 'default' | 'success' | 'muted' | 'warning';
  loading?: boolean;
  to: string;
}) {
  const toneClasses = {
    default: 'bg-accent text-accent-foreground',
    success:
      'bg-[color-mix(in_oklch,var(--success)_16%,transparent)] text-[color-mix(in_oklch,var(--success)_55%,var(--foreground))]',
    warning:
      'bg-[color-mix(in_oklch,var(--warning)_22%,transparent)] text-[color-mix(in_oklch,var(--warning)_55%,var(--foreground))]',
    muted: 'bg-secondary text-secondary-foreground',
  }[tone];

  return (
    <Link
      to={to}
      className="group rounded-xl border border-border bg-card p-5 shadow-sm transition-colors hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div className="flex items-start justify-between">
        <span className="text-sm font-medium text-muted-foreground">{label}</span>
        <span className={cn('flex size-8 items-center justify-center rounded-lg', toneClasses)}>
          <Icon className="size-4" />
        </span>
      </div>
      <div className="mt-3 text-3xl font-semibold tabular tracking-tight">
        {loading ? <Skeleton className="h-9 w-14" /> : (value ?? 0)}
      </div>
    </Link>
  );
}

function StatusBreakdown({ stats }: { stats?: ListingStats }) {
  const total = stats?.total ?? 0;
  const segments: { key: ListingStatus; label: string; count: number; bar: string; dot: string }[] =
    [
      { key: 'pending', label: 'Pending review', count: stats?.pending ?? 0, bar: 'bg-warning', dot: 'bg-warning' },
      { key: 'approved', label: 'Approved', count: stats?.approved ?? 0, bar: 'bg-success', dot: 'bg-success' },
      { key: 'rejected', label: 'Rejected', count: stats?.rejected ?? 0, bar: 'bg-destructive', dot: 'bg-destructive' },
      { key: 'sold', label: 'Sold', count: stats?.sold ?? 0, bar: 'bg-muted-foreground', dot: 'bg-muted-foreground' },
    ];

  return (
    <div className="space-y-3">
      {/* Segmented pipeline bar */}
      <div className="flex h-2.5 overflow-hidden rounded-full bg-muted">
        {total > 0 &&
          segments.map((s) =>
            s.count > 0 ? (
              <div
                key={s.key}
                className={cn('transition-all', s.bar)}
                style={{ width: `${(s.count / total) * 100}%` }}
                aria-hidden
              />
            ) : null,
          )}
      </div>
      {/* Legend with counts */}
      <ul className="grid grid-cols-2 gap-x-4 gap-y-2">
        {segments.map((s) => (
          <li key={s.key} className="flex items-center gap-2 text-sm">
            <span className={cn('size-2.5 rounded-full', s.dot)} />
            <span className="text-muted-foreground">{s.label}</span>
            <span className="ml-auto tabular font-medium">{s.count}</span>
          </li>
        ))}
      </ul>
      {total === 0 && (
        <p className="text-xs text-muted-foreground">No listings yet.</p>
      )}
    </div>
  );
}

function TypeTile({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: number;
}) {
  return (
    <div className="flex items-center gap-3 rounded-lg border border-border bg-muted/30 p-3">
      <span className="flex size-9 items-center justify-center rounded-lg bg-card text-foreground shadow-sm">
        <Icon className="size-4.5" />
      </span>
      <div>
        <div className="text-xl font-semibold tabular leading-none">{value}</div>
        <div className="mt-1 text-xs text-muted-foreground">{label}</div>
      </div>
    </div>
  );
}

function TradeBars({ byTrade }: { byTrade?: Record<Trade, number> }) {
  const entries = Object.entries(TRADE_LABELS) as [Trade, string][];
  const max = Math.max(1, ...entries.map(([t]) => byTrade?.[t] ?? 0));

  return (
    <ul className="space-y-3">
      {entries.map(([trade, label]) => {
        const count = byTrade?.[trade] ?? 0;
        const pct = Math.round((count / max) * 100);
        return (
          <li key={trade} className="flex items-center gap-3">
            <span className="w-24 shrink-0 text-sm text-muted-foreground">{label}</span>
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary/80 transition-all"
                style={{ width: `${count === 0 ? 0 : Math.max(pct, 6)}%` }}
                aria-hidden
              />
            </div>
            <span className="w-6 shrink-0 text-right text-sm font-semibold tabular">
              {count}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
