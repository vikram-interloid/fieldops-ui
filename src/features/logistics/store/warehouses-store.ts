import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type WarehouseType = 'Main Depot' | 'Regional Hub' | 'Mobile Van';
export type CycleCountStatus = 'Reconciled' | 'Due Soon' | 'Discrepancy';

export type WarehouseRecord = {
    id: string;
    code: string;
    name: string;
    type: WarehouseType;
    city: string;
    address: string;
    manager: string;
    binsCount: number;
    capacityUsedPct: number;
    cycleStatus: CycleCountStatus;
    lastAudited: string;
};

const SEED_WAREHOUSES: WarehouseRecord[] = [
    {
        id: 'WH-01',
        code: 'WH-MUM-A',
        name: 'Warehouse A',
        type: 'Main Depot',
        city: 'Mumbai',
        address: 'Plot 44, MIDC Marol, Andheri East',
        manager: 'Vikram K',
        binsCount: 148,
        capacityUsedPct: 76,
        cycleStatus: 'Reconciled',
        lastAudited: '2026-11-18',
    },
    {
        id: 'WH-02',
        code: 'WH-BLR-B',
        name: 'Warehouse B',
        type: 'Regional Hub',
        city: 'Bengaluru',
        address: '19 Peenya Industrial Area Phase II',
        manager: 'Karthik S',
        binsCount: 92,
        capacityUsedPct: 64,
        cycleStatus: 'Reconciled',
        lastAudited: '2026-11-12',
    },
    {
        id: 'WH-03',
        code: 'WH-DEL-C',
        name: 'Central Store',
        type: 'Main Depot',
        city: 'Gurgaon',
        address: 'Sector 18 Logistics Park',
        manager: 'Rakesh Kumar',
        binsCount: 180,
        capacityUsedPct: 82,
        cycleStatus: 'Due Soon',
        lastAudited: '2026-10-02',
    },
    {
        id: 'WH-04',
        code: 'VAN-101',
        name: 'Van 1',
        type: 'Mobile Van',
        city: 'Mumbai North',
        address: 'Assigned: Arjun Mehta (MH-02-FO-4410)',
        manager: 'Arjun Mehta',
        binsCount: 24,
        capacityUsedPct: 58,
        cycleStatus: 'Discrepancy',
        lastAudited: '2026-10-25',
    },
    {
        id: 'WH-05',
        code: 'VAN-102',
        name: 'Van 2',
        type: 'Mobile Van',
        city: 'Bengaluru East',
        address: 'Assigned: Priya Nair (KA-03-FO-8821)',
        manager: 'Priya Nair',
        binsCount: 24,
        capacityUsedPct: 71,
        cycleStatus: 'Reconciled',
        lastAudited: '2026-11-20',
    },
];

type WarehousesState = {
    items: WarehouseRecord[];
    addWarehouse: (input: Omit<WarehouseRecord, 'id'>) => void;
    runCycleCount: (id: string) => void;
    removeWarehouse: (id: string) => void;
};

export const useWarehousesStore = create<WarehousesState>()(
    persist(
        (set) => ({
            items: SEED_WAREHOUSES,
            addWarehouse: (input) => {
                const created: WarehouseRecord = {
                    ...input,
                    id: `WH-${Math.floor(10 + Math.random() * 90)}`,
                };
                set((state) => ({ items: [created, ...state.items] }));
            },
            runCycleCount: (id) => {
                const today = new Date().toISOString().slice(0, 10);
                set((state) => ({
                    items: state.items.map((w) =>
                        w.id === id
                            ? {
                                  ...w,
                                  cycleStatus: 'Reconciled',
                                  lastAudited: today,
                              }
                            : w,
                    ),
                }));
            },
            removeWarehouse: (id) => {
                set((state) => ({
                    items: state.items.filter((w) => w.id !== id),
                }));
            },
        }),
        { name: 'fieldops-warehouses-v1' },
    ),
);
