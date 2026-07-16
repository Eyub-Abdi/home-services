import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { api, ApiError, type FundiListParams } from '@/lib/api';
import { toast } from '@/components/ui/sonner';
import { useUndoableDelete } from '@/hooks/use-undoable-delete';
import type { Fundi, FundiInput, Paginated } from '@/types';

export const fundiKeys = {
  all: ['fundis'] as const,
  list: (params: FundiListParams) => ['fundis', 'list', params] as const,
  stats: () => ['fundis', 'stats'] as const,
  detail: (id: string) => ['fundis', 'detail', id] as const,
};

export function useFundis(params: FundiListParams) {
  return useQuery({
    queryKey: fundiKeys.list(params),
    queryFn: ({ signal }) => api.fundis.list(params, signal),
    placeholderData: keepPreviousData,
  });
}

export function useFundi(id: string | undefined) {
  const qc = useQueryClient();
  return useQuery({
    queryKey: fundiKeys.detail(id ?? ''),
    queryFn: () => api.fundis.get(id!),
    enabled: !!id,
    // Seed from any cached list page for an instant first paint, then refetch.
    initialData: () => {
      if (!id) return undefined;
      const pages = qc.getQueriesData<Paginated<Fundi>>({
        queryKey: [...fundiKeys.all, 'list'],
      });
      for (const [, page] of pages) {
        const hit = page?.data.find((f) => f.id === id);
        if (hit) return hit;
      }
      return undefined;
    },
    initialDataUpdatedAt: 0,
  });
}

export function useFundiStats() {
  return useQuery({
    queryKey: fundiKeys.stats(),
    queryFn: () => api.fundis.stats(),
  });
}

export function useCreateFundi() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: FundiInput) => api.fundis.create(input),
    onSuccess: (fundi) => {
      qc.invalidateQueries({ queryKey: fundiKeys.all });
      toast.success('Fundi added', { description: fundi.name });
    },
    onError: (e) => toast.error('Could not add fundi', { description: msg(e) }),
  });
}

export function useUpdateFundi() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: Partial<FundiInput> }) =>
      api.fundis.update(id, input),
    onSuccess: (fundi) => {
      qc.invalidateQueries({ queryKey: fundiKeys.all });
      toast.success('Fundi updated', { description: fundi.name });
    },
    onError: (e) => toast.error('Could not update fundi', { description: msg(e) }),
  });
}

/** Toggle a fundi's verified status — the trust signal for the marketplace. */
export function useVerifyFundi() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, verified }: { id: string; verified: boolean }) =>
      api.fundis.verify(id, verified),
    onSuccess: (fundi) => {
      qc.invalidateQueries({ queryKey: fundiKeys.all });
      toast.success(fundi.verified ? 'Fundi verified' : 'Verification removed', {
        description: fundi.name,
      });
    },
    onError: (e) => toast.error('Could not update verification', { description: msg(e) }),
  });
}

/**
 * Delete a fundi with a short undo window (see {@link useUndoableDelete}).
 * Returns a function called with the full fundi to delete.
 */
export function useDeleteFundi() {
  return useUndoableDelete<Fundi>({
    queryKeyRoot: fundiKeys.all,
    remove: (id) => api.fundis.remove(id),
    getId: (fundi) => fundi.id,
    labels: {
      deleted: 'Fundi deleted',
      describe: (fundi) => fundi.name,
      error: 'Could not delete fundi',
    },
  });
}

function msg(e: unknown): string {
  return e instanceof ApiError ? e.message : 'Something went wrong.';
}
