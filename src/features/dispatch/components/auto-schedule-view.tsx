'use client';

import { useEffect, useMemo, useState } from 'react';
import {
    CalendarClock,
    Check,
    ChevronDown,
    Sparkles,
    TriangleAlert,
    Wand2,
} from 'lucide-react';

import { Card } from '@/components/ui/card';
import { Badge, type BadgeVariant } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/cn';
import { useWorkOrdersStore } from '@/store/work-orders-store';
import { useTechniciansStore } from '@/store/technicians-store';
import { priorityVariant } from '@/features/work-orders/lib/badges';

import {
    analyzeBacklog,
    type Candidate,
    type ScheduleRecommendation,
    type SlaRiskTier,
} from '../lib/scheduling';

const slaVariant: Record<SlaRiskTier, BadgeVariant> = {
    breached: 'danger',
    critical: 'danger',
    atRisk: 'warning',
    onTrack: 'success',
    none: 'neutral',
};

const slaLabel: Record<SlaRiskTier, string> = {
    breached: 'Breached',
    critical: 'Critical',
    atRisk: 'At risk',
    onTrack: 'On track',
    none: 'No SLA',
};

function scoreTone(score: number): string {
    if (score >= 75) return 'text-[var(--success)]';
    if (score >= 50) return 'text-[var(--warning)]';
    return 'text-[var(--danger)]';
}

function CandidateBreakdown({ candidate }: { candidate: Candidate }) {
    return (
        <div className="mt-3 space-y-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-secondary)] p-3">
            {candidate.factors.map((f) => (
                <div key={f.key} className="flex items-center gap-3 text-xs">
                    <span className="w-20 shrink-0 text-[var(--text-secondary)]">
                        {f.label}
                    </span>
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[color-mix(in_srgb,var(--text-secondary)_15%,transparent)]">
                        <div
                            className="h-full rounded-full bg-[var(--primary)]"
                            style={{ width: `${Math.round(f.ratio * 100)}%` }}
                        />
                    </div>
                    <span className="w-28 shrink-0 text-right text-[var(--text-secondary)]">
                        {f.detail}
                    </span>
                    <span className="w-10 shrink-0 text-right font-medium text-[var(--text-primary)]">
                        {f.points}/{f.max}
                    </span>
                </div>
            ))}
        </div>
    );
}

function RecommendationCard({
    rec,
    onAssign,
}: {
    rec: ScheduleRecommendation;
    onAssign: (orderId: string, technician: string) => void;
}) {
    const [expanded, setExpanded] = useState(false);
    const [chosenId, setChosenId] = useState<string | null>(null);

    const { order, sla, best, slot, candidates } = rec;
    const chosen =
        candidates.find((c) => c.technician.id === chosenId) ?? best ?? null;

    return (
        <Card className="p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                    <div className="flex items-center gap-2">
                        <span className="font-semibold text-[var(--text-primary)]">
                            {order.workOrderNo}
                        </span>
                        <Badge variant={priorityVariant[order.priority]}>
                            {order.priority}
                        </Badge>
                        <Badge variant={slaVariant[sla.tier]}>
                            {slaLabel[sla.tier]} · {sla.label}
                        </Badge>
                    </div>
                    <p className="mt-1 truncate text-sm text-[var(--text-secondary)]">
                        {order.customer}
                        {order.serviceType && ` · ${order.serviceType}`}
                        {rec.unassigned && (
                            <span className="text-[var(--danger)]">
                                {' '}
                                · Unassigned
                            </span>
                        )}
                    </p>
                </div>

                {chosen ? (
                    <div className="text-right">
                        <div
                            className={cn(
                                'text-2xl font-bold leading-none',
                                scoreTone(chosen.score),
                            )}
                        >
                            {chosen.score}
                        </div>
                        <div className="text-[10px] uppercase tracking-wide text-[var(--text-secondary)]">
                            fit score
                        </div>
                    </div>
                ) : null}
            </div>

            {chosen ? (
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[var(--surface-secondary)] p-3">
                    <div className="min-w-0">
                        <div className="flex items-center gap-2 font-medium text-[var(--text-primary)]">
                            <Sparkles
                                size={15}
                                className="text-[var(--primary)]"
                            />
                            {chosen.technician.name}
                            <span className="text-xs font-normal text-[var(--text-secondary)]">
                                {chosen.technician.role}
                            </span>
                        </div>
                        {slot && chosen.technician.id === best?.technician.id && (
                            <p className="mt-1 flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
                                <CalendarClock size={13} />
                                {slot.label}
                            </p>
                        )}
                        {chosen.blockers.length > 0 && (
                            <p className="mt-1 flex items-center gap-1.5 text-xs text-[var(--warning)]">
                                <TriangleAlert size={13} />
                                {chosen.blockers.join(', ')}
                            </p>
                        )}
                    </div>
                    <div className="flex items-center gap-2">
                        <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => setExpanded((v) => !v)}
                            rightIcon={
                                <ChevronDown
                                    size={14}
                                    className={cn(
                                        'transition-transform',
                                        expanded && 'rotate-180',
                                    )}
                                />
                            }
                        >
                            Why
                        </Button>
                        <Button
                            size="sm"
                            leftIcon={<Check size={14} />}
                            onClick={() =>
                                onAssign(order.id, chosen.technician.name)
                            }
                        >
                            Assign
                        </Button>
                    </div>
                </div>
            ) : (
                <p className="mt-3 rounded-xl bg-[color-mix(in_srgb,var(--danger)_8%,transparent)] px-3 py-2 text-sm text-[var(--danger)]">
                    No eligible technician — everyone is off duty or at capacity.
                </p>
            )}

            {expanded && chosen && <CandidateBreakdown candidate={chosen} />}

            {/* Alternative candidates */}
            {candidates.length > 1 && (
                <div className="mt-3 flex flex-wrap gap-2">
                    {candidates.map((c) => {
                        const active = c.technician.id === chosen?.technician.id;
                        return (
                            <button
                                key={c.technician.id}
                                type="button"
                                onClick={() => setChosenId(c.technician.id)}
                                className={cn(
                                    'flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs transition-colors',
                                    active
                                        ? 'border-[var(--primary)] bg-[color-mix(in_srgb,var(--primary)_10%,transparent)] text-[var(--primary)]'
                                        : 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
                                    !c.eligible && 'opacity-60',
                                )}
                            >
                                <span className="font-medium">
                                    {c.technician.name}
                                </span>
                                <span className={scoreTone(c.score)}>
                                    {c.score}
                                </span>
                            </button>
                        );
                    })}
                </div>
            )}
        </Card>
    );
}

