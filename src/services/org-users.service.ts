import { apiClient } from './api-client';

/** A user within the caller's organization, as returned by /admin/users. */
export type OrgUser = {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    isActive: boolean;
    isOrgAdmin: boolean;
    role?: string;
};

export type OrgUserInput = {
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    password: string;
    role?: string;
    isOrgAdmin?: boolean;
};

type OrgUserApi = {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone?: string | null;
    isActive: boolean;
    isOrgAdmin?: boolean;
    role?: string | null;
};

function fromApi(u: OrgUserApi): OrgUser {
    return {
        id: String(u.id),
        firstName: u.firstName,
        lastName: u.lastName,
        email: u.email,
        phone: u.phone ?? undefined,
        isActive: u.isActive,
        isOrgAdmin: u.isOrgAdmin ?? false,
        role: u.role ?? undefined,
    };
}

export const orgUsersService = {
    async list(): Promise<OrgUser[]> {
        const data = await apiClient.get<OrgUserApi[]>('/admin/users');
        return data.map(fromApi);
    },
    async create(input: OrgUserInput): Promise<OrgUser> {
        const data = await apiClient.post<OrgUserApi>('/admin/users', input);
        return fromApi(data);
    },
    async remove(id: string): Promise<void> {
        await apiClient.delete(`/admin/users/${id}`);
    },
};
