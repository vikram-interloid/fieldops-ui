'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { Plus } from 'lucide-react';
import type { ColumnDef } from '@tanstack/react-table';

import { Badge, type BadgeVariant } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DataTable } from '@/components/ui/data-table';
import { useMounted } from '@/hooks/use-mounted';
import { useAssetsStore } from '@/store/assets-store';
import { useCustomersStore } from '@/store/customers-store';
import { useWorkOrdersStore } from '@/store/work-orders-store';

import {
    CONTRACT_TYPES,
    CUSTOMER_STATUSES,
    type ContractType,
    type Customer,
    type CustomerStatus,
} from '../data/customers';
import { CustomerFormDialog } from './customer-form-dialog';
import { CustomerRowActions } from './customer-row-actions';

const statusVariant: Record<CustomerStatus, BadgeVariant> = {
    Active: 'success',
    Prospect: 'primary',
    Inactive: 'neutral',
};

const contractVariant: Record<ContractType, BadgeVariant> = {
    Standard: 'neutral',
    Premium: 'warning',
    Enterprise: 'primary',
};

export function CustomersTable() {
    const mounted = useMounted();
    const customers = useCustomersStore((s) => s.items);
    const remove = useCustomersStore((s) => s.remove);
    const workOrders = useWorkOrdersStore((s) => s.items);
    const assets = useAssetsStore((s) => s.items);

    const columns = useMemo<ColumnDef<Customer>[]>(
        () => [
            {
                accessorKey: 'name',
                header: 'Company',
                meta: { filterVariant: 'text', filterLabel: 'Company' },
                cell: ({ row }) => (
                    <div>
                        <Link
                            href={`/customers/detail?id=${row.original.id}`}
                            className="font-medium text-[var(--text-primary)] transition-colors hover:text-[var(--primary)] hover:underline"
                        >
                            {row.original.name}
                        </Link>
                        {row.original.city && (
                            <div className="text-xs text-[var(--text-secondary)]">
                                {row.original.city}
                            </div>
                        )}
                    </div>
                ),
            },
            {
                accessorKey: 'contactName',
                header: 'Contact',
                meta: { filterVariant: 'text', filterLabel: 'Contact' },
                cell: ({ row }) => (
                    <div>
                        <div className="text-[var(--text-primary)]">
                            {row.original.contactName}
                        </div>
                        <div className="text-xs text-[var(--text-secondary)]">
                            {row.original.email}
                        </div>
                    </div>
                ),
            },
            {
                accessorKey: 'industry',
                header: 'Industry',
                meta: { filterVariant: 'enum', filterLabel: 'Industry' },
                cell: ({ getValue }) => (
                    <span className="text-[var(--text-secondary)]">
                        {getValue<string>()}
                    </span>
                ),
            },
            {
                accessorKey: 'contractType',
                header: 'Contract',
                meta: {
                    filterVariant: 'enum',
                    filterLabel: 'Contract',
                    filterOptions: CONTRACT_TYPES,
                },
                cell: ({ row }) => (
                    <Badge dot variant={contractVariant[row.original.contractType]}>
                        {row.original.contractType}
                    </Badge>
                ),
            },
            {
                id: 'openOrders',
                header: 'Open Orders',
                meta: { filterVariant: 'number', filterLabel: 'Open Orders' },
                accessorFn: (c) =>
                    workOrders.filter(
                        (wo) =>
                            wo.customer === c.name && wo.status !== 'Completed',
                    ).length,
                cell: ({ getValue }) => (
                    <span className="text-[var(--text-primary)]">
                        {getValue<number>()}
                    </span>
                ),
            },
            {
                accessorKey: 'status',
                header: 'Status',
                meta: {
                    filterVariant: 'enum',
                    filterLabel: 'Status',
                    filterOptions: CUSTOMER_STATUSES,
                },
                cell: ({ row }) => (
                    <Badge dot variant={statusVariant[row.original.status]}>
                        {row.original.status}
                    </Badge>
                ),
            },
            {
                id: 'locationsCount',
                accessorFn: (c) => c.locations?.length ?? 0,
                meta: {
                    filterVariant: 'number',
                    filterLabel: 'Locations',
                    columnLabel: 'Locations',
                    relation: true,
                    defaultHidden: true,
                },
            },
            {
                id: 'deliveryPointsCount',
                accessorFn: (c) =>
                    (c.locations ?? []).reduce(
                        (sum, l) => sum + (l.deliveryPoints?.length ?? 0),
                        0,
                    ),
                meta: {
                    filterVariant: 'number',
                    filterLabel: 'Delivery Points',
                    columnLabel: 'Delivery Points',
                    relation: true,
                    defaultHidden: true,
                },
            },
            {
                id: 'assetsCount',
                accessorFn: (c) =>
                    assets.filter((a) => a.customer === c.name).length,
                meta: {
                    filterVariant: 'number',
                    filterLabel: 'Assets',
                    columnLabel: 'Assets',
                    relation: true,
                    defaultHidden: true,
                },
            },
            {
                id: 'actions',
                header: '',
                enableSorting: false,
                cell: ({ row }) => <CustomerRowActions customer={row.original} />,
            },
        ],
        [workOrders, assets],
    );

    return (
        <DataTable
            columns={columns}
            data={mounted ? customers : []}
            loading={!mounted}
            searchPlaceholder="Search customers..."
            recordLabel="customer"
            getRowId={(c) => c.id}
            onDeleteSelected={(rows) => rows.forEach((r) => remove(r.id))}
            exportFileName="customers.csv"
            exportColumns={[
                { key: 'name', label: 'Company' },
                { key: 'contactName', label: 'Contact' },
                { key: 'email', label: 'Email' },
                { key: 'phone', label: 'Phone' },
                { key: 'industry', label: 'Industry' },
                { key: 'contractType', label: 'Contract' },
                { key: 'status', label: 'Status' },
            ]}
            actions={
                <CustomerFormDialog
                    trigger={
                        <Button 
                        size="sm"
                        leftIcon={<Plus size={15} />}
                        >
                            
                            New Customer
                        </Button>
                    }
                />
            }
            emptyMessage="No customers found."
        />
    );
}
