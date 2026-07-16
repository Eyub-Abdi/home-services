import { Link } from 'react-router-dom';
import {
  BadgeCheck,
  Eye,
  MoreHorizontal,
  Pencil,
  Phone,
  ShieldOff,
  Trash2,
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
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { SortableHeader, type SortState } from '@/components/common/sortable-header';
import { initials, TRADE_LABELS } from '@/lib/format';
import type { Fundi } from '@/types';

export function FundisTable({
  fundis,
  sort,
  onSort,
  onEdit,
  onDelete,
  onVerify,
}: {
  fundis: Fundi[];
  sort: SortState;
  onSort: (sort: SortState) => void;
  onEdit: (fundi: Fundi) => void;
  onDelete: (fundi: Fundi) => void;
  onVerify: (fundi: Fundi, verified: boolean) => void;
}) {
  return (
    <Table>
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          <SortableHeader column="name" label="Name" sort={sort} onSort={onSort} />
          <SortableHeader column="trade" label="Trade" sort={sort} onSort={onSort} />
          <SortableHeader column="area" label="Area" sort={sort} onSort={onSort} />
          <TableHead>Phone</TableHead>
          <SortableHeader
            column="yearsExperience"
            label="Experience"
            sort={sort}
            onSort={onSort}
            className="hidden text-right sm:table-cell"
            align="right"
          />
          <TableHead className="hidden max-w-xs lg:table-cell">Notes</TableHead>
          <TableHead className="w-12 text-right">
            <span className="sr-only">Actions</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {fundis.map((fundi) => (
          <TableRow key={fundi.id} className="group">
            <TableCell>
              <div className="flex items-center gap-3">
                <Avatar className="size-9">
                  {fundi.photoUrl && <AvatarImage src={fundi.photoUrl} alt="" />}
                  <AvatarFallback>{initials(fundi.name)}</AvatarFallback>
                </Avatar>
                <div className="flex min-w-0 items-center gap-1.5">
                  <Link
                    to={`/fundis/${fundi.id}`}
                    className="truncate font-medium text-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:underline"
                  >
                    {fundi.name}
                  </Link>
                  {fundi.verified && (
                    <BadgeCheck
                      className="size-4 shrink-0 text-success"
                      aria-label="Verified"
                    />
                  )}
                </div>
              </div>
            </TableCell>
            <TableCell>
              <Badge variant="accent">{TRADE_LABELS[fundi.trade]}</Badge>
            </TableCell>
            <TableCell className="text-muted-foreground">{fundi.area}</TableCell>
            <TableCell>
              <a
                href={`tel:${fundi.phone.replace(/\s+/g, '')}`}
                className="inline-flex items-center gap-1.5 text-muted-foreground transition-colors hover:text-primary tabular"
              >
                <Phone className="size-3.5" />
                {fundi.phone}
              </a>
            </TableCell>
            <TableCell className="hidden text-right tabular sm:table-cell">
              {fundi.yearsExperience} {fundi.yearsExperience === 1 ? 'yr' : 'yrs'}
            </TableCell>
            <TableCell className="hidden max-w-xs lg:table-cell">
              <span className="line-clamp-1 text-sm text-muted-foreground">
                {fundi.notes || '—'}
              </span>
            </TableCell>
            <TableCell className="text-right">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-8 text-muted-foreground opacity-60 transition-opacity group-hover:opacity-100 data-[state=open]:opacity-100"
                    aria-label={`Actions for ${fundi.name}`}
                  >
                    <MoreHorizontal className="size-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem asChild>
                    <Link to={`/fundis/${fundi.id}`}>
                      <Eye className="size-4" />
                      View details
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => onEdit(fundi)}>
                    <Pencil className="size-4" />
                    Edit
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  {fundi.verified ? (
                    <DropdownMenuItem onSelect={() => onVerify(fundi, false)}>
                      <ShieldOff className="size-4" />
                      Remove verification
                    </DropdownMenuItem>
                  ) : (
                    <DropdownMenuItem onSelect={() => onVerify(fundi, true)}>
                      <BadgeCheck className="size-4" />
                      Verify fundi
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem destructive onSelect={() => onDelete(fundi)}>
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
