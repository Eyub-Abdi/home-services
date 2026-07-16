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
import { useCreateLead, useUpdateLead } from '@/hooks/use-leads';
import { BUYER_LEAD_STATUS_LABELS, LISTING_TYPE_LABELS } from '@/lib/format';
import type { BuyerLead, BuyerLeadInput, BuyerLeadStatus } from '@/types';

const STATUSES: BuyerLeadStatus[] = ['new', 'matched', 'contacted', 'closed'];

const numberish = z
  .union([z.string(), z.number()])
  .transform((v) => (v === '' || v === null || v === undefined ? null : Number(v)))
  .refine((v) => v === null || (!Number.isNaN(v) && v > 0), {
    message: 'Enter a positive amount.',
  });

const schema = z
  .object({
    listingType: z.enum(['land', 'house']),
    customerName: z.string().trim().min(2, 'Customer name is required.').max(120),
    customerPhone: z.string().trim().min(7, 'Enter a valid phone number.').max(30),
    areaPreference: z.string().trim().min(2, 'Preferred area is required.').max(120),
    budgetMin: numberish,
    budgetMax: numberish,
    sizePreference: z.string().trim().max(120).optional().or(z.literal('')),
    notes: z.string().trim().max(2000).optional().or(z.literal('')),
    status: z.enum(['new', 'matched', 'contacted', 'closed']),
  })
  .refine(
    (v) => v.budgetMin === null || v.budgetMax === null || v.budgetMax >= v.budgetMin,
    { message: 'Max budget must be at least the min.', path: ['budgetMax'] },
  );
type FormValues = z.input<typeof schema>;
type ParsedValues = z.output<typeof schema>;

const EMPTY: FormValues = {
  listingType: 'house',
  customerName: '',
  customerPhone: '',
  areaPreference: '',
  budgetMin: '',
  budgetMax: '',
  sizePreference: '',
  notes: '',
  status: 'new',
};

export function LeadFormDialog({
  open,
  onOpenChange,
  lead,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  lead?: BuyerLead | null;
}) {
  const isEdit = !!lead;
  const createMutation = useCreateLead();
  const updateMutation = useUpdateLead();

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
    if (lead) {
      reset({
        listingType: lead.listingType,
        customerName: lead.customerName,
        customerPhone: lead.customerPhone,
        areaPreference: lead.areaPreference,
        budgetMin: (lead.budgetMin ?? '') as unknown as number,
        budgetMax: (lead.budgetMax ?? '') as unknown as number,
        sizePreference: lead.sizePreference ?? '',
        notes: lead.notes ?? '',
        status: lead.status,
      });
    } else {
      reset(EMPTY);
    }
  }, [open, lead, reset]);

  const onSubmit = handleSubmit(async (raw) => {
    const values = raw as unknown as ParsedValues;
    const payload: BuyerLeadInput = {
      listingType: values.listingType,
      customerName: values.customerName,
      customerPhone: values.customerPhone,
      areaPreference: values.areaPreference,
      budgetMin: values.budgetMin,
      budgetMax: values.budgetMax,
      sizePreference: values.sizePreference?.trim()
        ? values.sizePreference.trim()
        : undefined,
      notes: values.notes?.trim() ? values.notes.trim() : undefined,
      status: values.status,
    };
    try {
      if (isEdit && lead) {
        await updateMutation.mutateAsync({ id: lead.id, input: payload });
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
          <DialogTitle>{isEdit ? 'Edit buyer lead' : 'New buyer lead'}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? 'Update what this buyer is looking for.'
              : 'Log what a buyer wants so you can match it to listings.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-5" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <Controller
              control={control}
              name="listingType"
              render={({ field }) => (
                <Field label="Looking for" htmlFor="listingType" required>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="listingType">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(LISTING_TYPE_LABELS).map(([v, label]) => (
                        <SelectItem key={v} value={v}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
              )}
            />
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
                          {BUYER_LEAD_STATUS_LABELS[s]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
              )}
            />
          </div>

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
              label="Preferred area"
              htmlFor="areaPreference"
              error={errors.areaPreference?.message}
              required
            >
              <Input
                id="areaPreference"
                placeholder="e.g. Paje, Stone Town"
                invalid={!!errors.areaPreference}
                {...register('areaPreference')}
              />
            </Field>
            <Field
              label="Size preference"
              htmlFor="sizePreference"
              error={errors.sizePreference?.message}
              hint="Free text, e.g. 3 bed or 600 sqm."
            >
              <Input
                id="sizePreference"
                placeholder="e.g. 3 bed, 2 bath"
                invalid={!!errors.sizePreference}
                {...register('sizePreference')}
              />
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Budget min (TZS)"
              htmlFor="budgetMin"
              error={errors.budgetMin?.message}
            >
              <Input
                id="budgetMin"
                type="number"
                inputMode="numeric"
                min={0}
                step="1000"
                placeholder="e.g. 50000000"
                invalid={!!errors.budgetMin}
                {...register('budgetMin')}
              />
            </Field>
            <Field
              label="Budget max (TZS)"
              htmlFor="budgetMax"
              error={errors.budgetMax?.message}
            >
              <Input
                id="budgetMax"
                type="number"
                inputMode="numeric"
                min={0}
                step="1000"
                placeholder="e.g. 120000000"
                invalid={!!errors.budgetMax}
                {...register('budgetMax')}
              />
            </Field>
          </div>

          <Field
            label="Notes"
            htmlFor="notes"
            error={errors.notes?.message}
            hint="Timeline, financing, must-haves — anything useful."
          >
            <Textarea
              id="notes"
              rows={3}
              placeholder="e.g. Cash buyer, wants beachfront, flexible on size."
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
              {isEdit ? 'Save changes' : 'Create lead'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
