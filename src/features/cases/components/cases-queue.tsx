'use client';

import { useState } from 'react';
import {
    ArrowRight,
    Eye,
    FileClock,
    Pencil,
    Users,
    XCircle,
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { FilterViews } from '@/components/ui/data-table/components/filter-views';
import { Spinner } from '@/components/ui/spinner';
import { priorityVariant } from '@/features/work-orders/lib/badges';
import { cn } from '@/lib/cn';
import { useMounted } from '@/hooks/use-mounted';
import { useCasesStore } from '@/store/cases-store';
import type { SavedView } from '@/store/table-views-store';

import { type CaseStatus, type ServiceCase } from '../data/cases';

/** Default saved views for the cases queue — each value is a status list. */
const CASE_VIEWS: SavedView[] = [
    { id: 'case-all', label: 'All', value: [] },
    { id: 'case-needs-action', label: 'Needs action', value: ['New', 'In Review'] },
    { id: 'case-new', label: 'New', value: ['New'] },
    { id: 'case-in-review', label: 'In Review', value: ['In Review'] },
    { id: 'case-converted', label: 'Converted', value: ['Converted'] },
    { id: 'case-rejected', label: 'Rejected', value: ['Rejected'] },
];
import { caseStatusVariant } from '../lib/badges';
import { ConvertCaseDialog } from './convert-case-dialog';
import { AssignOperatorDialog } from './assign-operator-dialog';
import { CaseDetailDialog } from './case-detail-dialog';
import { EditCaseDrawer } from './edit-case-drawer';

/** Most recent case first (falls back to id order when dates tie). */
function byRecency(a: ServiceCase, b: ServiceCase) {
    return (
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime() ||
        b.id.localeCompare(a.id)
    );
}

function CaseActions({
    c,
    compact = false,
}: {
    c: ServiceCase;
    /** In the table, keep the actions on one right-aligned line so columns
        line up across rows; the featured cards are free to wrap. */
    compact?: boolean;
}) {
    const setStatus = useCasesStore((s) => s.setStatus);
    const [detailOpen, setDetailOpen] = useState(false);
    const terminal = c.status === 'Converted' || c.status === 'Rejected';
    const interestedCount = c.interestedOperatorIds?.length ?? 0;

    // Assigning an operator stays available at every status (including after
    // conversion) so dispatch can hand work to an operator's crew any time.
    const assignLabel = c.assignedOperatorOrgId
        ? 'Reassign operator'
        : interestedCount > 0
          ? `Assign operator (${interestedCount})`
          : 'Assign operator';

    return (
        <div
            className={cn(
                'flex shrink-0 gap-2',
                compact ? 'flex-nowrap items-center justify-end' : 'flex-wrap',
            )}
        >
            <Button
                size="sm"
                variant="ghost"
                onClick={() => setDetailOpen(true)}
                leftIcon={<FileClock size={15} />}
            >
                
                Details
            </Button>
            <CaseDetailDialog
                caseId={c.id}
                caseNo={c.caseNo}
                open={detailOpen}
                onOpenChange={setDetailOpen}
            />

            {!terminal && (
                <EditCaseDrawer
                    caseItem={c}
                    trigger={
                        <Button
                            size="sm"
                            variant="ghost"
                            leftIcon={<Pencil size={14} />}
                        >
                            Edit
                        </Button>
                    }
                />
            )}

            <AssignOperatorDialog
                serviceCase={c}
                trigger={
                    <Button
                        size="sm"
                        variant={c.assignedOperatorOrgId ? 'ghost' : 'outline'}
                        leftIcon={<Users size={15} />}
                    >
                        {assignLabel}
                    </Button>
                }
            />

            {!terminal && (
                <>
                    {c.status === 'New' && (
                        <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setStatus(c.id, 'In Review')}
                            leftIcon={<Eye size={15} />}
                        >
                            Review
                        </Button>
                    )}
                    <ConvertCaseDialog
                        serviceCase={c}
                        trigger={
                            <Button 
                            size="sm"
                            leftIcon={<ArrowRight size={15} />}
                            >
                                Convert
                            </Button>
                        }
                    />
                    <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setStatus(c.id, 'Rejected')}
                        leftIcon={<XCircle size={15} />}
                    >
                        Reject
                    </Button>
                </>
            )}
        </div>
    );
}

