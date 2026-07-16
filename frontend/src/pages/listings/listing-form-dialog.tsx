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
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Field } from '@/components/common/field';
import { PhotoUploader, type PhotoItem } from '@/components/common/photo-uploader';
import { useCreateListing, useUpdateListing } from '@/hooks/use-listings';
import { LISTING_TYPE_LABELS, SELLER_TYPE_LABELS } from '@/lib/format';
import type { Listing, ListingInput } from '@/types';

const schema = z.object({
  listingType: z.enum(['land', 'house']),
  title: z.string().trim().min(3, 'Title must be at least 3 characters.').max(160),
  price: z.coerce
    .number({ invalid_type_error: 'Enter a price.' })
    .positive('Price must be greater than 0.'),
  priceNegotiable: z.boolean(),
  area: z.string().trim().min(2, 'Area is required.').max(120),
  size: z.string().trim().min(1, 'Size is required.').max(120),
  description: z
    .string()
    .trim()
    .min(10, 'Description must be at least 10 characters.')
    .max(4000),
  sellerType: z.enum(['owner', 'dalali']),
  contactName: z.string().trim().min(2, 'Contact name is required.').max(120),
  contactPhone: z.string().trim().min(7, 'Enter a valid phone number.').max(30),
});
type FormValues = z.input<typeof schema>;

const EMPTY: FormValues = {
  listingType: 'land',
  title: '',
  price: '' as unknown as number,
  priceNegotiable: false,
  area: '',
  size: '',
  description: '',
  sellerType: 'owner',
  contactName: '',
  contactPhone: '',
};

export function ListingFormDialog({
  open,
  onOpenChange,
  listing,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  listing?: Listing | null;
}) {
  const isEdit = !!listing;
  const createMutation = useCreateListing();
  const updateMutation = useUpdateListing();
  const [photos, setPhotos] = React.useState<PhotoItem[]>([]);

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

  // Reset the form each time the dialog opens (create vs edit).
  React.useEffect(() => {
    if (!open) return;
    if (listing) {
      reset({
        listingType: listing.listingType,
        title: listing.title,
        price: listing.price as unknown as number,
        priceNegotiable: listing.priceNegotiable,
        area: listing.area,
        size: listing.size,
        description: listing.description,
        sellerType: listing.sellerType,
        contactName: listing.contactName,
        contactPhone: listing.contactPhone,
      });
      setPhotos(listing.photos.map((p) => ({ key: p.key, url: p.url })));
    } else {
      reset(EMPTY);
      setPhotos([]);
    }
  }, [open, listing, reset]);

  const onSubmit = handleSubmit(async (values) => {
    const payload: ListingInput = {
      ...values,
      price: Number(values.price),
      photos: photos.map((p) => p.key),
    };
    try {
      if (isEdit && listing) {
        await updateMutation.mutateAsync({ id: listing.id, input: payload });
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
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit listing' : 'New listing'}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? 'Update the details and photos for this property.'
              : 'Add a new land or house listing to the platform.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-5" noValidate>
          <Controller
            control={control}
            name="listingType"
            render={({ field }) => (
              <Field
                label="Property type"
                htmlFor="listingType"
                hint={
                  isEdit
                    ? undefined
                    : 'New listings enter the review queue as “Pending” until approved.'
                }
                required
              >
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

          <Field label="Title" htmlFor="title" error={errors.title?.message} required>
            <Input
              id="title"
              placeholder="e.g. Beachfront plot near Paje lagoon"
              invalid={!!errors.title}
              {...register('title')}
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Price (TZS)"
              htmlFor="price"
              error={errors.price?.message}
              required
            >
              <Input
                id="price"
                type="number"
                inputMode="numeric"
                min={0}
                step="1000"
                placeholder="185000000"
                invalid={!!errors.price}
                {...register('price')}
              />
            </Field>
            <Controller
              control={control}
              name="priceNegotiable"
              render={({ field }) => (
                <Field label="Negotiable" htmlFor="priceNegotiable">
                  <label
                    htmlFor="priceNegotiable"
                    className="flex h-9 cursor-pointer items-center gap-3 rounded-md border border-input bg-card px-3 text-sm"
                  >
                    <Switch
                      id="priceNegotiable"
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                    <span className="text-muted-foreground">
                      {field.value ? 'Price is negotiable' : 'Fixed price'}
                    </span>
                  </label>
                </Field>
              )}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Area" htmlFor="area" error={errors.area?.message} required>
              <Input
                id="area"
                placeholder="e.g. Paje, Stone Town, Fumba"
                invalid={!!errors.area}
                {...register('area')}
              />
            </Field>
            <Field
              label="Size"
              htmlFor="size"
              error={errors.size?.message}
              hint="Free text, e.g. 600 sqm or 3 bed, 2 bath"
              required
            >
              <Input
                id="size"
                placeholder="e.g. 1,200 sqm"
                invalid={!!errors.size}
                {...register('size')}
              />
            </Field>
          </div>

          <Field
            label="Description"
            htmlFor="description"
            error={errors.description?.message}
            required
          >
            <Textarea
              id="description"
              rows={4}
              placeholder="Describe the property, location, access, and any notable features…"
              invalid={!!errors.description}
              {...register('description')}
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-3">
            <Controller
              control={control}
              name="sellerType"
              render={({ field }) => (
                <Field label="Seller type" htmlFor="sellerType" required>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="sellerType">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(SELLER_TYPE_LABELS).map(([v, label]) => (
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
              label="Contact name"
              htmlFor="contactName"
              error={errors.contactName?.message}
              required
            >
              <Input
                id="contactName"
                placeholder="e.g. Hamisi Juma"
                invalid={!!errors.contactName}
                {...register('contactName')}
              />
            </Field>
            <Field
              label="Contact phone"
              htmlFor="contactPhone"
              error={errors.contactPhone?.message}
              required
            >
              <Input
                id="contactPhone"
                type="tel"
                placeholder="+255 777 123 456"
                invalid={!!errors.contactPhone}
                {...register('contactPhone')}
              />
            </Field>
          </div>

          <Field label="Photos" htmlFor="photos">
            <PhotoUploader value={photos} onChange={setPhotos} />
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
              {isEdit ? 'Save changes' : 'Create listing'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
