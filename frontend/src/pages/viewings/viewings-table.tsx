import { Link } from 'react-router-dom';
import { Eye, MoreHorizontal, Pencil, Trash2 } from 'lucide-react';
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
  formatDateTime,
  VIEWING_STATUS_BADGE,
  VIEWING_STATUS_LABELS,
} from '@/lib/format';
import type { ViewingRequest } from '@/types';

export function ViewingsTable({
  viewings,
  sort,
  onSort,
  onEdit,
  onDelete,
}: {
  viewings: ViewingRequest[];
  sort: SortState;
  onSort: (sort: SortState) => void;
  onEdit: (viewing: ViewingRequest) => void;
  onDelete: (viewing: ViewingRequest) => void;
}) {
  return (
    <Table>
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          <SortableHeader
            column="customerName"
            label="Customer"
            sort={sort}
            onSort={onSort}
          />
          <TableHead>Property</TableHead>
          <SortableHeader
            column="preferredDate"
            label="Preferred"
            sort={sort}
            onSort={onSort}
            className="hidden md:table-cell"
          />
          <SortableHeader column="status" label="Status" sort={sort} onSort={onSort} />
          <SortableHeader
            column="scheduledDate"
            label="Scheduled"
            sort={sort}
            onSort={onSort}
            className="hidden lg:table-cell"
          />
          <TableHead className="w-12 text-right">
            <span className="sr-only">Actions</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {viewings.map((viewing) => (
          <TableRow key={viewing.id} className="group">
            <TableCell className="max-w-[14rem]">
              <Link
                to={`/viewings/${viewing.id}`}
                className="line-clamp-1 font-medium text-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:underline"
              >
                {viewing.customerName}
              </Link>
              <div className="mt-0.5 line-clamp-1 text-xs text-muted-foreground tabular">
                {viewing.customerPhone}
              </div>
            </TableCell>
            <TableCell className="max-w-[16rem]">
              <Link
                to={`/listings/${viewing.listingId}`}
                className="line-clamp-1 text-sm text-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:underline"
              >
                {viewing.listing.title}
              </Link>
              <div className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
                {viewing.listing.area}
              </div>
            </TableCell>
            <TableCell className="hidden text-muted-foreground tabular md:table-cell">
              {formatDateTime(viewing.preferredDate)}
            </TableCell>
            <TableCell>
              <Badge variant={VIEWING_STATUS_BADGE[viewing.status]}>
                {VIEWING_STATUS_LABELS[viewing.status]}
              </Badge>
            </TableCell>
            <TableCell className="hidden text-muted-foreground tabular lg:table-cell">
              {viewing.scheduledDate ? formatDateTime(viewing.scheduledDate) : '—'}
            </TableCell>
            <TableCell className="text-right">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-8 text-muted-foreground opacity-60 transition-opacity group-hover:opacity-100 data-[state=open]:opacity-100"
                    aria-label={`Actions for ${viewing.customerName}'s viewing`}
                  >
                    <MoreHorizontal className="size-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem asChild>
                    <Link to={`/viewings/${viewing.id}`}>
                      <Eye className="size-4" />
                      View details
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => onEdit(viewing)}>
                    <Pencil className="size-4" />
                    Edit
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem destructive onSelect={() => onDelete(viewing)}>
                    <Trash2 className="size-4" />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
