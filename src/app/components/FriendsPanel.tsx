import { useState, useMemo, useEffect } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from './ui/sheet';
import { ScrollArea } from './ui/scroll-area';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { Search, UserPlus, UserCheck, Users } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { auth } from '../utils/auth';
import { useNavigate } from 'react-router';

interface FriendsPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const MOCK_USERS = [
  {
    id: '2',
    name: 'Elena Smith',
    email: 'elena@example.com',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&h=400&fit=crop',
    bio: 'Amante de la montaña, fotógrafa de paisajes. Siempre buscando la próxima aventura. 🏔️📸',
  },
  {
    id: '3',
    name: 'Carlos Rodríguez',
    email: 'carlos@example.com',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop',
    bio: 'Chef apasionado, viajero incansable. La vida es mejor con buena comida y amigos. 🍝🍷',
  },
];

export function FriendsPanel({ open, onOpenChange }: FriendsPanelProps) {
  const navigate = useNavigate();
  const currentUser = auth.getCurrentUser();
  const [searchQuery, setSearchQuery] = useState('');
  const [followingMap, setFollowingMap] = useState<Record<string, boolean>>({});

  // Build the list of discoverable users (real registered users + mock demo users), excluding yourself
  const allUsers = useMemo(() => {
    const users: typeof MOCK_USERS = [...MOCK_USERS];
    return users.filter(u => u.id !== currentUser?.id);
  }, [currentUser?.id]);

  // Initialize follow states on open
  useEffect(() => {
    if (open) {
      const map: Record<string, boolean> = {};
      allUsers.forEach(u => {
        map[u.id] = auth.isFollowing(u.id);
      });
      setFollowingMap(map);
    }
  }, [open, allUsers]);

  const filteredUsers = useMemo(() => {
    return allUsers.filter(user =>
      user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [searchQuery, allUsers]);

  const handleFollow = (userId: string, userName: string) => {
    const result = auth.toggleFollow(userId);
    setFollowingMap(prev => ({ ...prev, [userId]: result.following }));
    if (result.following) {
      toast.success(`¡Ahora sigues a ${userName}!`);
    } else {
      toast(`Dejaste de seguir a ${userName}`);
    }
  };

  const handleViewProfile = (userId: string) => {
    onOpenChange(false);
    navigate(`/profile/${userId}`);
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.075 } },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 15, scale: 0.97 },
    visible: { opacity: 1, y: 0, scale: 1, transition: { type: 'spring', stiffness: 300, damping: 25 } },
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-[400px] sm:w-[480px] p-0 border-l border-slate-200 dark:border-slate-800/50 bg-white dark:bg-slate-900 flex flex-col">
        <SheetHeader className="p-6 border-b border-slate-100 dark:border-slate-800 flex-shrink-0">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-11 h-11 rounded-2xl bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-500/25">
              <Users className="w-5 h-5 text-white" />
            </div>
            <div>
              <SheetTitle className="text-xl font-black text-slate-900 dark:text-white">Descubrir Gente</SheetTitle>
              <p className="text-xs text-slate-400 font-medium">{allUsers.length} personas en Nexly</p>
            </div>
          </div>
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="Buscar por nombre o correo..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-11 bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700/50 rounded-2xl focus-visible:ring-2 focus-visible:ring-indigo-500/30 font-medium"
            />
          </div>
        </SheetHeader>

        <ScrollArea className="flex-1">
          <div className="p-4 space-y-0">
            <AnimatePresence>
              {filteredUsers.length > 0 ? (
                <motion.div
                  variants={containerVariants}
                  initial="hidden"
                  animate="visible"
                  className="space-y-3"
                >
                  {filteredUsers.map((user) => {
                    const isFollowing = followingMap[user.id] ?? false;
                    return (
                      <motion.div
                        key={user.id}
                        variants={itemVariants}
                        layout
                        className="group p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800/50 hover:border-indigo-200 dark:hover:border-indigo-500/30 hover:shadow-lg hover:shadow-indigo-100/50 dark:hover:shadow-indigo-500/5 transition-all duration-300"
                      >
                        {/* Avatar + Info Row */}
                        <div className="flex items-center gap-3 mb-4">
                          <button
                            onClick={() => handleViewProfile(user.id)}
                            className="relative flex-shrink-0 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 rounded-full"
                            aria-label={`Ver perfil de ${user.name}`}
                          >
                            <div className="w-14 h-14 rounded-full overflow-hidden ring-2 ring-white dark:ring-slate-800 shadow-md group-hover:ring-indigo-200 dark:group-hover:ring-indigo-500/40 transition-all">
                              <img
                                src={user.avatar || `https://ui-avatars.com/api/?name=${user.name}&background=6366f1&color=fff&size=128`}
                                alt={user.name}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            {isFollowing && (
                              <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-emerald-500 border-2 border-white dark:border-slate-800 rounded-full" />
                            )}
                          </button>

                          <div className="flex-1 min-w-0">
                            <button
                              onClick={() => handleViewProfile(user.id)}
                              className="text-left block focus:outline-none"
                            >
                              <p className="font-bold text-slate-900 dark:text-white text-sm hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors truncate">
                                {user.name}
                              </p>
                              <p className="text-xs text-slate-400 dark:text-slate-500 font-medium truncate">
                                @{user.name.replace(/\s+/g, '').toLowerCase()}
                              </p>
                            </button>
                            {user.bio && (
                              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-1 leading-relaxed">
                                {user.bio}
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            onClick={() => handleFollow(user.id, user.name)}
                            className={`flex-1 h-9 rounded-xl font-bold text-xs transition-all duration-200 ${
                              isFollowing
                                ? 'bg-slate-100 hover:bg-red-50 hover:text-red-600 text-slate-700 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-red-500/20'
                                : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-500/20'
                            }`}
                          >
                            {isFollowing ? (
                              <><UserCheck className="w-3.5 h-3.5 mr-1.5" /> Siguiendo</>
                            ) : (
                              <><UserPlus className="w-3.5 h-3.5 mr-1.5" /> Seguir</>
                            )}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleViewProfile(user.id)}
                            className="flex-1 h-9 rounded-xl font-bold text-xs border-slate-200 dark:border-slate-700 hover:border-indigo-300 dark:hover:border-indigo-500/50 hover:text-indigo-600 transition-all"
                          >
                            Ver perfil
                          </Button>
                        </div>
                      </motion.div>
                    );
                  })}
                </motion.div>
              ) : (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex flex-col items-center justify-center py-24 text-center"
                >
                  <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mb-4">
                    <Search className="w-7 h-7 text-slate-300 dark:text-slate-600" />
                  </div>
                  <p className="font-bold text-slate-700 dark:text-slate-200">Sin resultados</p>
                  <p className="text-sm text-slate-400 mt-1">Prueba con otro nombre o correo</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
