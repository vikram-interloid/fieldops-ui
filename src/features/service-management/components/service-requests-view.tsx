'use client';

import { useMemo, useState } from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import {
    ArrowRightCircle,
    CheckCircle2,
    Eye,
    Inbox,
    LifeBuoy,
    Plus,
    ShieldAlert,
    Trash2,
    XCircle,
} from 'lucide-react';

import { autoGridStyle } from '@/components/ui/auto-grid';
import { Badge, type BadgeVariant } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { DataTable } from '@/components/ui/data-table';
import {
    Drawer,
    DrawerBody,
    DrawerContent,
    DrawerDescription,
    DrawerFooter,
    DrawerHeader,
    DrawerTitle,
    DrawerTrigger,
} from '@/components/ui/drawer';
import { FormField } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { StatCard } from '@/components/ui/stat-card';
import { Textarea } from '@/components/ui/textarea';
import { toast } from '@/components/ui/toast';
import { customerSeed } from '@/features/customers/data/customers';
import { technicianSeed } from '@/features/technicians/data/technicians';
import {
    SERVICE_TYPES,
    WORK_ORDER_PRIORITIES,
    type ServiceType,
    type WorkOrderPriority,
} from '@/features/work-orders/data/work-orders';
import { useMounted } from '@/hooks/use-mounted';
import { useCustomersStore } from '@/store/customers-store';
import { useTechniciansStore } from '@/store/technicians-store';
import { useWorkOrdersStore } from '@/store/work-orders-store';

import {
    type RequestChannel,
    type RequestStatus,
    type ServiceRequestRecord,
    useServiceRequestsStore,
} from '../store/service-requests-store';

const STATUS_VARIANT: Record<RequestStatus, BadgeVariant> = {
    New: 'primary',
    Triaging: 'warning',
    Approved: 'success',
    Converted: 'neutral',
    Declined: 'danger',
};

const PRIORITY_VARIANT: Record<WorkOrderPriority, BadgeVariant> = {
    Low: 'neutral',
    Medium: 'primary',
    High: 'warning',
    Critical: 'danger',
};

