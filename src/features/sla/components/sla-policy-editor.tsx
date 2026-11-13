'use client';

import { useState, useEffect } from 'react';
import {
    ArrowLeft,
    Plus,
    Calendar,
    CalendarDays,
    Clock,
    Users,
    ChevronDown,
    X,
    Pencil,
    Trash2,
    Bell,
    Check,
    Palmtree,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import { toast } from '@/components/ui/toast';
import { cn } from '@/lib/cn';
import { useCustomersStore } from '@/store/customers-store';
import { useSlaPoliciesStore } from '@/store/sla-policies-store';
import { EditBusinessHoursDialog } from './edit-business-hours-dialog';
import { HolidayDialog } from './holiday-dialog';
import { SlaPoliciesModal } from './sla-policies-modal';
import type {
    SlaTimeUnit,
    SlaPriorityLevel,
    SlaHoliday,
} from '@/features/sla/types/sla-policy.types';

const PRIORITY_DOT_CLASS: Record<SlaPriorityLevel, string> = {
    Urgent: 'bg-danger',
    High: 'bg-warning',
    Normal: 'bg-info',
    Low: 'bg-success',
};

const ESCALATION_ROLES = [
    'Manager',
    'Supervisor',
    'Team Lead',
    'Dispatch Admin',
    'Director',
];

const TIME_UNITS: SlaTimeUnit[] = ['Minutes', 'Hours', 'Days'];

const DEFAULT_CUSTOMERS = [
    'Karthick Customer',
    'Apex Logistics',
    'Acme Corporation',
    'Starlight Hospitals',
    'Metro Infra Corp',
];

export function SlaPolicyEditor() {
    const policy = useSlaPoliciesStore((s) => s.getActivePolicy());
    const isSaving = useSlaPoliciesStore((s) => s.isSaving);
    const updateActivePolicy = useSlaPoliciesStore((s) => s.updateActivePolicy);
    const updateActiveTargets = useSlaPoliciesStore((s) => s.updateActiveTargets);
    const updateActiveBusinessHours = useSlaPoliciesStore((s) => s.updateActiveBusinessHours);
    const addHolidayToActive = useSlaPoliciesStore((s) => s.addHolidayToActive);
    const updateHolidayInActive = useSlaPoliciesStore((s) => s.updateHolidayInActive);
    const removeHolidayFromActive = useSlaPoliciesStore((s) => s.removeHolidayFromActive);
    const updateActiveNotifications = useSlaPoliciesStore((s) => s.updateActiveNotifications);
    const saveChanges = useSlaPoliciesStore((s) => s.saveChanges);

    // Customers store
    const storeCustomers = useCustomersStore((s) => s.items);
    const fetchCustomers = useCustomersStore((s) => s.fetch);

    useEffect(() => {
        if (storeCustomers.length === 0) {
            void fetchCustomers();
        }
    }, [storeCustomers.length, fetchCustomers]);

    // Available customers list combined
    const customerOptions = Array.from(
        new Set([
            ...DEFAULT_CUSTOMERS,
            ...storeCustomers.map((c) => c.name),
            ...policy.selectedCustomers,
        ]),
    );

    // Dialog state
    const [isPoliciesModalOpen, setIsPoliciesModalOpen] = useState(false);
    const [isBusinessHoursDialogOpen, setIsBusinessHoursDialogOpen] = useState(false);
    const [isHolidayDialogOpen, setIsHolidayDialogOpen] = useState(false);
    const [editingHoliday, setEditingHoliday] = useState<SlaHoliday | null>(null);
    const [isCustomerPopoverOpen, setIsCustomerPopoverOpen] = useState(false);
    const [customerSearch, setCustomerSearch] = useState('');

    const handleSave = async () => {
        await saveChanges();
        toast.success(`Changes to "${policy.name}" saved successfully`, {
            heading: 'SLA Policy',
        });
    };

    const handleTargetChange = (
        priority: SlaPriorityLevel,
        field: 'firstResponseValue' | 'firstResponseUnit' | 'resolutionValue' | 'resolutionUnit',
        val: number | SlaTimeUnit,
    ) => {
        const next = policy.targets.map((t) =>
            t.priority === priority ? { ...t, [field]: val } : t,
        );
        updateActiveTargets(next);
    };

    const toggleCustomer = (custName: string) => {
        if (policy.selectedCustomers.includes(custName)) {
            updateActivePolicy({
                selectedCustomers: policy.selectedCustomers.filter((c) => c !== custName),
            });
        } else {
            updateActivePolicy({
                selectedCustomers: [...policy.selectedCustomers, custName],
            });
        }
    };

    const removeCustomer = (custName: string) => {
        updateActivePolicy({
            selectedCustomers: policy.selectedCustomers.filter((c) => c !== custName),
        });
    };

    const handleOpenEditHoliday = (holiday: SlaHoliday) => {
        setEditingHoliday(holiday);
        setIsHolidayDialogOpen(true);
    };

    const handleOpenAddHoliday = () => {
        setEditingHoliday(null);
        setIsHolidayDialogOpen(true);
    };

    const handleSaveHoliday = (hData: { name: string; date: string; repeat: 'Once' | 'Every year' }) => {
        if (editingHoliday) {
            updateHolidayInActive(editingHoliday.id, hData);
            toast.success(`Holiday "${hData.name}" updated`, {
                heading: 'Business Calendar',
            });
        } else {
            addHolidayToActive(hData);
            toast.success(`Holiday "${hData.name}" added`, {
                heading: 'Business Calendar',
            });
        }
    };

    const handleDeleteHoliday = (holiday: SlaHoliday) => {
        removeHolidayFromActive(holiday.id);
        toast.success(`Holiday "${holiday.name}" removed`, {
            heading: 'Business Calendar',
        });
    };

    // Filtered customers for dropdown
    const filteredCustomers = customerOptions.filter((c) =>
        c.toLowerCase().includes(customerSearch.toLowerCase()),
    );

    return (
        <div className="w-full space-y-6 pb-16">
            {/* Page Header */}
            <div className="space-y-3">
                <button
                    type="button"
                    onClick={() => setIsPoliciesModalOpen(true)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline cursor-pointer group"
                >
                    <ArrowLeft size={14} className="transition-transform group-hover:-translate-x-0.5" />
                    <span>SLA policies</span>
                </button>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                        <div className="flex items-center gap-3 flex-wrap">
                            <h1 className="text-2xl font-bold tracking-tight text-(--text-primary) capitalize">
                                {policy.name || 'Main User Policy'}
                            </h1>
                            <Badge
                                variant={policy.status === 'Active' ? 'success' : 'neutral'}
                            >
                                {policy.status}
                            </Badge>
                        </div>
                        <p className="text-sm text-(--text-secondary)">
                            Define how quickly your team should respond to and resolve customer tickets.
                        </p>
                    </div>

                    <div className="flex items-center gap-2">
                        <Button
                            type="button"
                            variant="primary"
                            loading={isSaving}
                            leftIcon={!isSaving && <Plus size={16} />}
                            onClick={handleSave}
                        >
                            Save changes
                        </Button>
                    </div>
                </div>
            </div>

            {/* Main Form Grid - 2 Columns */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
                {/* LEFT COLUMN */}
                <div className="space-y-6">
                    {/* 1. Basic Information Card */}
                    <section className="form-fields space-y-5 rounded-xl bg-[color-mix(in_srgb,var(--text-secondary)_6%,var(--surface))] p-5 shadow-xs">
                        <div className="flex items-center gap-2.5">
                            <div className="size-6 rounded-full bg-primary text-white text-xs font-bold flex items-center justify-center shrink-0">
                                1
                            </div>
                            <h2 className="text-sm font-semibold text-(--text-primary)">
                                Basic Information
                            </h2>
                        </div>

                        {/* Policy Name */}
                        <div className="space-y-1.5">
                            <Label className="text-xs font-medium text-(--text-primary)">
                                Policy name <span className="text-danger">*</span>
                            </Label>
                            <Input
                                value={policy.name}
                                onChange={(e) => updateActivePolicy({ name: e.target.value })}
                                placeholder="e.g. main user policy"
                            />
                        </div>

                        {/* Status */}
                        <div className="space-y-1.5">
                            <Label className="text-xs font-medium text-(--text-primary)">
                                Status
                            </Label>
                            <Select
                                value={policy.status}
                                onValueChange={(val) =>
                                    updateActivePolicy({ status: val as 'Active' | 'Inactive' | 'Draft' })
                                }
                            >
                                <SelectTrigger className="w-full">
                                    <SelectValue placeholder="Select status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Active">Active</SelectItem>
                                    <SelectItem value="Inactive">Inactive</SelectItem>
                                    <SelectItem value="Draft">Draft</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        {/* Description */}
                        <div className="space-y-1.5">
                            <Label className="text-xs font-medium text-(--text-primary)">
                                Description
                            </Label>
                            <Textarea
                                value={policy.description}
                                onChange={(e) => updateActivePolicy({ description: e.target.value })}
                                placeholder="Describe when this policy should be used..."
                                className="min-h-[85px]"
                            />
                        </div>

                        {/* Applies To */}
                        <div className="space-y-3 pt-1">
                            <Label className="text-xs font-medium text-(--text-primary)">
                                Applies to
                            </Label>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {/* All tickets */}
                                <div
                                    onClick={() => updateActivePolicy({ appliesTo: 'all' })}
                                    className={cn(
                                        'p-4 rounded-xl border transition-all cursor-pointer flex items-start gap-3',
                                        policy.appliesTo === 'all'
                                            ? 'border-primary bg-[color-mix(in_srgb,var(--primary)_8%,var(--surface))] ring-1 ring-primary/25 shadow-xs'
                                            : 'border-(--border) bg-surface hover:border-(--text-secondary)/40',
                                    )}
                                >
                                    <div className="pt-0.5 shrink-0">
                                        <div
                                            className={cn(
                                                'size-4 rounded-full border flex items-center justify-center transition-colors',
                                                policy.appliesTo === 'all'
                                                    ? 'border-primary'
                                                    : 'border-(--border)',
                                            )}
                                        >
                                            {policy.appliesTo === 'all' && (
                                                <div className="size-2 rounded-full bg-primary" />
                                            )}
                                        </div>
                                    </div>
                                    <div className="space-y-0.5">
                                        <span className="text-sm font-semibold text-(--text-primary) block">
                                            All tickets
                                        </span>
                                        <p className="text-xs text-(--text-secondary)">
                                            Every customer&apos;s tickets use this policy.
                                        </p>
                                    </div>
                                </div>

                                {/* Selected customers */}
                                <div
                                    onClick={() => updateActivePolicy({ appliesTo: 'selected' })}
                                    className={cn(
                                        'p-4 rounded-xl border transition-all cursor-pointer flex items-start gap-3',
                                        policy.appliesTo === 'selected'
                                            ? 'border-primary bg-[color-mix(in_srgb,var(--primary)_8%,var(--surface))] ring-1 ring-primary/25 shadow-xs'
                                            : 'border-(--border) bg-surface hover:border-(--text-secondary)/40',
                                    )}
                                >
                                    <div className="pt-0.5 shrink-0">
                                        <div
                                            className={cn(
                                                'size-4 rounded-full border flex items-center justify-center transition-colors',
                                                policy.appliesTo === 'selected'
                                                    ? 'border-primary'
                                                    : 'border-(--border)',
                                            )}
                                        >
                                            {policy.appliesTo === 'selected' && (
                                                <div className="size-2 rounded-full bg-primary" />
                                            )}
                                        </div>
                                    </div>
                                    <div className="space-y-0.5">
                                        <span className="text-sm font-semibold text-(--text-primary) block">
                                            Selected customers
                                        </span>
                                        <p className="text-xs text-(--text-secondary)">
                                            Only tickets from the customers you pick.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Customer Multi-Selector (Shown when 'selected' is active) */}
                            {policy.appliesTo === 'selected' && (
                                <div className="space-y-2 pt-1">
                                    <Popover
                                        open={isCustomerPopoverOpen}
                                        onOpenChange={setIsCustomerPopoverOpen}
                                    >
                                        <PopoverTrigger asChild>
                                            <button
                                                type="button"
                                                className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg border border-(--border) bg-surface hover:border-(--text-secondary)/40 text-sm transition-colors text-left"
                                            >
                                                <div className="flex items-center gap-2 text-(--text-primary)">
                                                    <Users size={16} className="text-(--text-secondary)" />
                                                    <span>
                                                        {policy.selectedCustomers.length === 0
                                                            ? 'Select customers'
                                                            : `${policy.selectedCustomers.length} customer${policy.selectedCustomers.length > 1 ? 's' : ''} selected`}
                                                    </span>
                                                </div>
                                                <ChevronDown size={16} className="text-(--text-secondary)" />
                                            </button>
                                        </PopoverTrigger>
                                        <PopoverContent className="w-80 p-2" align="start">
                                            <Input
                                                placeholder="Search customer..."
                                                value={customerSearch}
                                                onChange={(e) => setCustomerSearch(e.target.value)}
                                                className="mb-2 h-8 text-xs"
                                            />
                                            <div className="max-h-56 overflow-y-auto space-y-1">
                                                {filteredCustomers.length === 0 ? (
                                                    <p className="text-xs text-(--text-secondary) p-2 text-center">
                                                        No customers found
                                                    </p>
                                                ) : (
                                                    filteredCustomers.map((cust) => {
                                                        const isChecked = policy.selectedCustomers.includes(cust);
                                                        return (
                                                            <div
                                                                key={cust}
                                                                onClick={() => toggleCustomer(cust)}
                                                                className={cn(
                                                                    'flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs cursor-pointer transition-colors',
                                                                    isChecked
                                                                        ? 'bg-[color-mix(in_srgb,var(--primary)_12%,var(--surface))] text-primary font-medium'
                                                                        : 'hover:bg-[color-mix(in_srgb,var(--text-secondary)_10%,var(--surface))] text-(--text-primary)',
                                                                )}
                                                            >
                                                                <span>{cust}</span>
                                                                {isChecked && <Check size={14} />}
                                                            </div>
                                                        );
                                                    })
                                                )}
                                            </div>
                                        </PopoverContent>
                                    </Popover>

                                    {/* Selected customer chips */}
                                    {policy.selectedCustomers.length > 0 && (
                                        <div className="flex flex-wrap gap-1.5 pt-1">
                                            {policy.selectedCustomers.map((c) => (
                                                <span
                                                    key={c}
                                                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-surface text-xs font-medium text-(--text-primary) border border-(--border)"
                                                >
                                                    {c}
                                                    <button
                                                        type="button"
                                                        onClick={() => removeCustomer(c)}
                                                        className="hover:text-danger text-(--text-secondary) cursor-pointer"
                                                    >
                                                        <X size={12} />
                                                    </button>
                                                </span>
                                            ))}
                                        </div>
                                    )}

                                    <p className="text-xs text-(--text-secondary)">
                                        Choose which customers&apos; tickets this policy covers.
                                    </p>
                                </div>
                            )}

                            {/* Default SLA Checkbox Card */}
                            <div
                                onClick={() => updateActivePolicy({ isDefault: !policy.isDefault })}
                                className={cn(
                                    'p-4 rounded-xl border transition-all cursor-pointer flex items-start gap-3 mt-3',
                                    policy.isDefault
                                        ? 'border-primary bg-[color-mix(in_srgb,var(--primary)_8%,var(--surface))] ring-1 ring-primary/25 shadow-xs'
                                        : 'border-(--border) bg-surface hover:border-(--text-secondary)/40',
                                )}
                            >
                                <div className="pt-0.5 shrink-0">
                                    <div
                                        className={cn(
                                            'size-4 rounded-full border flex items-center justify-center transition-colors',
                                            policy.isDefault
                                                ? 'border-primary'
                                                : 'border-(--border)',
                                        )}
                                    >
                                        {policy.isDefault && (
                                            <div className="size-2 rounded-full bg-primary" />
                                        )}
                                    </div>
                                </div>
                                <div className="space-y-0.5">
                                    <span className="text-sm font-semibold text-(--text-primary) block">
                                        Default SLA
                                    </span>
                                    <p className="text-xs text-(--text-secondary)">
                                        This policy will be used when no customer-specific SLA matches.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* 2. SLA Targets by Priority Card */}
                    <section className="form-fields space-y-4 rounded-xl bg-[color-mix(in_srgb,var(--text-secondary)_6%,var(--surface))] p-5 shadow-xs">
                        <div className="flex items-center gap-2.5">
                            <div className="size-6 rounded-full bg-primary text-white text-xs font-bold flex items-center justify-center shrink-0">
                                2
                            </div>
                            <h2 className="text-sm font-semibold text-(--text-primary)">
                                SLA Targets by Priority
                            </h2>
                        </div>

                        <p className="text-xs text-(--text-secondary) leading-relaxed">
                            Set the first response and resolution time for each ticket priority. Times must get longer as priority drops: urgent is the tightest, low the loosest.
                        </p>

                        <div className="border border-(--border) rounded-xl overflow-hidden mt-2 bg-surface">
                            {/* Table Header */}
                            <div className="grid grid-cols-12 gap-2 px-4 py-2.5 bg-[color-mix(in_srgb,var(--text-secondary)_8%,var(--surface))] border-b border-(--border) text-xs font-semibold text-(--text-secondary)">
                                <div className="col-span-4">Priority</div>
                                <div className="col-span-4">First Response Time</div>
                                <div className="col-span-4">Resolution Time</div>
                            </div>

                            {/* Priority Rows */}
                            <div className="divide-y divide-(--border-subtle)">
                                {policy.targets.map((target) => (
                                    <div
                                        key={target.priority}
                                        className="grid grid-cols-12 gap-2 px-4 py-3 items-center hover:bg-[color-mix(in_srgb,var(--text-secondary)_4%,var(--surface))] transition-colors"
                                    >
                                        {/* Priority Name + Dot */}
                                        <div className="col-span-4 flex items-center gap-2">
                                            <span
                                                className={cn(
                                                    'size-2.5 rounded-full shrink-0',
                                                    PRIORITY_DOT_CLASS[target.priority],
                                                )}
                                            />
                                            <span className="text-sm font-semibold text-(--text-primary)">
                                                {target.priority}
                                            </span>
                                        </div>

                                        {/* First Response Time */}
                                        <div className="col-span-4 flex items-center gap-1.5">
                                            <Input
                                                type="number"
                                                min={1}
                                                value={target.firstResponseValue}
                                                onChange={(e) =>
                                                    handleTargetChange(
                                                        target.priority,
                                                        'firstResponseValue',
                                                        Math.max(1, Number(e.target.value) || 1),
                                                    )
                                                }
                                                className="w-16 h-9 px-2 text-center text-xs font-semibold"
                                            />
                                            <Select
                                                value={target.firstResponseUnit}
                                                onValueChange={(val) =>
                                                    handleTargetChange(
                                                        target.priority,
                                                        'firstResponseUnit',
                                                        val as SlaTimeUnit,
                                                    )
                                                }
                                            >
                                                <SelectTrigger className="h-9 min-w-[5rem] text-xs px-2">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {TIME_UNITS.map((u) => (
                                                        <SelectItem key={u} value={u} className="text-xs">
                                                            {target.firstResponseValue === 1 && u.endsWith('s')
                                                                ? u.slice(0, -1)
                                                                : u}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>

                                        {/* Resolution Time */}
                                        <div className="col-span-4 flex items-center gap-1.5">
                                            <Input
                                                type="number"
                                                min={1}
                                                value={target.resolutionValue}
                                                onChange={(e) =>
                                                    handleTargetChange(
                                                        target.priority,
                                                        'resolutionValue',
                                                        Math.max(1, Number(e.target.value) || 1),
                                                    )
                                                }
                                                className="w-16 h-9 px-2 text-center text-xs font-semibold"
                                            />
                                            <Select
                                                value={target.resolutionUnit}
                                                onValueChange={(val) =>
                                                    handleTargetChange(
                                                        target.priority,
                                                        'resolutionUnit',
                                                        val as SlaTimeUnit,
                                                    )
                                                }
                                            >
                                                <SelectTrigger className="h-9 min-w-[5rem] text-xs px-2">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {TIME_UNITS.map((u) => (
                                                        <SelectItem key={u} value={u} className="text-xs">
                                                            {target.resolutionValue === 1 && u.endsWith('s')
                                                                ? u.slice(0, -1)
                                                                : u}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </section>
                </div>

                {/* RIGHT COLUMN */}
                <div className="space-y-6">
                    {/* 3. Time Calculation Card */}
                    <section className="form-fields space-y-4 rounded-xl bg-[color-mix(in_srgb,var(--text-secondary)_6%,var(--surface))] p-5 shadow-xs">
                        <div className="flex items-center gap-2.5">
                            <div className="size-6 rounded-full bg-primary text-white text-xs font-bold flex items-center justify-center shrink-0">
                                3
                            </div>
                            <h2 className="text-sm font-semibold text-(--text-primary)">
                                Time Calculation
                            </h2>
                        </div>

                        <p className="text-xs text-(--text-secondary)">
                            Choose how SLA time should be calculated.
                        </p>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                            {/* 24/7 Option */}
                            <div
                                onClick={() => updateActivePolicy({ calculationType: '24/7' })}
                                className={cn(
                                    'p-4 rounded-xl border transition-all cursor-pointer flex items-start gap-3',
                                    policy.calculationType === '24/7'
                                        ? 'border-primary bg-[color-mix(in_srgb,var(--primary)_8%,var(--surface))] ring-1 ring-primary/25 shadow-xs'
                                        : 'border-(--border) bg-surface hover:border-(--text-secondary)/40',
                                )}
                            >
                                <div className="pt-0.5 shrink-0">
                                    <div
                                        className={cn(
                                            'size-4 rounded-full border flex items-center justify-center transition-colors',
                                            policy.calculationType === '24/7'
                                                ? 'border-primary'
                                                : 'border-(--border)',
                                        )}
                                    >
                                        {policy.calculationType === '24/7' && (
                                            <div className="size-2 rounded-full bg-primary" />
                                        )}
                                    </div>
                                </div>
                                <div className="space-y-0.5">
                                    <div className="flex items-center gap-1.5">
                                        <Clock size={15} className="text-(--text-secondary)" />
                                        <span className="text-sm font-semibold text-(--text-primary)">
                                            24/7
                                        </span>
                                    </div>
                                    <p className="text-xs text-(--text-secondary)">
                                        SLA is calculated 24/7.
                                    </p>
                                </div>
                            </div>

                            {/* Business Hours Option */}
                            <div
                                onClick={() => updateActivePolicy({ calculationType: 'business_hours' })}
                                className={cn(
                                    'p-4 rounded-xl border transition-all cursor-pointer flex items-start gap-3',
                                    policy.calculationType === 'business_hours'
                                        ? 'border-primary bg-[color-mix(in_srgb,var(--primary)_8%,var(--surface))] ring-1 ring-primary/25 shadow-xs'
                                        : 'border-(--border) bg-surface hover:border-(--text-secondary)/40',
                                )}
                            >
                                <div className="pt-0.5 shrink-0">
                                    <div
                                        className={cn(
                                            'size-4 rounded-full border flex items-center justify-center transition-colors',
                                            policy.calculationType === 'business_hours'
                                                ? 'border-primary'
                                                : 'border-(--border)',
                                        )}
                                    >
                                        {policy.calculationType === 'business_hours' && (
                                            <div className="size-2 rounded-full bg-primary" />
                                        )}
                                    </div>
                                </div>
                                <div className="space-y-0.5">
                                    <div className="flex items-center gap-1.5">
                                        <CalendarDays size={15} className="text-primary" />
                                        <span className="text-sm font-semibold text-(--text-primary)">
                                            Business Hours
                                        </span>
                                    </div>
                                    <p className="text-xs text-(--text-secondary)">
                                        SLA is calculated only during working days/hours.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* 4. Business Hours Card */}
                    <section className="form-fields space-y-4 rounded-xl bg-[color-mix(in_srgb,var(--text-secondary)_6%,var(--surface))] p-5 shadow-xs">
                        <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-2.5">
                                <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[color-mix(in_srgb,var(--primary)_12%,transparent)] text-primary shrink-0">
                                    <CalendarDays size={16} />
                                </span>
                                <div>
                                    <h3 className="text-sm font-semibold text-(--text-primary)">
                                        Business Hours
                                    </h3>
                                    <p className="text-xs text-(--text-secondary)">
                                        Define your team&apos;s working hours for SLA calculation.
                                    </p>
                                </div>
                            </div>
                            <Button
                                size="sm"
                                variant="secondary"
                                onClick={() => setIsBusinessHoursDialogOpen(true)}
                                className="text-xs shrink-0"
                            >
                                Edit business hours
                            </Button>
                        </div>

                        {/* Summary Box */}
                        <div className="rounded-xl border border-(--border) bg-surface p-4 space-y-3">
                            <div className="grid grid-cols-2 gap-4 divide-x divide-(--border)">
                                {/* Working Days */}
                                <div className="space-y-1">
                                    <div className="flex items-center gap-1.5 text-xs text-(--text-secondary)">
                                        <Calendar size={13} />
                                        <span className="font-medium">Working days</span>
                                    </div>
                                    <p className="text-sm font-semibold text-(--text-primary)">
                                        {policy.businessHours.workingDays[0]} –{' '}
                                        {policy.businessHours.workingDays[policy.businessHours.workingDays.length - 1]}
                                    </p>
                                </div>

                                {/* Working Hours */}
                                <div className="pl-4 space-y-1">
                                    <div className="flex items-center gap-1.5 text-xs text-(--text-secondary)">
                                        <Clock size={13} />
                                        <span className="font-medium">Working hours</span>
                                    </div>
                                    <p className="text-sm font-semibold text-(--text-primary)">
                                        {policy.businessHours.startTime} – {policy.businessHours.endTime}
                                    </p>
                                </div>
                            </div>

                            {/* Holiday configured link */}
                            <div className="pt-2 border-t border-(--border) flex items-center gap-1.5 text-xs text-(--text-secondary)">
                                <Palmtree size={13} className="text-primary" />
                                <span>
                                    {policy.holidays.length} holiday{policy.holidays.length === 1 ? '' : 's'} configured
                                </span>
                            </div>
                        </div>
                    </section>

                    {/* 5. Holidays Card */}
                    <section className="form-fields space-y-4 rounded-xl bg-[color-mix(in_srgb,var(--text-secondary)_6%,var(--surface))] p-5 shadow-xs">
                        <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-2.5">
                                <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[color-mix(in_srgb,var(--primary)_12%,transparent)] text-primary shrink-0">
                                    <Calendar size={16} />
                                </span>
                                <div>
                                    <h3 className="text-sm font-semibold text-(--text-primary)">
                                        Holidays
                                    </h3>
                                    <p className="text-xs text-(--text-secondary)">
                                        Days excluded from SLA time calculation.
                                    </p>
                                </div>
                            </div>
                            <Button
                                size="sm"
                                variant="secondary"
                                leftIcon={<Plus size={14} />}
                                onClick={handleOpenAddHoliday}
                                className="text-xs shrink-0"
                            >
                                Add holiday
                            </Button>
                        </div>

                        {/* Holidays Table */}
                        <div className="border border-(--border) rounded-xl overflow-hidden bg-surface">
                            <div className="grid grid-cols-12 gap-2 px-4 py-2.5 bg-[color-mix(in_srgb,var(--text-secondary)_8%,var(--surface))] border-b border-(--border) text-xs font-semibold text-(--text-secondary)">
                                <div className="col-span-4">Holiday name</div>
                                <div className="col-span-4">Date</div>
                                <div className="col-span-2">Repeat</div>
                                <div className="col-span-2 text-right">Actions</div>
                            </div>

                            <div className="divide-y divide-(--border-subtle)">
                                {policy.holidays.length === 0 ? (
                                    <div className="py-6 text-center text-xs text-(--text-secondary)">
                                        No holidays configured yet.
                                    </div>
                                ) : (
                                    policy.holidays.map((holiday) => (
                                        <div
                                            key={holiday.id}
                                            className="grid grid-cols-12 gap-2 px-4 py-3 items-center hover:bg-[color-mix(in_srgb,var(--text-secondary)_4%,var(--surface))] transition-colors"
                                        >
                                            <div className="col-span-4 text-sm font-semibold text-(--text-primary) capitalize">
                                                {holiday.name}
                                            </div>
                                            <div className="col-span-4 text-xs text-(--text-secondary)">
                                                {holiday.date}
                                            </div>
                                            <div className="col-span-2">
                                                <Badge variant="neutral">
                                                    {holiday.repeat}
                                                </Badge>
                                            </div>
                                            <div className="col-span-2 flex items-center justify-end gap-1">
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => handleOpenEditHoliday(holiday)}
                                                    className="h-7 w-7 p-0 text-(--text-secondary)"
                                                    title="Edit Holiday"
                                                >
                                                    <Pencil size={13} />
                                                </Button>
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => handleDeleteHoliday(holiday)}
                                                    className="h-7 w-7 p-0 text-danger hover:bg-[color-mix(in_srgb,var(--danger)_10%,transparent)]"
                                                    title="Delete Holiday"
                                                >
                                                    <Trash2 size={13} />
                                                </Button>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </section>

                    {/* 6. Notifications (Optional) Card */}
                    <section className="form-fields space-y-5 rounded-xl bg-[color-mix(in_srgb,var(--text-secondary)_6%,var(--surface))] p-5 shadow-xs">
                        <div className="flex items-center gap-2.5">
                            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[color-mix(in_srgb,var(--primary)_12%,transparent)] text-primary shrink-0">
                                <Bell size={16} />
                            </span>
                            <div className="flex items-center gap-1.5">
                                <h3 className="text-sm font-semibold text-(--text-primary)">
                                    Notifications
                                </h3>
                                <span className="text-xs text-(--text-secondary) font-normal">
                                    (Optional)
                                </span>
                            </div>
                        </div>

                        <div className="space-y-4 pt-1">
                            {/* Row 1: Notify assignee before breach */}
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                <div className="flex items-center gap-3">
                                    <Switch
                                        checked={policy.notifications.notifyBeforeBreach}
                                        onCheckedChange={(checked) =>
                                            updateActiveNotifications({ notifyBeforeBreach: checked })
                                        }
                                    />
                                    <span className="text-sm font-medium text-(--text-primary)">
                                        Notify assignee before breach
                                    </span>
                                </div>

                                <div className="flex items-center gap-2 pl-9 sm:pl-0">
                                    <Input
                                        type="number"
                                        min={1}
                                        value={policy.notifications.notifyBeforeBreachValue}
                                        onChange={(e) =>
                                            updateActiveNotifications({
                                                notifyBeforeBreachValue: Math.max(1, Number(e.target.value) || 1),
                                            })
                                        }
                                        disabled={!policy.notifications.notifyBeforeBreach}
                                        className="w-16 h-9 px-2 text-center text-xs font-semibold"
                                    />
                                    <Select
                                        value={policy.notifications.notifyBeforeBreachUnit}
                                        onValueChange={(val) =>
                                            updateActiveNotifications({
                                                notifyBeforeBreachUnit: val as SlaTimeUnit,
                                            })
                                        }
                                        disabled={!policy.notifications.notifyBeforeBreach}
                                    >
                                        <SelectTrigger className="h-9 min-w-[5.5rem] text-xs px-2">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {TIME_UNITS.map((u) => (
                                                <SelectItem key={u} value={u} className="text-xs">
                                                    {policy.notifications.notifyBeforeBreachValue === 1 && u.endsWith('s')
                                                        ? u.slice(0, -1)
                                                        : u}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <span className="text-xs text-(--text-secondary) whitespace-nowrap">
                                        Before the SLA deadline
                                    </span>
                                </div>
                            </div>

                            {/* Row 2: Escalate on breach */}
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                <div className="flex items-center gap-3">
                                    <Switch
                                        checked={policy.notifications.escalateOnBreach}
                                        onCheckedChange={(checked) =>
                                            updateActiveNotifications({ escalateOnBreach: checked })
                                        }
                                    />
                                    <span className="text-sm font-medium text-(--text-primary)">
                                        Escalate on breach
                                    </span>
                                </div>

                                <div className="flex items-center gap-2 pl-9 sm:pl-0">
                                    <Select
                                        value={policy.notifications.escalateToRole}
                                        onValueChange={(val) =>
                                            updateActiveNotifications({ escalateToRole: val })
                                        }
                                        disabled={!policy.notifications.escalateOnBreach}
                                    >
                                        <SelectTrigger className="h-9 min-w-[7rem] text-xs px-2">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {ESCALATION_ROLES.map((role) => (
                                                <SelectItem key={role} value={role} className="text-xs">
                                                    {role}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <span className="text-xs text-(--text-secondary)">
                                        Automatically escalate the ticket if SLA is breached.
                                    </span>
                                </div>
                            </div>
                        </div>
                    </section>
                </div>
            </div>

            {/* Modals & Dialogs */}
            <SlaPoliciesModal
                open={isPoliciesModalOpen}
                onOpenChange={setIsPoliciesModalOpen}
            />

            <EditBusinessHoursDialog
                open={isBusinessHoursDialogOpen}
                onOpenChange={setIsBusinessHoursDialogOpen}
                businessHours={policy.businessHours}
                onSave={updateActiveBusinessHours}
            />

            <HolidayDialog
                open={isHolidayDialogOpen}
                onOpenChange={setIsHolidayDialogOpen}
                holiday={editingHoliday}
                onSave={handleSaveHoliday}
            />
        </div>
    );
}
