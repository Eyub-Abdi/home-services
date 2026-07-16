import * as React from 'react';
import { useQueryClient, type QueryKey } from '@tanstack/react-query';
import { ApiError } from '@/lib/api';
import { toast } from '@/components/ui/sonner';
import type { Paginated } from '@/types';

/** How long the row stays recoverable before the delete actually commits. */
const UNDO_WINDOW_MS = 6000;

interface PendingDelete {
  timer: ReturnType<typeof setTimeout>;
  /** Snapshot of every cached list page, for an instant, network-free undo. */
  snapshot: [QueryKey, unknown][];
  /** Idempotently fire the real DELETE. Safe to call more than once. */
  commit: () => void;
}

interface UndoableDeleteConfig<T> {
  /** Root query key for this resource, e.g. `['listings']`. */
  queryKeyRoot: QueryKey;
  /** The actual delete call. */
  remove: (id: string) => Promise<unknown>;
  getId: (item: T) => string;
  labels: {
    /** Toast title on delete, e.g. "Listing deleted". */
    deleted: string;
    /** Optional toast description, e.g. the record's name. */
    describe?: (item: T) => string;
    /** Error toast title if the deferred delete fails. */
    error: string;
  };
}

/**
 * Delete with a safety net. Rather than an irreversible call, the row is removed
 * optimistically and the real DELETE is deferred for a short window during which
 * an "Undo" toast can cancel it. Deleting is still the default; undo is the escape.
 *
 * Works with server-paginated caches: it edits every cached list page in place,
 * snapshots them for a network-free undo, and re-syncs from the server on commit.
 * The deferred commit is scheduled on a timer that fires even after the caller
 * unmounts, so navigating away (e.g. from a detail page straight after deleting)
 * still commits — and the undo toast keeps working across that navigation.
 *
 * Returns a function you call with the full record to delete.
 */
export function useUndoableDelete<T>({
  queryKeyRoot,
  remove,
  getId,
  labels,
}: UndoableDeleteConfig<T>) {
  const qc = useQueryClient();
  const pending = React.useRef(new Map<string, PendingDelete>());

  return React.useCallback(
    (item: T) => {
      const id = getId(item);
      const listKey = [...(queryKeyRoot as unknown[]), 'list'] as QueryKey;

      // If this row is already queued, restart cleanly.
      pending.current.get(id)?.commit();

      // Snapshot current list caches, then optimistically drop the row.
      const snapshot = qc.getQueriesData({ queryKey: listKey });
      qc.setQueriesData<Paginated<T>>({ queryKey: listKey }, (old) => {
        if (!old || !old.data.some((it) => getId(it) === id)) return old;
        return {
          ...old,
          data: old.data.filter((it) => getId(it) !== id),
          meta: { ...old.meta, total: Math.max(0, old.meta.total - 1) },
        };
      });

      const commit = () => {
        const entry = pending.current.get(id);
        if (!entry) return; // already committed or undone
        clearTimeout(entry.timer);
        pending.current.delete(id);
        Promise.resolve(remove(id))
          .then(() => qc.invalidateQueries({ queryKey: queryKeyRoot }))
          .catch((e) => {
            // Deletion failed — restore the row and surface why.
            for (const [key, data] of entry.snapshot) qc.setQueryData(key, data);
            toast.error(labels.error, {
              description: e instanceof ApiError ? e.message : 'Something went wrong.',
            });
          });
      };

      const timer = setTimeout(commit, UNDO_WINDOW_MS);
      pending.current.set(id, { timer, snapshot, commit });

      toast.success(labels.deleted, {
        description: labels.describe?.(item),
        duration: UNDO_WINDOW_MS,
        action: {
          label: 'Undo',
          onClick: () => {
            const entry = pending.current.get(id);
            if (!entry) return;
            clearTimeout(entry.timer);
            pending.current.delete(id);
            for (const [key, data] of entry.snapshot) qc.setQueryData(key, data);
          },
        },
      });
    },
    [qc, queryKeyRoot, remove, getId, labels],
  );
}
