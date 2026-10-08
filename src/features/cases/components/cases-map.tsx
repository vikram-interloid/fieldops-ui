'use client';

import type { ServiceCase } from '../data/cases';

type Props = Readonly<{
    cases: ServiceCase[];
    className?: string;
    onSelect?: (id: string) => void;
}>;

export function CasesMap(_props: Props) {
    return null;
}
