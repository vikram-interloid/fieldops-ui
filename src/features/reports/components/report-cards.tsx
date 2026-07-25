'use client';

import Link from 'next/link';
import {
    BarChart3,
    Boxes,
    ClipboardList,
    Download,
    LineChart,
    Users,
    Building2,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

import { autoGridStyle } from '@/components/ui/auto-grid';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { exportToCsv } from '@/lib/export-csv';
import { stockStatus } from '@/features/inventory/data/inventory';
import { useCustomersStore } from '@/store/customers-store';
import { useInventoryStore } from '@/store/inventory-store';
import { useTechniciansStore } from '@/store/technicians-store';
import { useWorkOrdersStore } from '@/store/work-orders-store';

type ReportDef = {
    icon: LucideIcon;
    title: string;
    description: string;
    onExport?: () => void;
    href?: string;
};

export function ReportCards() {
    const workOrders = useWorkOrdersStore((s) => s.items);
    const customers = useCustomersStore((s) => s.items);
    const technicians = useTechniciansStore((s) => s.items);
    const parts = useInventoryStore((s) => s.items);

    const reports: ReportDef[] = [
        {
            icon: ClipboardList,
            title: 'Work Orders Report',
            description: 'All work orders with status, priority, and SLA dates.',
            onExport: () =>
                exportToCsv('work-orders.csv', workOrders, [
                    { key: 'id', label: 'ID' },
                    { key: 'customer', label: 'Customer' },
                    { key: 'serviceType', label: 'Service Type' },
                    { key: 'priority', label: 'Priority' },
                    { key: 'status', label: 'Status' },
                    { key: 'technician', label: 'Technician' },
                    { key: 'due', label: 'SLA Due' },
                ]),
        },
        {
            icon: Building2,
            title: 'Customers Report',
            description: 'Customer accounts, contracts, and contact details.',
            onExport: () =>
                exportToCsv('customers.csv', customers, [
                    { key: 'name', label: 'Company' },
                    { key: 'contactName', label: 'Contact' },
                    { key: 'email', label: 'Email' },
                    { key: 'industry', label: 'Industry' },
                    { key: 'contractType', label: 'Contract' },
                    { key: 'status', label: 'Status' },
                ]),
        },
        {
            icon: Users,
            title: 'Technician Performance',
            description: 'Workforce roster with ratings and active jobs.',
            onExport: () =>
                exportToCsv(
                    'technicians.csv',
                    technicians.map((t) => ({
                        ...t,
                        skills: t.skills.join('; '),
                    })),
                    [
                        { key: 'name', label: 'Name' },
                        { key: 'role', label: 'Role' },
                        { key: 'department', label: 'Department' },
                        { key: 'status', label: 'Status' },
                        { key: 'activeJobs', label: 'Active Jobs' },
                        { key: 'rating', label: 'Rating' },
                        { key: 'skills', label: 'Skills' },
                    ],
                ),
        },
        {
            icon: Boxes,
            title: 'Inventory Report',
            description: 'Parts, stock levels, and reorder status.',
            onExport: () =>
                exportToCsv(
                    'inventory.csv',
                    parts.map((p) => ({ ...p, stock: stockStatus(p) })),
                    [
                        { key: 'name', label: 'Part' },
                        { key: 'sku', label: 'SKU' },
                        { key: 'category', label: 'Category' },
                        { key: 'quantity', label: 'Quantity' },
                        { key: 'reorderLevel', label: 'Reorder Level' },
                        { key: 'stock', label: 'Stock Status' },
                    ],
                ),
        },
        {
            icon: LineChart,
            title: 'SLA Compliance',
            description: 'Monthly SLA performance trend and breaches.',
            href: '/analytics',
        },
        {
            icon: BarChart3,
            title: 'Revenue Analytics',
            description: 'Revenue by month and operational KPIs.',
            href: '/analytics',
        },
    ];

    return (
        <div style={autoGridStyle(300)}>
            {reports.map((report) => (
                <Card key={report.title} hover className="flex flex-col">
                    <div className="flex items-start gap-3">
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[color-mix(in_srgb,var(--primary)_12%,transparent)] text-[var(--primary)]">
                            <report.icon size={19} />
                        </span>
                        <div>
                            <h3 className="font-semibold text-[var(--text-primary)]">
                                {report.title}
                            </h3>
                            <p className="mt-0.5 text-sm text-[var(--text-secondary)]">
                                {report.description}
                            </p>
                        </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between">
                        <Badge variant="neutral">
                            {report.onExport ? 'CSV' : 'Dashboard'}
                        </Badge>
                        {report.onExport ? (
                            <Button
                                size="sm"
                                variant="outline"
                                onClick={report.onExport}
                                leftIcon={<Download size={15} />}
                            >
                                Export
                            </Button>
                        ) : (
                            <Button size="sm" variant="outline" asChild>
                                <Link href={report.href ?? '#'}>Open</Link>
                            </Button>
                        )}
                    </div>
                </Card>
            ))}
        </div>
    );
}
