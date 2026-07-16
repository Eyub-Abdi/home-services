import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { api, ApiError, type RequestListParams } from '@/lib/api';
import { toast } from '@/components/ui/sonner';
import { useUndoableDelete } from '@/hooks/use-undoable-delete';
import type {
  FundiRequest,
  FundiRequestInput,
  FundiRequestStatus,
  Paginated,
} from '@/types';

export const requestKeys = {
  all: ['requests'] as const,
  list: (params: RequestListParams) => ['requests', 'list', params] as const,
  stats: () => ['requests', 'stats'] as const,
  detail: (id: string) => ['requests', 'detail', id] as const,
};

export function useRequests(params: RequestListParams) {
  return useQuery({
    queryKey: requestKeys.list(params),
    queryFn: ({ signal }) => api.requests.list(params, signal),
    placeholderData: keepPreviousData,
  });
}

export function useRequest(id: string | undefined) {
  const qc = useQueryClient();
  return useQuery({
    queryKey: requestKeys.detail(id ?? ''),
    queryFn: () => api.requests.get(id!),
    enabled: !!id,
    initialData: () => {
      if (!id) return undefined;
      const pages = qc.getQueriesData<Paginated<FundiRequest>>({
        queryKey: [...requestKeys.all, 'list'],
      });
      for (const [, page] of pages) {
        const hit = page?.data.find((r) => r.id === id);
        if (hit) return hit;
      }
      return undefined;
    },
    initialDataUpdatedAt: 0,
  });
}

export function useRequestStats() {
  return useQuery({
    queryKey: requestKeys.stats(),
    queryFn: () => api.requests.stats(),
  });
}

export function useCreateRequest() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: FundiRequestInput) => api.requests.create(input),
    onSuccess: (req) => {
      qc.invalidateQueries({ queryKey: requestKeys.all });
      toast.success('Request created', { description: req.customerName });
    },
    onError: (e) => toast.error('Could not create request', { description: msg(e) }),
  });
}

export function useUpdateRequest() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: Partial<FundiRequestInput> }) =>
      api.requests.update(id, input),
    onSuccess: (req) => {
      qc.invalidateQueries({ queryKey: requestKeys.all });
      toast.success('Request updated', { description: req.customerName });
    },
    onError: (e) => toast.error('Could not update request', { description: msg(e) }),
  });
}

/** Dedicated status transition — the core admin action, with a tuned toast. */
export function useSetRequestStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: FundiRequestStatus }) =>
      api.requests.update(id, { status }),
    onSuccess: (req) => {
      qc.invalidateQueries({ queryKey: requestKeys.all });
      toast.success('Status updated', { description: `Marked ${req.status}` });
    },
    onError: (e) => toast.error('Could not update status', { description: msg(e) }),
  });
}

/** Delete a request with a short undo window (see useUndoableDelete). */
export function useDeleteRequest() {
  return useUndoableDelete<FundiRequest>({
    queryKeyRoot: requestKeys.all,
    remove: (id) => api.requests.remove(id),
    getId: (req) => req.id,
    labels: {
      deleted: 'Request deleted',
      describe: (req) => `${req.customerName} → ${req.fundi.name}`,
      error: 'Could not delete request',
    },
  });
}

function msg(e: unknown): string {
  return e instanceof ApiError ? e.message : 'Something went wrong.';
}
