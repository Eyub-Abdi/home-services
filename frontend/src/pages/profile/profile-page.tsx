import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, Mail, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/providers/auth-provider';
import { api, ApiError } from '@/lib/api';
import { toast } from '@/components/ui/sonner';
import { formatDate, initials, titleCase } from '@/lib/format';
import { PageHeader } from '@/components/common/page-header';
import { Field } from '@/components/common/field';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

export function ProfilePage() {
  const { user } = useAuth();
  if (!user) return null;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Profile"
        description="Manage your admin account and password."
      />

      {/* Identity summary */}
      <section className="flex flex-col items-center gap-4 rounded-xl border border-border bg-card p-6 sm:flex-row sm:items-center">
        <Avatar className="size-20 rounded-xl">
          <AvatarFallback className="rounded-xl bg-accent text-2xl text-accent-foreground">
            {initials(user.name)}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0 space-y-1 text-center sm:text-left">
          <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
            <h2 className="text-lg font-semibold text-foreground">{user.name}</h2>
            <Badge variant={user.role === 'superadmin' ? 'success' : 'accent'}>
              <ShieldCheck className="size-3.5" />
              {titleCase(user.role)}
            </Badge>
          </div>
          <p className="flex items-center justify-center gap-1.5 text-sm text-muted-foreground sm:justify-start">
            <Mail className="size-4 shrink-0" />
            {user.email}
          </p>
          <p className="text-xs text-muted-foreground">
            Member since {formatDate(user.createdAt)}
          </p>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
        <ProfileForm />
        <PasswordForm />
      </div>
    </div>
  );
}

// ── Edit profile ──────────────────────────────────────────────────────────────
const profileSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters.').max(120),
  email: z.string().trim().min(1, 'Email is required.').email('Enter a valid email.'),
});
type ProfileValues = z.infer<typeof profileSchema>;

function ProfileForm() {
  const { user, updateUser } = useAuth();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    values: { name: user?.name ?? '', email: user?.email ?? '' },
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      const updated = await api.auth.updateProfile(values);
      updateUser(updated);
      reset({ name: updated.name, email: updated.email });
      toast.success('Profile updated');
    } catch (e) {
      toast.error('Could not update profile', {
        description: e instanceof ApiError ? e.message : 'Something went wrong.',
      });
    }
  });

  return (
    <section className="rounded-xl border border-border bg-card p-5">
      <div className="mb-4">
        <h2 className="text-base font-semibold text-foreground">Account details</h2>
        <p className="text-sm text-muted-foreground">Your name and sign-in email.</p>
      </div>
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <Field label="Name" htmlFor="name" error={errors.name?.message} required>
          <Input id="name" invalid={!!errors.name} {...register('name')} />
        </Field>
        <Field label="Email" htmlFor="email" error={errors.email?.message} required>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            invalid={!!errors.email}
            {...register('email')}
          />
        </Field>
        <div className="flex justify-end">
          <Button type="submit" loading={isSubmitting} disabled={!isDirty}>
            Save changes
          </Button>
        </div>
      </form>
    </section>
  );
}

// ── Change password ───────────────────────────────────────────────────────────
const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Enter your current password.'),
    newPassword: z.string().min(8, 'New password must be at least 8 characters.').max(72),
    confirmPassword: z.string().min(1, 'Confirm your new password.'),
  })
  .refine((v) => v.newPassword === v.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  })
  .refine((v) => v.newPassword !== v.currentPassword, {
    message: 'New password must be different from the current one.',
    path: ['newPassword'],
  });
type PasswordValues = z.infer<typeof passwordSchema>;

const PW_EMPTY: PasswordValues = {
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
};

function PasswordForm() {
  const [show, setShow] = React.useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<PasswordValues>({
    resolver: zodResolver(passwordSchema),
    defaultValues: PW_EMPTY,
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      await api.auth.changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      reset(PW_EMPTY);
      toast.success('Password changed');
    } catch (e) {
      toast.error('Could not change password', {
        description: e instanceof ApiError ? e.message : 'Something went wrong.',
      });
    }
  });

  return (
    <section className="rounded-xl border border-border bg-card p-5">
      <div className="mb-4 flex items-start justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-foreground">Password</h2>
          <p className="text-sm text-muted-foreground">
            Use at least 8 characters.
          </p>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => setShow((s) => !s)}
          className="text-muted-foreground"
        >
          {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          {show ? 'Hide' : 'Show'}
        </Button>
      </div>
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <Field
          label="Current password"
          htmlFor="currentPassword"
          error={errors.currentPassword?.message}
          required
        >
          <Input
            id="currentPassword"
            type={show ? 'text' : 'password'}
            autoComplete="current-password"
            invalid={!!errors.currentPassword}
            {...register('currentPassword')}
          />
        </Field>
        <Field
          label="New password"
          htmlFor="newPassword"
          error={errors.newPassword?.message}
          required
        >
          <Input
            id="newPassword"
            type={show ? 'text' : 'password'}
            autoComplete="new-password"
            invalid={!!errors.newPassword}
            {...register('newPassword')}
          />
        </Field>
        <Field
          label="Confirm new password"
          htmlFor="confirmPassword"
          error={errors.confirmPassword?.message}
          required
        >
          <Input
            id="confirmPassword"
            type={show ? 'text' : 'password'}
            autoComplete="new-password"
            invalid={!!errors.confirmPassword}
            {...register('confirmPassword')}
          />
        </Field>
        <div className="flex justify-end">
          <Button type="submit" loading={isSubmitting}>
            Change password
          </Button>
        </div>
      </form>
    </section>
  );
}
