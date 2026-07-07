import {
    type CaseFormInput,
    type CaseStatus,
    type ServiceCase,
} from '@/features/cases/data/cases';
import {
    SERVICE_TYPES,
    WORK_ORDER_PRIORITIES,
} from '@/features/work-orders/data/work-orders';
import { useCustomersStore } from '@/store/customers-store';

import { apiClient } from './api-client';

/** Raw service case shape returned by the NestJS API (numeric id, nullable optionals). */
type ServiceCaseApi = {
    id: number;
    customerId?: number | null;
    subject: string;
    description: string;
    serviceType: string;
    priority: string;
    location: string;
    status: string;
    workOrderId?: number | null;
    createdAt: string;
    customer?: { name: string } | null;
};

export type { CaseFormInput };

/** Maps an API record to the frontend ServiceCase (numeric ids -> string, nulls -> undefined). */
function fromApi(c: ServiceCaseApi): ServiceCase {
    return {
        id: String(c.id),
        customerName: c.customer?.name ?? '',
        subject: c.subject,
        description: c.description,
        serviceType: c.serviceType as (typeof SERVICE_TYPES)[number],
        priority: c.priority as (typeof WORK_ORDER_PRIORITIES)[number],
        location: c.location,
        status: c.status as CaseStatus,
        createdAt: (c.createdAt ?? '').slice(0, 10),
        workOrderId: c.workOrderId != null ? String(c.workOrderId) : undefined,
    };
}

export const casesService = {
    async list(): Promise<ServiceCase[]> {
        const data = await apiClient.get<ServiceCaseApi[]>('/service-cases');
        return data.map(fromApi);
    },
    async create(
        customerName: string,
        input: CaseFormInput,
    ): Promise<ServiceCase> {
        const customer = useCustomersStore
            .getState()
            .items.find((c) => c.name === customerName);
        const data = await apiClient.post<ServiceCaseApi>('/service-cases', {
            subject: input.subject,
            description: input.description,
            serviceType: input.serviceType,
            priority: input.priority,
            location: input.location,
            customerId: customer ? Number(customer.id) : undefined,
            status: 'New',
        });
        return fromApi(data);
    },
    async setStatus(id: string, status: CaseStatus): Promise<ServiceCase> {
        const data = await apiClient.patch<ServiceCaseApi>(
            `/service-cases/${id}/status`,
            { status },
        );
        return fromApi(data);
    },
    async convert(id: string): Promise<ServiceCase> {
        const data = await apiClient.post<ServiceCaseApi>(
            `/service-cases/${id}/convert`,
            {},
        );
        return fromApi(data);
    },
    async remove(id: string): Promise<void> {
        await apiClient.delete(`/service-cases/${id}`);
    },
};
