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
  formatDate,
  REQUEST_STATUS_BADGE,
  REQUEST_STATUS_LABELS,
  TRADE_LABELS,
} from '@/lib/format';
import type { FundiRequest } from '@/types';

export function RequestsTable({
  requests,
  sort,
  onSort,
  onEdit,
  onDelete,
}: {
  requests: FundiRequest[];
  sort: SortState;
  onSort: (sort: SortState) => void;
  onEdit: (request: FundiRequest) => void;
  onDelete: (request: FundiRequest) => void;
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
          <TableHead>Fundi</TableHead>
          <SortableHeader
            column="area"
            label="Area"
            sort={sort}
            onSort={onSort}
            className="hidden md:table-cell"
          />
          <SortableHeader column="status" label="Status" sort={sort} onSort={onSort} />
          <SortableHeader
            column="createdAt"
            label="Requested"
            sort={sort}
            onSort={onSort}
            className="hidden sm:table-cell"
          />
          <TableHead className="w-12 text-right">
            <span className="sr-only">Actions</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {requests.map((request) => (
          <TableRow key={request.id} className="group">
            <TableCell className="max-w-[16rem]">
              <Link
                to={`/requests/${request.id}`}
                className="line-clamp-1 font-medium text-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:underline"
              >
                {request.customerName}
              </Link>
              <div className="mt-0.5 line-clamp-1 text-xs text-muted-foreground tabular">
                {request.customerPhone}
              </div>
            </TableCell>
            <TableCell>
              <Link
                to={`/fundis/${request.fundiId}`}
                className="line-clamp-1 text-sm text-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:underline"
              >
                {request.fundi.name}
              </Link>
              <div className="mt-0.5 text-xs text-muted-foreground">
                {TRADE_LABELS[request.fundi.trade]}
              </div>
            </TableCell>
            <TableCell className="hidden text-muted-foreground md:table-cell">
              {request.area}
            </TableCell>
            <TableCell>
              <Badge variant={REQUEST_STATUS_BADGE[request.status]}>
                {REQUEST_STATUS_LABELS[request.status]}
              </Badge>
            </TableCell>
            <TableCell className="hidden text-muted-foreground tabular sm:table-cell">
              {formatDate(request.createdAt)}
            </TableCell>
            <TableCell className="text-right">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-8 text-muted-foreground opacity-60 transition-opacity group-hover:opacity-100 data-[state=open]:opacity-100"
                    aria-label={`Actions for ${request.customerName}'s request`}
                  >
                    <MoreHorizontal className="size-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem asChild>
                    <Link to={`/requests/${request.id}`}>
                      <Eye className="size-4" />
                      View details
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => onEdit(request)}>
                    <Pencil className="size-4" />
                    Edit
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem destructive onSelect={() => onDelete(request)}>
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
