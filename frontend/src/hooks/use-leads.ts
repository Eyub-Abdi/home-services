import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { api, ApiError, type BuyerLeadListParams } from '@/lib/api';
import { toast } from '@/components/ui/sonner';
import { useUndoableDelete } from '@/hooks/use-undoable-delete';
import type { BuyerLead, BuyerLeadInput, Paginated } from '@/types';

export const leadKeys = {
  all: ['leads'] as const,
  list: (params: BuyerLeadListParams) => ['leads', 'list', params] as const,
  stats: () => ['leads', 'stats'] as const,
  detail: (id: string) => ['leads', 'detail', id] as const,
};

export function useLeads(params: BuyerLeadListParams) {
  return useQuery({
    queryKey: leadKeys.list(params),
    queryFn: ({ signal }) => api.leads.list(params, signal),
    placeholderData: keepPreviousData,
  });
}

export function useLead(id: string | undefined) {
  const qc = useQueryClient();
  return useQuery({
    queryKey: leadKeys.detail(id ?? ''),
    queryFn: () => api.leads.get(id!),
    enabled: !!id,
    initialData: () => {
      if (!id) return undefined;
      const pages = qc.getQueriesData<Paginated<BuyerLead>>({
        queryKey: [...leadKeys.all, 'list'],
      });
      for (const [, page] of pages) {
        const hit = page?.data.find((l) => l.id === id);
        if (hit) return hit;
      }
      return undefined;
    },
    initialDataUpdatedAt: 0,
  });
}

export function useLeadStats() {
  return useQuery({
    queryKey: leadKeys.stats(),
    queryFn: () => api.leads.stats(),
  });
}

export function useCreateLead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: BuyerLeadInput) => api.leads.create(input),
    onSuccess: (lead) => {
      qc.invalidateQueries({ queryKey: leadKeys.all });
      toast.success('Buyer lead created', { description: lead.customerName });
    },
    onError: (e) =>
      toast.error('Could not create buyer lead', { description: msg(e) }),
  });
}

export function useUpdateLead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: Partial<BuyerLeadInput> }) =>
      api.leads.update(id, input),
    onSuccess: (lead) => {
      qc.invalidateQueries({ queryKey: leadKeys.all });
      toast.success('Buyer lead updated', { description: lead.customerName });
    },
    onError: (e) =>
      toast.error('Could not update buyer lead', { description: msg(e) }),
  });
}

/** Delete a buyer lead with a short undo window. */
export function useDeleteLead() {
  return useUndoableDelete<BuyerLead>({
    queryKeyRoot: leadKeys.all,
    remove: (id) => api.leads.remove(id),
    getId: (l) => l.id,
    labels: {
      deleted: 'Buyer lead deleted',
      describe: (l) => l.customerName,
      error: 'Could not delete buyer lead',
    },
  });
}

function msg(e: unknown): string {
  return e instanceof ApiError ? e.message : 'Something went wrong.';
}
