'use client';

import { useState, type ReactNode } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { Button } from '@/components/ui/button';
import {
    Drawer,
    DrawerBody,
    DrawerClose,
    DrawerContent,
    DrawerDescription,
    DrawerFooter,
    DrawerHeader,
    DrawerTitle,
    DrawerTrigger,
} from '@/components/ui/drawer';
import { FormField, FormSelect } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { toast } from '@/components/ui/toast';
import { useCasesStore } from '@/store/cases-store';
import { useCustomersStore } from '@/store/customers-store';
import { useOperatorsStore } from '@/store/operators-store';
import {
    SERVICE_TYPES,
    WORK_ORDER_PRIORITIES,
} from '@/features/work-orders/data/work-orders';

import { type CaseFormInput, caseFormSchema } from '../data/cases';

const emptyDefaults: CaseFormInput = {
    subject: '',
    serviceType: 'Repair',
    priority: 'Medium',
    location: '',
    description: '',
    preferredOperator: '',
};

export function CaseFormDialog({
    trigger,
    customerName: propCustomerName,
}: Readonly<{
    trigger: ReactNode;
    customerName?: string;
}>) {
    const [open, setOpen] = useState(false);
    const [customerInput, setCustomerInput] = useState(propCustomerName ?? '');
    const [submitError, setSubmitError] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const add = useCasesStore((s) => s.add);
    const operators = useOperatorsStore((s) => s.items);
    const fetchOperators = useOperatorsStore((s) => s.fetch);
    const operatorsHydrated = useOperatorsStore((s) => s.hydrated);
    const customers = useCustomersStore((s) => s.items);
    const fetchCustomers = useCustomersStore((s) => s.fetch);
    const customersHydrated = useCustomersStore((s) => s.hydrated);

    const operatorOptions = [
        { value: '', label: 'No preference' },
        ...operators.map((o) => ({ value: o.id, label: o.name })),
    ];

    const {
        register,
        handleSubmit,
        control,
        reset,
        formState: { errors },
    } = useForm<CaseFormInput>({
        resolver: zodResolver(caseFormSchema),
        defaultValues: emptyDefaults,
    });

    const handleOpenChange = (nextOpen: boolean) => {
        if (nextOpen) {
            reset(emptyDefaults);
            setSubmitError(null);
            setCustomerInput(propCustomerName ?? (customers[0]?.name ?? ''));
            if (!operatorsHydrated) void fetchOperators();
            if (!propCustomerName && !customersHydrated) void fetchCustomers();
        }
        setOpen(nextOpen);
    };

    const onSubmit = async (values: CaseFormInput) => {
        const finalCustomer = propCustomerName || customerInput;
        if (!finalCustomer.trim()) {
            setSubmitError('Please select or enter a customer.');
            return;
        }
        setSubmitting(true);
        setSubmitError(null);
        try {
            await add(finalCustomer, values);
            toast.success('Case submitted successfully', {
                heading: 'Service Cases',
            });
            setOpen(false);
        } catch (e) {
            const msg =
                e instanceof Error ? e.message : 'Could not create the case.';
            setSubmitError(msg);
            toast.error(msg, { heading: 'Service Cases' });
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <Drawer open={open} onOpenChange={handleOpenChange}>
            <DrawerTrigger asChild>{trigger}</DrawerTrigger>
            <DrawerContent className="max-w-xl sm:max-w-xl">
                <DrawerHeader>
                    <DrawerTitle>Raise a Case</DrawerTitle>
                    <DrawerDescription>
                        Tell us what needs attention. Our dispatch team will
                        review and schedule it.
                    </DrawerDescription>
                </DrawerHeader>

                <form onSubmit={handleSubmit(onSubmit)} className="flex flex-1 flex-col overflow-hidden">
                    <DrawerBody className="space-y-4">
                    {/* Shaded field group — same treatment as FormSection. */}
                    <div className="form-fields space-y-4 rounded-xl bg-[color-mix(in_srgb,var(--text-secondary)_5%,var(--surface))] p-5">
                        {!propCustomerName && (
                            <FormField label="Customer" required>
                                {customers.length > 0 ? (
                                    <select
                                        value={customerInput}
                                        onChange={(e) => setCustomerInput(e.target.value)}
                                        className="w-full rounded-lg border border-(--border) bg-(--surface) px-3 py-2 text-sm text-(--text-primary) focus:border-primary focus:outline-none focus:ring-2 focus:ring-[color-mix(in_srgb,var(--primary)_20%,transparent)]"
                                    >
                                        <option value="">Select a customer...</option>
                                        {customers.map((c) => (
                                            <option key={c.id} value={c.name}>
                                                {c.name}
                                            </option>
                                        ))}
                                    </select>
                                ) : (
                                    <Input
                                        placeholder="e.g. Acme Industries"
                                        value={customerInput}
                                        onChange={(e) => setCustomerInput(e.target.value)}
                                    />
                                )}
                            </FormField>
                        )}

                        <FormField
                            label="Subject"
                            htmlFor="subject"
                            required
                            error={errors.subject?.message}
                        >
                            <Input
                                id="subject"
                                placeholder="e.g. Chiller not cooling"
                                {...register('subject')}
                            />
                        </FormField>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <FormField label="Service Type" required>
                                <FormSelect
                                    control={control}
                                    name="serviceType"
                                    options={SERVICE_TYPES}
                                />
                            </FormField>
                            <FormField label="Priority" required>
                                <FormSelect
                                    control={control}
                                    name="priority"
                                    options={WORK_ORDER_PRIORITIES}
                                />
                            </FormField>
                        </div>

                        <FormField
                            label="Preferred operator"
                            htmlFor="preferredOperator"
                        >
                            <FormSelect
                                control={control}
                                name="preferredOperator"
                                options={operatorOptions}
                                placeholder="No preference"
                            />
                        </FormField>

                        <FormField
                            label="Location"
                            htmlFor="location"
                            required
                            error={errors.location?.message}
                        >
                            <Input
                                id="location"
                                placeholder="Site / building / delivery point"
                                {...register('location')}
                            />
                        </FormField>

                        <FormField
                            label="Description"
                            htmlFor="description"
                            required
                            error={errors.description?.message}
                        >
                            <Textarea
                                id="description"
                                placeholder="Describe the problem…"
                                {...register('description')}
                            />
                        </FormField>
                    </div>

                    {submitError && (
                        <p className="rounded-lg border border-[color-mix(in_srgb,var(--danger)_40%,transparent)] bg-[color-mix(in_srgb,var(--danger)_10%,transparent)] px-3 py-2 text-sm text-danger">
                            {submitError}
                        </p>
                    )}
                    </DrawerBody>

                    <DrawerFooter className="flex-row items-center justify-end gap-2.5">
                        <DrawerClose asChild>
                            <Button type="button" variant="ghost">
                                Cancel
                            </Button>
                        </DrawerClose>
                        <Button type="submit" loading={submitting}>
                            Submit Case
                        </Button>
                    </DrawerFooter>
                </form>
            </DrawerContent>
        </Drawer>
    );
}
