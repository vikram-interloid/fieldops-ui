import { create } from 'zustand';

import { type Asset } from '@/features/assets/data/assets';
import { assetsService, type AssetInput } from '@/services/assets.service';

export type { AssetInput };

type AssetsState = {
    items: Asset[];
    loading: boolean;
    error?: string;
    hydrated: boolean;
    fetch: () => Promise<void>;
    add: (input: AssetInput) => Promise<void>;
    update: (id: string, input: AssetInput) => Promise<void>;
    remove: (id: string) => Promise<void>;
};

export const useAssetsStore = create<AssetsState>()((set) => ({
    items: [],
    loading: false,
    hydrated: false,
    fetch: async () => {
        set({ loading: true, error: undefined });
        try {
            const items = await assetsService.list();
            set({ items, loading: false, hydrated: true });
        } catch (e) {
            set({ loading: false, error: (e as Error).message });
        }
    },
    add: async (input) => {
        const created = await assetsService.create(input);
        set((state) => ({ items: [created, ...state.items] }));
    },
    update: async (id, input) => {
        const updated = await assetsService.update(id, input);
        set((state) => ({
            items: state.items.map((a) => (a.id === id ? updated : a)),
        }));
    },
    remove: async (id) => {
        await assetsService.remove(id);
        set((state) => ({ items: state.items.filter((a) => a.id !== id) }));
    },
}));