/**
 * A recent open case shown as a compact horizontal bar. `primary` marks the
 * single most-recent case (accented left border + "Latest" pill); the others
 * render lighter so several can stack without dominating the page.
 */
function FeaturedCase({
    c,
    primary,
}: {
    c: ServiceCase;
    primary: boolean;
}) {
    return (
        <Card
            className={cn(
                'p-4',
                primary
                    ? 'border-l-4 border-l-[var(--primary)]'
                    : 'border-l-4 border-l-[var(--border)]',
            )}
        >
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                        {/* {primary && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[color-mix(in_srgb,var(--primary)_12%,transparent)] px-2 py-0.5 text-xs font-semibold text-[var(--primary)]">
                                <Clock size={12} />
                                Latest
                            </span>
                        )} */}
                        <span className="text-xs font-medium text-[var(--text-secondary)]">
                            {c.caseNo}
                        </span>
                        <Badge variant={caseStatusVariant[c.status]}>
                            {c.status}
                        </Badge>
                        <Badge variant={priorityVariant[c.priority]}>
                            {c.priority}
                        </Badge>
                    </div>
                    <p className="truncate font-semibold text-[var(--text-primary)]">
                        {c.subject}
                    </p>
                    <p className="truncate text-sm text-[var(--text-secondary)]">
                        {c.customerName} · {c.serviceType} · {c.location}
                    </p>
                </div>
                <CaseActions c={c} />
            </div>
        </Card>
    );
}

export function CasesQueue() {
    const mounted = useMounted();
    const cases = useCasesStore((s) => s.items);
    const loading = useCasesStore((s) => s.loading);
    
    const [statuses, setStatuses] = useState<CaseStatus[]>([]);

    const sorted = [...cases].sort(byRecency);

    const featured = sorted
        .filter((c) => c.status === 'New' || c.status === 'In Review')
        .slice(0, 3);
    const featuredIds = new Set(featured.map((c) => c.id));
    const rest = sorted.filter((c) => !featuredIds.has(c.id));
    const visible =
        statuses.length === 0
            ? rest
            : rest.filter((c) => statuses.includes(c.status));

    if (!mounted || (loading && cases.length === 0)) {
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
            {featured.length > 0 && (
                <div className="space-y-3">
                    <div className="flex items-center justify-between">
                        <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                            Recent open cases
                        </h3>
                        <span className="text-xs text-[var(--text-secondary)]">
                            {featured.length} shown
                        </span>
                    </div>
                    {featured.map((c, i) => (
                        <FeaturedCase key={c.id} c={c} primary={i === 0} />
                    ))}
                </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2">
                <FilterViews
                    viewsKey="cases"
                    defaults={CASE_VIEWS}
                    activeValue={statuses}
                    emptyValue={[]}
                    onApply={(v) => setStatuses(v as CaseStatus[])}
                />
                {loading && cases.length > 0 && (
                    <Spinner size={16} label="Refreshing…" />
                )}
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
                                        {c.caseNo}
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
                                            dot
                                            variant={priorityVariant[c.priority]}
                                        >
                                            {c.priority}
                                        </Badge>
                                    </td>
                                    <td className="px-4 py-3">
                                        <Badge
                                            dot
                                            variant={
                                                caseStatusVariant[c.status]
                                            }
                                        >
                                            {c.status}
                                        </Badge>
                                    </td>
                                    <td className="whitespace-nowrap px-4 py-3">
                                        {c.workOrderId ? (
                                            <span className="inline-flex items-center gap-1">
                                                {c.workOrderNo}
                                            </span>
                                        ) : (
                                            <span className="text-[var(--text-secondary)]">
                                                —
                                            </span>
                                        )}
                                    </td>
                                    <td className="whitespace-nowrap px-4 py-3 text-right">
                                        <CaseActions c={c} compact />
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
