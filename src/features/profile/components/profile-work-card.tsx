'use client';

import Link from 'next/link';
import {
  Award,
  Briefcase,
  Building2,
  ClipboardList,
  FileText,
  Gauge,
  Hash,
  MapPin,
  Star,
  Users,
  Wrench,
  type LucideIcon,
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

import type { ProfilePersona } from '../lib/use-profile-persona';

type Fact = { icon: LucideIcon; label: string; value: string };

function FactTile({ icon: Icon, label, value }: Fact) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-[var(--border)] bg-[color-mix(in_srgb,var(--surface)_60%,transparent)] p-3.5">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[color-mix(in_srgb,var(--primary)_12%,transparent)] text-[var(--primary)]">
        <Icon size={16} />
      </span>
      <div className="min-w-0">
        <dt className="text-xs text-[var(--text-secondary)]">{label}</dt>
        <dd className="truncate text-sm font-medium text-[var(--text-primary)]">
          {value}
        </dd>
      </div>
    </div>
  );
}

/**
 * The one section that differs per account kind. Everything else on the profile
 * is shared, so all the role branching in the page lives here.
 */
export function ProfileWorkCard({ persona }: { persona: ProfilePersona }) {
  const { kind, technician, customer, organizationName } = persona;

  // ── Technician (platform or operator workforce) ──────────────────────
  if (kind === 'field-tech') {
    if (!technician) {
      return (
        <p className="text-sm text-[var(--text-secondary)]">
          This login is marked as a technician but isn’t linked to a technician
          record yet. Ask an administrator to link it so your jobs, skills, and
          rating appear here.
        </p>
      );
    }

    return (
      <div className="space-y-4">
        <dl className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          <FactTile icon={Wrench} label="Role" value={technician.role} />
          <FactTile icon={Gauge} label="Status" value={technician.status} />
          <FactTile
            icon={ClipboardList}
            label="Active jobs"
            value={String(technician.activeJobs)}
          />
          <FactTile
            icon={Star}
            label="Rating"
            value={`${technician.rating} / 5`}
          />
          <FactTile
            icon={Briefcase}
            label="Department"
            value={technician.department ?? '—'}
          />
          <FactTile
            icon={MapPin}
            label="Region"
            value={technician.region ?? '—'}
          />
          {technician.employeeId && (
            <FactTile
              icon={Hash}
              label="Employee ID"
              value={technician.employeeId}
            />
          )}
        </dl>

        {technician.skills.length > 0 && (
          <div>
            <p className="mb-2 text-xs text-[var(--text-secondary)]">Skills</p>
            <div className="flex flex-wrap gap-2">
              {technician.skills.map((skill) => (
                <Badge key={skill} variant="neutral">
                  {skill}
                </Badge>
              ))}
            </div>
          </div>
        )}

        <Button variant="outline" size="sm" asChild>
          <Link href="/my-jobs">View my jobs</Link>
        </Button>
      </div>
    );
  }

  // ── Customer contact ─────────────────────────────────────────────────
  if (kind === 'customer-contact') {
    if (!customer) {
      return (
        <p className="text-sm text-[var(--text-secondary)]">
          This login isn’t linked to a customer account yet. Once linked, your
          company’s contract, sites, and cases appear here.
        </p>
      );
    }

    return (
      <div className="space-y-4">
        <dl className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          <FactTile icon={Building2} label="Company" value={customer.name} />
          <FactTile
            icon={FileText}
            label="Contract"
            value={customer.contractType}
          />
          <FactTile
            icon={Briefcase}
            label="Industry"
            value={customer.industry}
          />
          <FactTile
            icon={Gauge}
            label="Account status"
            value={customer.status}
          />
          <FactTile
            icon={Users}
            label="Primary contact"
            value={customer.contactName}
          />
          <FactTile
            icon={MapPin}
            label="Sites"
            value={
              customer.locations?.length
                ? `${customer.locations.length} site${customer.locations.length === 1 ? '' : 's'}`
                : customer.city || '—'
            }
          />
        </dl>

        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" asChild>
            <Link href="/my-cases">My cases</Link>
          </Button>
          <Button variant="outline" size="sm" asChild>
            <Link href="/my-sites">My sites</Link>
          </Button>
        </div>
      </div>
    );
  }

  // ── Operator org admin ───────────────────────────────────────────────
  if (kind === 'operator-admin') {
    return (
      <div className="space-y-4">
        <dl className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          <FactTile
            icon={Building2}
            label="Service company"
            value={organizationName ?? '—'}
          />
          <FactTile
            icon={Award}
            label="Account type"
            value="Operator organization"
          />
          <FactTile
            icon={Users}
            label="Manages"
            value="Workforce & assigned cases"
          />
        </dl>

        <p className="text-sm text-[var(--text-secondary)]">
          As an operator administrator you manage your own technicians and
          respond to cases the platform routes to your coverage areas.
        </p>

        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" asChild>
            <Link href="/technicians">My workforce</Link>
          </Button>
          <Button variant="outline" size="sm" asChild>
            <Link href="/available-cases">Available cases</Link>
          </Button>
        </div>
      </div>
    );
  }

  // ── Platform staff: admin / manager / dispatcher ─────────────────────
  return (
    <div className="space-y-4">
      <dl className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <FactTile
          icon={Building2}
          label="Organization"
          value={organizationName ?? 'FieldOps'}
        />
        <FactTile icon={Award} label="Access level" value={persona.roleLabel} />
        <FactTile
          icon={Users}
          label="Scope"
          value="All customers & operators"
        />
      </dl>

      <p className="text-sm text-[var(--text-secondary)]">
        {persona.role === 'dispatcher'
          ? 'You triage incoming cases and assign work across the technician pool.'
          : persona.role === 'manager'
            ? 'You oversee operations, SLA performance, and workforce reporting.'
            : 'You have full administrative access across the platform, including users and verifications.'}
      </p>
    </div>
  );
}
