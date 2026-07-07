'use client';

import { useState } from 'react';
import {
    Briefcase,
    Mail,
    MapPin,
    MoreHorizontal,
    Pencil,
    Star,
    Trash2,
} from 'lucide-react';

import { Card } from '@/components/ui/card';
import { Badge, type BadgeVariant } from '@/components/ui/badge';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/cn';
import { useTechniciansStore } from '@/store/technicians-store';

import type { Technician, TechnicianStatus } from '../data/technicians';
import { TechnicianFormDialog } from './technician-form-dialog';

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
    const [editOpen, setEditOpen] = useState(false);
    const remove = useTechniciansStore((s) => s.remove);

    return (
        <Card hover className="overflow-hidden p-0">
            {/* Header band */}
            <div className="relative flex items-start gap-3 border-b border-[var(--border-subtle)] bg-[color-mix(in_srgb,var(--primary)_5%,var(--surface))] p-5">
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
                    <div className="mt-1.5 flex items-center gap-2">
                        <Badge variant={statusVariant[technician.status]}>
                            {technician.status}
                        </Badge>
                        <span className="flex items-center gap-1 text-xs font-medium text-[var(--text-primary)]">
                            <Star
                                size={13}
                                className="fill-[var(--warning)] text-[var(--warning)]"
                            />
                            {technician.rating.toFixed(1)}
                        </span>
                    </div>
                </div>

                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <button
                            aria-label="Technician actions"
                            className={cn(
                                'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg',
                                'text-[var(--text-secondary)] transition-colors',
                                'hover:bg-[color-mix(in_srgb,var(--text-secondary)_12%,transparent)]',
                                'hover:text-[var(--text-primary)]',
                            )}
                        >
                            <MoreHorizontal size={18} />
                        </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                        <DropdownMenuItem onSelect={() => setEditOpen(true)}>
                            <Pencil size={16} />
                            Edit
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <ConfirmDialog
                            title={`Remove ${technician.name}?`}
                            description="This technician will be removed from the workforce."
                            confirmLabel="Remove"
                            onConfirm={() => remove(technician.id)}
                            trigger={
                                <DropdownMenuItem
                                    onSelect={(e) => e.preventDefault()}
                                    className="text-[var(--danger)] focus:bg-[color-mix(in_srgb,var(--danger)_10%,transparent)] focus:text-[var(--danger)]"
                                >
                                    <Trash2 size={16} />
                                    Remove
                                </DropdownMenuItem>
                            }
                        />
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>

            {/* Body */}
            <div className="space-y-4 p-5">
                <div className="grid grid-cols-2 gap-3 text-sm">
                    <div className="flex items-center gap-2 text-[var(--text-secondary)]">
                        <Briefcase size={14} className="shrink-0" />
                        {technician.activeJobs} active
                    </div>
                    {technician.region && (
                        <div className="flex items-center gap-2 text-[var(--text-secondary)]">
                            <MapPin size={14} className="shrink-0" />
                            <span className="truncate">{technician.region}</span>
                        </div>
                    )}
                    {technician.email && (
                        <div className="col-span-2 flex items-center gap-2 text-[var(--text-secondary)]">
                            <Mail size={14} className="shrink-0" />
                            <span className="truncate">{technician.email}</span>
                        </div>
                    )}
                </div>

                {technician.skills.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                        {technician.skills.map((skill) => (
                            <Badge key={skill} variant="primary">
                                {skill}
                            </Badge>
                        ))}
                    </div>
                )}
            </div>

            <TechnicianFormDialog
                technician={technician}
                open={editOpen}
                onOpenChange={setEditOpen}
            />
        </Card>
    );
}
