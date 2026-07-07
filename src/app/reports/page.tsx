import { PageContainer } from '@/components/layout/page-container';
import { PageHeader } from '@/components/layout/page-header';
import { ReportCards } from '@/features/reports/components/report-cards';

export default function ReportsPage() {
    return (
        <PageContainer>
            <div className="space-y-6">
                <PageHeader
                    title="Reports"
                    description="Generate and export operational reports."
                />
                <ReportCards />
            </div>
        </PageContainer>
    );
}
