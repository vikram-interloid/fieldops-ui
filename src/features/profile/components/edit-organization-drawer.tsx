'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { Building2, ShieldAlert, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    Drawer,
    DrawerBody,
    DrawerClose,
    DrawerContent,
    DrawerDescription,
    DrawerFooter,
    DrawerHeader,
    DrawerTitle,
    DrawerTrigger,
} from '@/components/ui/drawer';
import { FormField } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useAuthStore } from '@/store/auth-store';
import {
    orgVerificationService,
    type ReviewableOrg,
} from '@/services/org-verification.service';

type EditOrganizationDrawerProps = Readonly<{
    trigger?: ReactNode;
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    onSuccess?: (updated: ReviewableOrg) => void;
}>;

export function EditOrganizationDrawer({
    trigger,
    open: controlledOpen,
    onOpenChange: controlledOnOpenChange,
    onSuccess,
}: EditOrganizationDrawerProps) {
    const [internalOpen, setInternalOpen] = useState(false);
    const isControlled = controlledOpen !== undefined;
    const open = isControlled ? controlledOpen : internalOpen;
    const setOpen = (val: boolean) => {
        if (val) {
            setLoading(true);
            setError(null);
        }
        if (!isControlled) setInternalOpen(val);
        controlledOnOpenChange?.(val);
    };

    const user = useAuthStore((s) => s.user);
    const isOrgAdmin = user?.isOrgAdmin ?? false;
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [form, setForm] = useState({
        name: user?.organizationName ?? '',
        industry: '',
        region: '',
    });

    useEffect(() => {
        if (!open) return;
        let cancelled = false;

        orgVerificationService
            .getCurrentOrg()
            .then((org) => {
                if (!cancelled) {
                    setForm({
                        name: org.name ?? '',
                        industry: org.industry ?? '',
                        region: org.region ?? '',
                    });
                }
            })
            .catch((err) => {
                if (!cancelled) {
                    setError((err as Error).message || 'Failed to load organization');
                }
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, [open]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!isOrgAdmin) {
            setError('Only organization administrators can edit organization details.');
            return;
        }

        setSaving(true);
        setError(null);
        try {
            const updated = await orgVerificationService.updateCurrentOrg({
                name: form.name.trim(),
                industry: form.industry.trim() || undefined,
                region: form.region.trim() || undefined,
            });

            useAuthStore.getState().updateUser({
                organizationName: updated.name,
            });

            onSuccess?.(updated);
            setOpen(false);
        } catch (err) {
            setError((err as Error).message || 'Failed to update organization details.');
        } finally {
            setSaving(false);
        }
    };

    return (
        <Drawer open={open} onOpenChange={setOpen}>
            {trigger && <DrawerTrigger asChild>{trigger}</DrawerTrigger>}
            <DrawerContent>
                <form onSubmit={handleSubmit} className="flex h-full flex-col">
                    <DrawerHeader>
                        <div className="flex items-center gap-2">
                            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[color-mix(in_srgb,var(--primary)_12%,transparent)] text-[var(--primary)]">
                                <Building2 size={16} />
                            </span>
                            <div>
                                <DrawerTitle>Organization Details</DrawerTitle>
                                <DrawerDescription>
                                    Manage your company profile and operational scope.
                                </DrawerDescription>
                            </div>
                        </div>
                    </DrawerHeader>

                    <DrawerBody className="space-y-5">
                        {!isOrgAdmin && (
                            <div className="flex items-start gap-3 rounded-xl border border-[color-mix(in_srgb,var(--warning)_40%,transparent)] bg-[color-mix(in_srgb,var(--warning)_10%,transparent)] p-3.5 text-xs text-[var(--text-secondary)]">
                                <ShieldAlert size={16} className="mt-0.5 shrink-0 text-[var(--warning)]" />
                                <div>
                                    <p className="font-semibold text-[var(--text-primary)]">
                                        View-only member access
                                    </p>
                                    <p className="mt-0.5">
                                        You are registered as a normal member in this organization. You can create and view service requests, but only organization administrators can edit company information.
                                    </p>
                                </div>
                            </div>
                        )}

                        {error && (
                            <div className="rounded-xl border border-[color-mix(in_srgb,var(--danger)_40%,transparent)] bg-[color-mix(in_srgb,var(--danger)_10%,transparent)] p-3 text-xs text-[var(--danger)]">
                                {error}
                            </div>
                        )}

                        <div className="rounded-xl bg-[color-mix(in_srgb,var(--text-secondary)_6%,var(--surface))] p-4 space-y-3.5">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                                    General Information
                                </span>
                                {user?.orgType && (
                                    <Badge variant="primary" className="capitalize text-[10px]">
                                        {user.orgType}
                                    </Badge>
                                )}
                            </div>

                            <FormField label="Organization Name" required>
                                <Input
                                    value={form.name}
                                    disabled={!isOrgAdmin || loading || saving}
                                    onChange={(e) =>
                                        setForm({ ...form, name: e.target.value })
                                    }
                                    placeholder="e.g. Acme Corp"
                                    required
                                />
                            </FormField>

                            <FormField label="Industry / Vertical">
                                <Input
                                    value={form.industry}
                                    disabled={!isOrgAdmin || loading || saving}
                                    onChange={(e) =>
                                        setForm({ ...form, industry: e.target.value })
                                    }
                                    placeholder="e.g. Food & Beverage, Retail, HVAC"
                                />
                            </FormField>

                            <FormField label="Region / Primary Territory">
                                <Input
                                    value={form.region}
                                    disabled={!isOrgAdmin || loading || saving}
                                    onChange={(e) =>
                                        setForm({ ...form, region: e.target.value })
                                    }
                                    placeholder="e.g. Maharashtra, National, North Region"
                                />
                            </FormField>
                        </div>

                        <div className="rounded-xl bg-[color-mix(in_srgb,var(--text-secondary)_6%,var(--surface))] p-4 text-xs text-[var(--text-secondary)] space-y-1.5">
                            <div className="flex items-center gap-1.5 font-medium text-[var(--text-primary)]">
                                <Sparkles size={13} className="text-[var(--primary)]" />
                                <span>Multi-tenant Isolation</span>
                            </div>
                            <p>
                                Updates made here apply strictly to your organization. Users added to your team inherit these settings.
                            </p>
                        </div>
                    </DrawerBody>

                    <DrawerFooter>
                        {isOrgAdmin && (
                            <Button type="submit" loading={saving} disabled={loading || !form.name.trim()} className="w-full">
                                Save changes
                            </Button>
                        )}
                        <DrawerClose asChild>
                            <Button variant="outline" type="button" disabled={saving} className="w-full">
                                Close
                            </Button>
                        </DrawerClose>
                    </DrawerFooter>
                </form>
            </DrawerContent>
        </Drawer>
    );
}
