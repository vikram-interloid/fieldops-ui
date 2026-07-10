import { ReactNode } from "react";

type PageHeaderProps = Readonly<{
    title: string;
    description?: string;
    action?: ReactNode;
}>;

export function PageHeader({
    // The app top bar already renders the page title, and per-page descriptive
    // subtitles were removed app-wide, so `title`/`description` are kept in the
    // props for call-site clarity only and are intentionally not rendered.
    title: _title,
    description: _description,
    action,
}: PageHeaderProps) {
    // With no action there's nothing left to show → render nothing so the
    // page content sits flush under the top bar.
    if (!action) return null;

    // Only a right-aligned action (no title/description): keep it top-right.
    return (
        <div className="flex items-start justify-end gap-4">
            <div className="shrink-0">{action}</div>
        </div>
    );
}
