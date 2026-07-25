export function getChartTheme() {
    const css = getComputedStyle(document.documentElement);

    return {
        text: css.getPropertyValue('--text-secondary').trim(),
        textSecondary: css.getPropertyValue('--text-secondary').trim(),
        border: css.getPropertyValue('--border-subtle').trim(),
        surface: css.getPropertyValue('--surface').trim(),

        primary: css.getPropertyValue('--primary').trim(),

        success: css.getPropertyValue('--success').trim(),
        warning: css.getPropertyValue('--warning').trim(),
        danger: css.getPropertyValue('--danger').trim(),
        info: css.getPropertyValue('--info').trim(),
    };
}
