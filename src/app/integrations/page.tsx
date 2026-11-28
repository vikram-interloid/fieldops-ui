import { PageContainer } from '@/components/layout/page-container';
import { PageHeader } from '@/components/layout/page-header';
import { IntegrationsView } from '@/features/admin/components/integrations-view';

export default function IntegrationsPage() {
    return (
        <PageContainer>
            <div className="space-y-6">
                <PageHeader
                    title="Integrations & Webhooks"
                    description="Connect CRM, ERP, accounting software, IoT telematics devices, GPS fleet tracking, and REST webhook endpoints."
                />
                <IntegrationsView />
            </div>
        </PageContainer>
    );
}
