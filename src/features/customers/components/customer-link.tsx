'use client';

import Link from 'next/link';

import { useCustomersStore } from '@/store/customers-store';

/**
 * Renders a customer name as a link to its detail page
 * (/customers/detail?id=…), resolving the id from the customers store. Falls
 * back to plain text when the
 * customer can't be resolved (e.g. not loaded or empty).
 */
export function CustomerLink({ name }: { name?: string | null }) {
    const customer = useCustomersStore((s) =>
        name ? s.items.find((c) => c.name === name) : undefined,
    );

    if (!name) {
        return <span className="text-[var(--text-secondary)]">—</span>;
    }
    if (!customer) {
        return <span className="text-[var(--text-primary)]">{name}</span>;
    }
    return (
        <Link
            href={`/customers/detail?id=${customer.id}`}
            className="font-medium text-[var(--primary)] transition-colors hover:underline"
        >
            {name}
        </Link>
    );
}
