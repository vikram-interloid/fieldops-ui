'use client';

import { Clock, ShieldAlert } from 'lucide-react';

import { useMounted } from '@/hooks/use-mounted';
import { useAuthStore } from '@/store/auth-store';

/**
 * Shown to self-registered customer/operator users whose org hasn't been
 * verified by platform staff yet. Platform users and verified orgs see nothing.
 */
export function VerificationBanner() {
    const mounted = useMounted();
    const orgType = useAuthStore((s) => s.user?.orgType);
    const status = useAuthStore((s) => s.user?.verificationStatus);

    if (!mounted) return null;
    if (orgType !== 'customer' && orgType !== 'operator') return null;
    if (status === 'verified' || !status) return null;

    const rejected = status === 'rejected';
    const gatedAction =
        orgType === 'operator'
            ? 'add technicians or take available cases'
            : 'create service cases for your assets';

    return (
        <div
            className={
                rejected
                    ? 'flex items-start gap-3 rounded-xl border border-[color-mix(in_srgb,var(--danger)_40%,transparent)] bg-[color-mix(in_srgb,var(--danger)_10%,transparent)] px-4 py-3'
                    : 'flex items-start gap-3 rounded-xl border border-[color-mix(in_srgb,var(--warning)_40%,transparent)] bg-[color-mix(in_srgb,var(--warning)_10%,transparent)] px-4 py-3'
            }
        >
            <span
                className={
                    rejected
                        ? 'mt-0.5 text-[var(--danger)]'
                        : 'mt-0.5 text-[var(--warning)]'
                }
            >
                {rejected ? <ShieldAlert size={18} /> : <Clock size={18} />}
            </span>
            <div className="text-sm">
                <p className="font-semibold text-[var(--text-primary)]">
                    {rejected
                        ? 'Your account verification was rejected'
                        : 'Your account is pending verification'}
                </p>
                <p className="text-[var(--text-secondary)]">
                    {rejected
                        ? `A FieldOps admin couldn’t verify your organization. Contact support to resolve this — until then you can’t ${gatedAction}.`
                        : `A FieldOps admin will review your location shortly. You can explore the app, but you can’t ${gatedAction} until your organization is verified.`}
                </p>
            </div>
        </div>
    );
}
