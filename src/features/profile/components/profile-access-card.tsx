'use client';

import Link from 'next/link';
import {
  BadgeCheck,
  Clock,
  Home,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';

import type { ProfilePersona } from '../lib/use-profile-persona';

const VERIFICATION = {
  verified: {
    icon: BadgeCheck,
    label: 'Verified',
    tone: 'var(--success)',
    note: 'Your organization is verified — full access is enabled.',
  },
  pending: {
    icon: Clock,
    label: 'Pending verification',
    tone: 'var(--warning)',
    note: 'A platform administrator is reviewing your organization. Some actions stay locked until that completes.',
  },
  rejected: {
    icon: ShieldAlert,
    label: 'Verification rejected',
    tone: 'var(--danger)',
    note: 'Your organization was not verified. Contact support to resolve this.',
  },
} as const;

/**
 * Role, org, verification, and the concrete list of areas this account can
 * reach — read from the same nav config that builds the sidebar, so it can't
 * drift from what the user actually sees.
 */
export function ProfileAccessCard({ persona }: { persona: ProfilePersona }) {
  const verification = persona.verificationStatus
    ? VERIFICATION[persona.verificationStatus]
    : null;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="primary">{persona.roleLabel}</Badge>
        <Badge variant="neutral">{persona.personaLabel}</Badge>
        {persona.isOrgAdmin && (
          <Badge variant="neutral">Organization admin</Badge>
        )}
      </div>

      {verification && (
        <div
          className="flex items-start gap-2.5 rounded-xl border border-[var(--border)] p-3.5"
          style={{
            backgroundColor: `color-mix(in srgb, ${verification.tone} 10%, transparent)`,
          }}
        >
          <verification.icon
            size={16}
            className="mt-0.5 shrink-0"
            style={{ color: verification.tone }}
          />
          <div>
            <p className="text-sm font-medium text-[var(--text-primary)]">
              {verification.label}
            </p>
            <p className="mt-0.5 text-sm text-[var(--text-secondary)]">
              {verification.note}
            </p>
          </div>
        </div>
      )}

      <div>
        <p className="mb-2 flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
          <Home size={13} />
          Landing page
        </p>
        <Link
          href={persona.homeRoute}
          className="text-sm font-medium text-[var(--primary)] hover:underline"
        >
          {persona.homeRoute}
        </Link>
      </div>

      <div>
        <p className="mb-2 flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
          <ShieldCheck size={13} />
          Areas you can access ({persona.accessibleAreas.length})
        </p>
        <div className="flex flex-wrap gap-2">
          {persona.accessibleAreas.map((area) => (
            <Link
              key={area.href}
              href={area.href}
              className="flex items-center gap-1.5 rounded-lg border border-[var(--border)] px-2.5 py-1.5 text-sm text-[var(--text-primary)] transition-colors hover:border-[var(--primary)] hover:text-[var(--primary)]"
            >
              <area.icon size={14} />
              {area.label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
