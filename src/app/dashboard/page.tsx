import { PageContainer } from '@/components/layout/page-container';
import { DashboardKpis } from '@/features/dashboard/components/dashboard-kpis';
import { DashboardOverview } from '@/features/dashboard/components/dashboard-overview';

export default function DashboardPage() {
    return (
        <PageContainer>
            <div className="space-y-6">
                <div>
                    <h1 className="text-3xl font-bold text-[var(--text-primary)]">
                        Dashboard
                    </h1>

                    <p className="mt-1 text-sm text-[var(--text-secondary)]">
                        Monitor field operations and SLA performance.
                    </p>
                </div>
                <DashboardKpis />
                <DashboardOverview />
            </div>
        </PageContainer>
    )
}