export function ServiceRequestsView() {
    const mounted = useMounted();
    const requests = useServiceRequestsStore((s) => s.items);
    const createRequest = useServiceRequestsStore((s) => s.createRequest);
    const updateStatus = useServiceRequestsStore((s) => s.updateStatus);
    const convertToWorkOrder = useServiceRequestsStore((s) => s.convertToWorkOrder);
    const removeRequest = useServiceRequestsStore((s) => s.removeRequest);

    const storeCustomers = useCustomersStore((s) => s.items);
    const customers = storeCustomers.length > 0 ? storeCustomers : customerSeed;
    const storeTechs = useTechniciansStore((s) => s.items);
    const technicians = storeTechs.length > 0 ? storeTechs : technicianSeed;
    const addWorkOrder = useWorkOrdersStore((s) => s.add);

    const [selected, setSelected] = useState<ServiceRequestRecord | null>(null);
    const [openCreate, setOpenCreate] = useState(false);
    const [triageNote, setTriageNote] = useState('');

    const [form, setForm] = useState({
        customer: customers[0]?.name ?? 'Pepsi',
        site: 'Main Facility',
        assetName: '',
        subject: '',
        description: '',
        channel: 'Customer Portal' as RequestChannel,
        serviceType: 'Repair' as ServiceType,
        priority: 'High' as WorkOrderPriority,
        requestedBy: '',
    });

    const stats = useMemo(() => {
        const open = requests.filter(
            (r) => r.status === 'New' || r.status === 'Triaging',
        ).length;
        const critical = requests.filter((r) => r.priority === 'Critical').length;
        const converted = requests.filter((r) => r.status === 'Converted').length;
        return {
            total: requests.length,
            open,
            critical,
            converted,
        };
    }, [requests]);

    const handleConvert = async (req: ServiceRequestRecord) => {
        const woNo = `WO-${Math.floor(1100 + Math.random() * 800)}`;
        const due = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
        try {
            await addWorkOrder({
                customer: req.customer,
                serviceType: req.serviceType,
                priority: req.priority,
                status: 'Open',
                technician: technicians[0]?.name ?? 'Arjun Mehta',
                location: req.site,
                due,
                estimatedHours: 2,
                description: `[${req.requestNo}] ${req.subject} — ${req.description}`,
            });
        } catch {
            // Local conversion continues when API is offline
        }
        convertToWorkOrder(req.id, woNo);
        if (selected?.id === req.id) {
            setSelected({ ...req, status: 'Converted', linkedWorkOrderNo: woNo });
        }
        toast.success(
            'Converted to Work Order',
            { description: `${req.requestNo} dispatched as ${woNo}.` },
        );
    };

    const columns: ColumnDef<ServiceRequestRecord>[] = useMemo(
        () => [
            {
                accessorKey: 'requestNo',
                header: 'Request #',
                meta: { filterVariant: 'text', filterLabel: 'Request #' },
                cell: ({ row }) => (
                    <div>
                        <p className="font-mono font-semibold text-(--text-primary)">
                            {row.original.requestNo}
                        </p>
                        <p className="text-xs text-(--text-secondary)">
                            {row.original.createdAt}
                        </p>
                    </div>
                ),
            },
            {
                accessorKey: 'subject',
                header: 'Issue & Customer',
                meta: { filterVariant: 'text', filterLabel: 'Subject' },
                cell: ({ row }) => (
                    <div className="max-w-xs">
                        <p className="truncate font-medium text-(--text-primary)">
                            {row.original.subject}
                        </p>
                        <p className="truncate text-xs text-(--text-secondary)">
                            {row.original.customer} · {row.original.site}
                        </p>
                    </div>
                ),
            },
            {
                accessorKey: 'channel',
                header: 'Channel',
                meta: {
                    filterVariant: 'enum',
                    filterLabel: 'Channel',
                    filterOptions: ['Customer Portal', 'Email', 'Phone', 'IoT Alert'],
                },
                cell: ({ getValue }) => (
                    <Badge variant="neutral">{getValue<string>()}</Badge>
                ),
            },
            {
                accessorKey: 'priority',
                header: 'Priority',
                meta: {
                    filterVariant: 'enum',
                    filterLabel: 'Priority',
                    filterOptions: [...WORK_ORDER_PRIORITIES],
                },
                cell: ({ getValue }) => {
                    const p = getValue<WorkOrderPriority>();
                    return (
                        <Badge dot variant={PRIORITY_VARIANT[p]}>
                            {p}
                        </Badge>
                    );
                },
            },
            {
                accessorKey: 'status',
                header: 'Status',
                meta: {
                    filterVariant: 'enum',
                    filterLabel: 'Status',
                    filterOptions: ['New', 'Triaging', 'Approved', 'Converted', 'Declined'],
                },
                cell: ({ row }) => (
                    <div className="flex flex-col gap-0.5">
                        <Badge variant={STATUS_VARIANT[row.original.status]}>
                            {row.original.status}
                        </Badge>
                        {row.original.linkedWorkOrderNo && (
                            <span className="text-[11px] font-mono text-primary">
                                {row.original.linkedWorkOrderNo}
                            </span>
                        )}
                    </div>
                ),
            },
            {
                id: 'actions',
                header: '',
                cell: ({ row }) => (
                    <div className="flex items-center justify-end gap-1">
                        <Button
                            size="sm"
                            variant="ghost"
                            aria-label="Open triage drawer"
                            onClick={() => {
                                setSelected(row.original);
                                setTriageNote(row.original.triageNotes ?? '');
                            }}
                        >
                            <Eye size={14} />
                        </Button>
                        {row.original.status !== 'Converted' &&
                            row.original.status !== 'Declined' && (
                                <Button
                                    size="sm"
                                    variant="outline"
                                    leftIcon={<ArrowRightCircle size={13} />}
                                    onClick={() => void handleConvert(row.original)}
                                >
                                    Convert to WO
                                </Button>
                            )}
                    </div>
                ),
            },
        ],
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [technicians],
    );

    const handleCreate = (e: React.FormEvent) => {
        e.preventDefault();
        if (!form.subject.trim()) return;
        createRequest({
            customer: form.customer,
            site: form.site.trim() || 'Primary Site',
            assetName: form.assetName.trim() || undefined,
            subject: form.subject.trim(),
            description: form.description.trim() || 'Submitted via triage queue',
            channel: form.channel,
            serviceType: form.serviceType,
            priority: form.priority,
            requestedBy: form.requestedBy.trim() || 'Site Contact',
        });
        toast.success('Service request logged', { description: 'Added to inbound triage queue.' });
        setForm((f) => ({ ...f, subject: '', description: '', assetName: '', requestedBy: '' }));
        setOpenCreate(false);
    };

    if (!mounted) {
        return (
            <div className="space-y-6">
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {Array.from({ length: 4 }).map((_, i) => (
                        <Skeleton key={i} className="h-32 w-full rounded-2xl" />
                    ))}
                </div>
                <Skeleton className="h-96 w-full rounded-2xl" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div style={autoGridStyle(230)} className="grid gap-4">
                <StatCard
                    title="Inbound Queue"
                    value={String(stats.total)}
                    change="+3 today"
                    icon={Inbox}
                    tone="primary"
                    chartData={[2, 3, 4, 3, 4, 5, stats.total]}
                />
                <StatCard
                    title="Pending Triage"
                    value={String(stats.open)}
                    change="SLA < 15m"
                    icon={LifeBuoy}
                    tone="warning"
                    chartData={[3, 2, 3, 2, 2, 2, stats.open]}
                />
                <StatCard
                    title="Critical Alerts"
                    value={String(stats.critical)}
                    change="IoT + Emergency"
                    icon={ShieldAlert}
                    tone={stats.critical > 0 ? 'danger' : 'success'}
                    chartData={[0, 1, 1, 0, 1, 1, stats.critical]}
                />
                <StatCard
                    title="Converted to WOs"
                    value={String(stats.converted)}
                    change="Auto-dispatched"
                    icon={CheckCircle2}
                    tone="success"
                    chartData={[1, 1, 2, 2, 3, 3, stats.converted]}
                />
            </div>

            <DataTable
                columns={columns}
                data={requests}
                searchPlaceholder="Search request #, customer, site, issue..."
                recordLabel="service requests"
                exportFileName="fieldops-service-requests"
                actions={
                    <Drawer open={openCreate} onOpenChange={setOpenCreate}>
                        <DrawerTrigger asChild>
                            <Button size="sm" leftIcon={<Plus size={15} />}>
                                Log Service Request
                            </Button>
                        </DrawerTrigger>
                        <DrawerContent className="max-w-xl sm:max-w-xl">
                            <DrawerHeader>
                                <DrawerTitle>Log Inbound Service Request</DrawerTitle>
                                <DrawerDescription>
                                    Capture a customer ticket from phone, email, portal, or telemetry alert.
                                </DrawerDescription>
                            </DrawerHeader>
                            <form onSubmit={handleCreate} className="flex flex-1 flex-col overflow-hidden">
                                <DrawerBody className="space-y-4">
                                <div className="grid gap-3 sm:grid-cols-2">
                                    <FormField label="Customer" required>
                                        <Select
                                            value={form.customer}
                                            onValueChange={(v) => setForm({ ...form, customer: v })}
                                        >
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {customers.map((c) => (
                                                    <SelectItem key={c.id} value={c.name}>
                                                        {c.name}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </FormField>
                                    <FormField label="Channel" required>
                                        <Select
                                            value={form.channel}
                                            onValueChange={(v) =>
                                                setForm({ ...form, channel: v as RequestChannel })
                                            }
                                        >
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {(['Customer Portal', 'Email', 'Phone', 'IoT Alert'] as const).map(
                                                    (ch) => (
                                                        <SelectItem key={ch} value={ch}>
                                                            {ch}
                                                        </SelectItem>
                                                    ),
                                                )}
                                            </SelectContent>
                                        </Select>
                                    </FormField>
                                    <FormField label="Service Type" required>
                                        <Select
                                            value={form.serviceType}
                                            onValueChange={(v) =>
                                                setForm({ ...form, serviceType: v as ServiceType })
                                            }
                                        >
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {SERVICE_TYPES.map((st) => (
                                                    <SelectItem key={st} value={st}>
                                                        {st}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </FormField>
                                    <FormField label="Priority" required>
                                        <Select
                                            value={form.priority}
                                            onValueChange={(v) =>
                                                setForm({
                                                    ...form,
                                                    priority: v as WorkOrderPriority,
                                                })
                                            }
                                        >
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {WORK_ORDER_PRIORITIES.map((p) => (
                                                    <SelectItem key={p} value={p}>
                                                        {p}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </FormField>
                                </div>
                                <div className="grid gap-3 sm:grid-cols-2">
                                    <FormField label="Site / Location" required>
                                        <Input
                                            required
                                            value={form.site}
                                            onChange={(e) => setForm({ ...form, site: e.target.value })}
                                        />
                                    </FormField>
                                    <FormField label="Requested By">
                                        <Input
                                            placeholder="Contact name"
                                            value={form.requestedBy}
                                            onChange={(e) =>
                                                setForm({ ...form, requestedBy: e.target.value })
                                            }
                                        />
                                    </FormField>
                                </div>
                                <FormField label="Subject" required>
                                    <Input
                                        required
                                        placeholder="Brief summary of the fault or request"
                                        value={form.subject}
                                        onChange={(e) => setForm({ ...form, subject: e.target.value })}
                                    />
                                </FormField>
                                <FormField label="Description">
                                    <Textarea
                                        rows={3}
                                        placeholder="Symptoms, error codes, or site access notes..."
                                        value={form.description}
                                        onChange={(e) =>
                                            setForm({ ...form, description: e.target.value })
                                        }
                                    />
                                </FormField>
                                </DrawerBody>
                                <DrawerFooter className="flex-row items-center justify-end gap-2">
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        onClick={() => setOpenCreate(false)}
                                    >
                                        Cancel
                                    </Button>
                                    <Button type="submit">Log Request</Button>
                                </DrawerFooter>
                            </form>
                        </DrawerContent>
                    </Drawer>
                }
            />

            <Drawer
                open={Boolean(selected)}
                onOpenChange={(open) => {
                    if (!open) setSelected(null);
                }}
            >
                <DrawerContent>
                    {selected && (
                        <>
                            <DrawerHeader>
                                <DrawerTitle>{selected.requestNo}</DrawerTitle>
                                <DrawerDescription>
                                    {selected.customer} · {selected.site}
                                </DrawerDescription>
                            </DrawerHeader>
                            <DrawerBody className="space-y-4">
                                <div className="flex flex-wrap items-center gap-2">
                                    <Badge variant={STATUS_VARIANT[selected.status]}>
                                        {selected.status}
                                    </Badge>
                                    <Badge variant={PRIORITY_VARIANT[selected.priority]}>
                                        {selected.priority} Priority
                                    </Badge>
                                    <Badge variant="neutral">{selected.channel}</Badge>
                                </div>

                                <div className="rounded-xl border border-(--border-subtle) p-4 space-y-2">
                                    <h4 className="font-semibold text-(--text-primary)">
                                        {selected.subject}
                                    </h4>
                                    <p className="text-sm text-(--text-secondary)">
                                        {selected.description}
                                    </p>
                                    <div className="pt-2 text-xs text-(--text-muted)">
                                        Reported by {selected.requestedBy} · {selected.createdAt}
                                        {selected.assetName ? ` · Asset: ${selected.assetName}` : ''}
                                    </div>
                                </div>

                                <FormField label="Triage Assessment Notes">
                                    <Textarea
                                        rows={3}
                                        value={triageNote}
                                        onChange={(e) => setTriageNote(e.target.value)}
                                        placeholder="Document entitlement check, severity justification, or parts needed..."
                                    />
                                </FormField>

                                {selected.linkedWorkOrderNo && (
                                    <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                                        Linked Work Order: <span className="font-mono">{selected.linkedWorkOrderNo}</span>
                                    </div>
                                )}
                            </DrawerBody>
                            <DrawerFooter className="flex flex-wrap items-center justify-between gap-2">
                                <ConfirmDialog
                                    title={`Delete request ${selected.requestNo}?`}
                                    description="This will permanently remove the inbound service request from the triage queue."
                                    onConfirm={() => {
                                        removeRequest(selected.id);
                                        setSelected(null);
                                        toast.success('Request deleted');
                                    }}
                                    trigger={
                                        <Button
                                            variant="danger"
                                            size="sm"
                                            leftIcon={<Trash2 size={14} />}
                                        >
                                            Delete
                                        </Button>
                                    }
                                />
                                <div className="flex items-center gap-2">
                                    {selected.status !== 'Converted' && (
                                        <>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                leftIcon={<XCircle size={14} />}
                                                onClick={() => {
                                                    updateStatus(selected.id, 'Declined', triageNote);
                                                    setSelected({
                                                        ...selected,
                                                        status: 'Declined',
                                                        triageNotes: triageNote,
                                                    });
                                                    toast.info('Request declined');
                                                }}
                                            >
                                                Decline
                                            </Button>
                                            <Button
                                                variant="secondary"
                                                size="sm"
                                                onClick={() => {
                                                    updateStatus(selected.id, 'Approved', triageNote);
                                                    setSelected({
                                                        ...selected,
                                                        status: 'Approved',
                                                        triageNotes: triageNote,
                                                    });
                                                    toast.success('Request approved for dispatch');
                                                }}
                                            >
                                                Approve
                                            </Button>
                                            <Button
                                                size="sm"
                                                leftIcon={<ArrowRightCircle size={14} />}
                                                onClick={() => void handleConvert(selected)}
                                            >
                                                Convert to WO
                                            </Button>
                                        </>
                                    )}
                                </div>
                            </DrawerFooter>
                        </>
                    )}
                </DrawerContent>
            </Drawer>
        </div>
    );
}
