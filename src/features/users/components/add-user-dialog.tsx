'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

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
import { toast } from '@/components/ui/toast';
import { useOrgUsersStore } from '@/store/org-users-store';

const schema = z.object({
    firstName: z.string().min(1, 'First name is required'),
    lastName: z.string().min(1, 'Last name is required'),
    email: z.string().email('Enter a valid email'),
    phone: z.string().optional(),
    password: z.string().min(8, 'At least 8 characters'),
    role: z.string().optional(),
    isOrgAdmin: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

const defaults: FormValues = {
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    role: '',
    isOrgAdmin: 'no',
};

/** Role choices offered to a tenant admin when adding a member. */
const ROLE_OPTIONS = [
    { value: '', label: 'Default (member)' },
    { value: 'Customer', label: 'Customer' },
    { value: 'Manager', label: 'Manager' },
    { value: 'Dispatcher', label: 'Dispatcher' },
    { value: 'Technician', label: 'Technician' },
];

const ADMIN_OPTIONS = [
    { value: 'no', label: 'Member (view only)' },
    { value: 'yes', label: 'Org admin (can manage users)' },
];

export function AddUserDialog({ trigger }: { trigger: ReactNode }) {
    const [open, setOpen] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const add = useOrgUsersStore((s) => s.add);

    const {
        register,
        handleSubmit,
        control,
        reset,
        formState: { errors },
    } = useForm<FormValues>({
        resolver: zodResolver(schema),
        defaultValues: defaults,
    });

    useEffect(() => {
        if (open) {
            reset(defaults);
            setSubmitError(null);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open]);

    const onSubmit = async (values: FormValues) => {
        setSubmitting(true);
        setSubmitError(null);
        try {
            await add({
                firstName: values.firstName,
                lastName: values.lastName,
                email: values.email,
                phone: values.phone || undefined,
                password: values.password,
                role: values.role || undefined,
                isOrgAdmin: values.isOrgAdmin === 'yes',
            });
            toast.success(`User ${values.firstName} ${values.lastName} added successfully`);
            setOpen(false);
        } catch (e) {
            const msg =
                e instanceof Error ? e.message : 'Could not add the user.';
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
                    <DialogTitle>Add a user</DialogTitle>
                    <DialogDescription>
                        Invite a teammate to your organization. They can sign in
                        with the temporary password you set here.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div className="form-fields space-y-4 rounded-xl bg-[color-mix(in_srgb,var(--text-secondary)_5%,var(--surface))] p-5">
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <FormField
                                label="First name"
                                htmlFor="firstName"
                                required
                                error={errors.firstName?.message}
                            >
                                <Input id="firstName" {...register('firstName')} />
                            </FormField>
                            <FormField
                                label="Last name"
                                htmlFor="lastName"
                                required
                                error={errors.lastName?.message}
                            >
                                <Input id="lastName" {...register('lastName')} />
                            </FormField>
                        </div>

                        <FormField
                            label="Email"
                            htmlFor="email"
                            required
                            error={errors.email?.message}
                        >
                            <Input id="email" type="email" {...register('email')} />
                        </FormField>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <FormField label="Phone" htmlFor="phone">
                                <Input id="phone" {...register('phone')} />
                            </FormField>
                            <FormField
                                label="Temporary password"
                                htmlFor="password"
                                required
                                error={errors.password?.message}
                            >
                                <Input
                                    id="password"
                                    type="text"
                                    {...register('password')}
                                />
                            </FormField>
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <FormField label="Role">
                                <FormSelect
                                    control={control}
                                    name="role"
                                    options={ROLE_OPTIONS}
                                />
                            </FormField>
                            <FormField label="Access">
                                <FormSelect
                                    control={control}
                                    name="isOrgAdmin"
                                    options={ADMIN_OPTIONS}
                                />
                            </FormField>
                        </div>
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
                            Add user
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
