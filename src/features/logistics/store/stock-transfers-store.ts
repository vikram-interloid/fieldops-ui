import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type TransferStatus = 'Requested' | 'In Transit' | 'Received' | 'Cancelled';

export type StockTransfer = {
    id: string;
    transferNo: string;
    partName: string;
    sku: string;
    quantity: number;
    fromLocation: string;
    toLocation: string;
    requestedBy: string;
    carrierRef: string;
    status: TransferStatus;
    createdAt: string;
    eta: string;
    notes?: string;
};

const SEED_TRANSFERS: StockTransfer[] = [
    {
        id: 'TR-101',
        transferNo: 'STR-2026-081',
        partName: 'Contactor 40A',
        sku: 'ELC-3310',
        quantity: 20,
        fromLocation: 'Warehouse A',
        toLocation: 'Van 1',
        requestedBy: 'Arjun Mehta',
        carrierRef: 'INT-VAN-881',
        status: 'In Transit',
        createdAt: '2026-11-26',
        eta: 'Today, 16:30',
        notes: 'Urgent van restock for Pepsi MIDC call.',
    },
    {
        id: 'TR-102',
        transferNo: 'STR-2026-080',
        partName: 'Scroll Compressor 3T',
        sku: 'CMP-2042',
        quantity: 4,
        fromLocation: 'Central Store',
        toLocation: 'Warehouse B',
        requestedBy: 'Karthik S',
        carrierRef: 'BLR-FRT-309',
        status: 'Requested',
        createdAt: '2026-11-26',
        eta: 'Tomorrow, 11:00',
    },
    {
        id: 'TR-103',
        transferNo: 'STR-2026-079',
        partName: 'HEPA Air Filter',
        sku: 'FLT-1001',
        quantity: 30,
        fromLocation: 'Warehouse A',
        toLocation: 'Van 2',
        requestedBy: 'Priya Nair',
        carrierRef: 'INT-VAN-862',
        status: 'Received',
        createdAt: '2026-11-24',
        eta: 'Delivered',
    },
    {
        id: 'TR-104',
        transferNo: 'STR-2026-078',
        partName: 'R-410A Refrigerant',
        sku: 'REF-4410',
        quantity: 10,
        fromLocation: 'Central Store',
        toLocation: 'Warehouse A',
        requestedBy: 'Vikram K',
        carrierRef: 'MUM-CRG-210',
        status: 'Received',
        createdAt: '2026-11-21',
        eta: 'Delivered',
    },
];

type StockTransfersState = {
    items: StockTransfer[];
    createTransfer: (input: Omit<StockTransfer, 'id' | 'transferNo' | 'status' | 'createdAt'>) => void;
    updateStatus: (id: string, status: TransferStatus) => void;
    removeTransfer: (id: string) => void;
};

export const useStockTransfersStore = create<StockTransfersState>()(
    persist(
        (set) => ({
            items: SEED_TRANSFERS,
            createTransfer: (input) => {
                const num = Math.floor(100 + Math.random() * 899);
                const created: StockTransfer = {
                    ...input,
                    id: `TR-${num}`,
                    transferNo: `STR-2026-${num}`,
                    status: 'Requested',
                    createdAt: new Date().toISOString().slice(0, 10),
                };
                set((state) => ({ items: [created, ...state.items] }));
            },
            updateStatus: (id, status) => {
                set((state) => ({
                    items: state.items.map((t) =>
                        t.id === id
                            ? {
                                  ...t,
                                  status,
                                  eta: status === 'Received' ? 'Delivered' : t.eta,
                              }
                            : t,
                    ),
                }));
            },
            removeTransfer: (id) => {
                set((state) => ({
                    items: state.items.filter((t) => t.id !== id),
                }));
            },
        }),
        { name: 'fieldops-stock-transfers-v1' },
    ),
);
