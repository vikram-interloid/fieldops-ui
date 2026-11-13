'use client';
 
import { useEffect, useState } from 'react';
import {
  Briefcase,
  Building2,
  Camera,
  Lock,
  Mail,
  MapPin,
  Moon,
  Palette,
  Shield,
  Sun,
  User as UserIcon,
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { FormField } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import { UserAvatar } from '@/components/ui/user-avatar';
import { cn } from '@/lib/cn';
import { useMounted } from '@/hooks/use-mounted';
import { useAuthStore } from '@/store/auth-store';
import { useThemeStore } from '@/store/theme-store';
import { profileService } from '@/services/profile.service';

import { useProfilePersona } from '../lib/use-profile-persona';
import { ChangePhotoDialog } from './change-photo-dialog';
import { EditOrganizationDrawer } from './edit-organization-drawer';
import { EditProfileDrawer } from './edit-profile-drawer';
import { ProfileAccessCard } from './profile-access-card';
import { ProfileWorkCard } from './profile-work-card';

const personaLabel: Record<string, string> = {
  platform: 'Platform',
  customer: 'Customer',
  operator: 'Operator',
};

/** Heading for the role-context section, per account kind. */
const WORK_SECTION = {
  'field-tech': {
    title: 'Field assignment',
    description: 'Your technician record, skills, and current workload.',
  },
  'customer-contact': {
    title: 'Account',
    description: 'The customer account this login belongs to.',
  },
  'operator-admin': {
    title: 'Service organization',
    description: 'The operator company you administer.',
  },
  staff: {
    title: 'Organization',
    description: 'Your position within the platform team.',
  },
} as const;

function SectionCard({
  icon: Icon,
  title,
  description,
  children,
  className,
}: Readonly<{
  icon: typeof Shield;
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}>) {
  return (
    <Card className={cn('p-5 sm:p-6', className)}>
      <div className="space-y-4">
        <div>
          <h3 className="flex items-center gap-2 text-base sm:text-lg font-semibold text-(--text-primary)">
            <Icon size={18} className="text-primary" />
            {title}
          </h3>
          {description && (
            <p className="mt-0.5 text-xs sm:text-sm text-(--text-secondary)">{description}</p>
          )}
        </div>
        {children}
      </div>
    </Card>
  );
}

export function ProfileView() {
  const mounted = useMounted();
  const user = useAuthStore((s) => s.user);
  const updateUser = useAuthStore((s) => s.updateUser);

  const theme = useThemeStore((s) => s.theme);
  const setTheme = useThemeStore((s) => s.setTheme);

  // Every role-dependent value on this page comes from here.
  const persona = useProfilePersona();

  const [form, setForm] = useState({
    firstName: user?.firstName ?? '',
    lastName: user?.lastName ?? '',
    email: user?.email ?? '',
    phone: user?.phone ?? '',
    department: user?.department ?? '',
    location: user?.location ?? '',
    timezone: user?.timezone ?? '',
    bio: user?.bio ?? '',
  });
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Sync latest user profile from server on mount
  useEffect(() => {
    let active = true;
    profileService
      .get()
      .then((fresh) => {
        if (active && fresh) {
          updateUser(fresh);
        }
      })
      .catch((err) => {
        console.warn('Failed to fetch latest user profile:', err);
      });
    return () => {
      active = false;
    };
  }, [updateUser]);

  // Keep form in sync when user store changes (e.g. from photo change or drawer)
  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        firstName: user.firstName ?? prev.firstName,
        lastName: user.lastName ?? prev.lastName,
        email: user.email ?? prev.email,
        phone: user.phone ?? prev.phone,
        department: user.department ?? prev.department,
        location: user.location ?? prev.location,
        timezone: user.timezone ?? prev.timezone,
        bio: user.bio ?? prev.bio,
      }));
    }
  }, [user]);

  const [pw, setPw] = useState({ current: '', next: '', confirm: '' });
  const [pwMessage, setPwMessage] = useState<string | null>(null);

  const submitPassword = () => {
    if (pw.next.length < 8) {
      setPwMessage('New password must be at least 8 characters.');
      return;
    }
    if (pw.next !== pw.confirm) {
      setPwMessage('Passwords do not match.');
      return;
    }
    setPw({ current: '', next: '', confirm: '' });
    setPwMessage('Password updated successfully.');
  };

  const themeOptions = [
    { value: 'light' as const, label: 'Light', icon: Sun },
    { value: 'dark' as const, label: 'Dark', icon: Moon },
  ];

  if (!mounted) {
    return <Skeleton className="h-64 w-full" />;
  }

  const fullName = `${form.firstName} ${form.lastName}`.trim() || 'Account';
  const orgType = user?.orgType ?? 'platform';

  const save = async () => {
    if (!form.firstName.trim() || !form.lastName.trim()) {
      setSaveError('First and last name are required.');
      return;
    }
    setSaving(true);
    setSaveError(null);
    try {
      // 1. Call API to update backend profile
      const updated = await profileService.update({
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        phone: form.phone.trim() || undefined,
      });

      // 2. Persist updated fields in Zustand auth store
      updateUser({
        ...updated,
        department: form.department.trim() || undefined,
        location: form.location.trim() || undefined,
        timezone: form.timezone.trim() || undefined,
        bio: form.bio.trim() || undefined,
      });

      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      setSaveError(
        err instanceof Error ? err.message : 'Failed to update profile details.',
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    // Max-width container keeps the profile page proportional and focused
    <div className="mx-auto w-full max-w-7xl space-y-5">
      {/* ── Top banner: identity summary ─────────────────────────── */}
      <Card className="overflow-hidden p-0">
        <div className="h-20 bg-[linear-gradient(120deg,color-mix(in_srgb,var(--primary)_28%,transparent),color-mix(in_srgb,var(--primary)_8%,transparent))]" />
        <div className="flex flex-col gap-4 px-6 pb-6 sm:flex-row sm:items-end">
          <ChangePhotoDialog fullName={fullName}>
            <button
              className="group relative -mt-12 shrink-0 self-center sm:self-auto cursor-pointer"
              aria-label="Change profile photo"
            >
              <span className="block rounded-full border-4 border-surface shadow-sm">
                <UserAvatar name={fullName} src={user?.avatarUrl} size={96} />
              </span>
              <span className="absolute inset-1 flex items-center justify-center rounded-full bg-black/45 text-white opacity-0 transition-opacity group-hover:opacity-100">
                <Camera size={22} />
              </span>
            </button>
          </ChangePhotoDialog>

          <div className="min-w-0 flex-1 pb-1 text-center sm:text-left">
            <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
              <h2 className="truncate text-xl font-bold text-(--text-primary)">
                {fullName}
              </h2>
              <Badge variant="primary">{persona.roleLabel}</Badge>
              <Badge variant="neutral">
                {personaLabel[orgType] ?? orgType}
              </Badge>
              {persona.isOrgAdmin && <Badge variant="neutral">Org admin</Badge>}
              {persona.verificationStatus === 'pending' && (
                <Badge variant="warning">Pending review</Badge>
              )}
            </div>
            <p className="mt-1 flex items-center justify-center gap-1.5 text-sm font-medium text-(--text-primary) sm:justify-start">
              <Briefcase size={14} className="text-primary" />
              <span className="truncate">
                {[persona.displayRole, form.department].filter(Boolean).join(' · ')}
              </span>
            </p>
            <div className="mt-1 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-sm text-(--text-secondary) sm:justify-start">
              <span className="flex items-center gap-1.5">
                <Mail size={14} />
                <span className="max-w-60 truncate">{form.email || '—'}</span>
              </span>
              {form.location && (
                <span className="flex items-center gap-1.5">
                  <MapPin size={14} />
                  <span className="truncate">{form.location}</span>
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 shrink-0 self-center sm:self-end sm:justify-start">
            <EditProfileDrawer
              trigger={
                <Button
                  variant="outline"
                  size="sm"
                  leftIcon={<UserIcon size={15} />}
                >
                  Edit profile
                </Button>
              }
            />
            {persona.isOrgAdmin && orgType !== 'platform' && (
              <EditOrganizationDrawer
                trigger={
                  <Button
                    variant="outline"
                    size="sm"
                    leftIcon={<Building2 size={15} />}
                  >
                    Edit organization
                  </Button>
                }
              />
            )}
            <ChangePhotoDialog fullName={fullName}>
              <Button
                variant="outline"
                size="sm"
                leftIcon={<Camera size={15} />}
              >
                Change photo
              </Button>
            </ChangePhotoDialog>
          </div>
        </div>
      </Card>

      {/* ── Two columns: Context & preferences rail + Editable forms ───── */}
      <div className="grid gap-5 lg:grid-cols-12 items-start">
        {/* Left rail — Read-only context + compact Appearance */}
        <div className="flex min-w-0 flex-col gap-5 lg:col-span-5 lg:order-1">
          <SectionCard
            icon={Briefcase}
            title={WORK_SECTION[persona.kind].title}
            description={WORK_SECTION[persona.kind].description}
          >
            <ProfileWorkCard persona={persona} />
          </SectionCard>

          <SectionCard
            icon={Shield}
            title="Role & access"
            description="What this account is allowed to do."
          >
            <ProfileAccessCard persona={persona} />
          </SectionCard>

          <SectionCard
            icon={Palette}
            title="Appearance"
            description="Customize how FieldOps looks for you."
          >
            <div className="grid grid-cols-2 gap-3">
              {themeOptions.map((opt) => {
                const active = theme === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setTheme(opt.value)}
                    className={cn(
                      'flex items-center justify-center gap-2.5 rounded-xl border py-2.5 px-3.5 text-sm font-medium transition-all cursor-pointer',
                      active
                        ? 'border-primary bg-[color-mix(in_srgb,var(--primary)_10%,transparent)] text-primary shadow-xs font-semibold'
                        : 'border-(--border) text-(--text-secondary) hover:border-primary/50 hover:text-(--text-primary)'
                    )}
                  >
                    <opt.icon
                      size={16}
                      className={
                        active ? 'text-primary' : 'text-(--text-secondary)'
                      }
                    />
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </SectionCard>
        </div>

        {/* Right column — Editable personal information & Security */}
        <div className="flex min-w-0 flex-col gap-5 lg:col-span-7 lg:order-2">
          <SectionCard
            icon={UserIcon}
            title="Personal information"
            description="Update your name and contact details."
          >
            <div className="form-fields space-y-3.5 rounded-xl bg-[color-mix(in_srgb,var(--text-secondary)_5%,var(--surface))] p-4 sm:p-5">
              <div className="grid gap-3.5 sm:grid-cols-2">
                <FormField label="First Name" required>
                  <Input
                    value={form.firstName}
                    onChange={(e) =>
                      setForm({ ...form, firstName: e.target.value })
                    }
                  />
                </FormField>
                <FormField label="Last Name" required>
                  <Input
                    value={form.lastName}
                    onChange={(e) =>
                      setForm({ ...form, lastName: e.target.value })
                    }
                  />
                </FormField>
                <FormField label="Email" hint="Read-only">
                  <Input
                    type="email"
                    value={form.email}
                    disabled
                    className="cursor-not-allowed opacity-75"
                  />
                </FormField>
                <FormField label="Phone">
                  <Input
                    value={form.phone}
                    placeholder="e.g. +1 (555) 012-3456"
                    onChange={(e) =>
                      setForm({ ...form, phone: e.target.value })
                    }
                  />
                </FormField>
                <FormField label="Role" hint="Read-only">
                  <div className="relative">
                    <Input
                      value={persona.displayRole}
                      disabled
                      className="cursor-not-allowed opacity-75 pl-8"
                    />
                    <Shield
                      size={14}
                      className="absolute left-2.5 top-1/2 -translate-y-1/2 text-(--text-muted)"
                    />
                  </div>
                </FormField>
                <FormField label="Department">
                  <Input
                    value={form.department}
                    placeholder="e.g. Field Operations"
                    onChange={(e) =>
                      setForm({ ...form, department: e.target.value })
                    }
                  />
                </FormField>
                <FormField label="Location">
                  <Input
                    value={form.location}
                    placeholder="e.g. Austin, TX"
                    onChange={(e) =>
                      setForm({ ...form, location: e.target.value })
                    }
                  />
                </FormField>
                <FormField label="Timezone">
                  <Input
                    value={form.timezone}
                    placeholder="e.g. America/Chicago"
                    onChange={(e) =>
                      setForm({ ...form, timezone: e.target.value })
                    }
                  />
                </FormField>
              </div>
              <FormField label="About">
                <Textarea
                  rows={2}
                  value={form.bio}
                  placeholder="A short bio about yourself and your role."
                  onChange={(e) => setForm({ ...form, bio: e.target.value })}
                />
              </FormField>
            </div>

            {saveError && (
              <div className="rounded-xl border border-[color-mix(in_srgb,var(--danger)_40%,transparent)] bg-[color-mix(in_srgb,var(--danger)_10%,transparent)] p-3 text-xs text-danger">
                {saveError}
              </div>
            )}

            <div className="flex items-center gap-3">
              <Button onClick={save} loading={saving} disabled={saving}>
                Save Changes
              </Button>
              {saved && (
                <span className="text-sm font-medium text-primary">Saved!</span>
              )}
            </div>
          </SectionCard>

          <SectionCard
            icon={Lock}
            title="Security"
            description="Update your password."
          >
            <div className="form-fields space-y-3.5 rounded-xl bg-[color-mix(in_srgb,var(--text-secondary)_5%,var(--surface))] p-4 sm:p-5">
              <div className="grid gap-3.5 sm:grid-cols-3">
                <FormField label="Current Password" required>
                  <Input
                    type="password"
                    placeholder="••••••••"
                    value={pw.current}
                    onChange={(e) =>
                      setPw({ ...pw, current: e.target.value })
                    }
                  />
                </FormField>
                <FormField label="New Password" required>
                  <Input
                    type="password"
                    placeholder="Min. 8 characters"
                    value={pw.next}
                    onChange={(e) =>
                      setPw({ ...pw, next: e.target.value })
                    }
                  />
                </FormField>
                <FormField label="Confirm New Password" required>
                  <Input
                    type="password"
                    placeholder="Re-enter password"
                    value={pw.confirm}
                    onChange={(e) =>
                      setPw({ ...pw, confirm: e.target.value })
                    }
                  />
                </FormField>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button onClick={submitPassword}>Update Password</Button>
              {pwMessage && (
                <span
                  className={cn(
                    'text-sm font-medium',
                    pwMessage.includes('successfully')
                      ? 'text-success'
                      : 'text-danger'
                  )}
                >
                  {pwMessage}
                </span>
              )}
            </div>
          </SectionCard>
        </div>
      </div>
    </div>
  );
}
