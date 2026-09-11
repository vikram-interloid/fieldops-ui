'use client';

import { useState } from 'react';
import { Copy, KeyRound, RefreshCw } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { FormField } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { useSettingsStore } from '@/store/settings-store';

import { SectionShell } from './section-shell';

/** Display-only masked key (this is a mock — no real secret is stored). */
const MOCK_API_KEY = 'fops_live_8f3a••••••••••••••••4c21';

export function SecurityTab() {
    const security = useSettingsStore((s) => s.security);
    const update = useSettingsStore((s) => s.updateSecurity);
    const [copied, setCopied] = useState(false);

    const copyKey = async () => {
        try {
            await navigator.clipboard.writeText(MOCK_API_KEY);
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
        } catch {
            // clipboard unavailable — ignore
        }
    };

    return (
        <div className="space-y-6">
            <SectionShell
                title="Security & access"
                description="Session and authentication controls for your organization."
            >
                <FormField
                    label="Session timeout (minutes)"
                    hint="Sign users out after this period of inactivity."
                    className="max-w-xs"
                >
                    <Input
                        type="number"
                        min={5}
                        max={480}
                        value={security.sessionTimeoutMin}
                        onChange={(e) =>
                            update({
                                sessionTimeoutMin: Number(e.target.value),
                            })
                        }
                    />
                </FormField>

                <div className="flex items-center justify-between gap-3 rounded-xl bg-[var(--surface-secondary)] px-4 py-3">
                    <div>
                        <p className="text-sm font-medium text-[var(--text-primary)]">
                            Require 2FA for org admins
                        </p>
                        <p className="text-xs text-[var(--text-secondary)]">
                            Admins must set up two-factor authentication to sign
                            in.
                        </p>
                    </div>
                    <Switch
                        checked={security.require2fa}
                        onCheckedChange={(v) => update({ require2fa: v })}
                    />
                </div>
            </SectionShell>

            <SectionShell
                title="API keys"
                description="Programmatic access to the FieldOps API. Keep these secret."
            >
                <div className="flex items-center gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-secondary)] px-4 py-3">
                    <KeyRound
                        size={18}
                        className="shrink-0 text-[var(--text-secondary)]"
                    />
                    <code className="flex-1 truncate font-mono text-sm text-[var(--text-primary)]">
                        {MOCK_API_KEY}
                    </code>
                    <Button
                        size="sm"
                        variant="ghost"
                        leftIcon={<Copy size={14} />}
                        onClick={copyKey}
                    >
                        {copied ? 'Copied' : 'Copy'}
                    </Button>
                    <Button
                        size="sm"
                        variant="secondary"
                        leftIcon={<RefreshCw size={14} />}
                        disabled
                        title="Rotating keys requires the backend"
                    >
                        Rotate
                    </Button>
                </div>
                <p className="text-xs text-[var(--text-secondary)]">
                    Key rotation is wired to the backend and disabled in this
                    demo build.
                </p>
            </SectionShell>
        </div>
    );
}
