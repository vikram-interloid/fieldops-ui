'use client';

import { TableProperties } from 'lucide-react';

import { Card } from '@/components/ui/card';
import { useMounted } from '@/hooks/use-mounted';
import { useWorkOrdersStore } from '@/store/work-orders-store';
import {
    WORK_ORDER_STATUSES,
    type WorkOrderStatus,
} from '@/features/work-orders/data/work-orders';
import { regionOf } from '@/features/dashboard/components/dashboard-filters';

type Row = {
    region: string;
    counts: Record<WorkOrderStatus, number>;
    total: number;
};

/** PowerBI-style matrix: regions × work-order status, with row totals. */
export function RegionStatusMatrix() {
    const mounted = useMounted();
    const items = useWorkOrdersStore((s) => s.items);

    const byRegion = new Map<string, Row>();
    for (const order of items) {
        const region = regionOf(order) ?? 'Unknown';
        let row = byRegion.get(region);
        if (!row) {
            row = {
                region,
                counts: Object.fromEntries(
                    WORK_ORDER_STATUSES.map((s) => [s, 0]),
                ) as Record<WorkOrderStatus, number>,
                total: 0,
            };
            byRegion.set(region, row);
        }
        row.counts[order.status] += 1;
        row.total += 1;
    }
    const rows = Array.from(byRegion.values()).sort((a, b) => b.total - a.total);
    const totals = WORK_ORDER_STATUSES.map((s) =>
        rows.reduce((sum, r) => sum + r.counts[s], 0),
    );
    const grandTotal = rows.reduce((sum, r) => sum + r.total, 0);

    return (
        <Card hover className="h-full">
            <div className="space-y-4">
                <h3 className="flex items-center gap-2 text-lg font-semibold text-[var(--text-primary)]">
                    <TableProperties size={18} className="text-[var(--primary)]" />
                    Region × status breakdown
                </h3>

                <div className="overflow-x-auto">
                    <table className="w-full min-w-[520px] text-sm">
                        <thead>
                            <tr className="border-b border-[var(--border)] text-left text-xs uppercase tracking-wide text-[var(--text-secondary)]">
                                <th className="py-2 pr-3 font-medium">Region</th>
                                {WORK_ORDER_STATUSES.map((s) => (
                                    <th
                                        key={s}
                                        className="px-3 py-2 text-right font-medium"
                                    >
                                        {s}
                                    </th>
                                ))}
                                <th className="py-2 pl-3 text-right font-medium">
                                    Total
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {mounted &&
                                rows.map((row) => (
                                    <tr
                                        key={row.region}
                                        className="border-b border-[var(--border-subtle)] last:border-0"
                                    >
                                        <td className="py-2 pr-3 font-medium text-[var(--text-primary)]">
                                            {row.region}
                                        </td>
                                        {WORK_ORDER_STATUSES.map((s) => (
                                            <td
                                                key={s}
                                                className="px-3 py-2 text-right text-[var(--text-secondary)]"
                                            >
                                                {row.counts[s] || '—'}
                                            </td>
                                        ))}
                                        <td className="py-2 pl-3 text-right font-semibold text-[var(--text-primary)]">
                                            {row.total}
                                        </td>
                                    </tr>
                                ))}
                            {mounted && rows.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={WORK_ORDER_STATUSES.length + 2}
                                        className="py-6 text-center text-[var(--text-secondary)]"
                                    >
                                        No data yet.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                        {mounted && rows.length > 0 && (
                            <tfoot>
                                <tr className="border-t-2 border-[var(--border)] font-semibold text-[var(--text-primary)]">
                                    <td className="py-2 pr-3">Total</td>
                                    {totals.map((t, i) => (
                                        <td
                                            key={WORK_ORDER_STATUSES[i]}
                                            className="px-3 py-2 text-right"
                                        >
                                            {t}
                                        </td>
                                    ))}
                                    <td className="py-2 pl-3 text-right">
                                        {grandTotal}
                                    </td>
                                </tr>
                            </tfoot>
                        )}
                    </table>
                </div>
            </div>
        </Card>
    );
}
