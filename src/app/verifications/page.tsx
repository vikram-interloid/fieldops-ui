import { PageContainer } from '@/components/layout/page-container';
import { PageHeader } from '@/components/layout/page-header';
import { VerificationsView } from '@/features/verification/components/verifications-view';

export default function VerificationsPage() {
    return (
        <PageContainer>
            <div className="space-y-6">
                <PageHeader title="Verifications" />
                <VerificationsView />
            </div>
        </PageContainer>
    );
}
