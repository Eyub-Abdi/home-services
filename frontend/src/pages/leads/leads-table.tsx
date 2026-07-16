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
  BUYER_LEAD_STATUS_BADGE,
  BUYER_LEAD_STATUS_LABELS,
  formatBudgetRange,
  formatDate,
  LISTING_TYPE_LABELS,
} from '@/lib/format';
import type { BuyerLead } from '@/types';

export function LeadsTable({
  leads,
  sort,
  onSort,
  onEdit,
  onDelete,
}: {
  leads: BuyerLead[];
  sort: SortState;
  onSort: (sort: SortState) => void;
  onEdit: (lead: BuyerLead) => void;
  onDelete: (lead: BuyerLead) => void;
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
          <TableHead>Looking for</TableHead>
          <TableHead className="hidden md:table-cell">Area</TableHead>
          <SortableHeader
            column="budgetMax"
            label="Budget"
            sort={sort}
            onSort={onSort}
            className="hidden text-right sm:table-cell"
            align="right"
          />
          <SortableHeader column="status" label="Status" sort={sort} onSort={onSort} />
          <SortableHeader
            column="createdAt"
            label="Added"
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
        {leads.map((lead) => (
          <TableRow key={lead.id} className="group">
            <TableCell className="max-w-[14rem]">
              <Link
                to={`/leads/${lead.id}`}
                className="line-clamp-1 font-medium text-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:underline"
              >
                {lead.customerName}
              </Link>
              <div className="mt-0.5 line-clamp-1 text-xs text-muted-foreground tabular">
                {lead.customerPhone}
              </div>
            </TableCell>
            <TableCell>
              <Badge variant="outline">{LISTING_TYPE_LABELS[lead.listingType]}</Badge>
            </TableCell>
            <TableCell className="hidden text-muted-foreground md:table-cell">
              {lead.areaPreference}
            </TableCell>
            <TableCell className="hidden text-right tabular sm:table-cell">
              {formatBudgetRange(lead.budgetMin, lead.budgetMax)}
            </TableCell>
            <TableCell>
              <Badge variant={BUYER_LEAD_STATUS_BADGE[lead.status]}>
                {BUYER_LEAD_STATUS_LABELS[lead.status]}
              </Badge>
            </TableCell>
            <TableCell className="hidden text-muted-foreground tabular lg:table-cell">
              {formatDate(lead.createdAt)}
            </TableCell>
            <TableCell className="text-right">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-8 text-muted-foreground opacity-60 transition-opacity group-hover:opacity-100 data-[state=open]:opacity-100"
                    aria-label={`Actions for ${lead.customerName}'s lead`}
                  >
                    <MoreHorizontal className="size-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem asChild>
                    <Link to={`/leads/${lead.id}`}>
                      <Eye className="size-4" />
                      View details
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => onEdit(lead)}>
                    <Pencil className="size-4" />
                    Edit
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem destructive onSelect={() => onDelete(lead)}>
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
