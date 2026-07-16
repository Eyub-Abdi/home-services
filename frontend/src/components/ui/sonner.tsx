import { Toaster as Sonner, type ToasterProps } from 'sonner';

/**
 * App toaster. Themed to match the surface tokens so success/error toasts
 * read as part of the design, not a third-party overlay.
 */
export function Toaster(props: ToasterProps) {
  return (
    <Sonner
      position="bottom-right"
      toastOptions={{
        classNames: {
          toast:
            'group rounded-lg border border-border bg-card text-card-foreground shadow-lg',
          title: 'text-sm font-medium',
          description: 'text-sm text-muted-foreground',
          actionButton: 'bg-primary text-primary-foreground',
          cancelButton: 'bg-secondary text-secondary-foreground',
          success: 'data-[type=success]:[&_[data-icon]]:text-success',
          error: 'data-[type=error]:[&_[data-icon]]:text-destructive',
        },
      }}
      {...props}
    />
  );
}

export { toast } from 'sonner';
