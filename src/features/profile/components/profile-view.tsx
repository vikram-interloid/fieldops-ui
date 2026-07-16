'use client';

import { useState } from 'react';
import {
    Building2,
    Lock,
    Mail,
    Moon,
    Palette,
    Phone,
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
import { cn } from '@/lib/cn';
import { useMounted } from '@/hooks/use-mounted';
import { useAuthStore } from '@/store/auth-store';
import { useThemeStore } from '@/store/theme-store';

function initialsOf(name: string) {
    return (
        name
            .split(' ')
            .map((p) => p[0])
            .filter(Boolean)
            .slice(0, 2)
            .join('')
            .toUpperCase() || 'A'
    );
}

const personaLabel: Record<string, string> = {
    platform: 'Platform',
    customer: 'Customer',
    operator: 'Operator',
};

function DetailTile({
    icon: Icon,
    label,
    value,
}: {
    icon: typeof Shield;
    label: string;
    value: string;
}) {
    return (
        <div className="flex items-center gap-3 rounded-xl border border-[var(--border)] bg-[color-mix(in_srgb,var(--surface)_60%,transparent)] p-3.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[color-mix(in_srgb,var(--primary)_12%,transparent)] text-[var(--primary)]">
                <Icon size={16} />
            </span>
            <div className="min-w-0">
                <dt className="text-xs text-[var(--text-secondary)]">{label}</dt>
                <dd className="truncate text-sm font-medium text-[var(--text-primary)]">
                    {value}
                </dd>
            </div>
        </div>
    );
}

export function ProfileView() {
    const mounted = useMounted();
    const user = useAuthStore((s) => s.user);
    const role = useAuthStore((s) => s.role);
    const updateUser = useAuthStore((s) => s.updateUser);

    const theme = useThemeStore((s) => s.theme);
    const setTheme = useThemeStore((s) => s.setTheme);

    const [form, setForm] = useState({
        firstName: user?.firstName ?? '',
        lastName: user?.lastName ?? '',
        email: user?.email ?? '',
        phone: user?.phone ?? '',
    });
    const [saved, setSaved] = useState(false);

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
        return <Skeleton className="h-64 w-full max-w-3xl" />;
    }

    const fullName = `${form.firstName} ${form.lastName}`.trim() || 'Account';
    const orgType = user?.orgType ?? 'platform';

    const save = () => {
        updateUser(form);
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
    };

    return (
        <div className="space-y-5">
            {/* Identity header — full width banner */}
            <Card className="overflow-hidden p-0">
                <div className="h-20 bg-[linear-gradient(120deg,color-mix(in_srgb,var(--primary)_28%,transparent),color-mix(in_srgb,var(--primary)_8%,transparent))]" />
                <div className="flex flex-col gap-4 px-6 pb-6 sm:flex-row sm:items-end">
                    <div className="-mt-10 flex h-20 w-20 shrink-0 items-center justify-center rounded-full border-4 border-[var(--surface)] bg-[var(--primary)] text-2xl font-semibold text-white shadow-sm">
                        {initialsOf(fullName)}
                    </div>
                    <div className="min-w-0 flex-1 pb-1">
                        <div className="flex flex-wrap items-center gap-2">
                            <h2 className="truncate text-xl font-bold text-[var(--text-primary)]">
                                {fullName}
                            </h2>
                            <Badge variant="primary">
                                <span className="capitalize">{role}</span>
                            </Badge>
                            <Badge variant="neutral">
                                {personaLabel[orgType] ?? orgType}
                            </Badge>
                        </div>
                        <p className="mt-0.5 flex items-center gap-1.5 text-sm text-[var(--text-secondary)]">
                            <Mail size={14} />
                            <span className="truncate">
                                {form.email || '—'}
                            </span>
                        </p>
                    </div>
                </div>
            </Card>

            {/* Two-column split below the full-width banner so the sections
                sit side by side instead of one long scroll. */}
            <div className="gap-5 lg:columns-2 [&>*]:mb-5 [&>*]:break-inside-avoid">
            {/* Editable personal info */}
            <Card>
                <div className="space-y-6">
                    <div>
                        <h3 className="flex items-center gap-2 text-lg font-semibold text-[var(--text-primary)]">
                            <UserIcon
                                size={18}
                                className="text-[var(--primary)]"
                            />
                            Personal information
                        </h3>
                        <p className="text-sm text-[var(--text-secondary)]">
                            Update your name and contact details.
                        </p>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <FormField label="First Name" required>
                            <Input
                                value={form.firstName}
                                onChange={(e) =>
                                    setForm({
                                        ...form,
                                        firstName: e.target.value,
                                    })
                                }
                            />
                        </FormField>
                        <FormField label="Last Name" required>
                            <Input
                                value={form.lastName}
                                onChange={(e) =>
                                    setForm({
                                        ...form,
                                        lastName: e.target.value,
                                    })
                                }
                            />
                        </FormField>
                        <FormField label="Email" required>
                            <Input
                                type="email"
                                value={form.email}
                                onChange={(e) =>
                                    setForm({ ...form, email: e.target.value })
                                }
                            />
                        </FormField>
                        <FormField label="Phone">
                            <Input
                                value={form.phone}
                                onChange={(e) =>
                                    setForm({ ...form, phone: e.target.value })
                                }
                            />
                        </FormField>
                    </div>

                    <div className="flex items-center gap-3">
                        <Button onClick={save}>Save Changes</Button>
                        {saved && (
                            <span className="text-sm text-[var(--success)]">
                                Saved!
                            </span>
                        )}
                    </div>
                </div>
            </Card>

            {/* Read-only account details */}
            <Card>
                <div className="space-y-4">
                    <h3 className="flex items-center gap-2 text-lg font-semibold text-[var(--text-primary)]">
                        <Shield size={18} className="text-[var(--primary)]" />
                        Account
                    </h3>
                    <dl className="grid gap-3 sm:grid-cols-2">
                        <DetailTile icon={Shield} label="Role" value={role} />
                        <DetailTile
                            icon={Building2}
                            label="Organization"
                            value={
                                user?.organizationName ??
                                personaLabel[orgType] ??
                                '—'
                            }
                        />
                        <DetailTile
                            icon={UserIcon}
                            label="Account type"
                            value={personaLabel[orgType] ?? orgType}
                        />
                        <DetailTile
                            icon={Phone}
                            label="Phone"
                            value={form.phone || '—'}
                        />
                    </dl>
                </div>
            </Card>

            {/* Appearance (moved from Settings) */}
            <Card>
                <div className="space-y-4">
                    <div>
                        <h3 className="flex items-center gap-2 text-lg font-semibold text-[var(--text-primary)]">
                            <Palette
                                size={18}
                                className="text-[var(--primary)]"
                            />
                            Appearance
                        </h3>
                        <p className="text-sm text-[var(--text-secondary)]">
                            Customize how FieldOps looks for you.
                        </p>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        {themeOptions.map((opt) => {
                            const active = theme === opt.value;
                            return (
                                <button
                                    key={opt.value}
                                    onClick={() => setTheme(opt.value)}
                                    className={cn(
                                        'flex flex-col items-center gap-3 rounded-xl border p-6 transition-all',
                                        active
                                            ? 'border-[var(--primary)] bg-[color-mix(in_srgb,var(--primary)_8%,transparent)]'
                                            : 'border-[var(--border)] hover:border-[var(--primary)]',
                                    )}
                                >
                                    <opt.icon
                                        size={24}
                                        className={
                                            active
                                                ? 'text-[var(--primary)]'
                                                : 'text-[var(--text-secondary)]'
                                        }
                                    />
                                    <span className="text-sm font-medium text-[var(--text-primary)]">
                                        {opt.label}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </div>
            </Card>

            {/* Security / password (moved from Settings) */}
            <Card>
                <div className="space-y-4">
                    <div>
                        <h3 className="flex items-center gap-2 text-lg font-semibold text-[var(--text-primary)]">
                            <Lock size={18} className="text-[var(--primary)]" />
                            Security
                        </h3>
                        <p className="text-sm text-[var(--text-secondary)]">
                            Update your password.
                        </p>
                    </div>
                    <div className="grid gap-4">
                        <FormField label="Current Password" required>
                            <Input
                                type="password"
                                value={pw.current}
                                onChange={(e) =>
                                    setPw({ ...pw, current: e.target.value })
                                }
                            />
                        </FormField>
                        <FormField label="New Password" required>
                            <Input
                                type="password"
                                value={pw.next}
                                onChange={(e) =>
                                    setPw({ ...pw, next: e.target.value })
                                }
                            />
                        </FormField>
                        <FormField label="Confirm New Password" required>
                            <Input
                                type="password"
                                value={pw.confirm}
                                onChange={(e) =>
                                    setPw({ ...pw, confirm: e.target.value })
                                }
                            />
                        </FormField>
                    </div>
                    <div className="flex items-center gap-3">
                        <Button onClick={submitPassword}>Update Password</Button>
                        {pwMessage && (
                            <span
                                className={cn(
                                    'text-sm',
                                    pwMessage.includes('success')
                                        ? 'text-[var(--success)]'
                                        : 'text-[var(--danger)]',
                                )}
                            >
                                {pwMessage}
                            </span>
                        )}
                    </div>
                </div>
            </Card>
            </div>
        </div>
    );
}
