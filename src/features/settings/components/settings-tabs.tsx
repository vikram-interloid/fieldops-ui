'use client';

import { useEffect, useState } from 'react';
import { Building2, MapPin, Moon, Sun, Warehouse } from 'lucide-react';

import {
    locationsService,
    type OrgLocation,
} from '@/services/locations.service';
import { type SlaPolicy } from '@/services/sla.service';
import { useSlaStore } from '@/store/sla-store';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { FormField } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/cn';
import { useMounted } from '@/hooks/use-mounted';
import { useAuthStore } from '@/store/auth-store';
import {
    useSettingsStore,
    type NotificationPrefs,
} from '@/store/settings-store';
import { useThemeStore } from '@/store/theme-store';

function SectionShell({
    title,
    description,
    children,
}: {
    title: string;
    description: string;
    children: React.ReactNode;
}) {
    return (
        <Card className="max-w-2xl">
            <div className="space-y-6">
                <div>
                    <h3 className="text-lg font-semibold text-[var(--text-primary)]">
                        {title}
                    </h3>
                    <p className="text-sm text-[var(--text-secondary)]">
                        {description}
                    </p>
                </div>
                {children}
            </div>
        </Card>
    );
}

function ProfileTab() {
    const user = useAuthStore((s) => s.user);
    const updateUser = useAuthStore((s) => s.updateUser);
    const [form, setForm] = useState({
        firstName: user?.firstName ?? 'Vikram',
        lastName: user?.lastName ?? 'K',
        email: user?.email ?? 'vikram@fieldops.com',
        phone: user?.phone ?? '',
    });
    const [saved, setSaved] = useState(false);

    const save = () => {
        updateUser(form);
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
    };

    return (
        <SectionShell
            title="Profile"
            description="Update your personal information."
        >
            <div className="grid gap-4 sm:grid-cols-2">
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
        </SectionShell>
    );
}

