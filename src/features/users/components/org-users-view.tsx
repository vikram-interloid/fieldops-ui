'use client';

import { useEffect } from 'react';
import { Trash2, UserPlus } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from '@/components/ui/toast';
import { useMounted } from '@/hooks/use-mounted';
import { useAuthStore } from '@/store/auth-store';
import { useOrgUsersStore } from '@/store/org-users-store';

import { AddUserDialog } from './add-user-dialog';

export function OrgUsersView() {
    const mounted = useMounted();
    const items = useOrgUsersStore((s) => s.items);
    const loading = useOrgUsersStore((s) => s.loading);
    const hydrated = useOrgUsersStore((s) => s.hydrated);
    const fetch = useOrgUsersStore((s) => s.fetch);
    const remove = useOrgUsersStore((s) => s.remove);

    const isOrgAdmin = useAuthStore((s) => s.user?.isOrgAdmin ?? false);
    const currentEmail = useAuthStore((s) => s.user?.email);

    useEffect(() => {
        if (!hydrated) void fetch();
    }, [hydrated, fetch]);

    return (
        <Card className="p-0">
            <div className="flex items-center justify-between gap-4 border-b border-(--border-subtle) px-5 py-4">
                <div>
                    <h2 className="text-base font-semibold text-(--text-primary)">
                        Organization users
                    </h2>
                    <p className="text-sm text-(--text-secondary)">
                        {isOrgAdmin
                            ? 'Add, view, and remove members of your organization.'
                            : 'People in your organization. Only an org admin can make changes.'}
                    </p>
                </div>
                {isOrgAdmin && (
                    <AddUserDialog
                        trigger={
                            <Button
                                leftIcon={<UserPlus size={16} />}
                            >
                                Add user
                            </Button>
                        }
                    />
                )}
            </div>

            <div className="overflow-x-auto">
                <table className="w-full min-w-160 text-sm">
                    <thead>
                        <tr className="border-b border-(--border-subtle) text-left text-xs uppercase tracking-wide text-(--text-secondary)">
                            <th className="px-5 py-3 font-medium">Name</th>
                            <th className="px-5 py-3 font-medium">Email</th>
                            <th className="px-5 py-3 font-medium">Role</th>
                            <th className="px-5 py-3 font-medium">Access</th>
                            <th className="px-5 py-3 font-medium">Status</th>
                            {isOrgAdmin && <th className="px-5 py-3" />}
                        </tr>
                    </thead>
                    <tbody>
                        {(!mounted || loading) &&
                            Array.from({ length: 3 }).map((_, i) => (
                                <tr key={i} className="border-b border-(--border-subtle)">
                                    <td className="px-5 py-3" colSpan={6}>
                                        <Skeleton className="h-6 w-full" />
                                    </td>
                                </tr>
                            ))}

                        {mounted &&
                            !loading &&
                            items.map((u) => (
                                <tr
                                    key={u.id}
                                    className="border-b border-(--border-subtle) last:border-0"
                                >
                                    <td className="px-5 py-3 font-medium text-(--text-primary)">
                                        {u.firstName} {u.lastName}
                                    </td>
                                    <td className="px-5 py-3 text-(--text-secondary)">
                                        {u.email}
                                    </td>
                                    <td className="px-5 py-3 text-(--text-secondary)">
                                        {u.role ?? '—'}
                                    </td>
                                    <td className="px-5 py-3">
                                        {u.isOrgAdmin ? (
                                            <Badge variant="primary">Org admin</Badge>
                                        ) : (
                                            <Badge variant="neutral">Member</Badge>
                                        )}
                                    </td>
                                    <td className="px-5 py-3">
                                        {u.isActive ? (
                                            <Badge variant="success">Active</Badge>
                                        ) : (
                                            <Badge variant="danger">Disabled</Badge>
                                        )}
                                    </td>
                                    {isOrgAdmin && (
                                        <td className="px-5 py-3 text-right">
                                            {u.email !== currentEmail &&
                                                u.isActive && (
                                                    <ConfirmDialog
                                                        title="Remove user?"
                                                        description={`${u.firstName} ${u.lastName} will lose access to this organization.`}
                                                        confirmLabel="Remove"
                                                        onConfirm={() => {
                                                            void remove(u.id);
                                                            toast.success(`User ${u.firstName} ${u.lastName} removed`);
                                                        }}
                                                        trigger={
                                                            <button
                                                                aria-label="Remove user"
                                                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-(--text-secondary) transition-colors hover:bg-[color-mix(in_srgb,var(--danger)_12%,transparent)] hover:text-danger"
                                                            >
                                                                <Trash2 size={16} />
                                                            </button>
                                                        }
                                                    />
                                                )}
                                        </td>
                                    )}
                                </tr>
                            ))}

                        {mounted && !loading && items.length === 0 && (
                            <tr>
                                <td
                                    colSpan={6}
                                    className="px-5 py-10 text-center text-(--text-secondary)"
                                >
                                    No users yet.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </Card>
    );
}
