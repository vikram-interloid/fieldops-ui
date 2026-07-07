'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { Moon, Sun } from 'lucide-react';

import { useThemeStore } from '@/store/theme-store';

export function ThemeToggle() {
    const theme = useThemeStore((s) => s.theme);
    const toggleTheme = useThemeStore((s) => s.toggleTheme);
    const isDark = theme === 'dark';

    return (
        <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="
                relative flex h-10 w-10 items-center justify-center
                rounded-xl
                text-[var(--text-secondary)]
                transition-colors duration-200
                hover:text-[var(--primary)]
                hover:bg-[color-mix(in_srgb,var(--primary)_8%,transparent)]
            "
        >
            <AnimatePresence mode="wait" initial={false}>
                <motion.span
                    key={theme}
                    initial={{ y: -8, opacity: 0, rotate: -90 }}
                    animate={{ y: 0, opacity: 1, rotate: 0 }}
                    exit={{ y: 8, opacity: 0, rotate: 90 }}
                    transition={{ duration: 0.2 }}
                    className="absolute"
                >
                    {isDark ? <Moon size={18} /> : <Sun size={18} />}
                </motion.span>
            </AnimatePresence>
        </button>
    );
}
