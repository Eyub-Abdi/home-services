import { Link } from 'react-router-dom';
import {
  BadgeDollarSign,
  CheckCircle2,
  Eye,
  ImageIcon,
  MoreHorizontal,
  Pencil,
  RotateCcw,
  Trash2,
  XCircle,
} from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { SortableHeader, type SortState } from '@/components/common/sortable-header';
import {
  formatDate,
  formatPriceCompact,
  LISTING_STATUS_BADGE,
  LISTING_STATUS_LABELS,
  LISTING_TYPE_LABELS,
  SELLER_TYPE_LABELS,
} from '@/lib/format';
import type { Listing, ListingStatus } from '@/types';

export function ListingsTable({
  listings,
  sort,
  onSort,
  onEdit,
  onDelete,
  onModerate,
  onReject,
}: {
  listings: Listing[];
  sort: SortState;
  onSort: (sort: SortState) => void;
  onEdit: (listing: Listing) => void;
  onDelete: (listing: Listing) => void;
  /** Direct status changes that don't need a reason (approve / sold / re-list). */
  onModerate: (listing: Listing, status: ListingStatus) => void;
  /** Reject needs a reason, so it opens a dialog handled by the parent. */
  onReject: (listing: Listing) => void;
}) {
  return (
    <Table>
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          <TableHead className="w-14">Photo</TableHead>
          <SortableHeader column="title" label="Title" sort={sort} onSort={onSort} />
          <TableHead>Area</TableHead>
          <TableHead>Type</TableHead>
          <SortableHeader
            column="price"
            label="Price"
            sort={sort}
            onSort={onSort}
            className="text-right"
            align="right"
          />
          <TableHead className="hidden lg:table-cell">Seller</TableHead>
          <SortableHeader column="status" label="Status" sort={sort} onSort={onSort} />
          <SortableHeader
            column="updatedAt"
            label="Updated"
            sort={sort}
            onSort={onSort}
            className="hidden md:table-cell"
          />
          <TableHead className="w-12 text-right">
            <span className="sr-only">Actions</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {listings.map((listing) => {
          const cover = listing.photos[0];
          return (
            <TableRow key={listing.id} className="group">
              <TableCell>
                <div className="size-10 overflow-hidden rounded-md border border-border bg-muted">
                  {cover ? (
                    <img
                      src={cover.url}
                      alt=""
                      className="size-full object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <div className="flex size-full items-center justify-center text-muted-foreground">
                      <ImageIcon className="size-4" />
                    </div>
                  )}
                </div>
              </TableCell>
              <TableCell className="max-w-[22rem]">
                <Link
                  to={`/listings/${listing.id}`}
                  className="line-clamp-1 font-medium text-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:underline"
                >
                  {listing.title}
                </Link>
                <div className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
                  {listing.size}
                  {listing.priceNegotiable && ' · Negotiable'}
                </div>
              </TableCell>
              <TableCell className="text-muted-foreground">{listing.area}</TableCell>
              <TableCell>
                <Badge variant="outline">{LISTING_TYPE_LABELS[listing.listingType]}</Badge>
              </TableCell>
              <TableCell className="text-right font-medium tabular">
                {formatPriceCompact(listing.price)}
              </TableCell>
              <TableCell className="hidden text-muted-foreground lg:table-cell">
                {SELLER_TYPE_LABELS[listing.sellerType]}
              </TableCell>
              <TableCell>
                <Badge variant={LISTING_STATUS_BADGE[listing.status]}>
                  {LISTING_STATUS_LABELS[listing.status]}
                </Badge>
              </TableCell>
              <TableCell className="hidden text-muted-foreground tabular md:table-cell">
                {formatDate(listing.updatedAt)}
              </TableCell>
              <TableCell className="text-right">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-8 text-muted-foreground opacity-60 transition-opacity group-hover:opacity-100 data-[state=open]:opacity-100"
                      aria-label={`Actions for ${listing.title}`}
                    >
                      <MoreHorizontal className="size-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem asChild>
                      <Link to={`/listings/${listing.id}`}>
                        <Eye className="size-4" />
                        View details
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem onSelect={() => onEdit(listing)}>
                      <Pencil className="size-4" />
                      Edit
                    </DropdownMenuItem>

                    <DropdownMenuSeparator />
                    <ModerationItems
                      status={listing.status}
                      onModerate={(status) => onModerate(listing, status)}
                      onReject={() => onReject(listing)}
                    />

                    <DropdownMenuSeparator />
                    <DropdownMenuItem destructive onSelect={() => onDelete(listing)}>
                      <Trash2 className="size-4" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}

/**
 * The moderation actions available for a listing, shown according to where it
 * sits in the pipeline. Approve/re-list/mark-sold are one click; reject opens a
 * dialog (handled by the parent) because it needs a reason.
 */
function ModerationItems({
  status,
  onModerate,
  onReject,
}: {
  status: ListingStatus;
  onModerate: (status: ListingStatus) => void;
  onReject: () => void;
}) {
  return (
    <>
      {(status === 'pending' || status === 'rejected') && (
        <DropdownMenuItem onSelect={() => onModerate('approved')}>
          <CheckCircle2 className="size-4" />
          Approve
        </DropdownMenuItem>
      )}
      {(status === 'pending' || status === 'approved') && (
        <DropdownMenuItem destructive onSelect={onReject}>
          <XCircle className="size-4" />
          Reject
        </DropdownMenuItem>
      )}
      {status === 'approved' && (
        <DropdownMenuItem onSelect={() => onModerate('sold')}>
          <BadgeDollarSign className="size-4" />
          Mark as sold
        </DropdownMenuItem>
      )}
      {status === 'sold' && (
        <DropdownMenuItem onSelect={() => onModerate('approved')}>
          <RotateCcw className="size-4" />
          Re-list (mark available)
        </DropdownMenuItem>
      )}
    </>
  );
}
