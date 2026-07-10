'use client';

import { useMemo, useState } from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import { LayoutGrid, Search, Table2, Users } from 'lucide-react';

import { Badge, type BadgeVariant } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { DataTable } from '@/components/ui/data-table/data-table';
import { FilterViews } from '@/components/ui/data-table/filter-views';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Spinner } from '@/components/ui/spinner';
import { FadeItem, Stagger } from '@/components/ui/motion';
import { autoGridStyle } from '@/components/ui/auto-grid';
import { cn } from '@/lib/cn';
import { useMounted } from '@/hooks/use-mounted';
import { useTechniciansStore } from '@/store/technicians-store';
import type { SavedView } from '@/store/table-views-store';

import {
    type Technician,
    type TechnicianStatus,
} from '../data/technicians';
import { TechnicianCard } from './technician-card';
import { TechnicianRowActions } from './technician-row-actions';

const statusVariant: Record<TechnicianStatus, BadgeVariant> = {
    Available: 'success',
    'On Job': 'warning',
    'Off Duty': 'neutral',
};

/** Grid-mode views (value = list of statuses). */
const GRID_VIEWS: SavedView[] = [
    { id: 'tech-all', label: 'All', value: [] },
    { id: 'tech-available', label: 'Available', value: ['Available'] },
    { id: 'tech-onjob', label: 'On Job', value: ['On Job'] },
    { id: 'tech-offduty', label: 'Off Duty', value: ['Off Duty'] },
];

/** Table-mode views (value = TanStack ColumnFiltersState on the status column). */
const TABLE_VIEWS: SavedView[] = GRID_VIEWS.map((v) =>
    (v.value as string[]).length === 0
        ? { id: v.id, label: v.label, value: [] }
        : {
              id: v.id,
              label: v.label,
              value: [{ id: 'status', value: v.value }],
          },
);

