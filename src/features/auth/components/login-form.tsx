'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { LogIn } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { FormField } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { authService } from '@/services/auth.service';
import { useAuthStore } from '@/store/auth-store';

import { defaultRouteForRole } from '../roles';
import { loginSchema, type LoginInput } from '../schemas';
import { PasswordInput } from './password-input';

export function LoginForm({ onSwitch }: { readonly onSwitch?: () => void }) {
    const router = useRouter();
    const searchParams = useSearchParams();
    const login = useAuthStore((s) => s.login);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<LoginInput>({
        resolver: zodResolver(loginSchema),
        defaultValues: { email: '', password: '', remember: true },
    });

    const onSubmit = async (values: LoginInput) => {
        setSubmitting(true);
        setError(null);
        try {
            const session = await authService.login(values);
            login(session);
            // Bounce back to where the session expired, if we came from there.
            const from = searchParams.get('from');
            const dest =
                from && from.startsWith('/') && !from.startsWith('/login')
                    ? from
                    : defaultRouteForRole(
                          session.role ?? 'admin',
                          session.user.orgType,
                      );
            router.push(dest);
        } catch (e) {
            setError(e instanceof Error ? e.message : 'Sign in failed');
            setSubmitting(false);
        }
    };

    return (
        <div className="space-y-7">
            <div className="space-y-3">
                <div className="flex items-center gap-3">
                    <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[color-mix(in_srgb,var(--primary)_12%,transparent)] text-[var(--primary)]">
                        <LogIn size={20} />
                    </span>
                    <h2 className="text-2xl font-bold text-[var(--text-primary)]">
                        Welcome back
                    </h2>
                </div>
                <p className="text-sm text-[var(--text-secondary)]">
                    Sign in to your FieldOps workspace.
                </p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                {error && (
                    <div className="rounded-xl border border-[color-mix(in_srgb,var(--danger)_40%,transparent)] bg-[color-mix(in_srgb,var(--danger)_10%,transparent)] px-4 py-3 text-sm text-[var(--danger)]">
                        {error}
                    </div>
                )}

                <FormField
                    label="Email"
                    htmlFor="email"
                    required
                    error={errors.email?.message}
                >
                    <Input
                        id="email"
                        type="email"
                        placeholder="you@company.com"
                        autoComplete="email"
                        {...register('email')}
                    />
                </FormField>

                <FormField
                    label="Password"
                    htmlFor="password"
                    required
                    error={errors.password?.message}
                >
                    <PasswordInput
                        id="password"
                        placeholder="Your Password"
                        autoComplete="current-password"
                        {...register('password')}
                    />
                </FormField>

                <div className="flex items-center justify-between">
                    <label className="flex cursor-pointer items-center gap-2 text-sm text-[var(--text-secondary)]">
                        <input
                            type="checkbox"
                            className="h-4 w-4 rounded border-[var(--border)] accent-[var(--primary)]"
                            {...register('remember')}
                        />
                        Remember me
                    </label>
                    <Link
                        href="/forgot-password"
                        className="text-sm font-medium text-[var(--primary)] hover:underline"
                    >
                        Forgot password?
                    </Link>
                </div>

                <Button
                    type="submit"
                    loading={submitting}
                    className="w-full"
                    size="md"
                >
                    Sign in
                </Button>
            </form>

            <p className="text-center text-sm text-[var(--text-secondary)]">
                Don’t have an account?{' '}
                {onSwitch ? (
                    <button
                        type="button"
                        onClick={onSwitch}
                        className="font-medium text-[var(--primary)] hover:underline"
                    >
                        Create one
                    </button>
                ) : (
                    <Link
                        href="/register"
                        className="font-medium text-[var(--primary)] hover:underline"
                    >
                        Create one
                    </Link>
                )}
            </p>
        </div>
    );
}
