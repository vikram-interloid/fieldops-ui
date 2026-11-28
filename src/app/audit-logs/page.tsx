import { PageContainer } from '@/components/layout/page-container';
import { PageHeader } from '@/components/layout/page-header';
import { AuditLogsView } from '@/features/admin/components/audit-logs-view';

export default function AuditLogsPage() {
    return (
        <PageContainer>
            <div className="space-y-6">
                <PageHeader
                    title="Audit Logs & Compliance"
                    description="Inspect system security events, data modification history, user sign-in logs, and compliance audit records."
                />
                <AuditLogsView />
            </div>
        </PageContainer>
    );
}
