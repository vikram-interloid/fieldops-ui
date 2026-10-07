'use client';

import { useState } from 'react';
import { Building2 } from 'lucide-react';
import { cn } from '@/lib/cn';
import { initialsOf } from '@/components/ui/user-avatar';

type OrgAvatarProps = Readonly<{
    name: string;
    logoUrl?: string | null;
    size?: number;
    className?: string;
}>;

export function OrgAvatar({ name, logoUrl, size = 30, className }: OrgAvatarProps) {
    const [imgError, setImgError] = useState(false);

    if (logoUrl && !imgError) {
        return (
            <span
                className={cn(
                    'relative inline-flex shrink-0 select-none items-center justify-center overflow-hidden rounded-lg border border-(--border-subtle) bg-surface shadow-2xs',
                    className,
                )}
                style={{ width: size, height: size }}
                title={name}
            >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                    src={logoUrl}
                    alt={name}
                    loading="lazy"
                    onError={() => setImgError(true)}
                    className="h-full w-full object-cover"
                />
            </span>
        );
    }

    const initials = initialsOf(name);

    return (
        <span
            className={cn(
                'relative inline-flex shrink-0 select-none items-center justify-center rounded-lg border border-[color-mix(in_srgb,var(--primary)_25%,var(--border))] bg-[color-mix(in_srgb,var(--primary)_12%,var(--surface))] font-bold text-primary shadow-2xs',
                className,
            )}
            style={{
                width: size,
                height: size,
                fontSize: Math.max(9, Math.round(size * 0.38)),
            }}
            title={name}
        >
            {initials}
        </span>
    );
}
