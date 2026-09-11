'use client';

import { Plus } from 'lucide-react';
import type { ColumnDef } from '@tanstack/react-table';

import { Badge, type BadgeVariant } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DataTable } from '@/components/ui/data-table';
import { useMounted } from '@/hooks/use-mounted';
import { useAuthStore } from '@/store/auth-store';
import { useInventoryStore } from '@/store/inventory-store';

import {
    PART_CATEGORIES,
    type Part,
    type StockStatus,
    stockStatus,
} from '../data/inventory';
import { PartFormDialog } from './part-form-dialog';
import { PartRowActions } from './part-row-actions';

const STOCK_STATUSES: StockStatus[] = [
    'In Stock',
    'Low Stock',
    'Out of Stock',
];

const stockVariant: Record<StockStatus, BadgeVariant> = {
    'In Stock': 'success',
    'Low Stock': 'warning',
    'Out of Stock': 'danger',
};

const columns: ColumnDef<Part>[] = [
    {
        accessorKey: 'name',
        header: 'Part',
        meta: {
            filterVariant: 'text',
            filterLabel: 'Part',
            columnLabel: 'Part',
        },
        cell: ({ getValue }) => (
            <span className="font-medium text-[var(--text-primary)]">
                {getValue<string>()}
            </span>
        ),
    },
    {
        accessorKey: 'sku',
        header: 'SKU',
        meta: {
            filterVariant: 'text',
            filterLabel: 'SKU',
            columnLabel: 'SKU',
        },
        cell: ({ getValue }) => (
            <span className="text-[var(--text-secondary)]">
                {getValue<string>()}
            </span>
        ),
    },
    {
        accessorKey: 'category',
        header: 'Category',
        meta: {
            filterVariant: 'enum',
            filterLabel: 'Category',
            columnLabel: 'Category',
            filterOptions: PART_CATEGORIES,
        },
        cell: ({ getValue }) => (
            <span className="text-[var(--text-secondary)]">
                {getValue<string>()}
            </span>
        ),
    },
    {
        accessorKey: 'location',
        header: 'Location',
        meta: {
            filterVariant: 'text',
            filterLabel: 'Location',
            columnLabel: 'Location',
        },
        cell: ({ getValue }) => (
            <span className="text-[var(--text-secondary)]">
                {getValue<string>()}
            </span>
        ),
    },
    {
        accessorKey: 'quantity',
        header: 'Qty',
        meta: {
            filterVariant: 'number',
            filterLabel: 'Quantity',
            columnLabel: 'Quantity',
        },
    },
    {
        accessorKey: 'unitPrice',
        header: 'Unit Price',
        meta: {
            filterVariant: 'number',
            filterLabel: 'Unit Price',
            columnLabel: 'Unit Price',
        },
        cell: ({ getValue }) => (
            <span className="text-[var(--text-secondary)]">
                ${getValue<number>().toFixed(2)}
            </span>
        ),
    },
    {
        id: 'stock',
        header: 'Stock',
        accessorFn: (p) => stockStatus(p),
        meta: {
            filterVariant: 'enum',
            filterLabel: 'Stock',
            columnLabel: 'Stock',
            filterOptions: STOCK_STATUSES,
        },
        cell: ({ getValue }) => {
            const status = getValue<StockStatus>();
            return <Badge dot variant={stockVariant[status]}>{status}</Badge>;
        },
    },
];

const actionsColumn: ColumnDef<Part> = {
    id: 'actions',
    header: '',
    enableSorting: false,
    cell: ({ row }) => <PartRowActions part={row.original} />,
};

export function InventoryTable() {
    const mounted = useMounted();
    const items = useInventoryStore((s) => s.items);
    const remove = useInventoryStore((s) => s.remove);
    const role = useAuthStore((s) => s.role);
    // Technicians consult stock read-only; the office manages it.
    const canManage = role === 'admin' || role === 'manager';

    return (
        <DataTable
            columns={canManage ? [...columns, actionsColumn] : columns}
            data={mounted ? items : []}
            loading={!mounted}
            searchPlaceholder="Search parts..."
            recordLabel="part"
            getRowId={(p) => p.id}
            onDeleteSelected={
                canManage
                    ? (rows) => rows.forEach((r) => remove(r.id))
                    : undefined
            }
            exportFileName="inventory.csv"
            exportColumns={[
                { key: 'name', label: 'Part' },
                { key: 'sku', label: 'SKU' },
                { key: 'category', label: 'Category' },
                { key: 'location', label: 'Location' },
                { key: 'quantity', label: 'Quantity' },
                { key: 'reorderLevel', label: 'Reorder Level' },
                { key: 'unitPrice', label: 'Unit Price' },
            ]}
            actions={
                canManage ? (
                    <PartFormDialog
                        trigger={
                            <Button size="sm">
                                <Plus size={15} />
                                New Part
                            </Button>
                        }
                    />
                ) : undefined
            }
            emptyMessage="No parts found."
        />
    );
}
