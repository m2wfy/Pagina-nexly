import { useNavigate, Link } from 'react-router';
import { useState, useEffect, forwardRef } from 'react';
import { auth } from '../utils/auth';
import { Button } from './ui/button';
import { Home, Users, Bell, MessageCircle, LogOut, Settings, User, ShieldAlert, BellRing } from 'lucide-react';
import { toast } from 'sonner';
import { NotificationsPanel } from './NotificationsPanel';
import { MessagesPanel } from './MessagesPanel';
import { FriendsPanel } from './FriendsPanel';
import { ProfileEditDialog } from './ProfileEditDialog';
import { motion, AnimatePresence } from 'framer-motion';
import { siteSettingsStore } from '../utils/siteSettings';
import { announcementsStore, Announcement } from '../utils/announcements';
import logo from '../../assets/nexly_logo_final.png';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';

const ProfileButton = forwardRef<
  HTMLButtonElement,
  {
    user: { name: string; avatar?: string } | null;
    onClick?: () => void;
  }
>(({ user, onClick }, ref) => (
  <button
    ref={ref}
    onClick={onClick}
    className="flex items-center gap-2 hover:bg-slate-100/50 dark:hover:bg-slate-800/50 rounded-full py-1 px-1.5 sm:pr-3 transition-all duration-300 ring-1 ring-transparent hover:ring-indigo-500/20"
  >
    {user?.avatar ? (
      <img
        src={user.avatar}
        alt={user.name}
        className="w-9 h-9 rounded-full object-cover shadow-sm border border-slate-200 dark:border-slate-700"
      />
    ) : (
      <div className="w-9 h-9 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center shadow-sm">
        <span className="text-white text-sm font-bold">
          {user?.name.charAt(0).toUpperCase()}
        </span>
      </div>
    )}
    <span className="hidden sm:inline-block font-semibold text-sm text-slate-700 dark:text-slate-200">
      {user?.name.split(' ')[0]}
    </span>
  </button>
));

ProfileButton.displayName = 'ProfileButton';

const NavItem = ({ icon: Icon, label, isActive, onClick, hasBadge }: any) => (
  <button
    onClick={onClick}
    className={`group relative flex flex-col items-center justify-center w-14 h-14 rounded-2xl transition-all duration-300 ${
      isActive 
        ? 'text-indigo-600 dark:text-indigo-400' 
        : 'text-slate-500 dark:text-slate-400 hover:text-indigo-500 dark:hover:text-indigo-300 hover:bg-indigo-50/50 dark:hover:bg-indigo-500/10'
    }`}
  >
    <div className="relative">
      <Icon className={`w-6 h-6 transition-transform duration-300 ${isActive ? 'scale-110' : 'group-hover:scale-110'}`} />
      {hasBadge && (
        <span className="absolute -top-1 -right-1 flex h-3 w-3">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500 border-2 border-white dark:border-slate-900"></span>
        </span>
      )}
    </div>
    {isActive && (
      <motion.div 
        layoutId="navIndicator"
        className="absolute bottom-1 w-1.5 h-1.5 rounded-full bg-indigo-600 dark:bg-indigo-400"
      />
    )}
  </button>
);

