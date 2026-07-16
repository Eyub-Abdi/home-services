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
import { ImageUploader, type SingleImage } from '@/components/common/image-uploader';
import { useCreateFundi, useUpdateFundi } from '@/hooks/use-fundis';
import { TRADE_LABELS } from '@/lib/format';
import type { Fundi, FundiInput } from '@/types';

const schema = z.object({
  name: z.string().trim().min(2, 'Name is required.').max(120),
  trade: z.enum([
    'builder',
    'electrician',
    'plumber',
    'carpenter',
    'painter',
    'welder',
    'tiler',
    'ceiling_installer',
    'aluminium_glass',
    'ac_technician',
    'cctv_installer',
    'borehole_technician',
    'architect',
    'quantity_surveyor',
    'interior_designer',
  ]),
  area: z.string().trim().min(2, 'Area is required.').max(120),
  phone: z.string().trim().min(7, 'Enter a valid phone number.').max(30),
  yearsExperience: z.coerce
    .number({ invalid_type_error: 'Enter a number.' })
    .int('Must be a whole number.')
    .min(0, 'Cannot be negative.')
    .max(80, 'That seems too high.'),
  notes: z.string().trim().max(2000).optional().or(z.literal('')),
});
type FormValues = z.input<typeof schema>;

const EMPTY: FormValues = {
  name: '',
  trade: 'builder',
  area: '',
  phone: '',
  yearsExperience: '' as unknown as number,
  notes: '',
};

export function FundiFormDialog({
  open,
  onOpenChange,
  fundi,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  fundi?: Fundi | null;
}) {
  const isEdit = !!fundi;
  const createMutation = useCreateFundi();
  const updateMutation = useUpdateFundi();
  const [photo, setPhoto] = React.useState<SingleImage | null>(null);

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
    if (fundi) {
      reset({
        name: fundi.name,
        trade: fundi.trade,
        area: fundi.area,
        phone: fundi.phone,
        yearsExperience: fundi.yearsExperience as unknown as number,
        notes: fundi.notes ?? '',
      });
      setPhoto(
        fundi.photoKey && fundi.photoUrl
          ? { key: fundi.photoKey, url: fundi.photoUrl }
          : null,
      );
    } else {
      reset(EMPTY);
      setPhoto(null);
    }
  }, [open, fundi, reset]);

  const onSubmit = handleSubmit(async (values) => {
    const payload: FundiInput = {
      name: values.name,
      trade: values.trade,
      area: values.area,
      phone: values.phone,
      yearsExperience: Number(values.yearsExperience),
      notes: values.notes?.trim() ? values.notes.trim() : undefined,
      photoKey: photo?.key,
    };
    try {
      if (isEdit && fundi) {
        await updateMutation.mutateAsync({ id: fundi.id, input: payload });
      } else {
        await createMutation.mutateAsync(payload);
      }
      onOpenChange(false);
    } catch {
      /* toast handled in hook */
    }
  });

  const saving = createMutation.isPending || updateMutation.isPending;

  return (
    <Dialog open={open} onOpenChange={(o) => !saving && onOpenChange(o)}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit fundi' : 'Add fundi'}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? 'Update this worker’s details in the directory.'
              : 'Add a skilled worker to the fundi directory.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-5" noValidate>
          <Field label="Photo" htmlFor="photo">
            <ImageUploader value={photo} onChange={setPhoto} />
          </Field>

          <Field label="Name" htmlFor="name" error={errors.name?.message} required>
            <Input
              id="name"
              placeholder="e.g. Juma Rashid"
              invalid={!!errors.name}
              {...register('name')}
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Controller
              control={control}
              name="trade"
              render={({ field }) => (
                <Field label="Trade" htmlFor="trade" required>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="trade">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(TRADE_LABELS).map(([v, label]) => (
                        <SelectItem key={v} value={v}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
              )}
            />
            <Field
              label="Years of experience"
              htmlFor="yearsExperience"
              error={errors.yearsExperience?.message}
              required
            >
              <Input
                id="yearsExperience"
                type="number"
                inputMode="numeric"
                min={0}
                max={80}
                placeholder="e.g. 8"
                invalid={!!errors.yearsExperience}
                {...register('yearsExperience')}
              />
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Area" htmlFor="area" error={errors.area?.message} required>
              <Input
                id="area"
                placeholder="e.g. Stone Town"
                invalid={!!errors.area}
                {...register('area')}
              />
            </Field>
            <Field label="Phone" htmlFor="phone" error={errors.phone?.message} required>
              <Input
                id="phone"
                type="tel"
                placeholder="+255 777 123 456"
                invalid={!!errors.phone}
                {...register('phone')}
              />
            </Field>
          </div>

          <Field
            label="Notes"
            htmlFor="notes"
            error={errors.notes?.message}
            hint="Specialities, reliability, tools — anything useful."
          >
            <Textarea
              id="notes"
              rows={3}
              placeholder="e.g. Specialist in coral-stone restoration. Own transport."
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
              {isEdit ? 'Save changes' : 'Add fundi'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
