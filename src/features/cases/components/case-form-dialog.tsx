'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { FormField, FormSelect } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { toast } from '@/components/ui/toast';
import { useCasesStore } from '@/store/cases-store';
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
    customerName,
}: Readonly<{
    trigger: ReactNode;
    customerName: string;
}>) {
    const [open, setOpen] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const add = useCasesStore((s) => s.add);
    const operators = useOperatorsStore((s) => s.items);
    const fetchOperators = useOperatorsStore((s) => s.fetch);
    const operatorsHydrated = useOperatorsStore((s) => s.hydrated);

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

    useEffect(() => {
        if (open) {
            reset(emptyDefaults);
            setSubmitError(null);
            if (!operatorsHydrated) void fetchOperators();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open]);

    const onSubmit = async (values: CaseFormInput) => {
        setSubmitting(true);
        setSubmitError(null);
        try {
            await add(customerName, values);
            toast.success('Case submitted successfully');
            setOpen(false);
        } catch (e) {
            const msg =
                e instanceof Error ? e.message : 'Could not create the case.';
            setSubmitError(msg);
            toast.error(msg);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>{trigger}</DialogTrigger>
            <DialogContent className="max-w-xl max-h-[88vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>Raise a Case</DialogTitle>
                    <DialogDescription>
                        Tell us what needs attention. Our dispatch team will
                        review and schedule it.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    {/* Shaded field group — same treatment as FormSection. */}
                    <div className="form-fields space-y-4 rounded-xl bg-[color-mix(in_srgb,var(--text-secondary)_5%,var(--surface))] p-5">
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

                    <DialogFooter>
                        <DialogClose asChild>
                            <Button type="button" variant="ghost">
                                Cancel
                            </Button>
                        </DialogClose>
                        <Button type="submit" loading={submitting}>
                            Submit Case
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
