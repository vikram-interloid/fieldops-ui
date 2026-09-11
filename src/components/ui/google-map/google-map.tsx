'use client';

import { useEffect, useRef, useState } from 'react';
import { MapPinOff } from 'lucide-react';
import type * as maplibregl from 'maplibre-gl';
import type { StyleSpecification } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';

import { Spinner } from '@/components/ui/spinner';
import { cn } from '@/lib/cn';
import { mapStyleUrl } from '@/lib/runtime-env';

import { loadMaplibre } from './use-google-maps';

export type MapMarker = {
    id: string;
    lat: number;
    lng: number;
    title: string;
    /** Marker dot colour — pass a resolved colour, not a CSS variable. */
    color?: string;
    /** HTML shown in the popup when the marker is clicked. */
    infoHtml?: string;
};

type Props = Readonly<{
    markers: MapMarker[];
    className?: string;
    /** Used when there are no markers to fit. Defaults to central India. */
    fallbackCenter?: { lat: number; lng: number };
    fallbackZoom?: number;
    /** Cap the zoom when a single marker is auto-fitted. */
    maxAutoZoom?: number;
    onMarkerClick?: (id: string) => void;
    /** Rendered when maps are unavailable (load failure, no coords). */
    emptyState?: React.ReactNode;
}>;

const DEFAULT_CENTER = { lat: 20.5937, lng: 78.9629 };

/**
 * Free OpenStreetMap raster style — no API key, no per-load billing. Override
 * with a vector style URL via MAP_STYLE_URL when richer tiles are wanted.
 */
const OSM_STYLE: StyleSpecification = {
    version: 8,
    sources: {
        osm: {
            type: 'raster',
            tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
            tileSize: 256,
            attribution: '© OpenStreetMap contributors',
        },
    },
    layers: [{ id: 'osm', type: 'raster', source: 'osm' }],
};

const PIN_SVG = (color: string) =>
    `<svg width="26" height="34" viewBox="0 0 26 34" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M13 0C5.82 0 0 5.82 0 13c0 9.35 11.6 20.2 12.1 20.66a1.3 1.3 0 0 0 1.8 0C14.4 33.2 26 22.35 26 13 26 5.82 20.18 0 13 0Z" fill="${color}"/>
      <circle cx="13" cy="13" r="5" fill="white"/>
    </svg>`;

/** Pin as a DOM node for a MapLibre Marker. */
function pinElement(color: string): HTMLElement {
    const wrapper = document.createElement('div');
    wrapper.innerHTML = PIN_SVG(color);
    wrapper.style.cursor = 'pointer';
    return wrapper;
}

type MapStatus = 'loading' | 'ready' | 'error';

/**
 * Thin wrapper over MapLibre GL.
 *
 * Deliberately imperative: the library owns the DOM inside the container, so
 * the map instance is created once — lazily, only after it scrolls into view —
 * and markers are diffed on top of it rather than re-rendered by React. Because
 * MapLibre draws free OSM tiles, showing a map costs nothing per view.
 */
