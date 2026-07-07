import { create } from 'zustand';

import { type Technician } from '@/features/technicians/data/technicians';
import {
    techniciansService,
    type TechnicianInput,
} from '@/services/technicians.service';

export type { TechnicianInput };

type TechniciansState = {
    items: Technician[];
    loading: boolean;
    error?: string;
    hydrated: boolean;
    fetch: () => Promise<void>;
    add: (input: TechnicianInput) => Promise<void>;
    update: (id: string, input: TechnicianInput) => Promise<void>;
    remove: (id: string) => Promise<void>;
};

export const useTechniciansStore = create<TechniciansState>()((set) => ({
    items: [],
    loading: false,
    hydrated: false,
    fetch: async () => {
        set({ loading: true, error: undefined });
        try {
            const items = await techniciansService.list();
            set({ items, loading: false, hydrated: true });
        } catch (e) {
            set({ loading: false, error: (e as Error).message });
        }
    },
    add: async (input) => {
        const created = await techniciansService.create(input);
        set((state) => ({ items: [created, ...state.items] }));
    },
    update: async (id, input) => {
        const updated = await techniciansService.update(id, input);
        set((state) => ({
            items: state.items.map((t) => (t.id === id ? updated : t)),
        }));
    },
    remove: async (id) => {
        await techniciansService.remove(id);
        set((state) => ({ items: state.items.filter((t) => t.id !== id) }));
    },
}));
