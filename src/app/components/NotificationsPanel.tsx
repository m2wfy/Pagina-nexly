import { Sheet, SheetContent, SheetHeader, SheetTitle } from './ui/sheet';
import { ScrollArea } from './ui/scroll-area';
import { Heart, MessageCircle, UserPlus, Share2, MoreHorizontal, Bell } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from './ui/button';

interface Notification {
  id: string;
  type: 'like' | 'comment' | 'friend' | 'share';
  user: {
    name: string;
    avatar?: string;
    handle: string;
  };
  message: string;
  time: string;
  read: boolean;
}

interface NotificationsPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function NotificationsPanel({ open, onOpenChange }: NotificationsPanelProps) {
  const notifications: Notification[] = [
    {
      id: '1',
      type: 'like',
      user: { name: 'María García', handle: 'mariag' },
      message: 'le gustó tu publicación',
      time: 'Hace 5 min',
      read: false,
    },
    {
      id: '2',
      type: 'comment',
      user: { name: 'Carlos Rodríguez', handle: 'carlosr' },
      message: 'comentó tu foto',
      time: 'Hace 15 min',
      read: false,
    },
    {
      id: '3',
      type: 'friend',
      user: { name: 'Ana López', handle: 'anal' },
      message: 'aceptó tu solicitud de amistad',
      time: 'Hace 1 hora',
      read: true,
    },
    {
      id: '4',
      type: 'share',
      user: { name: 'Diego Martínez', handle: 'diegom' },
      message: 'compartió tu publicación',
      time: 'Hace 2 horas',
      read: true,
    },
    {
      id: '5',
      type: 'like',
      user: { name: 'Laura Pérez', handle: 'laurap' },
      message: 'le gustó tu comentario',
      time: 'Hace 3 horas',
      read: true,
    },
  ];

  const getIcon = (type: Notification['type']) => {
    switch (type) {
      case 'like':
        return <div className="w-6 h-6 flex items-center justify-center shrink-0 rounded-full bg-red-100 dark:bg-red-500/20"><Heart className="w-3 h-3 text-red-500" fill="currentColor" /></div>;
      case 'comment':
        return <div className="w-6 h-6 flex items-center justify-center shrink-0 rounded-full bg-blue-100 dark:bg-blue-500/20"><MessageCircle className="w-3 h-3 text-blue-500" /></div>;
      case 'friend':
        return <div className="w-6 h-6 flex items-center justify-center shrink-0 rounded-full bg-green-100 dark:bg-green-500/20"><UserPlus className="w-3 h-3 text-green-500" /></div>;
      case 'share':
        return <div className="w-6 h-6 flex items-center justify-center shrink-0 rounded-full bg-purple-100 dark:bg-purple-500/20"><Share2 className="w-3 h-3 text-purple-500" /></div>;
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, x: 20 },
    visible: { opacity: 1, x: 0 }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-[400px] sm:w-[500px] p-0 border-l border-white/10 dark:bg-slate-900/95 backdrop-blur-2xl">
        <div className="flex flex-col h-full">
          <SheetHeader className="p-6 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
                  <Bell className="w-5 h-5 text-white" />
                </div>
                <SheetTitle className="text-2xl font-black tracking-tight">Notificaciones</SheetTitle>
              </div>
              <Button variant="ghost" size="icon" className="rounded-xl">
                <MoreHorizontal className="w-5 h-5 text-slate-400" />
              </Button>
            </div>
            <div className="flex gap-2 mt-4">
              <button className="px-4 py-1.5 rounded-full bg-indigo-600 text-white text-xs font-bold shadow-md shadow-indigo-500/20">Todas</button>
              <button className="px-4 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 text-xs font-bold hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">No leídas</button>
            </div>
          </SheetHeader>

          <ScrollArea className="flex-1 px-4 py-4">
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="space-y-3"
            >
              <AnimatePresence>
                {notifications.map((notification) => (
                  <motion.div
                    key={notification.id}
                    variants={itemVariants}
                    whileHover={{ scale: 1.01, x: -4 }}
                    className={`group relative p-4 rounded-3xl border transition-all duration-300 ${
                      !notification.read 
                        ? 'bg-white dark:bg-slate-800/80 border-indigo-100 dark:border-indigo-500/20 shadow-lg shadow-indigo-500/5' 
                        : 'bg-slate-50/50 dark:bg-slate-900/50 border-transparent hover:border-slate-200 dark:hover:border-slate-800'
                    }`}
                  >
                    {!notification.read && (
                      <div className="absolute top-4 right-4 w-2 h-2 bg-indigo-600 rounded-full">
                        <div className="absolute inset-0 animate-ping bg-indigo-400 rounded-full opacity-75"></div>
                      </div>
                    )}
                    
                    <div className="flex gap-4">
                      <div className="relative flex-shrink-0">
                        <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-md overflow-hidden">
                          <img 
                            src={`https://ui-avatars.com/api/?name=${notification.user.name}&background=transparent&color=fff`} 
                            alt={notification.user.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="absolute -bottom-1 -right-1 ring-2 ring-white dark:ring-slate-900 rounded-full shadow-sm bg-white dark:bg-slate-900 overflow-hidden flex-shrink-0">
                          {getIcon(notification.type)}
                        </div>
                      </div>

                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-slate-800 dark:text-slate-200 leading-snug">
                          <span className="font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                            {notification.user.name}
                          </span>
                          {' '}{notification.message}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">{notification.time}</span>
                          {!notification.read && (
                            <span className="w-1 h-1 bg-indigo-300 dark:bg-indigo-700 rounded-full"></span>
                          )}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          </ScrollArea>
          
          <div className="p-6 border-t border-slate-100 dark:border-slate-800 text-center">
            <button className="text-sm font-bold text-indigo-600 dark:text-indigo-400 hover:underline">Marcar todas como leídas</button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
