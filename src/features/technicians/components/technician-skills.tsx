'use client';

import { useMemo, useState } from 'react';
import { Plus, Wrench, X, Check } from 'lucide-react';

import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/cn';
import { useMounted } from '@/hooks/use-mounted';
import { useTechniciansStore } from '@/store/technicians-store';
import { useSkillsStore } from '@/store/skills-store';

type SkillRow = { name: string; count: number; custom: boolean };

/**
 * Team Skills overview: every skill across the workforce with how many
 * technicians hold it, plus an "Add Skill" action to extend the catalog.
 */
export function TechnicianSkills() {
    const mounted = useMounted();
    const technicians = useTechniciansStore((s) => s.items);
    const custom = useSkillsStore((s) => s.custom);
    const addSkill = useSkillsStore((s) => s.add);
    const removeSkill = useSkillsStore((s) => s.remove);

    const [adding, setAdding] = useState(false);
    const [value, setValue] = useState('');

    const skills = useMemo<SkillRow[]>(() => {
        const counts = new Map<string, number>();
        for (const tech of technicians) {
            for (const skill of tech.skills ?? []) {
                counts.set(skill, (counts.get(skill) ?? 0) + 1);
            }
        }
        for (const c of custom) {
            if (!counts.has(c)) counts.set(c, 0);
        }
        return Array.from(counts, ([name, count]) => ({
            name,
            count,
            custom: custom.includes(name) && count === 0,
        })).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
    }, [technicians, custom]);

    const submit = () => {
        addSkill(value);
        setValue('');
        setAdding(false);
    };

    return (
        <Card>
            <div className="mb-4 flex items-center justify-between gap-4">
                <div>
                    <h2 className="flex items-center gap-2 text-lg font-semibold text-[var(--text-primary)]">
                        <Wrench size={18} className="text-[var(--primary)]" />
                        Team Skills
                    </h2>
                    <p className="mt-0.5 text-sm text-[var(--text-secondary)]">
                        {skills.length} skills across the workforce
                    </p>
                </div>

                {adding ? (
                    <div className="flex items-center gap-1.5">
                        <input
                            autoFocus
                            value={value}
                            onChange={(e) => setValue(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') submit();
                                if (e.key === 'Escape') setAdding(false);
                            }}
                            placeholder="New skill name"
                            className="h-9 w-40 rounded-lg border border-[var(--field-border)] bg-[var(--surface)] px-3 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--primary)]"
                        />
                        <button
                            type="button"
                            onClick={submit}
                            aria-label="Save skill"
                            className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--primary)] text-white transition-colors hover:bg-[var(--primary-hover)]"
                        >
                            <Check size={16} />
                        </button>
                        <button
                            type="button"
                            onClick={() => setAdding(false)}
                            aria-label="Cancel"
                            className="flex h-9 w-9 items-center justify-center rounded-lg text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-hover)]"
                        >
                            <X size={16} />
                        </button>
                    </div>
                ) : (
                    <button
                        type="button"
                        onClick={() => setAdding(true)}
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[var(--border)] px-3 py-2 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--primary)] hover:text-[var(--primary)]"
                    >
                        <Plus size={15} />
                        Add Skill
                    </button>
                )}
            </div>

            {!mounted ? (
                <Skeleton className="h-16 w-full" />
            ) : skills.length === 0 ? (
                <p className="py-6 text-center text-sm text-[var(--text-secondary)]">
                    No skills yet — add one to start building the catalog.
                </p>
            ) : (
                <div className="flex flex-wrap gap-2">
                    {skills.map((skill) => (
                        <span
                            key={skill.name}
                            className={cn(
                                'group inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm',
                                skill.count > 0
                                    ? 'border-[color-mix(in_srgb,var(--primary)_30%,transparent)] bg-[color-mix(in_srgb,var(--primary)_8%,transparent)] text-[var(--text-primary)]'
                                    : 'border-dashed border-[var(--border)] text-[var(--text-secondary)]',
                            )}
                        >
                            {skill.name}
                            <span
                                className={cn(
                                    'flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-xs font-semibold',
                                    skill.count > 0
                                        ? 'bg-[var(--primary)] text-white'
                                        : 'bg-[var(--surface-secondary)] text-[var(--text-muted)]',
                                )}
                            >
                                {skill.count}
                            </span>
                            {skill.custom && (
                                <button
                                    type="button"
                                    onClick={() => removeSkill(skill.name)}
                                    aria-label={`Remove ${skill.name}`}
                                    className="text-[var(--text-muted)] opacity-0 transition-opacity hover:text-[var(--danger)] group-hover:opacity-100"
                                >
                                    <X size={13} />
                                </button>
                            )}
                        </span>
                    ))}
                </div>
            )}
        </Card>
    );
}
