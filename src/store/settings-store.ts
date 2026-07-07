import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type Organization = {
    name: string;
    industry: string;
    timezone: string;
    supportEmail: string;
};

export type NotificationPrefs = {
    email: boolean;
    sms: boolean;
    push: boolean;
    inApp: boolean;
    weeklyDigest: boolean;
};

type SettingsState = {
    organization: Organization;
    notifications: NotificationPrefs;
    updateOrganization: (partial: Partial<Organization>) => void;
    setNotification: (key: keyof NotificationPrefs, value: boolean) => void;
};

export const useSettingsStore = create<SettingsState>()(
    persist(
        (set) => ({
            organization: {
                name: 'Acme Field Services',
                industry: 'Facilities Management',
                timezone: 'Asia/Kolkata',
                supportEmail: 'support@acmefield.com',
            },
            notifications: {
                email: true,
                sms: false,
                push: true,
                inApp: true,
                weeklyDigest: true,
            },
            updateOrganization: (partial) =>
                set((state) => ({
                    organization: { ...state.organization, ...partial },
                })),
            setNotification: (key, value) =>
                set((state) => ({
                    notifications: { ...state.notifications, [key]: value },
                })),
        }),
        { name: 'fieldops-settings' },
    ),
);
