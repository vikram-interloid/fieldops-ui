import { Card } from '@/components/ui/card';

export function SectionShell({
    title,
    description,
    children,
}: {
    title: string;
    description: string;
    children: React.ReactNode;
    /** @deprecated kept for call-site compatibility; layout is full-width now. */
    wide?: boolean;
}) {
    return (
        <Card className="w-full">
            <div className="space-y-6">
                <div>
                    <h3 className="text-lg font-semibold text-[var(--text-primary)]">
                        {title}
                    </h3>
                    <p className="text-sm text-[var(--text-secondary)]">
                        {description}
                    </p>
                </div>
                {children}
            </div>
        </Card>
    );
}
