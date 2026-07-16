import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { api, ApiError, type ListingListParams } from '@/lib/api';
import { toast } from '@/components/ui/sonner';
import { useUndoableDelete } from '@/hooks/use-undoable-delete';
import { LISTING_STATUS_LABELS } from '@/lib/format';
import type {
  Listing,
  ListingInput,
  ModerateListingInput,
  Paginated,
} from '@/types';

export const listingKeys = {
  all: ['listings'] as const,
  list: (params: ListingListParams) => ['listings', 'list', params] as const,
  stats: () => ['listings', 'stats'] as const,
  detail: (id: string) => ['listings', 'detail', id] as const,
};

export function useListings(params: ListingListParams) {
  return useQuery({
    queryKey: listingKeys.list(params),
    queryFn: ({ signal }) => api.listings.list(params, signal),
    placeholderData: keepPreviousData, // avoid table flashes on page/filter change
  });
}

export function useListing(id: string | undefined) {
  const qc = useQueryClient();
  return useQuery({
    queryKey: listingKeys.detail(id ?? ''),
    queryFn: () => api.listings.get(id!),
    enabled: !!id,
    // Seed from any cached list page so the detail view paints instantly on
    // navigation, then refetches the full record in the background.
    initialData: () => {
      if (!id) return undefined;
      const pages = qc.getQueriesData<Paginated<Listing>>({
        queryKey: [...listingKeys.all, 'list'],
      });
      for (const [, page] of pages) {
        const hit = page?.data.find((l) => l.id === id);
        if (hit) return hit;
      }
      return undefined;
    },
    initialDataUpdatedAt: 0, // treat the seed as stale → refetch immediately
  });
}

export function useListingStats() {
  return useQuery({
    queryKey: listingKeys.stats(),
    queryFn: () => api.listings.stats(),
  });
}

export function useCreateListing() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: ListingInput) => api.listings.create(input),
    onSuccess: (listing) => {
      qc.invalidateQueries({ queryKey: listingKeys.all });
      toast.success('Listing created', { description: listing.title });
    },
    onError: (e) => toast.error('Could not create listing', { description: msg(e) }),
  });
}

export function useUpdateListing() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: Partial<ListingInput> }) =>
      api.listings.update(id, input),
    onSuccess: (listing) => {
      qc.invalidateQueries({ queryKey: listingKeys.all });
      toast.success('Listing updated', { description: listing.title });
    },
    onError: (e) => toast.error('Could not update listing', { description: msg(e) }),
  });
}

/** Move a listing along the moderation pipeline (approve / reject / sold). */
export function useModerateListing() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: ModerateListingInput }) =>
      api.listings.moderate(id, input),
    onSuccess: (listing) => {
      qc.invalidateQueries({ queryKey: listingKeys.all });
      toast.success(`Listing ${LISTING_STATUS_LABELS[listing.status].toLowerCase()}`, {
        description: listing.title,
      });
    },
    onError: (e) => toast.error('Could not update status', { description: msg(e) }),
  });
}

/**
 * Delete a listing with a short undo window (see {@link useUndoableDelete}).
 * Returns a function called with the full listing to delete.
 */
export function useDeleteListing() {
  return useUndoableDelete<Listing>({
    queryKeyRoot: listingKeys.all,
    remove: (id) => api.listings.remove(id),
    getId: (listing) => listing.id,
    labels: {
      deleted: 'Listing deleted',
      describe: (listing) => listing.title,
      error: 'Could not delete listing',
    },
  });
}

function msg(e: unknown): string {
  return e instanceof ApiError ? e.message : 'Something went wrong.';
}
