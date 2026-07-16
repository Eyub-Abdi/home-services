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
import { useFundis } from '@/hooks/use-fundis';
import { useCreateRequest, useUpdateRequest } from '@/hooks/use-requests';
import { REQUEST_STATUS_LABELS, TRADE_LABELS } from '@/lib/format';
import type { FundiRequest, FundiRequestInput, FundiRequestStatus } from '@/types';

const STATUSES: FundiRequestStatus[] = [
  'pending',
  'accepted',
  'rejected',
  'completed',
  'cancelled',
];

const schema = z.object({
  fundiId: z.string().uuid('Select a fundi.'),
  customerName: z.string().trim().min(2, 'Customer name is required.').max(120),
  customerPhone: z.string().trim().min(7, 'Enter a valid phone number.').max(30),
  area: z.string().trim().min(2, 'Area is required.').max(120),
  description: z
    .string()
    .trim()
    .min(10, 'Describe the job in at least 10 characters.')
    .max(2000),
  status: z.enum(['pending', 'accepted', 'rejected', 'completed', 'cancelled']),
});
type FormValues = z.infer<typeof schema>;

const EMPTY: FormValues = {
  fundiId: '',
  customerName: '',
  customerPhone: '',
  area: '',
  description: '',
  status: 'pending',
};

export function RequestFormDialog({
  open,
  onOpenChange,
  request,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  request?: FundiRequest | null;
}) {
  const isEdit = !!request;
  const createMutation = useCreateRequest();
  const updateMutation = useUpdateRequest();

  // Fundis to choose from. Fetched once the dialog is open.
  const fundisQuery = useFundis({
    page: 1,
    pageSize: 100,
    sortBy: 'name',
    sortOrder: 'asc',
  });
  const fundis = fundisQuery.data?.data ?? [];

  const {
    handleSubmit,
    register,
    control,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: EMPTY,
  });

  React.useEffect(() => {
    if (!open) return;
    if (request) {
      reset({
        fundiId: request.fundiId,
        customerName: request.customerName,
        customerPhone: request.customerPhone,
        area: request.area,
        description: request.description,
        status: request.status,
      });
    } else {
      reset(EMPTY);
    }
  }, [open, request, reset]);

  const onSubmit = handleSubmit(async (values) => {
    const payload: FundiRequestInput = values;
    try {
      if (isEdit && request) {
        await updateMutation.mutateAsync({ id: request.id, input: payload });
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
          <DialogTitle>{isEdit ? 'Edit request' : 'New request'}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? 'Update this customer request and its status.'
              : 'Log a customer request for a fundi.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-5" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <Controller
              control={control}
              name="fundiId"
              render={({ field }) => (
                <Field
                  label="Fundi"
                  htmlFor="fundiId"
                  error={errors.fundiId?.message}
                  required
                >
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="fundiId" invalid={!!errors.fundiId}>
                      <SelectValue placeholder="Select a fundi" />
                    </SelectTrigger>
                    <SelectContent>
                      {fundis.map((f) => (
                        <SelectItem key={f.id} value={f.id}>
                          {f.name} · {TRADE_LABELS[f.trade]}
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
                          {REQUEST_STATUS_LABELS[s]}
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

          <Field label="Area" htmlFor="area" error={errors.area?.message} required>
            <Input
              id="area"
              placeholder="e.g. Stone Town, Paje, Fumba"
              invalid={!!errors.area}
              {...register('area')}
            />
          </Field>

          <Field
            label="Job description"
            htmlFor="description"
            error={errors.description?.message}
            required
          >
            <Textarea
              id="description"
              rows={4}
              placeholder="What does the customer need done?"
              invalid={!!errors.description}
              {...register('description')}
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
              {isEdit ? 'Save changes' : 'Create request'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
