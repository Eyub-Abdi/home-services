import * as React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ImagePlus,
  Loader2,
  Star,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { api, ApiError } from '@/lib/api';
import { toast } from '@/components/ui/sonner';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export interface PhotoItem {
  key: string;
  url: string;
}

const MAX_DEFAULT = 12;

/**
 * Ordered multi-photo uploader. Uploads each file immediately, previews it, and
 * lets the user reorder (first = cover) or remove. Emits the ordered list of
 * {key,url} up to the parent form.
 */
export function PhotoUploader({
  value,
  onChange,
  max = MAX_DEFAULT,
}: {
  value: PhotoItem[];
  onChange: (items: PhotoItem[]) => void;
  max?: number;
}) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = React.useState(false);
  const [uploadingCount, setUploadingCount] = React.useState(0);
  const remaining = max - value.length;

  const handleFiles = React.useCallback(
    async (fileList: FileList | File[]) => {
      const files = Array.from(fileList).filter((f) => f.type.startsWith('image/'));
      if (files.length === 0) return;
      if (files.length > remaining) {
        toast.error(`You can add ${remaining} more photo${remaining === 1 ? '' : 's'}.`, {
          description: `A listing can have up to ${max} photos.`,
        });
        files.length = Math.max(0, remaining);
      }
      if (files.length === 0) return;

      setUploadingCount((c) => c + files.length);
      // Upload in parallel; keep the ones that succeed, report failures.
      const results = await Promise.allSettled(files.map((f) => api.uploads.image(f)));
      const uploaded: PhotoItem[] = [];
      let failures = 0;
      for (const r of results) {
        if (r.status === 'fulfilled') uploaded.push(r.value);
        else failures++;
      }
      setUploadingCount((c) => Math.max(0, c - files.length));
      if (uploaded.length) onChange([...value, ...uploaded]);
      if (failures) {
        const first = results.find((r) => r.status === 'rejected') as
          | PromiseRejectedResult
          | undefined;
        toast.error(`${failures} photo${failures === 1 ? '' : 's'} failed to upload`, {
          description:
            first?.reason instanceof ApiError ? first.reason.message : undefined,
        });
      }
    },
    [value, onChange, remaining, max],
  );

  const move = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= value.length) return;
    const next = [...value];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };

  const remove = (index: number) => {
    onChange(value.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-3">
      {/* Drop zone */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => remaining > 0 && inputRef.current?.click()}
        onKeyDown={(e) => {
          if ((e.key === 'Enter' || e.key === ' ') && remaining > 0) {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          if (remaining > 0) setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          if (remaining > 0) void handleFiles(e.dataTransfer.files);
        }}
        className={cn(
          'flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed px-4 py-6 text-center transition-colors',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
          dragOver ? 'border-primary bg-accent' : 'border-border hover:bg-muted/50',
          remaining <= 0 && 'pointer-events-none opacity-60',
        )}
      >
        <div className="flex size-10 items-center justify-center rounded-full bg-accent text-accent-foreground">
          <UploadCloud className="size-5" />
        </div>
        <div className="text-sm">
          <span className="font-medium text-foreground">Click to upload</span>{' '}
          <span className="text-muted-foreground">or drag & drop</span>
        </div>
        <p className="text-xs text-muted-foreground">
          {remaining > 0
            ? `JPEG, PNG, WebP or GIF · up to 8MB · ${remaining} of ${max} slots left`
            : `Maximum of ${max} photos reached`}
        </p>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => {
            if (e.target.files) void handleFiles(e.target.files);
            e.target.value = '';
          }}
        />
      </div>

      {/* Thumbnails */}
      {(value.length > 0 || uploadingCount > 0) && (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {value.map((photo, index) => (
            <li
              key={photo.key}
              className="group relative aspect-[4/3] overflow-hidden rounded-lg border border-border bg-muted"
            >
              <img
                src={photo.url}
                alt={`Photo ${index + 1}`}
                className="size-full object-cover"
                loading="lazy"
              />
              {index === 0 && (
                <span className="absolute left-1.5 top-1.5 inline-flex items-center gap-1 rounded-full bg-primary px-2 py-0.5 text-[0.6875rem] font-medium text-primary-foreground shadow-sm">
                  <Star className="size-3 fill-current" />
                  Cover
                </span>
              )}
              {/* Controls overlay */}
              <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-1 bg-gradient-to-t from-[oklch(0.15_0.02_262/0.75)] to-transparent p-1.5 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">
                <div className="flex gap-1">
                  <IconBtn
                    label="Move left"
                    disabled={index === 0}
                    onClick={() => move(index, -1)}
                  >
                    <ArrowLeft className="size-3.5" />
                  </IconBtn>
                  <IconBtn
                    label="Move right"
                    disabled={index === value.length - 1}
                    onClick={() => move(index, 1)}
                  >
                    <ArrowRight className="size-3.5" />
                  </IconBtn>
                </div>
                <IconBtn label="Remove photo" destructive onClick={() => remove(index)}>
                  <Trash2 className="size-3.5" />
                </IconBtn>
              </div>
            </li>
          ))}
          {Array.from({ length: uploadingCount }).map((_, i) => (
            <li
              key={`uploading-${i}`}
              className="flex aspect-[4/3] items-center justify-center rounded-lg border border-dashed border-border bg-muted/50"
            >
              <Loader2 className="size-5 animate-spin text-muted-foreground" />
            </li>
          ))}
        </ul>
      )}

      {value.length === 0 && uploadingCount === 0 && (
        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <ImagePlus className="size-3.5" />
          No photos yet. The first photo becomes the cover image.
        </p>
      )}
    </div>
  );
}

function IconBtn({
  label,
  children,
  onClick,
  disabled,
  destructive,
}: {
  label: string;
  children: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
  destructive?: boolean;
}) {
  return (
    <Button
      type="button"
      size="icon"
      variant="secondary"
      disabled={disabled}
      onClick={onClick}
      aria-label={label}
      className={cn(
        'size-7 rounded-md bg-card/90 shadow-sm hover:bg-card',
        destructive && 'text-destructive hover:text-destructive',
      )}
    >
      {children}
    </Button>
  );
}
