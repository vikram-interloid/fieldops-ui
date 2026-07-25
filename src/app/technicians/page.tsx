import { Plus } from 'lucide-react';

import { PageContainer } from '@/components/layout/page-container';
import { PageHeader } from '@/components/layout/page-header';
import { Button } from '@/components/ui/button';
import { TechnicianFormDialog } from '@/features/technicians/components/technician-form-dialog';
import { TechnicianKpis } from '@/features/technicians/components/technician-kpis';
import { TechniciansView } from '@/features/technicians/components/technicians-view';
import { TechnicianSpotlight } from '@/features/technicians/components/technician-spotlight';

export default function TechniciansPage() {
    return (
        <PageContainer>
            <div className="space-y-6">
                <PageHeader
                    title="Technicians"
                    description="Manage your field workforce, skills, and availability."
                    action={
                        <TechnicianFormDialog
                            trigger={
                                <Button
                                leftIcon={<Plus size={16} />}
                                >
                                    Add Technician
                                </Button>
                            }
                        />
                    }
                />

                <TechnicianSpotlight />
                <TechnicianKpis />
                <TechniciansView />
            </div>
        </PageContainer>
    );
}
