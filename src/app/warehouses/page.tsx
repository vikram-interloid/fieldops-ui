'use client';

import { Warehouse } from 'lucide-react';
import { PlaceholderPage } from '@/components/common/placeholder-page';

export default function WarehousesPage() {
    return (
        <PlaceholderPage
            title="Warehouses & Depots"
            description="Manage distribution facilities, technician mobile van stocks, depot bins, and storage locations."
            category="Inventory & Logistics"
            icon={Warehouse}
            plannedFeatures={[
                'Multi-depot facility management',
                'Mobile van stock replenishment',
                'Aisle, rack, and bin tracking',
                'Cycle count reconciliations',
            ]}
        />
    );
}
