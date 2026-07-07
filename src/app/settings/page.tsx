import { PageContainer } from '@/components/layout/page-container';
import { PageHeader } from '@/components/layout/page-header';
import { SettingsTabs } from '@/features/settings/components/settings-tabs';

export default function SettingsPage() {
    return (
        <PageContainer>
            <div className="space-y-6">
                <PageHeader
                    title="Settings"
                    description="Manage your profile, organization, and preferences."
                />
                <SettingsTabs />
            </div>
        </PageContainer>
    );
}
