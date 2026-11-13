export function getChartTheme() {
    if (typeof window === 'undefined') {
        return {
            text: '#64748b',
            textSecondary: '#94a3b8',
            border: 'rgba(15, 23, 42, 0.08)',
            surface: '#ffffff',
            primary: '#138581',
            success: '#22c55e',
            warning: '#f59e0b',
            danger: '#ef4444',
            info: '#3b82f6',
        };
    }

    const css = getComputedStyle(document.documentElement);

    return {
        text: css.getPropertyValue('--text-secondary').trim() || '#64748b',
        textSecondary: css.getPropertyValue('--text-secondary').trim() || '#94a3b8',
        border: css.getPropertyValue('--border-subtle').trim() || 'rgba(15, 23, 42, 0.08)',
        surface: css.getPropertyValue('--surface').trim() || '#ffffff',

        primary: css.getPropertyValue('--primary').trim() || '#138581',

        success: css.getPropertyValue('--success').trim() || '#22c55e',
        warning: css.getPropertyValue('--warning').trim() || '#f59e0b',
        danger: css.getPropertyValue('--danger').trim() || '#ef4444',
        info: css.getPropertyValue('--info').trim() || '#3b82f6',
    };
}

