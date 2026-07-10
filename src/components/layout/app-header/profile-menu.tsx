'use client';

import { useRouter } from 'next/navigation';
import { LogOut, Settings, User } from 'lucide-react';

import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useMounted } from '@/hooks/use-mounted';
import { authService } from '@/services/auth.service';
import { useAuthStore } from '@/store/auth-store';

export function ProfileMenu() {
    const router = useRouter();
    const mounted = useMounted();
    const user = useAuthStore((s) => s.user);
    const role = useAuthStore((s) => s.role);
    const logout = useAuthStore((s) => s.logout);
    const canManage = mounted && (role === 'admin' || role === 'manager');

    const name =
        mounted && user
            ? `${user.firstName} ${user.lastName}`.trim()
            : 'Account';
    const email = mounted && user ? user.email : '';
    const initials =
        name
            .split(' ')
            .map((p) => p[0])
            .filter(Boolean)
            .slice(0, 2)
            .join('')
            .toUpperCase() || 'A';

    const handleLogout = () => {
        void authService.logout();
        logout();
        router.push('/login');
    };

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <button
                    className="
                        flex items-center gap-2 rounded-xl
                        py-1 pl-1 pr-2
                        transition-colors duration-200
                        hover:bg-[color-mix(in_srgb,var(--text-secondary)_10%,transparent)]
                        focus:outline-none
                    "
                >
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--primary)] text-sm font-semibold text-white">
                        {initials}
                    </div>
                    <div className="hidden text-left sm:block">
                        <p className="text-sm font-medium leading-tight text-[var(--text-primary)]">
                            {name}
                        </p>
                        <p className="max-w-[160px] truncate text-xs text-[var(--text-secondary)]">
                            {email}
                        </p>
                    </div>
                </button>
            </DropdownMenuTrigger>

            <DropdownMenuContent>
                <DropdownMenuLabel>My Account</DropdownMenuLabel>
                <DropdownMenuItem onSelect={() => router.push('/profile')}>
                    <User size={16} />
                    Profile
                </DropdownMenuItem>
                {/* Settings is an admin/manager page — don't advertise it to others. */}
                {canManage && (
                    <DropdownMenuItem
                        onSelect={() => router.push('/settings')}
                    >
                        <Settings size={16} />
                        Settings
                    </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem
                    onSelect={handleLogout}
                    className="text-[var(--danger)] focus:text-[var(--danger)] focus:bg-[color-mix(in_srgb,var(--danger)_10%,transparent)]"
                >
                    <LogOut size={16} />
                    Log out
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
