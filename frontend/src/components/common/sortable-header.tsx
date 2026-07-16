import { ArrowDown, ArrowUp, ChevronsUpDown } from 'lucide-react';
import { TableHead } from '@/components/ui/table';
import { cn } from '@/lib/utils';

export interface SortState {
  sortBy: string;
  sortOrder: 'asc' | 'desc';
}

/**
 * A clickable, keyboard-operable sortable column header. Cycles the active
 * column between ascending and descending; clicking a new column sorts it
 * ascending first.
 */
export function SortableHeader({
  column,
  label,
  sort,
  onSort,
  className,
  align = 'left',
}: {
  column: string;
  label: string;
  sort: SortState;
  onSort: (next: SortState) => void;
  className?: string;
  align?: 'left' | 'right';
}) {
  const active = sort.sortBy === column;
  const nextOrder: 'asc' | 'desc' =
    active && sort.sortOrder === 'asc' ? 'desc' : 'asc';

  const Icon = !active ? ChevronsUpDown : sort.sortOrder === 'asc' ? ArrowUp : ArrowDown;

  return (
    <TableHead className={className}>
      <button
        type="button"
        onClick={() => onSort({ sortBy: column, sortOrder: nextOrder })}
        className={cn(
          'group -mx-1 inline-flex items-center gap-1.5 rounded px-1 py-0.5 uppercase tracking-wide transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
          align === 'right' && 'flex-row-reverse',
          active && 'text-foreground',
        )}
        aria-label={`Sort by ${label}`}
      >
        {label}
        <Icon
          className={cn(
            'size-3.5 transition-opacity',
            active ? 'opacity-100 text-primary' : 'opacity-40 group-hover:opacity-70',
          )}
        />
      </button>
    </TableHead>
  );
}
