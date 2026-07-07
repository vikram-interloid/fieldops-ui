'use client';

import {
    Award,
    Briefcase,
    Mail,
    MapPin,
    Phone,
    Star,
    Wrench,
} from 'lucide-react';

import { Badge, type BadgeVariant } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useMounted } from '@/hooks/use-mounted';
import { useTechniciansStore } from '@/store/technicians-store';

import type { Technician, TechnicianStatus } from '../data/technicians';

const statusVariant: Record<TechnicianStatus, BadgeVariant> = {
    Available: 'success',
    'On Job': 'warning',
    'Off Duty': 'neutral',
};

function initials(name: string) {
    return name
        .split(' ')
        .map((part) => part[0])
        .slice(0, 2)
        .join('');
}

/** Picks the workforce's top performer: highest rating, then most active jobs. */
function pickFeatured(list: Technician[]): Technician | undefined {
    return [...list].sort(
        (a, b) => b.rating - a.rating || b.activeJobs - a.activeJobs,
    )[0];
}

function Stat({
    icon: Icon,
    label,
    value,
}: {
    icon: typeof Star;
    label: string;
    value: string;
}) {
    return (
        <div className="rounded-xl bg-[color-mix(in_srgb,var(--text-secondary)_6%,transparent)] p-3">
            <div className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
                <Icon size={13} />
                {label}
            </div>
            <div className="mt-1 text-lg font-semibold text-[var(--text-primary)]">
                {value}
            </div>
        </div>
    );
}

export function TechnicianSpotlight() {
    const mounted = useMounted();
    const technicians = useTechniciansStore((s) => s.items);
    const featured = pickFeatured(technicians);

    if (!mounted) {
        return (
            <Card>
                <Skeleton className="h-40 w-full" />
            </Card>
        );
    }

    if (!featured) return null;

    const available = technicians.filter(
        (t) => t.status === 'Available',
    ).length;
    const avgRating =
        technicians.reduce((sum, t) => sum + t.rating, 0) / technicians.length;

    return (
        <Card className="overflow-hidden p-0">
            <div className="flex flex-col gap-6 p-6 lg:flex-row lg:items-center">
                {/* Identity */}
                <div className="flex items-center gap-5">
                    <div className="relative flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl bg-[var(--primary)] text-2xl font-bold text-white">
                        {initials(featured.name)}
                        <span className="absolute -bottom-2 -right-2 flex items-center gap-1 rounded-full bg-[var(--surface)] px-2 py-0.5 text-xs font-semibold text-[var(--warning)] shadow-md ring-1 ring-[var(--border-subtle)]">
                            <Star
                                size={12}
                                className="fill-[var(--warning)] text-[var(--warning)]"
                            />
                            {featured.rating.toFixed(1)}
                        </span>
                    </div>

                    <div className="space-y-1.5">
                        <div className="flex items-center gap-2">
                            <span className="inline-flex items-center gap-1 rounded-full bg-[color-mix(in_srgb,var(--primary)_12%,transparent)] px-2 py-0.5 text-xs font-semibold text-[var(--primary)]">
                                <Award size={12} />
                                Top performer
                            </span>
                            <Badge variant={statusVariant[featured.status]}>
                                {featured.status}
                            </Badge>
                        </div>
                        <h2 className="text-2xl font-bold text-[var(--text-primary)]">
                            {featured.name}
                        </h2>
                        <p className="text-sm text-[var(--text-secondary)]">
                            {featured.role}
                            {featured.department && ` · ${featured.department}`}
                        </p>
                        <div className="flex flex-wrap gap-3 pt-1 text-xs text-[var(--text-secondary)]">
                            {featured.email && (
                                <span className="flex items-center gap-1">
                                    <Mail size={13} />
                                    {featured.email}
                                </span>
                            )}
                            {featured.phone && (
                                <span className="flex items-center gap-1">
                                    <Phone size={13} />
                                    {featured.phone}
                                </span>
                            )}
                            {featured.region && (
                                <span className="flex items-center gap-1">
                                    <MapPin size={13} />
                                    {featured.region}
                                </span>
                            )}
                        </div>
                        <div className="flex flex-wrap gap-1.5 pt-1">
                            {featured.skills.map((skill) => (
                                <Badge key={skill} variant="primary">
                                    {skill}
                                </Badge>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Stats */}
                <div className="grid flex-1 grid-cols-2 gap-3 sm:grid-cols-4 lg:max-w-lg lg:grid-cols-2 xl:grid-cols-4">
                    <Stat
                        icon={Briefcase}
                        label="Active jobs"
                        value={String(featured.activeJobs)}
                    />
                    <Stat
                        icon={Wrench}
                        label="Workforce"
                        value={String(technicians.length)}
                    />
                    <Stat
                        icon={Star}
                        label="Team avg"
                        value={avgRating.toFixed(1)}
                    />
                    <Stat
                        icon={Award}
                        label="Available"
                        value={String(available)}
                    />
                </div>
            </div>
        </Card>
    );
}
