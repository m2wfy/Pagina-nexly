export interface SiteSettings {
  siteName: string;
  maintenanceMode: boolean;
  logoUrl?: string;
  allowGuestMode: boolean;
}

const SETTINGS_KEY = 'nexly_site_settings';

const DEFAULT_SETTINGS: SiteSettings = {
  siteName: 'Nexly',
  maintenanceMode: false,
  logoUrl: '',
  allowGuestMode: true,
};

export const siteSettingsStore = {
  get: (): SiteSettings => {
    const raw = localStorage.getItem(SETTINGS_KEY);
    return raw ? JSON.parse(raw) : DEFAULT_SETTINGS;
  },

  update: (updates: Partial<SiteSettings>): void => {
    const current = siteSettingsStore.get();
    localStorage.setItem(SETTINGS_KEY, JSON.stringify({ ...current, ...updates }));
    window.dispatchEvent(new CustomEvent('site-settings-updated'));
  }
};
