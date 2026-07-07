'use client';

import { useState } from 'react';
import { ArrowRight, Clock, Eye, Link2, XCircle } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { priorityVariant } from '@/features/work-orders/lib/badges';
import { cn } from '@/lib/cn';
import { useMounted } from '@/hooks/use-mounted';
import { useCasesStore } from '@/store/cases-store';

import { CASE_STATUSES, type CaseStatus, type ServiceCase } from '../data/cases';
import { caseStatusVariant } from '../lib/badges';
import { ConvertCaseDialog } from './convert-case-dialog';

/** Most recent case first (falls back to id order when dates tie). */
function byRecency(a: ServiceCase, b: ServiceCase) {
    return (
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime() ||
        b.id.localeCompare(a.id)
    );
}

function CaseActions({ c }: { c: ServiceCase }) {
    const setStatus = useCasesStore((s) => s.setStatus);
    if (c.status === 'Converted' || c.status === 'Rejected') return null;
    return (
        <div className="flex shrink-0 flex-wrap gap-2">
            {c.status === 'New' && (
                <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setStatus(c.id, 'In Review')}
                >
                    <Eye size={15} />
                    Review
                </Button>
            )}
            <ConvertCaseDialog
                serviceCase={c}
                trigger={
                    <Button size="sm">
                        <ArrowRight size={15} />
                        Convert
                    </Button>
                }
            />
            <Button
                size="sm"
                variant="ghost"
                onClick={() => setStatus(c.id, 'Rejected')}
            >
                <XCircle size={15} />
                Reject
            </Button>
        </div>
    );
}

/** The spotlight "recent case" shown as a full-width horizontal bar. */
function FeaturedCase({ c }: { c: ServiceCase }) {
    return (
        <Card className="border-l-4 border-l-[var(--primary)] p-5">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1 rounded-full bg-[color-mix(in_srgb,var(--primary)_12%,transparent)] px-2 py-0.5 text-xs font-semibold text-[var(--primary)]">
                            <Clock size={12} />
                            Latest case
                        </span>
                        <span className="text-xs font-medium text-[var(--text-secondary)]">
                            {c.id}
                        </span>
                        <Badge variant={caseStatusVariant[c.status]}>
                            {c.status}
                        </Badge>
                        <Badge variant={priorityVariant[c.priority]}>
                            {c.priority}
                        </Badge>
                    </div>
                    <p className="text-lg font-semibold text-[var(--text-primary)]">
                        {c.subject}
                    </p>
                    <p className="text-sm text-[var(--text-secondary)]">
                        {c.customerName} · {c.serviceType} · {c.location}
                    </p>
                    <p className="text-sm text-[var(--text-secondary)]">
                        {c.description}
                    </p>
                    {c.workOrderId && (
                        <p className="flex items-center gap-1 text-xs text-[var(--success)]">
                            <Link2 size={12} />
                            Converted → {c.workOrderId}
                        </p>
                    )}
                </div>
                <CaseActions c={c} />
            </div>
        </Card>
    );
}

export function CasesQueue() {
    const mounted = useMounted();
    const cases = useCasesStore((s) => s.items);
    const [filter, setFilter] = useState<CaseStatus | 'All'>('All');

    const sorted = [...cases].sort(byRecency);
    const featured = sorted[0];
    const rest = sorted.slice(1);
    const visible =
        filter === 'All' ? rest : rest.filter((c) => c.status === filter);

    const filters: (CaseStatus | 'All')[] = ['All', ...CASE_STATUSES];

    if (!mounted) {
        return (
            <div className="space-y-4">
                <Card>
                    <Skeleton className="h-24 w-full" />
                </Card>
                <Card>
                    <Skeleton className="h-64 w-full" />
                </Card>
            </div>
        );
    }

    if (cases.length === 0) {
        return (
            <Card>
                <p className="py-10 text-center text-sm text-[var(--text-secondary)]">
                    No cases yet.
                </p>
            </Card>
        );
    }

    return (
        <div className="space-y-5">
            <FeaturedCase c={featured} />

            <div className="flex flex-wrap items-center gap-2">
                {filters.map((f) => {
                    const active = filter === f;
                    const count =
                        f === 'All'
                            ? rest.length
                            : rest.filter((c) => c.status === f).length;
                    return (
                        <button
                            key={f}
                            onClick={() => setFilter(f)}
                            className={cn(
                                'rounded-lg px-3 py-1.5 text-xs font-medium transition-colors',
                                active
                                    ? 'bg-[var(--primary)] text-white'
                                    : 'border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
                            )}
                        >
                            {f} ({count})
                        </button>
                    );
                })}
            </div>

            <Card className="overflow-hidden p-0">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[720px] text-sm">
                        <thead>
                            <tr className="border-b border-[var(--border-subtle)] text-left text-xs uppercase tracking-wide text-[var(--text-secondary)]">
                                <th className="px-4 py-3 font-medium">Case</th>
                                <th className="px-4 py-3 font-medium">
                                    Subject
                                </th>
                                <th className="px-4 py-3 font-medium">
                                    Customer
                                </th>
                                <th className="px-4 py-3 font-medium">
                                    Priority
                                </th>
                                <th className="px-4 py-3 font-medium">Status</th>
                                <th className="px-4 py-3 font-medium">
                                    Work Order
                                </th>
                                <th className="px-4 py-3 text-right font-medium">
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {visible.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={7}
                                        className="px-4 py-10 text-center text-[var(--text-secondary)]"
                                    >
                                        No cases in this view.
                                    </td>
                                </tr>
                            )}
                            {visible.map((c) => (
                                <tr
                                    key={c.id}
                                    className="border-b border-[var(--border-subtle)] transition-colors last:border-0 hover:bg-[color-mix(in_srgb,var(--primary)_5%,transparent)]"
                                >
                                    <td className="whitespace-nowrap px-4 py-3 font-medium text-[var(--text-secondary)]">
                                        {c.id}
                                    </td>
                                    <td className="max-w-xs px-4 py-3">
                                        <span className="block truncate font-medium text-[var(--text-primary)]">
                                            {c.subject}
                                        </span>
                                        <span className="block truncate text-xs text-[var(--text-secondary)]">
                                            {c.serviceType} · {c.location}
                                        </span>
                                    </td>
                                    <td className="whitespace-nowrap px-4 py-3 text-[var(--text-primary)]">
                                        {c.customerName}
                                    </td>
                                    <td className="px-4 py-3">
                                        <Badge
                                            variant={priorityVariant[c.priority]}
                                        >
                                            {c.priority}
                                        </Badge>
                                    </td>
                                    <td className="px-4 py-3">
                                        <Badge
                                            variant={
                                                caseStatusVariant[c.status]
                                            }
                                        >
                                            {c.status}
                                        </Badge>
                                    </td>
                                    <td className="whitespace-nowrap px-4 py-3">
                                        {c.workOrderId ? (
                                            <span className="inline-flex items-center gap-1 text-[var(--success)]">
                                                <Link2 size={13} />
                                                {c.workOrderId}
                                            </span>
                                        ) : (
                                            <span className="text-[var(--text-secondary)]">
                                                —
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex justify-end">
                                            <CaseActions c={c} />
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    );
}
