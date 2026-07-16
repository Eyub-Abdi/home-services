import * as React from 'react';
import { Loader2, Trash2, UploadCloud, User } from 'lucide-react';
import { api, ApiError } from '@/lib/api';
import { toast } from '@/components/ui/sonner';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export interface SingleImage {
  key: string;
  url: string;
}

/** Single-image uploader (fundi profile photo). Round preview + replace/remove. */
export function ImageUploader({
  value,
  onChange,
}: {
  value: SingleImage | null;
  onChange: (image: SingleImage | null) => void;
}) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = React.useState(false);

  const upload = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      toast.error('Please choose an image file.');
      return;
    }
    setUploading(true);
    try {
      const uploaded = await api.uploads.image(file);
      onChange(uploaded);
    } catch (e) {
      toast.error('Could not upload photo', {
        description: e instanceof ApiError ? e.message : undefined,
      });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="flex items-center gap-4">
      <div className="relative flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-muted">
        {value ? (
          <img src={value.url} alt="Fundi" className="size-full object-cover" />
        ) : (
          <User className="size-7 text-muted-foreground" />
        )}
        {uploading && (
          <div className="absolute inset-0 flex items-center justify-center bg-card/70">
            <Loader2 className="size-5 animate-spin text-muted-foreground" />
          </div>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
        >
          <UploadCloud className="size-4" />
          {value ? 'Replace' : 'Upload photo'}
        </Button>
        {value && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={uploading}
            onClick={() => onChange(null)}
            className={cn('text-muted-foreground hover:text-destructive')}
          >
            <Trash2 className="size-4" />
            Remove
          </Button>
        )}
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void upload(file);
            e.target.value = '';
          }}
        />
      </div>
    </div>
  );
}
