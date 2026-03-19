import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router';
import { Navbar } from '../components/Navbar';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { Post, PostData } from '../components/Post';
import { ProfileEditDialog } from '../components/ProfileEditDialog';
import { auth, User } from '../utils/auth';
import { postsStore } from '../utils/posts';
import { 
  Camera, MapPin, Globe, Calendar, Settings, UserPlus, 
  UserCheck, MessageSquare, MoreHorizontal, ShieldAlert, UserX, Flag 
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../components/ui/dropdown-menu';

export function Profile() {
  const { userId } = useParams<{ userId: string }>();
  const navigate = useNavigate();
  const [profileUser, setProfileUser] = useState<User | null>(null);
  const [currentUser, setCurrentUser] = useState(auth.getCurrentUser());
  const [isFollowing, setIsFollowing] = useState(false);
  const [stats, setStats] = useState({ followers: 0, following: 0 });
  const [profileEditOpen, setProfileEditOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [userPosts, setUserPosts] = useState<PostData[]>([]);
  useEffect(() => {
    if (userId) {
      const user = auth.getUserById(userId);
      if (user) {
        setProfileUser(user);
        setIsFollowing(auth.isFollowing(userId));
        setStats(auth.getStats(userId));
        setIsLoading(false);
      } else {
        toast.error('Usuario no encontrado');
        navigate('/dashboard');
      }
    }
  }, [userId, navigate]);

  useEffect(() => {
    const handleProfileSync = () => {
      if (userId) {
        setProfileUser(auth.getUserById(userId));
        setCurrentUser(auth.getCurrentUser());
      }
    };
    window.addEventListener('profile-updated', handleProfileSync);
    return () => window.removeEventListener('profile-updated', handleProfileSync);
  }, [userId]);

  useEffect(() => {
    if (profileUser) {
      // Load real persisted posts for this user
      setUserPosts(postsStore.getByUser(profileUser.id));
    }
  }, [profileUser]);

  // Keep the post list fresh when posts change (e.g. after deleting from Dashboard)
  useEffect(() => {
    const handlePostsUpdated = () => {
      if (profileUser) {
        setUserPosts(postsStore.getByUser(profileUser.id));
      }
    };
    window.addEventListener('posts-updated', handlePostsUpdated);
    return () => window.removeEventListener('posts-updated', handlePostsUpdated);
  }, [profileUser]);

  const handleFollow = () => {
    if (!profileUser) return;
    const { following } = auth.toggleFollow(profileUser.id);
    setIsFollowing(following);
    setStats(auth.getStats(profileUser.id));
    toast.success(following ? `Ahora sigues a ${profileUser.name}` : `Has dejado de seguir a ${profileUser.name}`);
  };

  const handleMessage = () => {
    window.dispatchEvent(new Event('open-messages'));
    // El Navbar está escuchando este evento y abrirá el panel
  };

  const handleBlock = () => {
    toast.error(`Has bloqueado a ${profileUser?.name}. Su contenido ya no será visible.`);
  };

  const handleReport = () => {
    toast.info(`Has reportado el perfil de ${profileUser?.name}. Nuestro equipo lo revisará.`);
  };

  if (isLoading || !profileUser) {
    return <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center">
      <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
    </div>;
  }

  const isOwnProfile = profileUser ? currentUser?.id === profileUser.id : false;

  const handleDeletePost = (postId: string) => {
    postsStore.delete(postId);
    setUserPosts(postsStore.getByUser(profileUser!.id));
    toast.success('Publicación eliminada correctamente');
  };

  const handleUpdatePost = (updatedPost: PostData) => {
    setUserPosts(prev => prev.map(p => p.id === updatedPost.id ? updatedPost : p));
  };

  // Mock gallery images with valid URLs
  const galleryImages = [
    'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=400&h=400&fit=crop',
    'https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=400&h=400&fit=crop',
    'https://images.unsplash.com/photo-1532274402911-5a369e4c4bb5?w=400&h=400&fit=crop',
    'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=400&h=400&fit=crop',
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-500">
      <Navbar />
      
      <main className="max-w-6xl mx-auto px-0 sm:px-6 lg:px-8 pt-20 pb-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative"
        >
          {/* Header Card */}
          <Card className="border-0 shadow-2xl bg-white dark:bg-slate-900 rounded-none sm:rounded-[3rem] overflow-hidden">
            {/* Cover */}
            <div className="h-48 sm:h-80 bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 relative">
              <div className="absolute inset-0 bg-black/10 backdrop-blur-[2px]"></div>
              {isOwnProfile && (
                <Button variant="secondary" size="sm" className="absolute bottom-6 right-6 gap-2 rounded-2xl bg-white/20 backdrop-blur-md border-0 text-white hover:bg-white/30 transition-all font-bold">
                  <Camera className="w-4 h-4" />
                  Cambiar portada
                </Button>
              )}
            </div>

            {/* Profile Info Section */}
            <div className="px-6 sm:px-12 pb-10">
              <div className="flex flex-col sm:flex-row items-center sm:items-end justify-between gap-6 -mt-16 sm:-mt-24">
                <div className="flex flex-col sm:flex-row items-center sm:items-end gap-6 text-center sm:text-left">
                  {/* Avatar Container */}
                  <motion.div 
                    whileHover={{ scale: 1.02 }}
                    className="relative group "
                  >
                    <div className="w-32 h-32 sm:w-44 sm:h-44 rounded-[2.5rem] border-[6px] border-white dark:border-slate-900 shadow-2xl overflow-hidden bg-slate-200">
                      <img 
                        src={profileUser.avatar || `https://ui-avatars.com/api/?name=${profileUser.name}&background=6366f1&color=fff&size=256`} 
                        className="w-full h-full object-cover"
                        alt={profileUser.name}
                      />
                    </div>
                    {isOwnProfile && (
                      <button onClick={() => setProfileEditOpen(true)} className="absolute bottom-2 right-2 w-10 h-10 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg text-white hover:bg-indigo-700 transition-all ring-4 ring-white dark:ring-slate-900">
                        <Camera className="w-5 h-5" />
                      </button>
                    )}
                  </motion.div>

                  {/* Name, Handle & Bio */}
                  <div className="mb-2">
                    <h1 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight leading-tight">{profileUser.name}</h1>
                    <p className="text-slate-500 dark:text-slate-400 font-bold text-sm uppercase tracking-widest mt-1">
                      @{profileUser.name.replace(/\s+/g, '').toLowerCase()}
                    </p>
                    {profileUser.bio && (
                      <p className="mt-4 text-slate-700 dark:text-slate-300 font-medium max-w-md leading-relaxed text-base">
                        {profileUser.bio}
                      </p>
                    )}
                    
                    <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 mt-6 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                      <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-full">
                        <Calendar className="w-3.5 h-3.5 text-indigo-500" />
                        Se unió en Marzo 2026
                      </div>
                      {profileUser.location && (
                        <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-full">
                          <MapPin className="w-3.5 h-3.5 text-emerald-500" />
                          {profileUser.location}
                        </div>
                      )}
                      {profileUser.website && (
                        <a 
                          href={profileUser.website.startsWith('http') ? profileUser.website : `https://${profileUser.website}`} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 transition-all group/web"
                        >
                          <Globe className="w-3.5 h-3.5 text-sky-500 group-hover/web:animate-spin-slow" />
                          {profileUser.website.replace(/^https?:\/\//, '')}
                        </a>
                      )}
                      <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-full">
                        <Globe className="w-3.5 h-3.5 text-indigo-500" />
                        Público
                      </div>
                    </div>
                  </div>
                </div>

                {/* Profile Actions */}
                <div className="flex items-center gap-3 mb-2">
                  {isOwnProfile ? (
                    <Button onClick={() => setProfileEditOpen(true)} className="h-12 px-8 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white hover:bg-slate-200 dark:hover:bg-slate-700 border-0 font-black uppercase tracking-widest text-xs transition-all flex gap-2 shadow-sm">
                      <Settings className="w-4 h-4" />
                      Gestionar Perfil
                    </Button>
                  ) : (
                    <>
                      <motion.button
                        whileTap={{ scale: 0.95 }}
                        onClick={handleFollow}
                        className={`h-12 px-8 rounded-2xl font-black uppercase tracking-widest text-xs transition-all flex items-center gap-2 shadow-lg ${
                          isFollowing 
                          ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white shadow-slate-200/50 dark:shadow-none' 
                          : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-600/30'
                        }`}
                      >
                        {isFollowing ? <UserCheck className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
                        {isFollowing ? 'Siguiendo' : 'Seguir'}
                      </motion.button>
                      
                      <motion.button
                        whileTap={{ scale: 0.95 }}
                        onClick={handleMessage}
                        className="w-12 h-12 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:border-indigo-500 transition-all shadow-sm"
                      >
                        <MessageSquare className="w-5 h-5" />
                      </motion.button>

                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <motion.button
                            whileTap={{ scale: 0.95 }}
                            className="w-12 h-12 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700 transition-all shadow-sm"
                          >
                            <MoreHorizontal className="w-5 h-5" />
                          </motion.button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-56 p-2 rounded-2xl border-0 bg-white dark:bg-slate-900 shadow-2xl ring-1 ring-black/5 dark:ring-white/10">
                          <DropdownMenuItem onClick={handleReport} className="flex items-center gap-3 p-3 rounded-xl cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                            <div className="w-8 h-8 rounded-lg bg-amber-50 dark:bg-amber-500/10 flex items-center justify-center text-amber-500">
                              <Flag className="w-4 h-4" />
                            </div>
                            <span className="font-bold text-sm text-slate-700 dark:text-slate-200">Reportar perfil</span>
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={handleBlock} className="flex items-center gap-3 p-3 rounded-xl cursor-pointer hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors">
                            <div className="w-8 h-8 rounded-lg bg-red-50 dark:bg-red-500/10 flex items-center justify-center text-red-500">
                              <UserX className="w-4 h-4" />
                            </div>
                            <span className="font-bold text-sm text-red-500">Bloquear usuario</span>
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </>
                  )}
                </div>
              </div>

              {/* Counts & Statistics Bar */}
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-12 mt-12 pt-8 border-t border-slate-100 dark:border-slate-800">
                <div className="text-center sm:text-left group cursor-pointer">
                  <p className="text-2xl font-black text-slate-900 dark:text-white transition-colors group-hover:text-indigo-500">{userPosts.length}</p>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Posteos</p>
                </div>
                <div className="text-center sm:text-left group cursor-pointer">
                  <p className="text-2xl font-black text-slate-900 dark:text-white transition-colors group-hover:text-indigo-500">{stats.followers}</p>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Seguidores</p>
                </div>
                <div className="text-center sm:text-left group cursor-pointer">
                  <p className="text-2xl font-black text-slate-900 dark:text-white transition-colors group-hover:text-indigo-500">{stats.following}</p>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Siguiendo</p>
                </div>
              </div>
            </div>
          </Card>

          {/* User Posts & Side Information */}
          <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 space-y-8">
              <div className="flex items-center justify-between mb-2 px-4 sm:px-0">
                <h2 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-tight flex items-center gap-2">
                  <div className="w-1.5 h-6 bg-indigo-600 rounded-full"></div>
                  Publicaciones
                </h2>
                <div className="flex gap-2 bg-white dark:bg-slate-900 p-1 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800">
                  <Button variant="ghost" className="text-indigo-600 dark:text-indigo-400 font-black text-[10px] uppercase tracking-widest rounded-xl h-9 px-4 bg-indigo-50 dark:bg-indigo-500/10">Recientes</Button>
                  <Button variant="ghost" className="text-slate-400 font-black text-[10px] uppercase tracking-widest rounded-xl h-9 px-4">Populares</Button>
                </div>
              </div>
              
              <AnimatePresence initial={false}>
                {userPosts.map((post, idx) => (
                  <motion.div
                    key={post.id}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.15, duration: 0.5, ease: "easeOut" }}
                  >
                    <Post 
                      post={post} 
                      onDelete={handleDeletePost}
                      onUpdate={handleUpdatePost}
                    />
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            {/* Sidebar Right */}
            <div className="lg:col-span-4 space-y-8 hidden lg:block">
              {/* Recent Active Gallery */}
              <Card className="border-0 shadow-xl bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] ring-1 ring-black/5 dark:ring-white/5">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-widest">Fotos Recientes</h3>
                  <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {galleryImages.map((url, i) => (
                    <motion.div 
                      key={i} 
                      whileHover={{ scale: 1.05 }}
                      className="aspect-square rounded-2xl bg-slate-100 dark:bg-slate-800 overflow-hidden shadow-sm ring-1 ring-black/5 relative group cursor-pointer"
                    >
                      <img src={url} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                      <div className="absolute inset-0 bg-indigo-600/20 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    </motion.div>
                  ))}
                </div>
                <Button variant="ghost" className="w-full mt-6 text-indigo-500 font-black text-[10px] uppercase tracking-widest rounded-xl hover:bg-indigo-50 dark:hover:bg-indigo-500/10 border border-transparent hover:border-indigo-100 transition-all">
                  Ver toda la galería
                </Button>
              </Card>

              {/* About/Info Widget */}
              <Card className="border-0 shadow-xl bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] ring-1 ring-black/5 dark:ring-white/5">
                <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-widest mb-6">Información</h3>
                <div className="space-y-6">
                  <div className="flex items-center gap-4 text-sm font-bold text-slate-600 dark:text-slate-400">
                    <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 flex items-center justify-center text-indigo-500 flex-shrink-0">
                      <MapPin className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 uppercase tracking-widest mb-0.5">Ubicación</p>
                      <p>Madrid, España</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 text-sm font-bold text-slate-600 dark:text-slate-400">
                    <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-500/10 flex items-center justify-center text-purple-500 flex-shrink-0">
                      <Globe className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 uppercase tracking-widest mb-0.5">Sitio Web</p>
                      <p>nexly.com/{profileUser.name.toLowerCase().replace(/\s+/g, '')}</p>
                    </div>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </motion.div>
      </main>

      <ProfileEditDialog
        open={profileEditOpen}
        onOpenChange={setProfileEditOpen}
        onProfileUpdate={() => {
          const updated = auth.getCurrentUser();
          setCurrentUser(updated);
          if (updated && userId === updated.id) {
            setProfileUser(updated);
            // Refresh stats and following if needed
            setStats(auth.getStats(updated.id));
            setIsFollowing(auth.isFollowing(updated.id));
          } else if (userId) {
            // For other profiles, just in case (though dialog only opens on own profile)
            setProfileUser(auth.getUserById(userId));
          }
        }}
      />
    </div>
  );
}
