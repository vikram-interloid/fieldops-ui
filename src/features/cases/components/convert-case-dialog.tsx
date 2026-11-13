'use client';

import { useState, type ReactNode } from 'react';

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
import { toast } from '@/components/ui/toast';
import { useCasesStore } from '@/store/cases-store';
import { useWorkOrdersStore } from '@/store/work-orders-store';

import type { ServiceCase } from '../data/cases';

type Props = Readonly<{
    serviceCase: ServiceCase;
    trigger?: ReactNode;
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
}>;

export function ConvertCaseDialog({
    serviceCase,
    trigger,
    open: controlledOpen,
    onOpenChange,
}: Props) {
    const [internalOpen, setInternalOpen] = useState(false);
    const open = controlledOpen ?? internalOpen;
    const setOpen = onOpenChange ?? setInternalOpen;

    const convert = useCasesStore((s) => s.convert);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | undefined>();

    const onConfirm = async () => {
        setSubmitting(true);
        setError(undefined);
        try {
            await convert(serviceCase.id);
            toast.success(`Case #${serviceCase.caseNo} converted to Work Order`);
            const refreshWorkOrders = useWorkOrdersStore.getState().fetch;
            if (typeof refreshWorkOrders === 'function') {
                await refreshWorkOrders();
            }
            setOpen(false);
        } catch (e) {
            const msg = (e as Error).message || 'Failed to convert case';
            setError(msg);
            toast.error(msg);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
            <DialogContent className="max-w-lg">
                <DialogHeader>
                    <DialogTitle>
                        Convert Case #{serviceCase.caseNo || serviceCase.id} to Work Order
                    </DialogTitle>
                    <DialogDescription>
                        {serviceCase.subject} · {serviceCase.customerName}
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4">
                    <div className="rounded-xl border border-(--border-subtle) bg-background p-3 text-sm text-(--text-secondary)">
                        <p>
                            <span className="font-medium text-(--text-primary)">
                                {serviceCase.serviceType}
                            </span>{' '}
                            · {serviceCase.priority} priority
                        </p>
                        <p>{serviceCase.location}</p>
                    </div>

                    <p className="text-sm text-(--text-secondary)">
                        A new work order will be created from this case and the
                        case will be marked as converted.
                    </p>

                    {error && (
                        <p className="text-sm text-danger">{error}</p>
                    )}

                    <DialogFooter>
                        <DialogClose asChild>
                            <Button type="button" variant="ghost">
                                Cancel
                            </Button>
                        </DialogClose>
                        <Button
                            type="button"
                            onClick={onConfirm}
                            disabled={submitting}
                        >
                            {submitting ? 'Converting…' : 'Create Work Order'}
                        </Button>
                    </DialogFooter>
                </div>
            </DialogContent>
        </Dialog>
    );
}
