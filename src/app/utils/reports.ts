export type ReportStatus = 'pending' | 'resolved' | 'ignored';

export interface Report {
  id: string;
  reporterId: string;
  reporterName: string;
  targetId: string; // postId or userId
  targetType: 'post' | 'user';
  targetContent?: string; // snippet or info about the target
  targetAuthor?: string;
  reason: string;
  timestamp: string;
  status: ReportStatus;
}

const REPORTS_KEY = 'nexly_reports';

export const reportsStore = {
  getAll: (): Report[] => {
    const raw = localStorage.getItem(REPORTS_KEY);
    return raw ? JSON.parse(raw) : [];
  },

  add: (report: Omit<Report, 'id' | 'status' | 'timestamp'>): void => {
    const reports = reportsStore.getAll();
    const newReport: Report = {
      ...report,
      id: `rep-${Date.now()}`,
      status: 'pending',
      timestamp: new Date().toISOString(),
    };
    reports.unshift(newReport);
    localStorage.setItem(REPORTS_KEY, JSON.stringify(reports));
    window.dispatchEvent(new CustomEvent('reports-updated'));
  },

  updateStatus: (reportId: string, status: ReportStatus): void => {
    const reports = reportsStore.getAll().map(r => 
      r.id === reportId ? { ...r, status } : r
    );
    localStorage.setItem(REPORTS_KEY, JSON.stringify(reports));
    window.dispatchEvent(new CustomEvent('reports-updated'));
  },

  deleteByTarget: (targetId: string): void => {
    const reports = reportsStore.getAll().filter(r => r.targetId !== targetId);
    localStorage.setItem(REPORTS_KEY, JSON.stringify(reports));
    window.dispatchEvent(new CustomEvent('reports-updated'));
  },

  seedIfEmpty: (): void => {
    if (reportsStore.getAll().length === 0) {
      const demoReports: Report[] = [
        {
          id: 'rep-1',
          reporterId: 'carlos@example.com',
          reporterName: 'Carlos Rodríguez',
          targetId: 'demo-1',
          targetType: 'post',
          targetContent: '¡Qué día tan increíble en las montañas! 🏔️...',
          targetAuthor: 'Elena Smith',
          reason: 'Spam',
          timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
          status: 'pending'
        }
      ];
      localStorage.setItem(REPORTS_KEY, JSON.stringify(demoReports));
    }
  }
};