export function GoogleMap({
    markers,
    className,
    fallbackCenter = DEFAULT_CENTER,
    fallbackZoom = 5,
    maxAutoZoom = 14,
    onMarkerClick,
    emptyState,
}: Props) {
    const containerRef = useRef<HTMLDivElement>(null);
    const mapRef = useRef<maplibregl.Map | null>(null);
    const mlRef = useRef<typeof maplibregl | null>(null);
    const markerRefs = useRef<maplibregl.Marker[]>([]);
    const popupRef = useRef<maplibregl.Popup | null>(null);
    const [status, setStatus] = useState<MapStatus>('loading');
    const [visible, setVisible] = useState(false);

    // Lazy trigger: don't touch MapLibre until the container is on screen, so a
    // map on a hidden tab or below the fold costs nothing to set up.
    useEffect(() => {
        const el = containerRef.current;
        if (!el || visible) return;

        const observer = new IntersectionObserver(
            (entries) => {
                if (entries.some((e) => e.isIntersecting)) {
                    setVisible(true);
                    observer.disconnect();
                }
            },
            { rootMargin: '200px' },
        );
        observer.observe(el);
        return () => observer.disconnect();
    }, [visible]);

    // Create the map once, after it becomes visible.
    useEffect(() => {
        if (!visible || mapRef.current || !containerRef.current) return;

        let cancelled = false;
        const container = containerRef.current;

        loadMaplibre()
            .then((ml) => {
                if (cancelled) return;
                mlRef.current = ml;

                const styleUrl = mapStyleUrl();
                const map = new ml.Map({
                    container,
                    style: styleUrl ?? OSM_STYLE,
                    center: [fallbackCenter.lng, fallbackCenter.lat],
                    zoom: fallbackZoom,
                    attributionControl: { compact: true },
                });
                map.addControl(new ml.NavigationControl({ showCompass: false }), 'top-right');
                popupRef.current = new ml.Popup({ offset: 24, closeButton: true });

                map.on('load', () => {
                    if (cancelled) return;
                    map.resize();
                    setStatus('ready');
                });
                map.on('error', () => {
                    if (!cancelled) setStatus('error');
                });

                mapRef.current = map;
            })
            .catch(() => {
                if (!cancelled) setStatus('error');
            });

        return () => {
            cancelled = true;
        };
    }, [visible, fallbackCenter, fallbackZoom]);

    // Tear the map down on unmount.
    useEffect(() => {
        return () => {
            mapRef.current?.remove();
            mapRef.current = null;
        };
    }, []);

    // Sync markers + viewport whenever the data changes.
    useEffect(() => {
        const map = mapRef.current;
        const ml = mlRef.current;
        if (status !== 'ready' || !map || !ml) return;

        markerRefs.current.forEach((m) => m.remove());
        markerRefs.current = [];

        if (markers.length === 0) {
            map.easeTo({
                center: [fallbackCenter.lng, fallbackCenter.lat],
                zoom: fallbackZoom,
            });
            return;
        }

        const bounds = new ml.LngLatBounds();

        for (const marker of markers) {
            const color = marker.color ?? '#0f766e';
            const lngLat: [number, number] = [marker.lng, marker.lat];

            const instance = new ml.Marker({
                element: pinElement(color),
                anchor: 'bottom',
            })
                .setLngLat(lngLat)
                .addTo(map);

            instance.getElement().addEventListener('click', (e: MouseEvent) => {
                e.stopPropagation();
                if (marker.infoHtml && popupRef.current) {
                    popupRef.current.setLngLat(lngLat).setHTML(marker.infoHtml).addTo(map);
                }
                onMarkerClick?.(marker.id);
            });

            markerRefs.current.push(instance);
            bounds.extend(lngLat);
        }

        map.fitBounds(bounds, { padding: 48, maxZoom: maxAutoZoom, duration: 0 });
    }, [markers, status, fallbackCenter, fallbackZoom, maxAutoZoom, onMarkerClick]);

    const shell =
        'relative w-full overflow-hidden rounded-xl border border-[var(--border)]';

    return (
        <div className={cn(shell, 'min-h-[360px]', className)}>
            <div ref={containerRef} className="absolute inset-0" />

            {status === 'loading' && (
                <div className="absolute inset-0 flex items-center justify-center bg-[var(--surface)]">
                    <Spinner center label="Loading map…" />
                </div>
            )}

            {status === 'error' && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[var(--surface)] p-6 text-center">
                    <MapPinOff size={24} className="text-[var(--text-secondary)]" />
                    <p className="text-sm font-medium text-[var(--text-primary)]">
                        Map failed to load
                    </p>
                    <p className="max-w-sm text-sm text-[var(--text-secondary)]">
                        The map tiles could not be reached. Check your network connection.
                    </p>
                    {emptyState}
                </div>
            )}

            {status === 'ready' && markers.length === 0 && (
                <div className="pointer-events-none absolute inset-x-0 bottom-4 flex justify-center">
                    <span className="rounded-lg bg-[var(--surface)] px-3 py-1.5 text-sm text-[var(--text-secondary)] shadow">
                        No mappable locations
                    </span>
                </div>
            )}
        </div>
    );
}
