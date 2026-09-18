'use client';

import { ArrowLeftRight } from 'lucide-react';
import { PlaceholderPage } from '@/components/common/placeholder-page';

export default function StockTransfersPage() {
    return (
        <PlaceholderPage
            title="Stock Transfers"
            description="Manage inter-warehouse stock movements, technician part requests, goods receipts, and transit tracking."
            category="Inventory & Logistics"
            icon={ArrowLeftRight}
            plannedFeatures={[
                'Depot-to-van part requisitioning',
                'Inter-facility dispatch transfers',
                'Shipment transit status & tracking',
                'Barcode receipt verification',
            ]}
        />
    );
}
