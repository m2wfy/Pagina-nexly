export interface Announcement {
  id: string;
  title: string;
  content: string;
  type: 'info' | 'warning' | 'critical';
  timestamp: string;
  isActive: boolean;
}

const ANNOUNCEMENTS_KEY = 'nexly_announcements';

export const announcementsStore = {
  getAll: (): Announcement[] => {
    const raw = localStorage.getItem(ANNOUNCEMENTS_KEY);
    return raw ? JSON.parse(raw) : [];
  },

  add: (announcement: Omit<Announcement, 'id' | 'timestamp' | 'isActive'>): void => {
    const list = announcementsStore.getAll();
    const newItem: Announcement = {
      ...announcement,
      id: `ann-${Date.now()}`,
      timestamp: new Date().toISOString(),
      isActive: true,
    };
    list.unshift(newItem);
    localStorage.setItem(ANNOUNCEMENTS_KEY, JSON.stringify(list));
    window.dispatchEvent(new CustomEvent('announcements-updated'));
  },

  delete: (id: string): void => {
    const filtered = announcementsStore.getAll().filter(a => a.id !== id);
    localStorage.setItem(ANNOUNCEMENTS_KEY, JSON.stringify(filtered));
    window.dispatchEvent(new CustomEvent('announcements-updated'));
  },

  toggleActive: (id: string): void => {
    const list = announcementsStore.getAll().map(a => 
      a.id === id ? { ...a, isActive: !a.isActive } : a
    );
    localStorage.setItem(ANNOUNCEMENTS_KEY, JSON.stringify(list));
    window.dispatchEvent(new CustomEvent('announcements-updated'));
  }
};
