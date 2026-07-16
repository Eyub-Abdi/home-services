import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { api, ApiError, type ViewingListParams } from '@/lib/api';
import { toast } from '@/components/ui/sonner';
import { useUndoableDelete } from '@/hooks/use-undoable-delete';
import type {
  Paginated,
  ViewingRequest,
  ViewingRequestInput,
} from '@/types';

export const viewingKeys = {
  all: ['viewings'] as const,
  list: (params: ViewingListParams) => ['viewings', 'list', params] as const,
  stats: () => ['viewings', 'stats'] as const,
  detail: (id: string) => ['viewings', 'detail', id] as const,
};

export function useViewings(params: ViewingListParams) {
  return useQuery({
    queryKey: viewingKeys.list(params),
    queryFn: ({ signal }) => api.viewings.list(params, signal),
    placeholderData: keepPreviousData,
  });
}

export function useViewing(id: string | undefined) {
  const qc = useQueryClient();
  return useQuery({
    queryKey: viewingKeys.detail(id ?? ''),
    queryFn: () => api.viewings.get(id!),
    enabled: !!id,
    initialData: () => {
      if (!id) return undefined;
      const pages = qc.getQueriesData<Paginated<ViewingRequest>>({
        queryKey: [...viewingKeys.all, 'list'],
      });
      for (const [, page] of pages) {
        const hit = page?.data.find((v) => v.id === id);
        if (hit) return hit;
      }
      return undefined;
    },
    initialDataUpdatedAt: 0,
  });
}

export function useViewingStats() {
  return useQuery({
    queryKey: viewingKeys.stats(),
    queryFn: () => api.viewings.stats(),
  });
}

export function useCreateViewing() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: ViewingRequestInput) => api.viewings.create(input),
    onSuccess: (v) => {
      qc.invalidateQueries({ queryKey: viewingKeys.all });
      toast.success('Viewing request created', { description: v.customerName });
    },
    onError: (e) =>
      toast.error('Could not create viewing request', { description: msg(e) }),
  });
}

export function useUpdateViewing() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      input,
    }: {
      id: string;
      input: Partial<ViewingRequestInput>;
    }) => api.viewings.update(id, input),
    onSuccess: (v) => {
      qc.invalidateQueries({ queryKey: viewingKeys.all });
      toast.success('Viewing request updated', { description: v.customerName });
    },
    onError: (e) =>
      toast.error('Could not update viewing request', { description: msg(e) }),
  });
}

/** Delete a viewing request with a short undo window. */
export function useDeleteViewing() {
  return useUndoableDelete<ViewingRequest>({
    queryKeyRoot: viewingKeys.all,
    remove: (id) => api.viewings.remove(id),
    getId: (v) => v.id,
    labels: {
      deleted: 'Viewing request deleted',
      describe: (v) => `${v.customerName} · ${v.listing.title}`,
      error: 'Could not delete viewing request',
    },
  });
}

function msg(e: unknown): string {
  return e instanceof ApiError ? e.message : 'Something went wrong.';
}
