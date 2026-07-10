import { create } from 'zustand';

import {
    orgUsersService,
    type OrgUser,
    type OrgUserInput,
} from '@/services/org-users.service';

type OrgUsersState = {
    items: OrgUser[];
    loading: boolean;
    hydrated: boolean;
    error?: string;
    fetch: () => Promise<void>;
    add: (input: OrgUserInput) => Promise<void>;
    remove: (id: string) => Promise<void>;
};

export const useOrgUsersStore = create<OrgUsersState>()((set) => ({
    items: [],
    loading: false,
    hydrated: false,
    fetch: async () => {
        set({ loading: true, error: undefined });
        try {
            const items = await orgUsersService.list();
            set({ items, loading: false, hydrated: true });
        } catch (e) {
            set({ loading: false, error: (e as Error).message });
        }
    },
    add: async (input) => {
        const created = await orgUsersService.create(input);
        set((state) => ({ items: [created, ...state.items] }));
    },
    remove: async (id) => {
        await orgUsersService.remove(id);
        set((state) => ({
            items: state.items.map((u) =>
                u.id === id ? { ...u, isActive: false } : u,
            ),
        }));
    },
}));
