import { jsPDF } from 'jspdf';
import { toPng } from 'html-to-image';

export type ExportNode = {
    id: string;
    label: string;
    el: HTMLElement;
};

/** Load a data-URL image so we can read its natural pixel size. */
function loadImage(src: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () =>
            reject(new Error('Failed to decode widget image for PDF export'));
        img.src = src;
    });
}

/**
 * Capture a DOM node to a high-resolution PNG data URL.
 *
 * Each widget is placed at ~190mm wide in the PDF, so the bitmap is upscaled
 * from its on-screen size (often only ~350-400px in a grid cell). We render at
 * a high effective pixel density so the placed image stays sharp: target a
 * ~1600px-wide capture regardless of the element's CSS width, which keeps
 * charts and text crisp at print resolution.
 */
function capture(el: HTMLElement): Promise<string> {
    const cssWidth = el.offsetWidth || 400;
    const TARGET_PX = 1600;
    // Never downscale; only boost small widgets. Cap the ratio so a wide,
    // full-width widget doesn't produce an enormous image.
    const pixelRatio = Math.min(4, Math.max(2, TARGET_PX / cssWidth));

    return toPng(el, {
        cacheBust: true,
        pixelRatio,
        backgroundColor: '#ffffff',
    });
}

/**
 * Compose the given widget nodes into a single multi-page PDF, entirely in the
 * browser (jsPDF) — no print dialog, no server. Widgets flow down the page and
 * spill onto a new page only when they don't fit, so several small widgets
 * share a page instead of one-per-page.
 */
export async function exportWidgetsToPdf(
    nodes: ExportNode[],
    { title, fileName }: { title: string; fileName: string },
): Promise<void> {
    if (nodes.length === 0) return;

    const pdf = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' });
    const pageW = pdf.internal.pageSize.getWidth();
    const pageH = pdf.internal.pageSize.getHeight();
    const margin = 10;
    const gap = 6;
    const contentW = pageW - margin * 2;

    // Header on the first page.
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(16);
    pdf.setTextColor(20, 24, 40);
    pdf.text(title, margin, margin + 5);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(9);
    pdf.setTextColor(120, 128, 140);
    pdf.text(`Generated ${new Date().toLocaleString()}`, margin, margin + 11);

    let y = margin + 18;

    for (const node of nodes) {
        const dataUrl = await capture(node.el);
        const img = await loadImage(dataUrl);

        let w = contentW;
        let h = (img.height / img.width) * w;

        // Clamp a widget taller than a full page so it still fits on one page.
        const maxH = pageH - margin * 2 - 6;
        if (h > maxH) {
            h = maxH;
            w = (img.width / img.height) * h;
        }

        // Label above the image; keep it with its widget across page breaks.
        const labelH = 5;
        if (y + labelH + h > pageH - margin) {
            pdf.addPage();
            y = margin;
        }

        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(10);
        pdf.setTextColor(20, 24, 40);
        pdf.text(node.label, margin, y + 3.5);
        y += labelH;

        const x = margin + (contentW - w) / 2;
        pdf.addImage(dataUrl, 'PNG', x, y, w, h);
        y += h + gap;
    }

    pdf.save(fileName);
}

/** Enumerate export-taggable widgets inside a container, in document order. */
export function collectExportNodes(container: HTMLElement): ExportNode[] {
    return Array.from(
        container.querySelectorAll<HTMLElement>('[data-widget]'),
    ).map((el, i) => ({
        id: String(i),
        label: el.getAttribute('data-widget') || `Widget ${i + 1}`,
        el,
    }));
}