function OrganizationTab() {
    const organization = useSettingsStore((s) => s.organization);
    const updateOrganization = useSettingsStore((s) => s.updateOrganization);
    const [form, setForm] = useState(organization);
    const [saved, setSaved] = useState(false);

    const save = () => {
        updateOrganization(form);
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
    };

    return (
        <div className="space-y-6">
        <SectionShell
            title="Organization"
            description="Manage your organization details."
        >
            <div className="grid gap-4 sm:grid-cols-2">
                <FormField label="Organization Name" required className="sm:col-span-2">
                    <Input
                        value={form.name}
                        onChange={(e) =>
                            setForm({ ...form, name: e.target.value })
                        }
                    />
                </FormField>
                <FormField label="Industry">
                    <Input
                        value={form.industry}
                        onChange={(e) =>
                            setForm({ ...form, industry: e.target.value })
                        }
                    />
                </FormField>
                <FormField label="Timezone">
                    <Input
                        value={form.timezone}
                        onChange={(e) =>
                            setForm({ ...form, timezone: e.target.value })
                        }
                    />
                </FormField>
                <FormField label="Support Email" required className="sm:col-span-2">
                    <Input
                        type="email"
                        value={form.supportEmail}
                        onChange={(e) =>
                            setForm({ ...form, supportEmail: e.target.value })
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
        </SectionShell>

        <OrganizationLocations />
        </div>
    );
}

const LOCATION_META: Record<
    string,
    { label: string; Icon: typeof MapPin }
> = {
    hq: { label: 'Headquarters', Icon: Building2 },
    warehouse: { label: 'Warehouse', Icon: Warehouse },
    customer_site: { label: 'Customer site', Icon: MapPin },
};

function OrganizationLocations() {
    const [locations, setLocations] = useState<OrgLocation[] | null>(null);
    const [error, setError] = useState(false);

    useEffect(() => {
        locationsService
            .list()
            .then(setLocations)
            .catch(() => setError(true));
    }, []);

    return (
        <SectionShell
            title="Locations"
            description="Sites linked to your organization, including your HQ."
        >
            {error && (
                <p className="text-sm text-[var(--text-secondary)]">
                    Couldn’t load locations.
                </p>
            )}

            {!error && locations === null && (
                <div className="space-y-2">
                    <Skeleton className="h-14 w-full" />
                    <Skeleton className="h-14 w-full" />
                </div>
            )}

            {!error && locations?.length === 0 && (
                <p className="text-sm text-[var(--text-secondary)]">
                    No locations yet. Add one during onboarding or from a
                    customer.
                </p>
            )}

            {!error && locations && locations.length > 0 && (
                <ul className="divide-y divide-[var(--border-subtle)]">
                    {locations.map((loc) => {
                        const meta =
                            LOCATION_META[loc.type] ??
                            LOCATION_META.customer_site;
                        return (
                            <li
                                key={loc.id}
                                className="flex items-start gap-3 py-3"
                            >
                                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[color-mix(in_srgb,var(--primary)_12%,transparent)] text-[var(--primary)]">
                                    <meta.Icon size={17} />
                                </span>
                                <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-2">
                                        <p className="truncate font-medium text-[var(--text-primary)]">
                                            {loc.name}
                                        </p>
                                        <span className="rounded-full bg-[color-mix(in_srgb,var(--text-secondary)_12%,transparent)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-secondary)]">
                                            {meta.label}
                                        </span>
                                    </div>
                                    <p className="truncate text-sm text-[var(--text-secondary)]">
                                        {[loc.address, loc.city]
                                            .filter(Boolean)
                                            .join(', ') || '—'}
                                        {loc.customerName
                                            ? ` · ${loc.customerName}`
                                            : ''}
                                    </p>
                                </div>
                                {loc.lat != null && loc.lng != null && (
                                    <span className="shrink-0 text-xs text-[var(--text-secondary)]">
                                        {loc.lat.toFixed(3)},{' '}
                                        {loc.lng.toFixed(3)}
                                    </span>
                                )}
                            </li>
                        );
                    })}
                </ul>
            )}
        </SectionShell>
    );
}

function AppearanceTab() {
    const theme = useThemeStore((s) => s.theme);
    const setTheme = useThemeStore((s) => s.setTheme);

    const options = [
        { value: 'light' as const, label: 'Light', icon: Sun },
        { value: 'dark' as const, label: 'Dark', icon: Moon },
    ];

    return (
        <SectionShell
            title="Appearance"
            description="Customize how FieldOps looks for you."
        >
            <div className="grid max-w-md grid-cols-2 gap-4">
                {options.map((opt) => {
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
        </SectionShell>
    );
}

function NotificationsTab() {
    const notifications = useSettingsStore((s) => s.notifications);
    const setNotification = useSettingsStore((s) => s.setNotification);

    const rows: { key: keyof NotificationPrefs; label: string; desc: string }[] =
        [
            { key: 'email', label: 'Email', desc: 'Work order and SLA updates via email.' },
            { key: 'sms', label: 'SMS', desc: 'Critical alerts via text message.' },
            { key: 'push', label: 'Push', desc: 'Browser and mobile push notifications.' },
            { key: 'inApp', label: 'In-App', desc: 'Show alerts inside the app.' },
            { key: 'weeklyDigest', label: 'Weekly Digest', desc: 'A summary email every Monday.' },
        ];

    return (
        <SectionShell
            title="Notifications"
            description="Choose how you want to be notified."
        >
            <div className="divide-y divide-[var(--border)]">
                {rows.map((row) => (
                    <div
                        key={row.key}
                        className="flex items-center justify-between py-4 first:pt-0 last:pb-0"
                    >
                        <div>
                            <p className="text-sm font-medium text-[var(--text-primary)]">
                                {row.label}
                            </p>
                            <p className="text-xs text-[var(--text-secondary)]">
                                {row.desc}
                            </p>
                        </div>
                        <Switch
                            checked={notifications[row.key]}
                            onCheckedChange={(v) => setNotification(row.key, v)}
                        />
                    </div>
                ))}
            </div>
        </SectionShell>
    );
}

function SecurityTab() {
    const [pw, setPw] = useState({ current: '', next: '', confirm: '' });
    const [message, setMessage] = useState<string | null>(null);

    const submit = () => {
        if (pw.next.length < 8) {
            setMessage('New password must be at least 8 characters.');
            return;
        }
        if (pw.next !== pw.confirm) {
            setMessage('Passwords do not match.');
            return;
        }
        setPw({ current: '', next: '', confirm: '' });
        setMessage('Password updated successfully.');
    };

    return (
        <SectionShell
            title="Security"
            description="Update your password and account security."
        >
            <div className="grid max-w-md gap-4">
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
                        onChange={(e) => setPw({ ...pw, next: e.target.value })}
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
                <Button onClick={submit}>Update Password</Button>
                {message && (
                    <span
                        className={cn(
                            'text-sm',
                            message.includes('success')
                                ? 'text-[var(--success)]'
                                : 'text-[var(--danger)]',
                        )}
                    >
                        {message}
                    </span>
                )}
            </div>
        </SectionShell>
    );
}

export function SettingsTabs() {
    const mounted = useMounted();

    if (!mounted) {
        return <Skeleton className="h-[420px] w-full max-w-2xl" />;
    }

    return (
        <SettingsTabsInner />
    );
}

function SlaTab() {
    const policies = useSlaStore((s) => s.policies);
    const fetchPolicies = useSlaStore((s) => s.fetchPolicies);
    const savePolicies = useSlaStore((s) => s.savePolicies);
    const [draft, setDraft] = useState<SlaPolicy[]>([]);
    const [saved, setSaved] = useState(false);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (policies.length === 0) void fetchPolicies();
    }, [policies.length, fetchPolicies]);

    useEffect(() => {
        setDraft(policies);
    }, [policies]);

    const setField = (
        priority: string,
        field: 'responseMinutes' | 'resolutionMinutes',
        value: number,
    ) => {
        setDraft((prev) =>
            prev.map((p) =>
                p.priority === priority ? { ...p, [field]: value } : p,
            ),
        );
    };

    const save = async () => {
        setSaving(true);
        try {
            await savePolicies(draft);
            setSaved(true);
            setTimeout(() => setSaved(false), 2000);
        } finally {
            setSaving(false);
        }
    };

    return (
        <SectionShell
            title="SLA policies"
            description="Response and resolution targets (in minutes) per priority. Work-order timers and dashboard compliance use these."
        >
            <div className="space-y-3">
                <div className="grid grid-cols-[1fr_auto_auto] items-center gap-4 text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
                    <span>Priority</span>
                    <span className="w-28 text-right">Response (min)</span>
                    <span className="w-28 text-right">Resolution (min)</span>
                </div>
                {draft.map((p) => (
                    <div
                        key={p.priority}
                        className="grid grid-cols-[1fr_auto_auto] items-center gap-4"
                    >
                        <span className="text-sm font-medium text-[var(--text-primary)]">
                            {p.priority}
                        </span>
                        <Input
                            type="number"
                            min={1}
                            className="w-28 text-right"
                            value={p.responseMinutes}
                            onChange={(e) =>
                                setField(
                                    p.priority,
                                    'responseMinutes',
                                    Number(e.target.value),
                                )
                            }
                        />
                        <Input
                            type="number"
                            min={1}
                            className="w-28 text-right"
                            value={p.resolutionMinutes}
                            onChange={(e) =>
                                setField(
                                    p.priority,
                                    'resolutionMinutes',
                                    Number(e.target.value),
                                )
                            }
                        />
                    </div>
                ))}
            </div>
            <div className="flex items-center gap-3">
                <Button onClick={save} loading={saving}>
                    Save policies
                </Button>
                {saved && (
                    <span className="text-sm text-[var(--success)]">Saved!</span>
                )}
            </div>
        </SectionShell>
    );
}

function SettingsTabsInner() {
    return (
        <Tabs defaultValue="profile" className="space-y-6">
            <TabsList>
                <TabsTrigger value="profile">Profile</TabsTrigger>
                <TabsTrigger value="organization">Organization</TabsTrigger>
                <TabsTrigger value="sla">SLA</TabsTrigger>
                <TabsTrigger value="appearance">Appearance</TabsTrigger>
                <TabsTrigger value="notifications">Notifications</TabsTrigger>
                <TabsTrigger value="security">Security</TabsTrigger>
            </TabsList>

            <TabsContent value="profile">
                <ProfileTab />
            </TabsContent>
            <TabsContent value="organization">
                <OrganizationTab />
            </TabsContent>
            <TabsContent value="sla">
                <SlaTab />
            </TabsContent>
            <TabsContent value="appearance">
                <AppearanceTab />
            </TabsContent>
            <TabsContent value="notifications">
                <NotificationsTab />
            </TabsContent>
            <TabsContent value="security">
                <SecurityTab />
            </TabsContent>
        </Tabs>
    );
}
