import { PageContainer } from '@/components/layout/page-container';
import { PageHeader } from '@/components/layout/page-header';
import { ProfileView } from '@/features/profile/components/profile-view';

export default function ProfilePage() {
    return (
        <PageContainer>
            <div className="space-y-6">
                <PageHeader title="Profile" />
                <ProfileView />
            </div>
        </PageContainer>
    );
}
