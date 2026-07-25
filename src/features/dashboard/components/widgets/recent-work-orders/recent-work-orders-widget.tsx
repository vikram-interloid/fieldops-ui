'use client';

import { DashboardSection } from '../../../../../components/ui/panel/dashboard-section';
import { useMounted } from '@/hooks/use-mounted';
import { useWorkOrdersStore } from '@/store/work-orders-store';

import type { DashboardFilters } from '../../dashboard-filters';
import { matchesFilters } from '../../dashboard-filters';

import { RecentWorkOrdersTable } from './recent-work-orders-table';
import { Button } from '@/components/ui/button';

import { ChevronRight } from 'lucide-react'
import { useRouter } from 'next/navigation';

type RecentWorkOrdersWidgetProps = Readonly<{
    filters: DashboardFilters;
}>;

export function RecentWorkOrdersWidget({
    filters,
}: RecentWorkOrdersWidgetProps) {
    const orders = useWorkOrdersStore((s) => s.items);

    const visible = orders
        .filter((o) => matchesFilters(o, filters))
        .slice(0, 5);

    const router = useRouter();
    return (
        <DashboardSection
            title="Recent Work Orders"
            subtitle="Latest activity"
            className="h-auto"
            actions={
                <Button
                    variant="ghost"
                    size="sm"
                    rightIcon={<ChevronRight />}
                    onClick={() => router.push("/work-orders")}
                >  View All
                </Button>
            }
        >
            <RecentWorkOrdersTable filters={filters} />
        </DashboardSection>
    );
}
