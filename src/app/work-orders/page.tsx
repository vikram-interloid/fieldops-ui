import { PageContainer } from '@/components/layout/page-container';
import { PageHeader } from '@/components/layout/page-header';
import { WorkOrdersKpis } from '@/features/work-orders/components/work-orders-kpis';
import { WorkOrdersTable } from '@/features/work-orders/components/work-orders-table';

export default function WorkOrdersPage() {
     console.log('WORK ORDERS PAGE LOADED');
    return (
        <PageContainer>
            <div className="space-y-6">
                <PageHeader
                    title="Work Orders"
                    description="Track, assign, and resolve field service work orders."
                />

                <WorkOrdersKpis />
                <WorkOrdersTable />
            </div>
        </PageContainer>
    );
}
