import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/**
 * A saved filter "view": a named snapshot of a table's filter value. `value` is
 * table-specific (e.g. TanStack ColumnFiltersState for the work-orders grid, or
 * a status list for the cases queue) and compared by JSON equality.
 */
export type SavedView = {
    id: string;
    label: string;
    value: unknown;
    /** Custom (user-created) views are editable/removable; defaults are not. */
    custom?: boolean;
};

type TableViewsState = {
    /** Custom views keyed by table id. */
    views: Record<string, SavedView[]>;
    add: (tableKey: string, view: SavedView) => void;
    remove: (tableKey: string, id: string) => void;
};

export const useTableViewsStore = create<TableViewsState>()(
    persist(
        (set) => ({
            views: {},
            add: (tableKey, view) =>
                set((state) => ({
                    views: {
                        ...state.views,
                        [tableKey]: [
                            ...(state.views[tableKey] ?? []),
                            { ...view, custom: true },
                        ],
                    },
                })),
            remove: (tableKey, id) =>
                set((state) => ({
                    views: {
                        ...state.views,
                        [tableKey]: (state.views[tableKey] ?? []).filter(
                            (v) => v.id !== id,
                        ),
                    },
                })),
        }),
        { name: 'fieldops-table-views' },
    ),
);