export function TechniciansView() {
    const mounted = useMounted();
    const items = useTechniciansStore((s) => s.items);
    const loading = useTechniciansStore((s) => s.loading);
    const remove = useTechniciansStore((s) => s.remove);

    const [layout, setLayout] = useState<'grid' | 'table'>('grid');
    const [search, setSearch] = useState('');
    const [statuses, setStatuses] = useState<TechnicianStatus[]>([]);

    const isLoading = !mounted || (loading && items.length === 0);

    // Grid-mode filtering (search + status views).
    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();
        return items.filter((t) => {
            if (statuses.length > 0 && !statuses.includes(t.status)) {
                return false;
            }
            if (!q) return true;
            return [t.name, t.role, t.email, t.region, t.department, ...t.skills]
                .filter(Boolean)
                .some((v) => String(v).toLowerCase().includes(q));
        });
    }, [items, search, statuses]);

    const columns = useMemo<ColumnDef<Technician>[]>(
        () => [
            {
                accessorKey: 'name',
                header: 'Name',
                meta: { filterVariant: 'text', filterLabel: 'Name' },
                cell: ({ row }) => (
                    <div className="min-w-0">
                        <div className="font-medium text-[var(--text-primary)]">
                            {row.original.name}
                        </div>
                        <div className="truncate text-xs text-[var(--text-secondary)]">
                            {row.original.role}
                        </div>
                    </div>
                ),
            },
            {
                accessorKey: 'status',
                header: 'Status',
                meta: {
                    filterVariant: 'enum',
                    filterLabel: 'Status',
                    filterOptions: ['Available', 'On Job', 'Off Duty'],
                    columnLabel: 'Status',
                },
                cell: ({ row }) => (
                    <Badge variant={statusVariant[row.original.status]}>
                        {row.original.status}
                    </Badge>
                ),
            },
            {
                accessorKey: 'department',
                header: 'Department',
                meta: { filterVariant: 'text', filterLabel: 'Department' },
                cell: ({ getValue }) => (
                    <span className="text-[var(--text-secondary)]">
                        {getValue<string>() || '—'}
                    </span>
                ),
            },
            {
                accessorKey: 'region',
                header: 'Region',
                meta: { filterVariant: 'text', filterLabel: 'Region' },
                cell: ({ getValue }) => (
                    <span className="text-[var(--text-secondary)]">
                        {getValue<string>() || '—'}
                    </span>
                ),
            },
            {
                accessorKey: 'rating',
                header: 'Rating',
                cell: ({ getValue }) => getValue<number>().toFixed(1),
            },
            {
                accessorKey: 'activeJobs',
                header: 'Active Jobs',
            },
            {
                id: 'actions',
                header: '',
                enableSorting: false,
                enableHiding: false,
                cell: ({ row }) => (
                    <TechnicianRowActions technician={row.original} />
                ),
            },
        ],
        [],
    );

    const layoutToggle = (
        <div className="inline-flex rounded-lg border border-[var(--border)] p-0.5">
            {(
                [
                    { key: 'grid', icon: LayoutGrid, label: 'Grid' },
                    { key: 'table', icon: Table2, label: 'Table' },
                ] as const
            ).map((opt) => {
                const active = layout === opt.key;
                return (
                    <button
                        key={opt.key}
                        type="button"
                        onClick={() => setLayout(opt.key)}
                        aria-label={`${opt.label} view`}
                        className={cn(
                            'flex h-8 w-8 items-center justify-center rounded-md transition-colors',
                            active
                                ? 'bg-[var(--primary)] text-white'
                                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
                        )}
                    >
                        <opt.icon size={16} />
                    </button>
                );
            })}
        </div>
    );

    return (
        <div className="space-y-4">
            {/* Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-h-8">
                    {layout === 'grid' && (
                        <FilterViews
                            viewsKey="technicians-grid"
                            defaults={GRID_VIEWS}
                            activeValue={statuses}
                            emptyValue={[]}
                            onApply={(v) =>
                                setStatuses(v as TechnicianStatus[])
                            }
                        />
                    )}
                </div>
                <div className="flex items-center gap-2">
                    {layout === 'grid' && (
                        <div className="relative w-full sm:w-64">
                            <Search
                                size={16}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]"
                            />
                            <Input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search technicians..."
                                className="h-9 border-transparent bg-[color-mix(in_srgb,var(--text-secondary)_8%,transparent)] pl-9"
                            />
                        </div>
                    )}
                    {loading && items.length > 0 && (
                        <Spinner size={16} label="Refreshing…" />
                    )}
                    {layoutToggle}
                </div>
            </div>

            {/* Content */}
            {layout === 'table' ? (
                <DataTable
                    columns={columns}
                    data={mounted ? items : []}
                    loading={isLoading}
                    views={TABLE_VIEWS}
                    viewsKey="technicians"
                    searchPlaceholder="Search technicians..."
                    recordLabel="technician"
                    getRowId={(t) => t.id}
                    onDeleteSelected={(rows) =>
                        rows.forEach((r) => remove(r.id))
                    }
                    exportFileName="technicians.csv"
                    exportColumns={[
                        { key: 'name', label: 'Name' },
                        { key: 'role', label: 'Role' },
                        { key: 'status', label: 'Status' },
                        { key: 'department', label: 'Department' },
                        { key: 'region', label: 'Region' },
                        { key: 'rating', label: 'Rating' },
                        { key: 'activeJobs', label: 'Active Jobs' },
                    ]}
                />
            ) : isLoading ? (
                <div style={autoGridStyle(300)}>
                    {Array.from({ length: 6 }).map((_, i) => (
                        <Card key={i}>
                            <Skeleton className="h-40 w-full" />
                        </Card>
                    ))}
                </div>
            ) : filtered.length === 0 ? (
                <Card>
                    <div className="flex flex-col items-center gap-2 py-12 text-center">
                        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--primary)_10%,transparent)] text-[var(--primary)]">
                            <Users size={22} />
                        </span>
                        <p className="text-sm font-medium text-[var(--text-primary)]">
                            {items.length === 0
                                ? 'No technicians yet'
                                : 'No technicians match your filters'}
                        </p>
                        <p className="text-sm text-[var(--text-secondary)]">
                            {items.length === 0
                                ? 'Add your first technician to get started.'
                                : 'Try clearing the search or switching views.'}
                        </p>
                    </div>
                </Card>
            ) : (
                <Stagger style={autoGridStyle(300)}>
                    {filtered.map((technician) => (
                        <FadeItem key={technician.id}>
                            <TechnicianCard technician={technician} />
                        </FadeItem>
                    ))}
                </Stagger>
            )}
        </div>
    );
}
