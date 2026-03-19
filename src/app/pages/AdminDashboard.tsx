import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { motion, AnimatePresence } from 'framer-motion';
import { auth } from '../utils/auth';
import { postsStore } from '../utils/posts';
import { reportsStore, Report } from '../utils/reports';
import { announcementsStore, Announcement } from '../utils/announcements';
import { siteSettingsStore, SiteSettings } from '../utils/siteSettings';
import { toast } from 'sonner';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Input } from '../components/ui/input';
import { Switch } from '../components/ui/switch';
import { Label } from '../components/ui/label';
import {
  ShieldCheck, Users, FileText, MessageSquare, LogOut,
  Ban, UserCheck, Trash2, Search, AlertTriangle, CheckCircle2,
  XCircle, BarChart2, Activity, TrendingUp, Eye, ShieldAlert,
  Clock, CheckCircle, Flag, Info, Megaphone, Settings, Globe, HardDrive,
  UserPlus, UserMinus, Rocket, BellRing
} from 'lucide-react';
import { PostData } from '../components/Post';

type Tab = 'reports' | 'users' | 'posts' | 'announcements' | 'settings';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<Tab>('reports');
  const [users, setUsers] = useState<any[]>([]);
  const [posts, setPosts] = useState<PostData[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(siteSettingsStore.get());
  
  // Search states
  const [userSearch, setUserSearch] = useState('');
  const [postSearch, setPostSearch] = useState('');

  // Announcement form state
  const [newAnnTitle, setNewAnnTitle] = useState('');
  const [newAnnContent, setNewAnnContent] = useState('');
  const [newAnnType, setNewAnnType] = useState<'info' | 'warning' | 'critical'>('info');

  useEffect(() => {
    if (!auth.isAdmin()) { navigate('/admin/login'); return; }
    
    refreshData();

    const handleDataUpdate = () => refreshData();
    window.addEventListener('reports-updated', handleDataUpdate);
    window.addEventListener('posts-updated', handleDataUpdate);
    window.addEventListener('announcements-updated', handleDataUpdate);
    window.addEventListener('site-settings-updated', () => setSiteSettings(siteSettingsStore.get()));
    
    return () => {
      window.removeEventListener('reports-updated', handleDataUpdate);
      window.removeEventListener('posts-updated', handleDataUpdate);
      window.removeEventListener('announcements-updated', handleDataUpdate);
    };
  }, [navigate]);

  const refreshData = () => {
    setUsers(auth.getAllUsers());
    setPosts(postsStore.getAll());
    setReports(reportsStore.getAll());
    setAnnouncements(announcementsStore.getAll());
  };

  const handleLogout = () => {
    auth.adminLogout();
    toast('Sesión cerrada');
    navigate('/admin/login');
  };

  // --- Actions ---

  const handleUpdateRole = (email: string, role: 'admin' | 'moderator' | 'user') => {
    auth.updateRole(email, role);
    toast.success(`Rol de usuario actualizado a ${role}`);
    refreshData();
  };

  const handleBan = (email: string, name: string, isBanned: boolean) => {
    if (isBanned) {
      auth.unbanUser(email);
      toast.success(`${name} desbaneado`);
    } else {
      auth.banUser(email);
      toast.error(`${name} baneado`);
    }
    refreshData();
  };

  const handleWarn = (email: string, name: string) => {
    const reason = window.prompt(`Motivo de advertencia para ${name}:`);
    if (reason) {
      auth.warnUser(email, reason);
      toast.warning(`Advertencia enviada`);
      refreshData();
    }
  };

  const handleReportAction = (id: string, status: 'resolved' | 'ignored') => {
    reportsStore.updateStatus(id, status);
    toast.success(status === 'resolved' ? 'Reporte resuelto' : 'Reporte ignorado');
    refreshData();
  };

  const handleDeletePost = (postId: string) => {
    postsStore.delete(postId);
    reports.filter(r => r.targetId === postId).forEach(r => reportsStore.updateStatus(r.id, 'resolved'));
    toast.success('Contenido eliminado');
    refreshData();
  };

  const handleAddAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAnnTitle || !newAnnContent) return;
    announcementsStore.add({ title: newAnnTitle, content: newAnnContent, type: newAnnType });
    setNewAnnTitle('');
    setNewAnnContent('');
    toast.success('Anuncio publicado correctamente');
  };

  const handleToggleMaintenance = (checked: boolean) => {
    siteSettingsStore.update({ maintenanceMode: checked });
    toast.info(checked ? 'Modo mantenimiento activo' : 'Sitio abierto al público');
  };

  const handleUpdateSiteName = (e: React.FocusEvent<HTMLInputElement>) => {
    siteSettingsStore.update({ siteName: e.target.value });
    toast.success('Nombre del sitio actualizado');
  };

  // --- Filters ---

  const filteredUsers = users.filter(u =>
    u.name?.toLowerCase().includes(userSearch.toLowerCase()) ||
    u.email?.toLowerCase().includes(userSearch.toLowerCase())
  );

  const filteredPosts = posts.filter(p =>
    p.content?.toLowerCase().includes(postSearch.toLowerCase()) ||
    p.author?.toLowerCase().includes(postSearch.toLowerCase())
  );

  const stats = {
    users: users.length,
    posts: posts.length,
    reports: reports.filter(r => r.status === 'pending').length,
    announcements: announcements.filter(a => a.isActive).length,
  };

  const tabs: { id: Tab; label: string; icon: React.ReactNode; count?: number }[] = [
    { id: 'reports', label: 'Reportes', icon: <AlertTriangle className="w-4 h-4" />, count: stats.reports },
    { id: 'users', label: 'Usuarios', icon: <Users className="w-4 h-4" /> },
    { id: 'posts', label: 'Contenido', icon: <FileText className="w-4 h-4" /> },
    { id: 'announcements', label: 'Anuncios', icon: <Megaphone className="w-4 h-4" />, count: stats.announcements },
    { id: 'settings', label: 'Plataforma', icon: <Settings className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#080C14] text-slate-900 dark:text-white transition-colors duration-500">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/90 dark:bg-[#080C14]/90 backdrop-blur-xl border-b border-slate-200 dark:border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-indigo-600 to-indigo-800 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <ShieldAlert className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="font-black text-slate-900 dark:text-white text-base tracking-tight leading-none mb-1">Nexly Hub</h1>
              <p className="text-[10px] text-indigo-500 font-black uppercase tracking-widest leading-none">Super Admin Console</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
             <Button onClick={() => navigate('/dashboard')} variant="ghost" size="sm" className="hidden sm:flex text-slate-500 font-bold hover:text-indigo-500">Ir a la Web</Button>
             <div className="h-6 w-px bg-slate-200 dark:bg-white/10 mx-1 hidden sm:block" />
             <Button onClick={handleLogout} variant="ghost" size="sm" className="text-slate-500 hover:text-red-500 rounded-xl gap-2 font-black transition-colors">
               <LogOut className="w-4 h-4" /> <span className="hidden sm:inline">Salir</span>
             </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
           <div className="space-y-1">
             <h2 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight">Gestión Total</h2>
             <p className="text-slate-500 dark:text-slate-400 font-bold text-lg">Controla cada aspecto de {siteSettings.siteName}.</p>
           </div>
           
           <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-white dark:bg-white/5 p-3 rounded-[2rem] border border-slate-200 dark:border-white/5 shadow-sm">
              {[
                { label: 'Usuarios', val: stats.users, color: 'indigo' },
                { label: 'Posts', val: stats.posts, color: 'emerald' },
                { label: 'Reportes', val: stats.reports, color: 'amber' },
                { label: 'Live', val: '99.9%', color: 'rose' }
              ].map(s => (
                <div key={s.label} className="px-5 py-2">
                   <p className={`text-xl font-black text-${s.color}-500 leading-tight`}>{s.val}</p>
                   <p className="text-[9px] font-black uppercase text-slate-400 tracking-wider">{s.label}</p>
                </div>
              ))}
           </div>
        </div>

        {/* Tabs Grid */}
        <div className="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/5 rounded-[3rem] overflow-hidden shadow-sm flex flex-col md:flex-row min-h-[600px]">
          
          {/* Sidebar Nav */}
          <div className="w-full md:w-64 border-r border-slate-200 dark:border-white/5 bg-slate-50/50 dark:bg-black/20 p-4 space-y-2">
             <p className="px-4 py-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">Navegación</p>
             {tabs.map(tab => (
               <button
                 key={tab.id}
                 onClick={() => setActiveTab(tab.id)}
                 className={`w-full flex items-center justify-between px-4 py-3.5 rounded-2xl text-sm font-black transition-all ${
                   activeTab === tab.id
                     ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20 translate-x-1'
                     : 'text-slate-500 hover:bg-slate-200 dark:hover:bg-white/5'
                 }`}
               >
                 <div className="flex items-center gap-3">
                   {tab.icon}
                   {tab.label}
                 </div>
                 {tab.count !== undefined && tab.count > 0 && (
                   <span className={`px-2 py-0.5 rounded-lg text-[10px] font-black ${activeTab === tab.id ? 'bg-white/20 text-white' : 'bg-indigo-500/10 text-indigo-500'}`}>
                     {tab.count}
                   </span>
                 )}
               </button>
             ))}
          </div>

          {/* Content Area */}
          <div className="flex-1 p-8 overflow-y-auto">
            <AnimatePresence mode="wait">

              {/* ── REPORTS TAB ── */}
              {activeTab === 'reports' && (
                <motion.div key="reports" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
                   <div className="flex items-center gap-3 mb-4">
                      <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center text-amber-500">
                         <AlertTriangle className="w-4 h-4" />
                      </div>
                      <h3 className="text-xl font-black">Pendientes de moderación</h3>
                   </div>
                   {reports.filter(r => r.status === 'pending').length === 0 ? (
                      <div className="py-20 text-center bg-slate-50/50 dark:bg-black/10 rounded-[2rem] border-2 border-dashed border-slate-200 dark:border-white/5">
                         <CheckCircle className="w-12 h-12 text-emerald-500 mx-auto mb-4" />
                         <p className="font-bold text-slate-500">No hay reportes sin resolver.</p>
                      </div>
                   ) : (
                      <div className="space-y-4">
                        {reports.filter(r => r.status === 'pending').map(report => (
                          <div key={report.id} className="p-6 bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/5 rounded-3xl shadow-sm">
                             <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center gap-3">
                                   <Badge className="bg-amber-500/10 text-amber-500 border-0">{report.reason}</Badge>
                                   <span className="text-xs text-slate-500 font-bold">{new Date(report.timestamp).toLocaleTimeString()}</span>
                                </div>
                                <div className="flex gap-2">
                                   <Button size="sm" className="rounded-xl bg-emerald-500 hover:bg-emerald-600 h-9 font-black" onClick={() => handleReportAction(report.id, 'resolved')}>✓ Resolver</Button>
                                   <Button size="sm" variant="ghost" className="rounded-xl h-9 font-black" onClick={() => handleReportAction(report.id, 'ignored')}>Omitir</Button>
                                </div>
                             </div>
                             <div className="pl-4 border-l-4 border-indigo-500/20 bg-slate-50 dark:bg-black/20 p-4 rounded-r-2xl">
                                <p className="text-xs font-black text-indigo-500 mb-2 uppercase tracking-widest">{report.targetType} de {report.targetAuthor}</p>
                                <p className="text-[15px] font-medium leading-relaxed italic">"{report.targetContent}"</p>
                                <div className="mt-4 flex gap-2">
                                   <Button size="sm" variant="destructive" className="h-8 rounded-lg text-[10px] font-black" onClick={() => handleDeletePost(report.targetId)}>ELIMINAR CONTENIDO</Button>
                                   <Button size="sm" variant="outline" className="h-8 rounded-lg text-[10px] font-black" onClick={() => handleBan(report.targetAuthor + '@example.com', report.targetAuthor || '', false)}>BANEAR USUARIO</Button>
                                </div>
                             </div>
                          </div>
                        ))}
                      </div>
                   )}
                </motion.div>
              )}

              {/* ── USERS TAB ── */}
              {activeTab === 'users' && (
                <motion.div key="users" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
                   <div className="flex flex-col sm:flex-row gap-4 mb-4">
                      <div className="flex-1 relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <Input 
                          placeholder="Buscar usuario o correo..." 
                          value={userSearch} 
                          onChange={e => setUserSearch(e.target.value)}
                          className="pl-11 h-12 bg-white dark:bg-black/20 border-slate-200 dark:border-white/10 rounded-2xl font-bold"
                        />
                      </div>
                      <Button className="h-12 rounded-2xl bg-indigo-600 font-black shadow-lg shadow-indigo-600/20">Invitar Moderator</Button>
                   </div>
                   
                   <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                      {filteredUsers.map(user => (
                        <div key={user.email} className="p-5 bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/5 rounded-3xl flex items-center gap-5 group shadow-sm">
                           <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-slate-200 to-slate-300 dark:from-slate-800 dark:to-slate-900 overflow-hidden shadow-inner flex items-center justify-center font-black text-xl">
                              {user.avatar ? <img src={user.avatar} className="w-full h-full object-cover" /> : user.name?.charAt(0)}
                           </div>
                           <div className="flex-1 min-w-0">
                              <p className="font-black truncate">{user.name}</p>
                              <p className="text-xs text-slate-500 font-bold truncate mb-2">{user.email}</p>
                              <div className="flex items-center gap-2">
                                 <Badge className={user.role === 'admin' ? 'bg-indigo-500' : user.role === 'moderator' ? 'bg-purple-500' : 'bg-slate-500/20 text-slate-500'}>{user.role || 'user'}</Badge>
                                 {user.banned && <Badge variant="destructive" className="uppercase font-black text-[9px]">Baneado</Badge>}
                              </div>
                           </div>
                           <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all">
                              <Button size="icon" variant="ghost" className="w-10 h-10 rounded-xl" onClick={() => handleUpdateRole(user.email, user.role === 'admin' ? 'user' : 'admin')}>
                                 {user.role === 'admin' ? <UserMinus className="w-4 h-4 text-rose-500" /> : <UserPlus className="w-4 h-4 text-indigo-500" />}
                              </Button>
                              <Button size="icon" variant="ghost" className="w-10 h-10 rounded-xl text-amber-500" onClick={() => handleWarn(user.email, user.name)}><Flag className="w-4 h-4" /></Button>
                              <Button size="icon" variant="ghost" className={`w-10 h-10 rounded-xl ${user.banned ? 'text-emerald-500' : 'text-red-500'}`} onClick={() => handleBan(user.email, user.name, user.banned)}>
                                 {user.banned ? <UserCheck className="w-4 h-4" /> : <Ban className="w-4 h-4" />}
                              </Button>
                           </div>
                        </div>
                      ))}
                   </div>
                </motion.div>
              )}

              {/* ── ANNOUNCEMENTS TAB ── */}
              {activeTab === 'announcements' && (
                <motion.div key="announcements" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-8">
                   {/* Create form */}
                   <div className="bg-white dark:bg-white/5 p-8 rounded-[2.5rem] border border-slate-200 dark:border-white/5 shadow-sm">
                      <div className="flex items-center gap-3 mb-6">
                         <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg">
                            <Megaphone className="w-5 h-5" />
                         </div>
                         <h3 className="text-xl font-black">Nuevo Comunicado Oficial</h3>
                      </div>
                      <form onSubmit={handleAddAnnouncement} className="space-y-4">
                         <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="md:col-span-2 space-y-2">
                               <Label className="text-xs font-black uppercase text-slate-400">Título del Anuncio</Label>
                               <Input value={newAnnTitle} onChange={e => setNewAnnTitle(e.target.value)} placeholder="Ej: Nueva actualización del sistema..." className="rounded-xl h-12 bg-slate-50 dark:bg-black/20" />
                            </div>
                            <div className="space-y-2">
                               <Label className="text-xs font-black uppercase text-slate-400">Tipo / Nivel</Label>
                               <select 
                                 value={newAnnType} 
                                 onChange={e => setNewAnnType(e.target.value as any)} 
                                 className="w-full h-12 bg-slate-50 dark:bg-black/20 border border-slate-200 dark:border-white/10 rounded-xl px-4 text-sm font-bold"
                               >
                                  <option value="info">ℹ Informativo</option>
                                  <option value="warning">⚠ Advertencia</option>
                                  <option value="critical">🚨 Crítico</option>
                               </select>
                            </div>
                         </div>
                         <div className="space-y-2">
                            <Label className="text-xs font-black uppercase text-slate-400">Contenido</Label>
                            <Input value={newAnnContent} onChange={e => setNewAnnContent(e.target.value)} placeholder="Escribe el mensaje para la comunidad..." className="rounded-xl h-12 bg-slate-50 dark:bg-black/20" />
                         </div>
                         <Button type="submit" className="w-full h-12 rounded-xl bg-indigo-600 font-black shadow-lg shadow-indigo-600/20">Publicar Anuncio Global</Button>
                      </form>
                   </div>

                   {/* List */}
                   <div className="space-y-4">
                      <h4 className="text-xs font-black uppercase text-slate-400 px-2 tracking-widest">Gestionar Anuncios Activos</h4>
                      {announcements.length === 0 ? (
                         <div className="p-12 text-center text-slate-400 font-bold italic">No hay anuncios registrados.</div>
                      ) : (
                         announcements.map(ann => (
                           <div key={ann.id} className="p-5 bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/5 rounded-3xl flex items-center justify-between shadow-sm group">
                              <div className="flex items-center gap-4">
                                 <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${ann.type === 'critical' ? 'bg-red-500/10 text-red-500' : ann.type === 'warning' ? 'bg-amber-500/10 text-amber-500' : 'bg-indigo-500/10 text-indigo-500'}`}>
                                    {ann.type === 'critical' ? <ShieldCheck className="w-5 h-5" /> : <Info className="w-5 h-5" />}
                                 </div>
                                 <div>
                                    <p className="font-black leading-tight mb-0.5">{ann.title}</p>
                                    <p className="text-xs text-slate-500 font-medium">{ann.content}</p>
                                 </div>
                              </div>
                              <div className="flex items-center gap-3">
                                 <Switch checked={ann.isActive} onCheckedChange={() => announcementsStore.toggleActive(ann.id)} />
                                 <Button size="icon" variant="ghost" onClick={() => announcementsStore.delete(ann.id)} className="opacity-0 group-hover:opacity-100"><Trash2 className="w-4 h-4 text-red-500" /></Button>
                              </div>
                           </div>
                         ))
                      )}
                   </div>
                </motion.div>
              )}

              {/* ── SETTINGS TAB ── */}
              {activeTab === 'settings' && (
                <motion.div key="settings" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-8">
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      
                      {/* Brand Info */}
                      <div className="bg-white dark:bg-white/5 p-8 rounded-[2.5rem] border border-slate-200 dark:border-white/5 shadow-sm space-y-6">
                         <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white">
                               <Globe className="w-5 h-5" />
                            </div>
                            <h3 className="text-xl font-black">Identidad del Sitio</h3>
                         </div>
                         <div className="space-y-4">
                            <div className="space-y-2">
                               <Label className="text-xs font-black uppercase text-slate-400">Nombre de la Plataforma</Label>
                               <Input 
                                 defaultValue={siteSettings.siteName} 
                                 onBlur={handleUpdateSiteName} 
                                 className="h-12 rounded-xl bg-slate-50 dark:bg-black/20"
                               />
                            </div>
                            <div className="space-y-2">
                               <Label className="text-xs font-black uppercase text-slate-400">Logo URL (Icono)</Label>
                               <Input 
                                 defaultValue={siteSettings.logoUrl} 
                                 placeholder="https://example.com/logo.png"
                                 className="h-12 rounded-xl bg-slate-50 dark:bg-black/20"
                               />
                            </div>
                         </div>
                      </div>

                      {/* System Control */}
                      <div className="bg-white dark:bg-white/5 p-8 rounded-[2.5rem] border border-slate-200 dark:border-white/5 shadow-sm space-y-6">
                         <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-amber-600 rounded-xl flex items-center justify-center text-white">
                               <HardDrive className="w-5 h-5" />
                            </div>
                            <h3 className="text-xl font-black">Estado del Sistema</h3>
                         </div>
                         <div className="space-y-6 pt-2">
                            <div className="flex items-center justify-between p-4 bg-amber-500/5 rounded-2xl border border-amber-500/10">
                               <div>
                                  <p className="font-bold text-amber-600">Modo Mantenimiento</p>
                                  <p className="text-[10px] text-amber-500/80 font-black uppercase">Bloquea el acceso a usuarios</p>
                               </div>
                               <Switch checked={siteSettings.maintenanceMode} onCheckedChange={handleToggleMaintenance} />
                            </div>
                            <div className="flex items-center justify-between p-4 bg-indigo-500/5 rounded-2xl border border-indigo-500/10">
                               <div>
                                  <p className="font-bold text-indigo-600">Registro Público</p>
                                  <p className="text-[10px] text-indigo-500/80 font-black uppercase">Permite nuevas cuentas</p>
                               </div>
                               <Switch checked={siteSettings.allowGuestMode} onCheckedChange={c => siteSettingsStore.update({ allowGuestMode: c })} />
                            </div>
                         </div>
                      </div>
                   </div>

                   {/* Stats Area */}
                   <div className="bg-slate-900 border border-white/5 rounded-[3rem] p-10 relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-indigo-600/10 blur-[100px] rounded-full" />
                      <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-12">
                         <div className="space-y-4 text-center lg:text-left">
                            <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 rounded-full text-indigo-400 text-[10px] font-black uppercase tracking-widest">
                               <Rocket className="w-3.5 h-3.5" /> Performance Hub
                            </div>
                            <h3 className="text-3xl font-black text-white">Salud de la Infrastructura</h3>
                            <p className="text-slate-500 font-medium max-w-md">Todos los sistemas están operando con una latencia media de 12ms. No se han detectado anomalías de red.</p>
                         </div>
                         <div className="grid grid-cols-2 gap-4 w-full lg:w-auto">
                            {[
                               { label: 'Uso CPU', val: '12%', color: 'emerald' },
                               { label: 'Memoria', val: '1.2GB', color: 'indigo' },
                               { label: 'DB Load', val: '4%', color: 'emerald' },
                               { label: 'Errors', val: '0', color: 'rose' }
                            ].map(m => (
                              <div key={m.label} className="p-6 bg-white/5 rounded-[2rem] border border-white/5 text-center min-w-[140px]">
                                 <p className={`text-2xl font-black text-${m.color}-500 mb-1`}>{m.val}</p>
                                 <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{m.label}</p>
                              </div>
                            ))}
                         </div>
                      </div>
                   </div>
                </motion.div>
              )}

            </AnimatePresence>
          </div>
        </div>
      </main>
    </div>
  );
}
