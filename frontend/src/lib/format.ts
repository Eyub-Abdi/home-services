import type {
  BuyerLeadStatus,
  FundiRequestStatus,
  ListingStatus,
  ListingType,
  SellerType,
  Trade,
  ViewingRequestStatus,
} from '@/types';

type BadgeVariant =
  | 'warning'
  | 'success'
  | 'destructive'
  | 'accent'
  | 'neutral';

const TZS = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });

/** Format a price in Tanzanian Shillings, the platform's currency. */
export function formatPrice(value: number): string {
  return `TZS ${TZS.format(value)}`;
}

/** Compact price for tight table cells, e.g. "TZS 185M". */
export function formatPriceCompact(value: number): string {
  if (value >= 1_000_000_000) return `TZS ${(value / 1_000_000_000).toFixed(1)}B`;
  if (value >= 1_000_000) return `TZS ${(value / 1_000_000).toFixed(value >= 10_000_000 ? 0 : 1)}M`;
  if (value >= 1_000) return `TZS ${Math.round(value / 1_000)}K`;
  return `TZS ${TZS.format(value)}`;
}

const dateFmt = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

export function formatDate(iso: string): string {
  return dateFmt.format(new Date(iso));
}

const dateTimeFmt = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

/** Date + time, for viewing appointments. */
export function formatDateTime(iso: string): string {
  return dateTimeFmt.format(new Date(iso));
}

/** ISO → value for <input type="datetime-local"> (local time, no seconds). */
export function toDateTimeLocal(iso: string): string {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours(),
  )}:${pad(d.getMinutes())}`;
}

/** Human "time ago" for recent-activity hints. */
export function formatRelative(iso: string): string {
  const then = new Date(iso).getTime();
  const diff = Date.now() - then;
  const mins = Math.round(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.round(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return formatDate(iso);
}

export function titleCase(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export const LISTING_TYPE_LABELS: Record<ListingType, string> = {
  land: 'Land',
  house: 'House',
};

export const SELLER_TYPE_LABELS: Record<SellerType, string> = {
  owner: 'Owner',
  dalali: 'Dalali (broker)',
};

export const LISTING_STATUS_LABELS: Record<ListingStatus, string> = {
  pending: 'Pending review',
  approved: 'Approved',
  rejected: 'Rejected',
  sold: 'Sold',
};

/** Maps a listing status to a Badge variant so colour reads as meaning. */
export const LISTING_STATUS_BADGE: Record<
  ListingStatus,
  'warning' | 'success' | 'destructive' | 'neutral'
> = {
  pending: 'warning',
  approved: 'success',
  rejected: 'destructive',
  sold: 'neutral',
};

export const REQUEST_STATUS_LABELS: Record<FundiRequestStatus, string> = {
  pending: 'Pending',
  accepted: 'Accepted',
  rejected: 'Rejected',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

/** Maps a request status to a Badge variant so colour reads as meaning. */
export const REQUEST_STATUS_BADGE: Record<
  FundiRequestStatus,
  'warning' | 'success' | 'destructive' | 'accent' | 'neutral'
> = {
  pending: 'warning',
  accepted: 'success',
  rejected: 'destructive',
  completed: 'accent',
  cancelled: 'neutral',
};

export const TRADE_LABELS: Record<Trade, string> = {
  builder: 'Builder',
  electrician: 'Electrician',
  plumber: 'Plumber',
  carpenter: 'Carpenter',
  painter: 'Painter',
  welder: 'Welder',
  tiler: 'Tiler',
  ceiling_installer: 'Ceiling installer',
  aluminium_glass: 'Aluminium & glass',
  ac_technician: 'AC technician',
  cctv_installer: 'CCTV installer',
  borehole_technician: 'Borehole technician',
  architect: 'Architect',
  quantity_surveyor: 'Quantity surveyor',
  interior_designer: 'Interior designer',
};

export const VIEWING_STATUS_LABELS: Record<ViewingRequestStatus, string> = {
  pending: 'Pending',
  scheduled: 'Scheduled',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

export const VIEWING_STATUS_BADGE: Record<ViewingRequestStatus, BadgeVariant> = {
  pending: 'warning',
  scheduled: 'accent',
  completed: 'success',
  cancelled: 'neutral',
};

export const BUYER_LEAD_STATUS_LABELS: Record<BuyerLeadStatus, string> = {
  new: 'New',
  matched: 'Matched',
  contacted: 'Contacted',
  closed: 'Closed',
};

export const BUYER_LEAD_STATUS_BADGE: Record<BuyerLeadStatus, BadgeVariant> = {
  new: 'warning',
  matched: 'accent',
  contacted: 'success',
  closed: 'neutral',
};

/** Format an optional min/max budget range for buyer leads. */
export function formatBudgetRange(
  min: number | null,
  max: number | null,
): string {
  if (min !== null && max !== null) {
    return `${formatPriceCompact(min)} – ${formatPriceCompact(max)}`;
  }
  if (max !== null) return `Up to ${formatPriceCompact(max)}`;
  if (min !== null) return `From ${formatPriceCompact(min)}`;
  return 'Any budget';
}

export function initials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
}
