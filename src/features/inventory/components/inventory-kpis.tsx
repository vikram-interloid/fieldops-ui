'use client';

import { AlertTriangle, DollarSign, Package, PackageX } from 'lucide-react';

import { autoGridStyle } from '@/components/ui/auto-grid';
import { StatCard } from '@/components/ui/stat-card';
import { FadeItem, Stagger } from '@/components/ui/motion';
import { useMounted } from '@/hooks/use-mounted';
import { useInventoryStore } from '@/store/inventory-store';
import { stockStatus } from '@/features/inventory/data/inventory';

export function InventoryKpis() {
    const mounted = useMounted();
    const items = useInventoryStore((s) => s.items);

    const low = items.filter((p) => stockStatus(p) === 'Low Stock').length;
    const out = items.filter((p) => stockStatus(p) === 'Out of Stock').length;
    const value = items.reduce((sum, p) => sum + p.quantity * p.unitPrice, 0);
    const v = (val: string) => (mounted ? val : '—');

    const kpis = [
        { title: 'Total SKUs', value: v(String(items.length)), icon: Package },
        { title: 'Low Stock', value: v(String(low)), icon: AlertTriangle },
        { title: 'Out of Stock', value: v(String(out)), icon: PackageX },
        {
            title: 'Inventory Value',
            value: v(`$${Math.round(value).toLocaleString()}`),
            icon: DollarSign,
        },
    ];

    return (
        <Stagger style={autoGridStyle(230)}>
            {kpis.map((kpi) => (
                <FadeItem key={kpi.title}>
                    <StatCard {...kpi} />
                </FadeItem>
            ))}
        </Stagger>
    );
}
