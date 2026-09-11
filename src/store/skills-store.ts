import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/**
 * A lightweight catalog of skills the workforce can hold. Skills discovered on
 * technicians are always shown; this store holds extra skills the user defines
 * via the "Add Skill" action (persisted client-side).
 */
type SkillsState = {
    custom: string[];
    add: (skill: string) => void;
    remove: (skill: string) => void;
};

export const useSkillsStore = create<SkillsState>()(
    persist(
        (set) => ({
            custom: [],
            add: (skill) =>
                set((state) => {
                    const name = skill.trim();
                    if (!name || state.custom.includes(name)) return state;
                    return { custom: [...state.custom, name] };
                }),
            remove: (skill) =>
                set((state) => ({
                    custom: state.custom.filter((s) => s !== skill),
                })),
        }),
        { name: 'fieldops-skills' },
    ),
);
