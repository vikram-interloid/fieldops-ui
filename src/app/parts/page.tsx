'use client';

import { Wrench } from 'lucide-react';
import { PlaceholderPage } from '@/components/common/placeholder-page';

export default function PartsPage() {
    return (
        <PlaceholderPage
            title="Parts Catalog"
            description="Browse, order, and track equipment spare parts, OEM numbers, supplier catalogs, and minimum stock alerts."
            category="Inventory & Logistics"
            icon={Wrench}
            plannedFeatures={[
                'Master parts catalog & SKUs',
                'Supplier pricing & lead times',
                'Asset part compatibility mapping',
                'Low stock threshold alerts',
            ]}
        />
    );
}
