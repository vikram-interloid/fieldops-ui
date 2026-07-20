import { z } from 'zod';

import {
    SERVICE_TYPES,
    WORK_ORDER_PRIORITIES,
} from '@/features/work-orders/data/work-orders';

export const CASE_STATUSES = [
    'New',
    'In Review',
    'Converted',
    'Rejected',
] as const;

export type CaseStatus = (typeof CASE_STATUSES)[number];

export type ServiceCase = {
    id: string;
    customerName: string;
    subject: string;
    description: string;
    serviceType: (typeof SERVICE_TYPES)[number];
    priority: (typeof WORK_ORDER_PRIORITIES)[number];
    location: string;
    status: CaseStatus;
    createdAt: string;
    workOrderId?: string;
    /** Operator orgs that opted in, and the one dispatch assigned (org ids). */
    interestedOperatorIds?: string[];
    assignedOperatorOrgId?: string;
};

/** An operator org a dispatcher can assign to a case. */
export type InterestedOperator = {
    orgId: string;
    name: string;
    region?: string;
    /** True when this operator expressed interest in the case. */
    interested?: boolean;
};

export const caseFormSchema = z.object({
    subject: z.string().min(3, 'Describe the issue briefly'),
    serviceType: z.enum(SERVICE_TYPES),
    priority: z.enum(WORK_ORDER_PRIORITIES),
    location: z.string().min(2, 'Where is the issue?'),
    description: z.string().min(5, 'Add a few details for the team'),
    /** Operator directory id the customer would prefer (optional hint). */
    preferredOperator: z.string().optional(),
});

export type CaseFormInput = z.infer<typeof caseFormSchema>;

export const caseSeed: ServiceCase[] = [
    {
        id: 'CASE-2001',
        customerName: 'Pepsi',
        subject: 'Chiller not cooling on the roof unit',
        description: 'The rooftop chiller has been blowing warm air since morning.',
        serviceType: 'Repair',
        priority: 'High',
        location: 'Andheri Bottling Plant — Rooftop Plant Room',
        status: 'New',
        createdAt: '2026-06-27',
    },
    {
        id: 'CASE-2002',
        customerName: 'Nestle',
        subject: 'Quarterly maintenance request',
        description: 'Please schedule the quarterly preventive maintenance for the RTU.',
        serviceType: 'Maintenance',
        priority: 'Medium',
        location: 'Gurgaon Distribution Center — Warehouse 3',
        status: 'In Review',
        createdAt: '2026-06-26',
    },
    {
        id: 'CASE-2003',
        customerName: 'Pepsi',
        subject: 'Compressor noise inspection',
        description: 'Unusual rattling noise from the compressor — needs a check.',
        serviceType: 'Inspection',
        priority: 'Low',
        location: 'Pune Warehouse — Bay 1',
        status: 'Converted',
        createdAt: '2026-06-24',
        workOrderId: 'WO-1006',
    },
];
