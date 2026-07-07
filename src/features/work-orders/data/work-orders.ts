import { z } from 'zod';

export const WORK_ORDER_STATUSES = [
    'Open',
    'In Progress',
    'Overdue',
    'Completed',
] as const;

export const WORK_ORDER_PRIORITIES = [
    'Low',
    'Medium',
    'High',
    'Critical',
] as const;

export const SERVICE_TYPES = [
    'Installation',
    'Repair',
    'Maintenance',
    'Inspection',
    'Emergency',
] as const;

export type WorkOrderStatus = (typeof WORK_ORDER_STATUSES)[number];
export type WorkOrderPriority = (typeof WORK_ORDER_PRIORITIES)[number];
export type ServiceType = (typeof SERVICE_TYPES)[number];

export type WorkOrder = {
    id: string;
    customer: string;
    priority: WorkOrderPriority;
    technician: string;
    status: WorkOrderStatus;
    due: string;
    // Extended (enterprise) fields
    serviceType?: ServiceType;
    location?: string;
    contactName?: string;
    contactPhone?: string;
    contactEmail?: string;
    scheduledDate?: string;
    estimatedHours?: number;
    description?: string;
    /** Technician acceptance for the dispatch → accept workflow. */
    accepted?: boolean;
    /** Percentage coordinates (0–100) for the map view. */
    lat?: number;
    lng?: number;
    /** SLA tracking (ISO strings from the API; ms for accumulated pause). */
    createdAt?: string;
    respondedAt?: string;
    resolvedAt?: string;
    slaPausedAt?: string;
    slaPausedMs?: number;
};

/** Zod schema powering the React Hook Form create/edit dialog. */
export const workOrderFormSchema = z.object({
    customer: z.string().min(2, 'Customer name is required'),
    serviceType: z.enum(SERVICE_TYPES),
    priority: z.enum(WORK_ORDER_PRIORITIES),
    status: z.enum(WORK_ORDER_STATUSES),
    technician: z.string().min(2, 'Assign a technician'),
    location: z.string().min(3, 'Service location is required'),
    contactName: z.string().optional().or(z.literal('')),
    contactPhone: z.string().optional().or(z.literal('')),
    contactEmail: z
        .string()
        .email('Enter a valid email')
        .optional()
        .or(z.literal('')),
    due: z.string().min(1, 'Pick a due date'),
    scheduledDate: z.string().optional().or(z.literal('')),
    estimatedHours: z
        .number({ message: 'Enter estimated hours' })
        .min(0, 'Must be 0 or more')
        .max(999),
    description: z.string().optional().or(z.literal('')),
});

export type WorkOrderFormInput = z.infer<typeof workOrderFormSchema>;

export const workOrderSeed: WorkOrder[] = [
    { id: 'WO-1001', customer: 'Pepsi', priority: 'High', technician: 'Arjun Mehta', status: 'Open', due: '2026-06-27' },
    { id: 'WO-1002', customer: 'Nestle', priority: 'Low', technician: 'Priya Nair', status: 'Completed', due: '2026-06-24' },
    { id: 'WO-1003', customer: 'Coca-Cola', priority: 'Critical', technician: 'Rahul Verma', status: 'In Progress', due: '2026-06-26' },
    { id: 'WO-1004', customer: 'Unilever', priority: 'Medium', technician: 'Sneha Rao', status: 'Overdue', due: '2026-06-23' },
    { id: 'WO-1005', customer: 'Amazon', priority: 'High', technician: 'Karan Singh', status: 'Open', due: '2026-06-28' },
    { id: 'WO-1006', customer: 'Toyota', priority: 'Medium', technician: 'Meera Iyer', status: 'In Progress', due: '2026-06-29' },
    { id: 'WO-1007', customer: 'IKEA', priority: 'Low', technician: 'Arjun Mehta', status: 'Completed', due: '2026-06-22' },
    { id: 'WO-1008', customer: 'Bosch', priority: 'Critical', technician: 'Rahul Verma', status: 'Overdue', due: '2026-06-21' },
];
