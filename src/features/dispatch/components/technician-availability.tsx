'use client';

import { useState } from 'react';
import { ChevronDown, PanelRightClose, Star } from 'lucide-react';

import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/cn';
import { useMounted } from '@/hooks/use-mounted';
import { useTechniciansStore } from '@/store/technicians-store';

import type {
    Technician,
    TechnicianStatus,
} from '@/features/technicians/data/technicians';

/** Chat-style presence groups, ordered from most to least dispatchable. */
const GROUPS: {
    status: TechnicianStatus;
    label: string;
    note: string;
    color: string;
    defaultOpen: boolean;
}[] = [
    {
        status: 'Available',
        label: 'Available',
        note: 'Ready for dispatch',
        color: 'var(--success)',
        defaultOpen: true,
    },
    {
        status: 'On Job',
        label: 'On a job',
        note: 'Free in a bit',
        color: 'var(--warning)',
        defaultOpen: true,
    },
    {
        status: 'Off Duty',
        label: 'Offline',
        note: 'Off duty',
        color: 'var(--text-secondary)',
        defaultOpen: false,
    },
];

function initials(name: string) {
    return name
        .split(' ')
        .map((part) => part[0])
        .slice(0, 2)
        .join('');
}

function TechRow({
    tech,
    color,
    rank,
}: {
    tech: Technician;
    color: string;
    rank?: number;
}) {
    return (
        <div className="flex items-center gap-3 rounded-lg px-2 py-1.5 transition-colors hover:bg-[color-mix(in_srgb,var(--primary)_6%,transparent)]">
            <div className="relative shrink-0">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--primary)_14%,transparent)] text-xs font-semibold text-[var(--primary)]">
                    {initials(tech.name)}
                </div>
                <span
                    className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full ring-2 ring-[var(--surface)]"
                    style={{ backgroundColor: color }}
                />
            </div>

            <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                    {rank != null && (
                        <span className="text-xs font-semibold text-[var(--text-secondary)]">
                            #{rank}
                        </span>
                    )}
                    <span className="truncate text-sm font-medium text-[var(--text-primary)]">
                        {tech.name}
                    </span>
                </div>
                <div className="truncate text-xs text-[var(--text-secondary)]">
                    {tech.role}
                    {tech.activeJobs > 0 && ` · ${tech.activeJobs} active`}
                </div>
            </div>

            <span className="flex shrink-0 items-center gap-1 text-xs font-medium text-[var(--text-primary)]">
                <Star
                    size={13}
                    className="fill-[var(--warning)] text-[var(--warning)]"
                />
                {tech.rating.toFixed(1)}
            </span>
        </div>
    );
}

function PresenceGroup({
    label,
    note,
    color,
    members,
    defaultOpen,
    ranked,
}: {
    label: string;
    note: string;
    color: string;
    members: Technician[];
    defaultOpen: boolean;
    ranked: boolean;
}) {
    const [open, setOpen] = useState(defaultOpen);

    return (
        <div className="rounded-xl border border-[var(--border-subtle)]">
            <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                className="flex w-full items-center gap-2 px-3 py-2.5 text-left"
            >
                <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: color }}
                />
                <span className="text-sm font-semibold text-[var(--text-primary)]">
                    {label}
                </span>
                <span className="rounded-full bg-[color-mix(in_srgb,var(--text-secondary)_12%,transparent)] px-1.5 text-xs font-medium text-[var(--text-secondary)]">
                    {members.length}
                </span>
                <span className="ml-auto flex items-center gap-2">
                    <span className="hidden text-xs text-[var(--text-secondary)] sm:inline">
                        {note}
                    </span>
                    <ChevronDown
                        size={16}
                        className={cn(
                            'text-[var(--text-secondary)] transition-transform',
                            open && 'rotate-180',
                        )}
                    />
                </span>
            </button>

            {open && members.length > 0 && (
                <div className="space-y-0.5 px-1.5 pb-2">
                    {members.map((tech, i) => (
                        <TechRow
                            key={tech.id}
                            tech={tech}
                            color={color}
                            rank={ranked ? i + 1 : undefined}
                        />
                    ))}
                </div>
            )}
            {open && members.length === 0 && (
                <p className="px-3 pb-3 text-xs text-[var(--text-secondary)]">
                    Nobody here right now.
                </p>
            )}
        </div>
    );
}

export function TechnicianAvailability({
    onCollapse,
}: {
    onCollapse?: () => void;
}) {
    const mounted = useMounted();
    const technicians = useTechniciansStore((s) => s.items);

    return (
        <Card className="flex h-full flex-col overflow-hidden">
            <div className="flex flex-1 flex-col space-y-4 overflow-hidden">
                <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-[var(--text-primary)]">
                        Technician Availability
                    </h3>
                    {onCollapse && (
                        <button
                            type="button"
                            onClick={onCollapse}
                            aria-label="Collapse availability"
                            className="flex h-7 w-7 items-center justify-center rounded-lg text-[var(--text-secondary)] transition-colors hover:bg-[color-mix(in_srgb,var(--text-secondary)_12%,transparent)] hover:text-[var(--text-primary)]"
                        >
                            <PanelRightClose size={16} />
                        </button>
                    )}
                </div>

                {!mounted ? (
                    <div className="space-y-3">
                        {Array.from({ length: 3 }).map((_, i) => (
                            <Skeleton key={i} className="h-12 w-full" />
                        ))}
                    </div>
                ) : (
                    <div className="flex-1 space-y-2.5 overflow-y-auto pr-1">
                        {GROUPS.map((group) => {
                            const members = technicians
                                .filter((t) => t.status === group.status)
                                .sort((a, b) => b.rating - a.rating);
                            return (
                                <PresenceGroup
                                    key={group.status}
                                    label={group.label}
                                    note={group.note}
                                    color={group.color}
                                    members={members}
                                    defaultOpen={group.defaultOpen}
                                    ranked={group.status === 'Available'}
                                />
                            );
                        })}
                    </div>
                )}
            </div>
        </Card>
    );
}
