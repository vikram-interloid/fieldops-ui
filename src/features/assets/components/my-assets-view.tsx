'use client';

import { Boxes, ShieldCheck, Wrench } from 'lucide-react';

import { autoGridStyle } from '@/components/ui/auto-grid';
import { Badge, type BadgeVariant } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { StatCard } from '@/components/ui/stat-card';
import { useMounted } from '@/hooks/use-mounted';
import { useAssetsStore } from '@/store/assets-store';

import { AssetDetailDialog } from './asset-detail-dialog';
import { AssetImage } from './asset-image';
import type { Asset, AssetStatus } from '../data/assets';

const statusVariant: Record<AssetStatus, BadgeVariant> = {
    Operational: 'success',
    Maintenance: 'warning',
    'Out of Service': 'danger',
};

function healthColor(health: number) {
    if (health >= 80) return 'var(--success)';
    if (health >= 50) return 'var(--warning)';
    return 'var(--danger)';
}

function AssetCard({ asset }: { asset: Asset }) {
    return (
        <Card className="space-y-3 overflow-hidden pt-0">
            <div className="relative -mx-6 h-32">
                <AssetImage
                    asset={asset}
                    className="h-full w-full"
                />
            </div>
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                    <AssetDetailDialog
                        asset={asset}
                        trigger={
                            <button className="truncate text-left text-sm font-semibold text-[var(--text-primary)] transition-colors hover:text-[var(--primary)] hover:underline">
                                {asset.name}
                            </button>
                        }
                    />
                    <p className="text-xs text-[var(--text-secondary)]">
                        {asset.category ?? 'Asset'} · {asset.serial}
                    </p>
                </div>
                <Badge variant={statusVariant[asset.status]}>
                    {asset.status}
                </Badge>
            </div>

            <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                <span className="h-1.5 flex-1 rounded-full bg-[var(--background)]">
                    <span
                        className="block h-1.5 rounded-full"
                        style={{
                            width: `${asset.health}%`,
                            backgroundColor: healthColor(asset.health),
                        }}
                    />
                </span>
                {asset.health}% health
            </div>

            {asset.location && (
                <p className="text-xs text-[var(--text-secondary)]">
                    {asset.location}
                </p>
            )}
        </Card>
    );
}

export function MyAssetsView({ customerName }: { customerName: string }) {
    const mounted = useMounted();
    const assets = useAssetsStore((s) => s.items);

    if (!mounted) {
        return <Skeleton className="h-[420px] w-full" />;
    }

    const mine = assets.filter((a) => a.customer === customerName);
    const operational = mine.filter((a) => a.status === 'Operational').length;
    const needsService = mine.filter(
        (a) => a.status !== 'Operational',
    ).length;

    return (
        <div className="space-y-6">
            <div style={autoGridStyle(220)}>
                <StatCard
                    title="Total Assets"
                    value={String(mine.length)}
                    icon={Boxes}
                />
                <StatCard
                    title="Operational"
                    value={String(operational)}
                    icon={ShieldCheck}
                />
                <StatCard
                    title="Needs Attention"
                    value={String(needsService)}
                    icon={Wrench}
                />
            </div>

            {mine.length === 0 ? (
                <Card>
                    <p className="py-10 text-center text-sm text-[var(--text-secondary)]">
                        No assets on file yet. Contact your account manager to
                        get your equipment registered.
                    </p>
                </Card>
            ) : (
                <div style={autoGridStyle(280)}>
                    {mine.map((a) => (
                        <AssetCard key={a.id} asset={a} />
                    ))}
                </div>
            )}
        </div>
    );
}
