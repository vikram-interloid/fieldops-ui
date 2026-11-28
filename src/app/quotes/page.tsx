import { PageContainer } from '@/components/layout/page-container';
import { PageHeader } from '@/components/layout/page-header';
import { QuotesView } from '@/features/commercial/components/quotes-view';

export default function QuotesPage() {
    return (
        <PageContainer>
            <div className="space-y-6">
                <PageHeader
                    title="Quotes & Estimates"
                    description="Generate field work estimates, part pricing proposals, customer approvals, and convert accepted quotes to work orders."
                />
                <QuotesView />
            </div>
        </PageContainer>
    );
}
