'use client';

import { useMemo } from 'react';
import { Plus } from 'lucide-react';
import type { ColumnDef } from '@tanstack/react-table';

import { Badge, type BadgeVariant } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DataTable } from '@/components/ui/data-table';
import { useMounted } from '@/hooks/use-mounted';
import { useAssetsStore } from '@/store/assets-store';
import { useAuthStore } from '@/store/auth-store';
import { useCustomersStore } from '@/store/customers-store';
import { CustomerLink } from '@/features/customers/components/customer-link';

import {
    ASSET_STATUSES,
    ASSET_WARRANTIES,
    type Asset,
    type AssetStatus,
} from '../data/assets';
import { AssetDetailDialog } from './asset-detail-dialog';
import { AssetFormDialog } from './asset-form-dialog';
import { AssetImage } from './asset-image';
import { AssetRowActions } from './asset-row-actions';

const statusVariant: Record<AssetStatus, BadgeVariant> = {
    Operational: 'success',
    Maintenance: 'warning',
    'Out of Service': 'danger',
};

function healthColor(health: number) {
    if (health >= 80) return 'var(--success)';
    if (health >= 50) return 'var(--warning)';
    return 'var(--danger)';
}

export function AssetsTable() {
    const mounted = useMounted();
    const assets = useAssetsStore((s) => s.items);
    const remove = useAssetsStore((s) => s.remove);
    const customers = useCustomersStore((s) => s.items);
    const role = useAuthStore((s) => s.role);
    // Technicians get a read-only view — assets are managed by the office.
    const canManage = role === 'admin' || role === 'manager';

    const columns = useMemo<ColumnDef<Asset>[]>(
        () => [
            {
                accessorKey: 'name',
                header: 'Asset',
                meta: { filterVariant: 'text', filterLabel: 'Asset' },
                cell: ({ row }) => (
                    <AssetDetailDialog
                        asset={row.original}
                        trigger={
                            <button className="flex items-center gap-3 text-left">
                                <AssetImage
                                    asset={row.original}
                                    className="h-10 w-14 shrink-0 rounded-lg shadow-sm"
                                />
                                <span className="block">
                                    <span className="block font-medium text-[var(--text-primary)] transition-colors hover:text-[var(--primary)] hover:underline">
                                        {row.original.name}
                                    </span>
                                    <span className="block text-xs text-[var(--text-secondary)]">
                                        {row.original.category ?? '—'}
                                    </span>
                                </span>
                            </button>
                        }
                    />
                ),
            },
            {
                accessorKey: 'serial',
                header: 'Serial No.',
                meta: { filterVariant: 'text', filterLabel: 'Serial No.' },
                cell: ({ getValue }) => (
                    <span className="text-[var(--text-secondary)]">
                        {getValue<string>()}
                    </span>
                ),
            },
            {
                accessorKey: 'customer',
                header: 'Customer',
                meta: {
                    filterVariant: 'enum',
                    filterLabel: 'Customer',
                    columnLabel: 'Customer',
                },
                cell: ({ row }) => (
                    <CustomerLink name={row.original.customer} />
                ),
            },
            {
                accessorKey: 'health',
                header: 'Health',
                meta: { filterVariant: 'number', filterLabel: 'Health' },
                cell: ({ row }) => (
                    <div className="flex items-center gap-2">
                        <div className="h-2 w-24 rounded-full bg-[var(--background)]">
                            <div
                                className="h-2 rounded-full transition-all"
                                style={{
                                    width: `${row.original.health}%`,
                                    backgroundColor: healthColor(
                                        row.original.health,
                                    ),
                                }}
                            />
                        </div>
                        <span className="text-xs text-[var(--text-secondary)]">
                            {row.original.health}%
                        </span>
                    </div>
                ),
            },
            {
                accessorKey: 'warranty',
                header: 'Warranty',
                meta: {
                    filterVariant: 'enum',
                    filterLabel: 'Warranty',
                    filterOptions: ASSET_WARRANTIES,
                },
                cell: ({ getValue }) => (
                    <span className="text-[var(--text-secondary)]">
                        {getValue<string>()}
                    </span>
                ),
            },
            {
                accessorKey: 'status',
                header: 'Status',
                meta: {
                    filterVariant: 'enum',
                    filterLabel: 'Status',
                    filterOptions: ASSET_STATUSES,
                },
                cell: ({ row }) => (
                    <Badge variant={statusVariant[row.original.status]}>
                        {row.original.status}
                    </Badge>
                ),
            },
            {
                id: 'customerCity',
                accessorFn: (a) =>
                    customers.find((c) => c.name === a.customer)?.city ?? '',
                meta: {
                    filterVariant: 'text',
                    filterLabel: 'Customer City',
                    columnLabel: 'Customer City',
                    relation: true,
                    defaultHidden: true,
                },
            },
            {
                id: 'customerContract',
                accessorFn: (a) =>
                    customers.find((c) => c.name === a.customer)
                        ?.contractType ?? '',
                meta: {
                    filterVariant: 'text',
                    filterLabel: 'Customer Contract',
                    columnLabel: 'Customer Contract',
                    relation: true,
                    defaultHidden: true,
                },
            },
            {
                id: 'locationName',
                accessorFn: (a) => {
                    if (!a.locationId) return '';
                    for (const c of customers) {
                        const loc = c.locations?.find(
                            (l) => String(l.id) === a.locationId,
                        );
                        if (loc) return loc.name;
                    }
                    return '';
                },
                meta: {
                    filterVariant: 'text',
                    filterLabel: 'Location',
                    columnLabel: 'Location',
                    relation: true,
                    defaultHidden: true,
                },
            },
            {
                id: 'deliveryPointName',
                accessorFn: (a) => {
                    if (!a.deliveryPointId) return '';
                    for (const c of customers) {
                        for (const loc of c.locations ?? []) {
                            const dp = loc.deliveryPoints?.find(
                                (d) => String(d.id) === a.deliveryPointId,
                            );
                            if (dp) return dp.name;
                        }
                    }
                    return '';
                },
                meta: {
                    filterVariant: 'text',
                    filterLabel: 'Delivery Point',
                    columnLabel: 'Delivery Point',
                    relation: true,
                    defaultHidden: true,
                },
            },
            ...(canManage
                ? [
                      {
                          id: 'actions',
                          header: '',
                          enableSorting: false,
                          cell: ({ row }) => (
                              <AssetRowActions asset={row.original} />
                          ),
                      } satisfies ColumnDef<Asset>,
                  ]
                : []),
        ],
        [customers, canManage],
    );

    return (
        <DataTable
            columns={columns}
            data={mounted ? assets : []}
            loading={!mounted}
            searchPlaceholder="Search assets..."
            recordLabel="asset"
            getRowId={(a) => a.id}
            onDeleteSelected={
                canManage
                    ? (rows) => rows.forEach((r) => remove(r.id))
                    : undefined
            }
            exportFileName="assets.csv"
            exportColumns={[
                { key: 'name', label: 'Asset' },
                { key: 'category', label: 'Category' },
                { key: 'serial', label: 'Serial' },
                { key: 'customer', label: 'Customer' },
                { key: 'health', label: 'Health' },
                { key: 'warranty', label: 'Warranty' },
                { key: 'status', label: 'Status' },
            ]}
            actions={
                canManage ? (
                    <AssetFormDialog
                        trigger={
                            <Button size="sm">
                                <Plus size={15} />
                                New Asset
                            </Button>
                        }
                    />
                ) : undefined
            }
            emptyMessage="No assets registered yet."
        />
    );
}
