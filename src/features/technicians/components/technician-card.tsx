'use client';

import {
    Briefcase,
    Building2,
    Mail,
    MapPin,
    Phone,
    Star,
} from 'lucide-react';

import { Card } from '@/components/ui/card';
import { Badge, type BadgeVariant } from '@/components/ui/badge';

import type { Technician, TechnicianStatus } from '../data/technicians';
import { TechnicianRowActions } from './technician-row-actions';

const statusVariant: Record<TechnicianStatus, BadgeVariant> = {
    Available: 'success',
    'On Job': 'warning',
    'Off Duty': 'neutral',
};

const statusDot: Record<TechnicianStatus, string> = {
    Available: 'var(--success)',
    'On Job': 'var(--warning)',
    'Off Duty': 'var(--text-secondary)',
};

function initials(name: string) {
    return name
        .split(' ')
        .map((part) => part[0])
        .slice(0, 2)
        .join('');
}

export function TechnicianCard({ technician }: { technician: Technician }) {
    return (
        <Card hover className="flex h-full flex-col overflow-hidden p-0">
            {/* Header band */}
            <div className="flex items-start gap-3 border-b border-[var(--border-subtle)] bg-[color-mix(in_srgb,var(--primary)_5%,var(--surface))] p-5">
                <div className="relative shrink-0">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--primary)] text-base font-semibold text-white">
                        {initials(technician.name)}
                    </div>
                    <span
                        className="absolute -bottom-1 -right-1 h-4 w-4 rounded-full ring-2 ring-[var(--surface)]"
                        style={{ backgroundColor: statusDot[technician.status] }}
                    />
                </div>

                <div className="min-w-0 flex-1">
                    <div className="truncate font-semibold text-[var(--text-primary)]">
                        {technician.name}
                    </div>
                    <div className="truncate text-sm text-[var(--text-secondary)]">
                        {technician.role}
                    </div>
                    <div className="mt-1.5">
                        <Badge variant={statusVariant[technician.status]}>
                            {technician.status}
                        </Badge>
                    </div>
                </div>

                <TechnicianRowActions technician={technician} />
            </div>

            {/* Stat strip */}
            <div className="grid grid-cols-3 divide-x divide-[var(--border-subtle)] border-b border-[var(--border-subtle)]">
                <div className="px-3 py-3 text-center">
                    <div className="flex items-center justify-center gap-1 text-base font-semibold text-[var(--text-primary)]">
                        <Star
                            size={14}
                            className="fill-[var(--warning)] text-[var(--warning)]"
                        />
                        {technician.rating.toFixed(1)}
                    </div>
                    <div className="text-[11px] text-[var(--text-secondary)]">
                        Rating
                    </div>
                </div>
                <div className="px-3 py-3 text-center">
                    <div className="text-base font-semibold text-[var(--text-primary)]">
                        {technician.activeJobs}
                    </div>
                    <div className="text-[11px] text-[var(--text-secondary)]">
                        Active jobs
                    </div>
                </div>
                <div className="px-3 py-3 text-center">
                    <div className="truncate text-base font-semibold text-[var(--text-primary)]">
                        {technician.department ?? '—'}
                    </div>
                    <div className="text-[11px] text-[var(--text-secondary)]">
                        Dept.
                    </div>
                </div>
            </div>

            {/* Body */}
            <div className="flex flex-1 flex-col gap-4 p-5">
                <div className="grid gap-2 text-sm">
                    {technician.region && (
                        <div className="flex items-center gap-2 text-[var(--text-secondary)]">
                            <MapPin size={14} className="shrink-0" />
                            <span className="truncate">{technician.region}</span>
                        </div>
                    )}
                    {technician.department && (
                        <div className="flex items-center gap-2 text-[var(--text-secondary)]">
                            <Building2 size={14} className="shrink-0" />
                            <span className="truncate">
                                {technician.department}
                            </span>
                        </div>
                    )}
                    {technician.email && (
                        <div className="flex items-center gap-2 text-[var(--text-secondary)]">
                            <Mail size={14} className="shrink-0" />
                            <span className="truncate">{technician.email}</span>
                        </div>
                    )}
                    {technician.phone && (
                        <div className="flex items-center gap-2 text-[var(--text-secondary)]">
                            <Phone size={14} className="shrink-0" />
                            <span className="truncate">{technician.phone}</span>
                        </div>
                    )}
                    {!technician.region &&
                        !technician.email &&
                        !technician.phone && (
                            <div className="flex items-center gap-2 text-[var(--text-secondary)]">
                                <Briefcase size={14} className="shrink-0" />
                                {technician.activeJobs} active jobs
                            </div>
                        )}
                </div>

                {technician.skills.length > 0 && (
                    <div className="mt-auto flex flex-wrap gap-1.5">
                        {technician.skills.map((skill) => (
                            <Badge key={skill} variant="primary">
                                {skill}
                            </Badge>
                        ))}
                    </div>
                )}
            </div>
        </Card>
    );
}
