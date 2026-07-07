import { ReactNode } from "react";

type PageHeaderProps = Readonly<{
    title: string;
    description?: string;
    action?: ReactNode;
}>;

export function PageHeader({
    // The app top bar already renders the page title, so we intentionally
    // don't repeat it here — that removes the redundant heading and the gap
    // it left. `title` is kept in the props for call-site clarity/a11y only.
    title: _title,
    description,
    action,
}: PageHeaderProps) {
    // Nothing to show (no description, no action) → render nothing so the
    // page content sits flush under the top bar.
    if (!description && !action) return null;

    return (
        <div className="flex items-start justify-between gap-4">
            {description ? (
                <p className="text-sm text-[var(--text-secondary)]">
                    {description}
                </p>
            ) : (
                <span />
            )}

            {action && <div className="shrink-0">{action}</div>}
        </div>
    );
}
