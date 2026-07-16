import * as React from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/common/field';
import { useModerateListing } from '@/hooks/use-listings';
import type { Listing } from '@/types';

/**
 * Reject a listing with a required reason. Sitting behind the moderation
 * pipeline, this is the only path that sets `status: rejected`.
 */
export function RejectListingDialog({
  listing,
  open,
  onOpenChange,
  onRejected,
}: {
  listing: Listing | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onRejected?: () => void;
}) {
  const moderate = useModerateListing();
  const [reason, setReason] = React.useState('');
  const [error, setError] = React.useState<string | null>(null);

  // Seed with any existing reason each time the dialog opens.
  React.useEffect(() => {
    if (open) {
      setReason(listing?.rejectionReason ?? '');
      setError(null);
    }
  }, [open, listing]);

  const submit = async () => {
    if (!listing) return;
    if (reason.trim().length < 3) {
      setError('Give a short reason (at least 3 characters).');
      return;
    }
    try {
      await moderate.mutateAsync({
        id: listing.id,
        input: { status: 'rejected', rejectionReason: reason.trim() },
      });
      onOpenChange(false);
      onRejected?.();
    } catch {
      /* toast handled in the hook; keep the dialog open to retry */
    }
  };

  const saving = moderate.isPending;

  return (
    <Dialog open={open} onOpenChange={(o) => !saving && onOpenChange(o)}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Reject listing?</DialogTitle>
          <DialogDescription>
            {listing ? (
              <>
                Reject{' '}
                <span className="font-medium text-foreground">{listing.title}</span>. The
                reason is kept for your records and helps when following up with the
                seller.
              </>
            ) : null}
          </DialogDescription>
        </DialogHeader>

        <Field label="Reason for rejection" htmlFor="rejectionReason" error={error ?? undefined} required>
          <Textarea
            id="rejectionReason"
            rows={3}
            placeholder="e.g. Photos are unclear, or the price is missing."
            value={reason}
            invalid={!!error}
            onChange={(e) => {
              setReason(e.target.value);
              if (error) setError(null);
            }}
          />
        </Field>

        <DialogFooter className="pt-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={saving}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            loading={saving}
            onClick={submit}
          >
            Reject listing
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
