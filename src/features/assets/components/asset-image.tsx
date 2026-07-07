'use client';

import { useState } from 'react';

import { cn } from '@/lib/cn';

import { assetPhoto, type Asset } from '../data/assets';

type Props = Readonly<{
    asset: Pick<Asset, 'name' | 'photoUrl' | 'category'>;
    className?: string;
}>;

/** Asset photo with graceful fallback: custom photo → category illustration. */
export function AssetImage({ asset, className }: Props) {
    const [broken, setBroken] = useState(false);
    const src =
        broken && asset.photoUrl
            ? assetPhoto({ ...asset, photoUrl: undefined })
            : assetPhoto(asset);

    return (
        // eslint-disable-next-line @next/next/no-img-element
        <img
            src={src}
            alt={asset.name}
            loading="lazy"
            onError={() => setBroken(true)}
            className={cn('object-cover', className)}
        />
    );
}
