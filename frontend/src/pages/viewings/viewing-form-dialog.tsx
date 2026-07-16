import * as React from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Field } from '@/components/common/field';
import { useListings } from '@/hooks/use-listings';
import { useCreateViewing, useUpdateViewing } from '@/hooks/use-viewings';
import {
  LISTING_TYPE_LABELS,
  toDateTimeLocal,
  VIEWING_STATUS_LABELS,
} from '@/lib/format';
import type {
  ViewingRequest,
  ViewingRequestInput,
  ViewingRequestStatus,
} from '@/types';

const STATUSES: ViewingRequestStatus[] = [
  'pending',
  'scheduled',
  'completed',
  'cancelled',
];

const schema = z
  .object({
    listingId: z.string().uuid('Select a property.'),
    customerName: z.string().trim().min(2, 'Customer name is required.').max(120),
    customerPhone: z.string().trim().min(7, 'Enter a valid phone number.').max(30),
    preferredDate: z.string().min(1, 'Pick a preferred date/time.'),
    scheduledDate: z.string().optional().or(z.literal('')),
    notes: z.string().trim().max(1000).optional().or(z.literal('')),
    status: z.enum(['pending', 'scheduled', 'completed', 'cancelled']),
  })
  .refine((v) => v.status !== 'scheduled' || !!v.scheduledDate, {
    message: 'Set a scheduled date/time to mark it scheduled.',
    path: ['scheduledDate'],
  });
type FormValues = z.infer<typeof schema>;

const EMPTY: FormValues = {
  listingId: '',
  customerName: '',
  customerPhone: '',
  preferredDate: '',
  scheduledDate: '',
  notes: '',
  status: 'pending',
};

export function ViewingFormDialog({
  open,
  onOpenChange,
  viewing,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  viewing?: ViewingRequest | null;
}) {
  const isEdit = !!viewing;
  const createMutation = useCreateViewing();
  const updateMutation = useUpdateViewing();

  // Properties to choose from. Fetched once the dialog is open.
  const listingsQuery = useListings({
    page: 1,
    pageSize: 100,
    sortBy: 'title',
    sortOrder: 'asc',
  });
  const listings = listingsQuery.data?.data ?? [];

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: EMPTY,
  });

  React.useEffect(() => {
    if (!open) return;
    if (viewing) {
      reset({
        listingId: viewing.listingId,
        customerName: viewing.customerName,
        customerPhone: viewing.customerPhone,
        preferredDate: toDateTimeLocal(viewing.preferredDate),
        scheduledDate: viewing.scheduledDate
          ? toDateTimeLocal(viewing.scheduledDate)
          : '',
        notes: viewing.notes ?? '',
        status: viewing.status,
      });
    } else {
      reset(EMPTY);
    }
  }, [open, viewing, reset]);

  const onSubmit = handleSubmit(async (values) => {
    const payload: ViewingRequestInput = {
      listingId: values.listingId,
      customerName: values.customerName,
      customerPhone: values.customerPhone,
      preferredDate: new Date(values.preferredDate).toISOString(),
      scheduledDate: values.scheduledDate
        ? new Date(values.scheduledDate).toISOString()
        : null,
      notes: values.notes?.trim() ? values.notes.trim() : undefined,
      status: values.status,
    };
    try {
      if (isEdit && viewing) {
        await updateMutation.mutateAsync({ id: viewing.id, input: payload });
      } else {
        await createMutation.mutateAsync(payload);
      }
      onOpenChange(false);
    } catch {
      /* toast handled in the mutation hook; keep the dialog open to retry */
    }
  });

  const saving = createMutation.isPending || updateMutation.isPending;

  return (
    <Dialog open={open} onOpenChange={(o) => !saving && onOpenChange(o)}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit viewing' : 'New viewing request'}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? 'Update this viewing request and confirm a time.'
              : 'Log a buyer’s request to view a property.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-5" noValidate>
          <Controller
            control={control}
            name="listingId"
            render={({ field }) => (
              <Field
                label="Property"
                htmlFor="listingId"
                error={errors.listingId?.message}
                required
              >
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger id="listingId" invalid={!!errors.listingId}>
                    <SelectValue placeholder="Select a property" />
                  </SelectTrigger>
                  <SelectContent>
                    {listings.map((l) => (
                      <SelectItem key={l.id} value={l.id}>
                        {l.title} · {LISTING_TYPE_LABELS[l.listingType]} · {l.area}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
            )}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Customer name"
              htmlFor="customerName"
              error={errors.customerName?.message}
              required
            >
              <Input
                id="customerName"
                placeholder="e.g. Amina Suleiman"
                invalid={!!errors.customerName}
                {...register('customerName')}
              />
            </Field>
            <Field
              label="Customer phone"
              htmlFor="customerPhone"
              error={errors.customerPhone?.message}
              required
            >
              <Input
                id="customerPhone"
                type="tel"
                placeholder="+255 777 123 456"
                invalid={!!errors.customerPhone}
                {...register('customerPhone')}
              />
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Preferred date/time"
              htmlFor="preferredDate"
              error={errors.preferredDate?.message}
              required
            >
              <Input
                id="preferredDate"
                type="datetime-local"
                invalid={!!errors.preferredDate}
                {...register('preferredDate')}
              />
            </Field>
            <Field
              label="Scheduled date/time"
              htmlFor="scheduledDate"
              error={errors.scheduledDate?.message}
              hint="Set once you confirm the viewing."
            >
              <Input
                id="scheduledDate"
                type="datetime-local"
                invalid={!!errors.scheduledDate}
                {...register('scheduledDate')}
              />
            </Field>
          </div>

          <Controller
            control={control}
            name="status"
            render={({ field }) => (
              <Field label="Status" htmlFor="status" required>
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger id="status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {STATUSES.map((s) => (
                      <SelectItem key={s} value={s}>
                        {VIEWING_STATUS_LABELS[s]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
            )}
          />

          <Field
            label="Notes"
            htmlFor="notes"
            error={errors.notes?.message}
            hint="Anything the buyer mentioned."
          >
            <Textarea
              id="notes"
              rows={3}
              placeholder="e.g. Prefers a weekend viewing; bringing a surveyor."
              invalid={!!errors.notes}
              {...register('notes')}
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
            <Button type="submit" loading={saving}>
              {isEdit ? 'Save changes' : 'Create viewing'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
