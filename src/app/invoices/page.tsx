import { PageContainer } from '@/components/layout/page-container';
import { PageHeader } from '@/components/layout/page-header';
import { InvoicesView } from '@/features/commercial/components/invoices-view';

export default function InvoicesPage() {
    return (
        <PageContainer>
            <div className="space-y-6">
                <PageHeader
                    title="Invoices & Billing"
                    description="Automate job billing, labor time tracking, part consumption invoices, billing exports, and account receivables."
                />
                <InvoicesView />
            </div>
        </PageContainer>
    );
}
