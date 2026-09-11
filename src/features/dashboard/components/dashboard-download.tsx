'use client';

import { useState, type RefObject } from 'react';
import { Download, FileText, Loader2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Dialog,
    DialogContent,
    DialogTitle,
    DialogDescription,
} from '@/components/ui/dialog';

import {
    collectExportNodes,
    exportWidgetsToPdf,
    type ExportNode,
} from '../lib/dashboard-export';

type Props = Readonly<{
    /** Container whose `[data-widget]` descendants are the exportable widgets. */
    containerRef: RefObject<HTMLDivElement | null>;
    /** Title printed at the top of the PDF. */
    title: string;
    fileName?: string;
}>;

export function DashboardDownload({ containerRef, title, fileName = 'dashboard' }: Props) {
    const [open, setOpen] = useState(false);
    const [nodes, setNodes] = useState<ExportNode[]>([]);
    const [selected, setSelected] = useState<Set<string>>(new Set());
    const [busy, setBusy] = useState(false);

    const openDialog = () => {
        const container = containerRef.current;
        const found = container ? collectExportNodes(container) : [];
        setNodes(found);
        setSelected(new Set(found.map((n) => n.id)));
        setOpen(true);
    };

    const toggle = (id: string) => {
        setSelected((prev) => {
            const next = new Set(prev);
            if (next.has(id)) next.delete(id);
            else next.add(id);
            return next;
        });
    };

    const allSelected = nodes.length > 0 && selected.size === nodes.length;
    const toggleAll = () =>
        setSelected(allSelected ? new Set() : new Set(nodes.map((n) => n.id)));

    const download = async () => {
        const chosen = nodes.filter((n) => selected.has(n.id));
        if (chosen.length === 0) return;
        setBusy(true);
        try {
            await exportWidgetsToPdf(chosen, {
                title,
                fileName: `${fileName}.pdf`,
            });
            setOpen(false);
        } finally {
            setBusy(false);
        }
    };

    return (
        <>
            <Button
                variant="outline"
                size="sm"
                onClick={openDialog}
                leftIcon={<Download size={15} />}
            >
                Download
            </Button>

            <Dialog open={open} onOpenChange={(v) => !busy && setOpen(v)}>
                {open && (
                    <DialogContent className="max-w-md">
                        <div className="mb-4 space-y-1 pr-8">
                            <DialogTitle className="flex items-center gap-2">
                                <FileText size={18} className="text-[var(--primary)]" />
                                Export dashboard to PDF
                            </DialogTitle>
                            <DialogDescription>
                                Choose the widgets to include. They&apos;re laid out to
                                flow across pages — no print dialog needed.
                            </DialogDescription>
                        </div>

                        {nodes.length === 0 ? (
                            <p className="py-6 text-center text-sm text-[var(--text-secondary)]">
                                No exportable widgets found in this view.
                            </p>
                        ) : (
                            <>
                                <button
                                    type="button"
                                    onClick={toggleAll}
                                    className="mb-2 flex items-center gap-2 text-left text-xs font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--primary)]"
                                >
                                    <Checkbox
                                        checked={allSelected}
                                        indeterminate={!allSelected && selected.size > 0}
                                        onCheckedChange={toggleAll}
                                        ariaLabel="Select all widgets"
                                    />
                                    {allSelected ? 'Deselect all' : 'Select all'}
                                </button>

                                <ul className="max-h-72 space-y-0.5 overflow-y-auto pr-1">
                                    {nodes.map((n) => (
                                        <li key={n.id}>
                                            <button
                                                type="button"
                                                onClick={() => toggle(n.id)}
                                                className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left transition-colors hover:bg-[var(--surface-hover)]"
                                            >
                                                <Checkbox
                                                    checked={selected.has(n.id)}
                                                    onCheckedChange={() => toggle(n.id)}
                                                    ariaLabel={`Include ${n.label}`}
                                                />
                                                <span className="text-sm text-[var(--text-primary)]">
                                                    {n.label}
                                                </span>
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            </>
                        )}

                        <div className="mt-5 flex justify-end gap-3">
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setOpen(false)}
                                disabled={busy}
                            >
                                Cancel
                            </Button>
                            <Button
                                size="sm"
                                onClick={download}
                                disabled={busy || selected.size === 0}
                                leftIcon={
                                    busy ? (
                                        <Loader2 size={15} className="animate-spin" />
                                    ) : (
                                        <Download size={15} />
                                    )
                                }
                            >
                                {busy
                                    ? 'Preparing…'
                                    : `Download PDF (${selected.size})`}
                            </Button>
                        </div>
                    </DialogContent>
                )}
            </Dialog>
        </>
    );
}
