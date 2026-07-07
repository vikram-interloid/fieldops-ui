import {
    type ServiceType,
    type WorkOrder,
    type WorkOrderFormInput,
    type WorkOrderPriority,
    type WorkOrderStatus,
} from '@/features/work-orders/data/work-orders';
import { useCustomersStore } from '@/store/customers-store';
import { useTechniciansStore } from '@/store/technicians-store';

import { apiClient } from './api-client';

/** Raw work order shape returned by the NestJS API (numeric ids, nullable optionals). */
type WorkOrderApi = {
    id: number;
    priority: string;
    status: string;
    serviceType?: string | null;
    location?: string | null;
    contactName?: string | null;
    contactPhone?: string | null;
    contactEmail?: string | null;
    due: string;
    scheduledDate?: string | null;
    estimatedHours?: number | null;
    description?: string | null;
    accepted: boolean;
    lat?: number | null;
    lng?: number | null;
    createdAt?: string | null;
    respondedAt?: string | null;
    resolvedAt?: string | null;
    slaPausedAt?: string | null;
    slaPausedMs?: number | null;
    customerId?: number | null;
    technicianId?: number | null;
    assetId?: number | null;
    customer?: { name: string } | null;
    technician?: { name: string } | null;
    asset?: { name: string } | null;
};

/** Mirrors what the create/edit form (and store.add) accepts: names, not ids. */
export type WorkOrderInput = WorkOrderFormInput;

/** Maps an API record to the frontend WorkOrder (numeric id -> string, nulls -> undefined). */
function fromApi(w: WorkOrderApi): WorkOrder {
    return {
        id: String(w.id),
        customer: w.customer?.name ?? '',
        technician: w.technician?.name ?? '',
        priority: w.priority as WorkOrderPriority,
        status: w.status as WorkOrderStatus,
        due: w.due,
        serviceType: (w.serviceType ?? undefined) as ServiceType | undefined,
        location: w.location ?? undefined,
        contactName: w.contactName ?? undefined,
        contactPhone: w.contactPhone ?? undefined,
        contactEmail: w.contactEmail ?? undefined,
        scheduledDate: w.scheduledDate ?? undefined,
        estimatedHours: w.estimatedHours ?? undefined,
        description: w.description ?? undefined,
        accepted: w.accepted,
        lat: w.lat ?? undefined,
        lng: w.lng ?? undefined,
        createdAt: w.createdAt ?? undefined,
        respondedAt: w.respondedAt ?? undefined,
        resolvedAt: w.resolvedAt ?? undefined,
        slaPausedAt: w.slaPausedAt ?? undefined,
        slaPausedMs: w.slaPausedMs ?? undefined,
    };
}

/** Resolves a customer name to its numeric id via the customers store. */
function resolveCustomerId(name: string): number | undefined {
    const match = useCustomersStore
        .getState()
        .items.find((c) => c.name === name);
    return match ? Number(match.id) : undefined;
}

/** Resolves a technician name to its numeric id via the technicians store. */
function resolveTechnicianId(name: string): number | undefined {
    const match = useTechniciansStore
        .getState()
        .items.find((t) => t.name === name);
    return match ? Number(match.id) : undefined;
}

/** Builds the API payload: scalar fields + resolved ids, dropping empty strings and name fields. */
function toApi(input: WorkOrderInput) {
    return {
        priority: input.priority,
        status: input.status,
        serviceType: input.serviceType || undefined,
        location: input.location || undefined,
        contactName: input.contactName || undefined,
        contactPhone: input.contactPhone || undefined,
        contactEmail: input.contactEmail || undefined,
        due: input.due,
        scheduledDate: input.scheduledDate || undefined,
        estimatedHours: input.estimatedHours,
        description: input.description || undefined,
        customerId: resolveCustomerId(input.customer),
        technicianId: resolveTechnicianId(input.technician),
    };
}

export const workOrdersService = {
    async list(): Promise<WorkOrder[]> {
        const data = await apiClient.get<WorkOrderApi[]>('/work-orders');
        return data.map(fromApi);
    },
    async create(input: WorkOrderInput): Promise<WorkOrder> {
        const data = await apiClient.post<WorkOrderApi>(
            '/work-orders',
            toApi(input),
        );
        return fromApi(data);
    },
    async update(id: string, input: WorkOrderInput): Promise<WorkOrder> {
        const data = await apiClient.patch<WorkOrderApi>(
            `/work-orders/${id}`,
            toApi(input),
        );
        return fromApi(data);
    },
    async remove(id: string): Promise<void> {
        await apiClient.delete(`/work-orders/${id}`);
    },
    async setStatus(id: string, status: WorkOrderStatus): Promise<WorkOrder> {
        const data = await apiClient.patch<WorkOrderApi>(
            `/work-orders/${id}/status`,
            { status },
        );
        return fromApi(data);
    },
    async assign(id: string, technicianName: string): Promise<WorkOrder> {
        const technicianId = resolveTechnicianId(technicianName);
        const data = await apiClient.patch<WorkOrderApi>(
            `/work-orders/${id}/assign`,
            { technicianId },
        );
        return fromApi(data);
    },
    async accept(id: string): Promise<WorkOrder> {
        const data = await apiClient.patch<WorkOrderApi>(
            `/work-orders/${id}/accept`,
        );
        return fromApi(data);
    },
};
