import type { Customer } from '@/features/customers/data/customers';

import { apiClient } from './api-client';

/** Raw delivery-point shape returned by the NestJS API (numeric id). */
type DeliveryPointApi = {
    id: number;
    name: string;
};

/** Raw location shape returned by the NestJS API (numeric id, nested points). */
type LocationApi = {
    id: number;
    name: string;
    address: string;
    city: string;
    deliveryPoints: DeliveryPointApi[];
};

/** Raw customer shape returned by the NestJS API (numeric id, nullable optionals). */
type CustomerApi = {
    id: number;
    name: string;
    contactName: string;
    email: string;
    phone: string;
    industry: string;
    contractType: string;
    status: string;
    city?: string | null;
    address?: string | null;
    locations?: LocationApi[];
};

type LocationInput = {
    name: string;
    address: string;
    city: string;
};

export type CustomerInput = Omit<Customer, 'id' | 'locations'>;

/** Maps an API record to the frontend Customer (numeric ids -> string, nulls -> undefined). */
function fromApi(c: CustomerApi): Customer {
    return {
        id: String(c.id),
        name: c.name,
        contactName: c.contactName,
        email: c.email,
        phone: c.phone,
        industry: c.industry as Customer['industry'],
        contractType: c.contractType as Customer['contractType'],
        status: c.status as Customer['status'],
        city: c.city ?? undefined,
        address: c.address ?? undefined,
        locations:
            c.locations?.map((loc) => ({
                id: String(loc.id),
                name: loc.name,
                address: loc.address,
                city: loc.city,
                deliveryPoints: loc.deliveryPoints.map((dp) => ({
                    id: String(dp.id),
                    name: dp.name,
                })),
            })) ?? [],
    };
}

/** Strips empty-string optionals so the API receives clean payloads. */
function toApi(input: CustomerInput) {
    return {
        name: input.name,
        contactName: input.contactName,
        email: input.email,
        phone: input.phone,
        industry: input.industry,
        contractType: input.contractType,
        status: input.status,
        city: input.city || undefined,
        address: input.address || undefined,
    };
}

export const customersService = {
    async list(): Promise<Customer[]> {
        const data = await apiClient.get<CustomerApi[]>('/customers');
        return data.map(fromApi);
    },
    async getOne(id: string): Promise<Customer> {
        const data = await apiClient.get<CustomerApi>(`/customers/${id}`);
        return fromApi(data);
    },
    async create(input: CustomerInput): Promise<Customer> {
        const data = await apiClient.post<CustomerApi>(
            '/customers',
            toApi(input),
        );
        return fromApi(data);
    },
    async update(id: string, input: CustomerInput): Promise<Customer> {
        const data = await apiClient.patch<CustomerApi>(
            `/customers/${id}`,
            toApi(input),
        );
        return fromApi(data);
    },
    async remove(id: string): Promise<void> {
        await apiClient.delete(`/customers/${id}`);
    },
    async addLocation(
        customerId: string,
        input: LocationInput,
    ): Promise<void> {
        await apiClient.post(`/customers/${customerId}/locations`, input);
    },
    async updateLocation(
        locationId: string,
        input: Partial<LocationInput>,
    ): Promise<void> {
        await apiClient.patch(`/locations/${locationId}`, input);
    },
    async removeLocation(locationId: string): Promise<void> {
        await apiClient.delete(`/locations/${locationId}`);
    },
    async addDeliveryPoint(locationId: string, name: string): Promise<void> {
        await apiClient.post(`/locations/${locationId}/delivery-points`, {
            name,
        });
    },
    async removeDeliveryPoint(deliveryPointId: string): Promise<void> {
        await apiClient.delete(`/delivery-points/${deliveryPointId}`);
    },
};