export function AutoScheduleView() {
    const items = useWorkOrdersStore((s) => s.items);
    const assign = useWorkOrdersStore((s) => s.assign);
    const technicians = useTechniciansStore((s) => s.items);

    // Reference clock captured once, after mount, so results stay stable across
    // re-renders and never diverge between server and client markup. Reading
    // Date.now() during render is impure, so it lives in an effect.
    const [now, setNow] = useState(0);
    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- one-shot clock capture after mount
        setNow(Date.now());
    }, []);

    const analysis = useMemo(
        () => analyzeBacklog(items, technicians, now),
        [items, technicians, now],
    );

    const applyAll = () => {
        for (const rec of analysis.recommendations) {
            if (rec.unassigned && rec.best) {
                void assign(rec.order.id, rec.best.technician.name);
            }
        }
    };

    // now === 0 until the mount effect sets the clock — show a skeleton until
    // then (also avoids a hydration mismatch from reading persisted stores).
    if (now === 0) {
        return (
            <div className="space-y-3">
                {Array.from({ length: 4 }).map((_, i) => (
                    <Card key={i} className="p-4">
                        <Skeleton className="h-20 w-full" />
                    </Card>
                ))}
            </div>
        );
    }

    const { recommendations, counts } = analysis;

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-4">
                <div className="flex flex-wrap items-center gap-4 text-sm">
                    <span className="flex items-center gap-2 font-semibold text-[var(--text-primary)]">
                        <Wand2 size={16} className="text-[var(--primary)]" />
                        {counts.total} to schedule
                    </span>
                    {counts.breached > 0 && (
                        <Badge variant="danger">
                            {counts.breached} breached
                        </Badge>
                    )}
                    {counts.critical > 0 && (
                        <Badge variant="danger">
                            {counts.critical} critical
                        </Badge>
                    )}
                    {counts.atRisk > 0 && (
                        <Badge variant="warning">{counts.atRisk} at risk</Badge>
                    )}
                    {counts.unassigned > 0 && (
                        <Badge variant="neutral">
                            {counts.unassigned} unassigned
                        </Badge>
                    )}
                </div>
                <Button
                    size="sm"
                    leftIcon={<Sparkles size={15} />}
                    onClick={applyAll}
                    disabled={counts.unassigned === 0}
                >
                    Auto-assign unassigned ({counts.unassigned})
                </Button>
            </div>

            {recommendations.length === 0 ? (
                <Card className="p-10 text-center">
                    <p className="text-sm font-medium text-[var(--text-primary)]">
                        Everything is scheduled.
                    </p>
                    <p className="mt-1 text-sm text-[var(--text-secondary)]">
                        No open, overdue, or unassigned work orders need
                        dispatch attention.
                    </p>
                </Card>
            ) : (
                <div className="space-y-3">
                    {recommendations.map((rec) => (
                        <RecommendationCard
                            key={rec.order.id}
                            rec={rec}
                            onAssign={(orderId, tech) =>
                                void assign(orderId, tech)
                            }
                        />
                    ))}
                </div>
            )}
        </div>
    );
}