export function Navbar() {
  const navigate = useNavigate();
  const [user, setUser] = useState(auth.getCurrentUser());
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [messagesOpen, setMessagesOpen] = useState(false);
   const [friendsOpen, setFriendsOpen] = useState(false);
   const [profileEditOpen, setProfileEditOpen] = useState(false);
   const [activeTab, setActiveTab] = useState('home');
   const [settings, setSettings] = useState(siteSettingsStore.get());
   const [activeAnnouncements, setActiveAnnouncements] = useState<Announcement[]>([]);

  useEffect(() => {
    const handleOpenMessages = () => setMessagesOpen(true);
    const handleProfileSync = () => setUser(auth.getCurrentUser());
        window.addEventListener('open-messages', handleOpenMessages);
    window.addEventListener('profile-updated', handleProfileSync);
    
    // Site settings and announcements sync
    const handleSettingsSync = () => setSettings(siteSettingsStore.get());
    const handleAnnSync = () => setActiveAnnouncements(announcementsStore.getAll().filter(a => a.isActive));
    
    window.addEventListener('site-settings-updated', handleSettingsSync);
    window.addEventListener('announcements-updated', handleAnnSync);
    
    handleAnnSync(); // Initial load

    return () => {
      window.removeEventListener('open-messages', handleOpenMessages);
      window.removeEventListener('profile-updated', handleProfileSync);
      window.removeEventListener('site-settings-updated', handleSettingsSync);
      window.removeEventListener('announcements-updated', handleAnnSync);
    };
  }, []);


  const handleLogout = () => {
    auth.logout();
    toast.success('Sesión cerrada');
    navigate('/');
  };

  const handleProfileUpdate = () => {
    setUser(auth.getCurrentUser());
  };

  return (
    <>
      <nav className="fixed top-0 inset-x-0 z-50 bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl border-b border-slate-200/50 dark:border-slate-800/50 shadow-[0_4px_30px_rgba(0,0,0,0.03)] h-[4.5rem]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full">
          <div className="flex items-center justify-between h-full">
            
            {/* Logo */}
            {/* Logo */}
            <div className="flex items-center gap-3 cursor-pointer group" onClick={() => navigate('/dashboard')}>
               <div className="relative w-11 h-11 transition-transform duration-500 group-hover:scale-110">
                <img src={settings.logoUrl || logo} alt={settings.siteName} className="w-full h-full object-contain" />
              </div>
              <span className="text-2xl font-black tracking-tight text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                {settings.siteName.toLowerCase()}
              </span>
            </div>

            {/* Central Navigation */}
            <div className="hidden md:flex items-center gap-2">
              <NavItem 
                icon={Home} 
                isActive={activeTab === 'home'} 
                onClick={() => { setActiveTab('home'); navigate('/dashboard'); }} 
              />
              <NavItem 
                icon={Users} 
                isActive={activeTab === 'friends'} 
                onClick={() => { setActiveTab('friends'); setFriendsOpen(true); }} 
              />
              <NavItem 
                icon={MessageCircle} 
                isActive={activeTab === 'messages'} 
                onClick={() => { setActiveTab('messages'); setMessagesOpen(true); }} 
              />
              <NavItem 
                icon={Bell} 
                isActive={activeTab === 'notifications'} 
                onClick={() => { setActiveTab('notifications'); setNotificationsOpen(true); }}
                hasBadge={true} 
              />
            </div>

            {/* User Menu */}
            <div className="flex items-center gap-4">
              <DropdownMenu>
                <DropdownMenuTrigger asChild className="focus:outline-none focus:ring-0">
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <ProfileButton user={user} />
                  </motion.div>
                </DropdownMenuTrigger>
                <AnimatePresence>
                  <DropdownMenuContent 
                    align="end" 
                    sideOffset={8}
                    className="w-64 p-2 rounded-2xl shadow-2xl border-white/20 backdrop-blur-2xl bg-white/80 dark:bg-slate-900/80 font-sans border-0 ring-1 ring-black/5 dark:ring-white/10"
                  >
                    <motion.div
                      initial={{ opacity: 0, y: -10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{ duration: 0.2, ease: "easeOut" }}
                    >
                      <div className="px-3 pt-3 pb-3 mb-2 border-b border-slate-100/50 dark:border-slate-800/50 flex items-center gap-3">
                        <div className="relative">
                          <img 
                            src={user?.avatar || `https://ui-avatars.com/api/?name=${user?.name}&background=6366f1&color=fff`} 
                            className="w-11 h-11 rounded-full border-2 border-indigo-500/20"
                          />
                          <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white dark:border-slate-900 rounded-full"></div>
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-slate-900 dark:text-slate-100 text-[15px] leading-tight truncate">{user?.name}</p>
                          <p className="text-xs text-slate-500 font-medium truncate">@{user?.name.replace(/\s+/g, '').toLowerCase()}</p>
                        </div>
                      </div>

                      <Link to={`/profile/${user?.id}`}>
                        <DropdownMenuItem className="flex items-center gap-3 p-3 rounded-xl cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                          <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-500/10 flex items-center justify-center mr-3 group-hover:bg-indigo-100 dark:group-hover:bg-indigo-500/20 transition-colors">
                            <User className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                          </div>
                          <span className="font-semibold text-slate-700 dark:text-slate-200">Ver mi perfil</span>
                        </DropdownMenuItem>
                      </Link>
 
                      {auth.isAdmin() && (
                        <DropdownMenuItem 
                          onClick={() => navigate('/admin')} 
                          className="group rounded-xl cursor-pointer hover:bg-indigo-50 dark:hover:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 py-2.5 px-3 transition-colors duration-200"
                        >
                          <div className="flex items-center w-full">
                            <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-500/10 flex items-center justify-center mr-3 group-hover:bg-indigo-100 dark:group-hover:bg-indigo-500/20 transition-colors">
                              <ShieldAlert className="w-4 h-4" />
                            </div>
                            <span className="font-bold">Moderación</span>
                          </div>
                        </DropdownMenuItem>
                      )}
 
                      <DropdownMenuItem 
                        onClick={() => navigate('/settings')} 
                        className="group rounded-xl cursor-pointer hover:bg-slate-100/80 dark:hover:bg-slate-800/80 py-2.5 px-3 transition-colors duration-200"
                      >
                        <div className="flex items-center w-full">
                          <div className="w-8 h-8 rounded-lg bg-slate-50 dark:bg-slate-500/10 flex items-center justify-center mr-3 group-hover:bg-slate-100 dark:group-hover:bg-slate-500/20 transition-colors">
                            <Settings className="w-4 h-4 text-slate-600 dark:text-slate-400" />
                          </div>
                          <span className="font-semibold text-slate-700 dark:text-slate-200">Configuración</span>
                        </div>
                      </DropdownMenuItem>

                      <DropdownMenuSeparator className="bg-slate-100/50 dark:bg-slate-800/50 my-2" />
                      
                      <DropdownMenuItem 
                        onClick={handleLogout} 
                        className="group rounded-xl cursor-pointer hover:bg-red-50 dark:hover:bg-red-500/10 text-red-600 dark:text-red-400 py-2.5 px-3 transition-colors duration-200 focus:text-red-600 dark:focus:text-red-400"
                      >
                        <div className="flex items-center w-full">
                          <div className="w-8 h-8 rounded-lg bg-red-50 dark:bg-red-500/10 flex items-center justify-center mr-3 group-hover:bg-red-100 dark:group-hover:bg-red-500/20 transition-colors">
                            <LogOut className="w-4 h-4" />
                          </div>
                          <span className="font-semibold">Cerrar sesión</span>
                        </div>
                      </DropdownMenuItem>
                    </motion.div>
                  </DropdownMenuContent>
                </AnimatePresence>
              </DropdownMenu>
            </div>
          </div>
        </div>
      </nav>

      <NotificationsPanel
        open={notificationsOpen}
        onOpenChange={setNotificationsOpen}
      />
      <MessagesPanel open={messagesOpen} onOpenChange={setMessagesOpen} />
      <FriendsPanel open={friendsOpen} onOpenChange={setFriendsOpen} />
      <ProfileEditDialog
        open={profileEditOpen}
        onOpenChange={setProfileEditOpen}
         onProfileUpdate={handleProfileUpdate}
      />

      {/* Global Announcements Bar */}
      <AnimatePresence>
        {activeAnnouncements.length > 0 && activeTab === 'home' && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-[4.5rem] inset-x-0 z-[45] px-4 py-3 flex flex-col gap-2 pointer-events-none"
          >
            {activeAnnouncements.map((ann, idx) => (
              <motion.div 
                key={ann.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className={`max-w-xl mx-auto w-full p-4 rounded-2xl shadow-2xl backdrop-blur-xl border flex items-center gap-4 pointer-events-auto ${
                  ann.type === 'critical' ? 'bg-red-500/90 border-red-500 text-white' :
                  ann.type === 'warning' ? 'bg-amber-500/90 border-amber-500 text-white' :
                  'bg-white/90 dark:bg-slate-900/90 border-slate-200 dark:border-white/10 dark:text-white'
                }`}
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                  ann.type === 'info' ? 'bg-indigo-500/10 text-indigo-500' : 'bg-white/20 text-white'
                }`}>
                   <BellRing className="w-5 h-5" />
                </div>
                <div className="flex-1">
                   <p className="font-black text-xs uppercase tracking-widest opacity-70 leading-none mb-1">{ann.title}</p>
                   <p className="text-sm font-bold leading-tight">{ann.content}</p>
                </div>
                <button onClick={() => announcementsStore.toggleActive(ann.id)} className="p-2 hover:bg-black/10 rounded-lg transition-colors">
                   <LogOut className="w-4 h-4 rotate-90" />
                </button>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}