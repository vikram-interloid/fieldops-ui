import type { WorkOrderStatus } from '@/features/work-orders/data/work-orders';

export type RegionStatusDatum = { region: string } & Record<WorkOrderStatus, number>;
