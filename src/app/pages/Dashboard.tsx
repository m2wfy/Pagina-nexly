import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { motion } from 'framer-motion';
import { auth } from '../utils/auth';
import { Navbar } from '../components/Navbar';
import { CreatePost } from '../components/CreatePost';
import { Post, PostData } from '../components/Post';
import { Reel, ReelData } from '../components/Reel';
import { FriendSuggestion, FriendData } from '../components/FriendSuggestion';
import { NewsCard, NewsData } from '../components/NewsCard';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/card';
import { Sparkles, TrendingUp } from 'lucide-react';
import { toast } from 'sonner';
import { Variants } from 'framer-motion';
import { postsStore } from '../utils/posts';

// Variantes de animación para framer-motion (Stagger effect)
const containerVariants: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15
    }
  }
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { 
    opacity: 1, 
    y: 0, 
    transition: { 
      type: "spring", 
      stiffness: 300, 
      damping: 24 
    } 
  }
};

export default function Dashboard() {
  const navigate = useNavigate();
  const user = auth.getCurrentUser();
  const [posts, setPosts] = useState<PostData[]>([]);

  useEffect(() => {
    if (!auth.isAuthenticated()) {
      navigate('/');
      return;
    }

    // Seed demo posts if store is empty, then load all
    postsStore.seedIfEmpty();
    setPosts(postsStore.getAll());

    // Listen for external post changes (from other tabs or components)
    const handlePostsUpdated = () => setPosts(postsStore.getAll());
    window.addEventListener('posts-updated', handlePostsUpdated);
    return () => window.removeEventListener('posts-updated', handlePostsUpdated);
  }, [navigate]);

  const handlePostCreated = (content: string, media?: { type: 'image' | 'video'; url: string }) => {
    const currentUser = auth.getCurrentUser();
    const newPost: PostData = {
      id: Date.now().toString(),
      author: currentUser?.name || 'Usuario',
      userId: currentUser?.id || 'guest',
      avatar: currentUser?.avatar,
      content,
      media,
      timestamp: 'Justo ahora',
      likes: 0,
      comments: [],
      shares: 0,
    };
    postsStore.add(newPost);
    setPosts(postsStore.getAll());
  };

  const handleDeletePost = (postId: string) => {
    postsStore.delete(postId);
    setPosts(postsStore.getAll());
    toast.success('Publicación eliminada correctamente');
  };

  const handleUpdatePost = (updatedPost: PostData) => {
    postsStore.update(updatedPost);
    setPosts(postsStore.getAll());
  };

  const reels: ReelData[] = [
    {
      id: '1',
      author: 'Ana López',
      thumbnail: 'https://images.unsplash.com/photo-1694878982098-1cec80d96eca?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=600',
      title: 'Tutorial de fotografía móvil',
      views: '125K',
    },
    {
      id: '2',
      author: 'Diego Martínez',
      thumbnail: 'https://images.unsplash.com/photo-1743699537171-750edd44bd87?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=600',
      title: 'Aventura en las montañas',
      views: '89K',
    },
    {
      id: '3',
      author: 'Sofía Torres',
      thumbnail: 'https://images.unsplash.com/photo-1706900034128-aadc237ded70?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=600',
      title: 'Entrenamiento diario',
      views: '67K',
    },
    {
      id: '4',
      author: 'Luis Hernández',
      thumbnail: 'https://images.unsplash.com/photo-1635367216109-aa3353c0c22e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=600',
      title: 'Rutina de meditación',
      views: '54K',
    },
  ];

  const friendSuggestions: FriendData[] = [
    { id: '1', name: 'Laura Pérez', mutualFriends: 12 },
    { id: '2', name: 'Pedro Sánchez', mutualFriends: 8 },
    { id: '3', name: 'Isabel Moreno', mutualFriends: 15 },
    { id: '4', name: 'Roberto Jiménez', mutualFriends: 6 },
    { id: '5', name: 'Carmen Ruiz', mutualFriends: 10 },
  ];

  const news: NewsData[] = [
    {
      id: '1',
      title: 'Nuevos avances en inteligencia artificial transforman la industria creativa',
      source: 'Tech News',
      time: 'Hace 1h',
      image: 'https://images.unsplash.com/photo-1760199789464-eff5ba507e32?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400',
      category: 'Tecnología',
    },
    {
      id: '2',
      title: 'Los ecosistemas remotos más fascinantes para visitar este año',
      source: 'Travel Weekly',
      time: 'Hace 3h',
      image: 'https://images.unsplash.com/photo-1743699537171-750edd44bd87?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400',
      category: 'Viajes',
    },
    {
      id: '3',
      title: 'Mercados globales se estabilizan tras el último anuncio',
      source: 'Finance Today',
      time: 'Hace 5h',
      image: 'https://images.unsplash.com/photo-1579532536935-619928decd08?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400',
      category: 'Finanzas',
    },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0B0F19] text-slate-900 dark:text-slate-100 font-sans selection:bg-indigo-500/30 pb-20">
      <Navbar />
      
      {/* Background Decorativo Superior para dar profundidad */}
      <div className="absolute top-0 w-full h-[35vh] bg-gradient-to-b from-indigo-50/80 to-transparent dark:from-indigo-900/10 pointer-events-none z-0"></div>

      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10 lg:mt-6"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 xl:gap-8">
          
          {/* Sidebar izquierdo - Sticky */}
          <motion.aside variants={itemVariants} className="hidden lg:block lg:col-span-3 space-y-6">
            <div className="sticky top-28 space-y-6">
              {/* Tarjeta de Perfil Rápida */}
              <Card className="border-0 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.07),0_10px_20px_-2px_rgba(0,0,0,0.04)] bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl hover:shadow-[0_8px_30px_rgb(0,0,0,0.12)] transition-shadow duration-300 overflow-hidden rounded-[1.25rem]">
                 <div className="h-20 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"></div>
                 <div className="px-5 pb-6 pt-0 relative flex flex-col items-center">
                   <img 
                     src={user?.avatar || `https://ui-avatars.com/api/?name=${user?.name || 'User'}&background=6366f1&color=fff&size=150`} 
                     alt="Avatar" 
                     className="w-20 h-20 rounded-full border-4 border-white dark:border-slate-900 -mt-10 bg-white shadow-md z-10 object-cover"
                   />
                   <div className="mt-3 text-center">
                     <h3 className="font-bold text-lg leading-tight text-slate-900 dark:text-white">{user?.name || 'Invitado'}</h3>
                     <p className="text-sm font-medium text-slate-500 dark:text-slate-400">@{user?.name?.replace(/\s+/g, '').toLowerCase() || 'invitado'}</p>
                   </div>
                   <div className="flex w-full justify-between items-center mt-6 text-sm px-1 pt-4 border-t border-slate-100 dark:border-slate-800">
                     <div className="text-center group cursor-pointer leading-tight"><p className="font-bold text-slate-800 dark:text-slate-200 group-hover:text-indigo-500 transition-colors">142</p><p className="text-slate-500 font-medium text-xs mt-0.5">Posts</p></div>
                     <div className="text-center group cursor-pointer leading-tight"><p className="font-bold text-slate-800 dark:text-slate-200 group-hover:text-indigo-500 transition-colors">2.4K</p><p className="text-slate-500 font-medium text-xs mt-0.5">Seguidores</p></div>
                     <div className="text-center group cursor-pointer leading-tight"><p className="font-bold text-slate-800 dark:text-slate-200 group-hover:text-indigo-500 transition-colors">856</p><p className="text-slate-500 font-medium text-xs mt-0.5">Siguiendo</p></div>
                   </div>
                 </div>
              </Card>

              <Card className="border-0 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.07)] bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl hover:shadow-[0_8px_30px_rgb(0,0,0,0.12)] transition-shadow duration-300 rounded-[1.25rem]">
                <CardHeader className="pb-3 px-5 pt-5">
                  <CardTitle className="text-base font-bold tracking-tight flex items-center gap-2 text-slate-800 dark:text-slate-100">
                    <Sparkles className="w-4 h-4 text-indigo-500 fill-indigo-500/20" />
                    Personas que quizá conozcas
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 px-5 pb-5">
                  {friendSuggestions.map((friend) => (
                    <FriendSuggestion key={friend.id} friend={friend} />
                  ))}
                </CardContent>
              </Card>
            </div>
          </motion.aside>

          {/* Contenido principal - Feed */}
          <motion.main variants={itemVariants} className="col-span-1 lg:col-span-6 space-y-6">
            <CreatePost onPostCreated={handlePostCreated} />

            <Tabs defaultValue="feed" className="w-full">
              <TabsList className="w-full grid grid-cols-2 p-1 bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl border border-slate-200/50 dark:border-slate-800/50 shadow-sm rounded-2xl h-[3.25rem] mb-6">
                <TabsTrigger value="feed" className="h-full rounded-[0.85rem] font-semibold text-[15px] data-[state=active]:bg-white dark:data-[state=active]:bg-slate-800 data-[state=active]:text-indigo-600 dark:data-[state=active]:text-indigo-400 data-[state=active]:shadow-sm transition-all text-slate-500">Explorar Feed</TabsTrigger>
                <TabsTrigger value="reels" className="h-full rounded-[0.85rem] font-semibold text-[15px] data-[state=active]:bg-white dark:data-[state=active]:bg-slate-800 data-[state=active]:text-indigo-600 dark:data-[state=active]:text-indigo-400 data-[state=active]:shadow-sm transition-all text-slate-500">Reels & Shorts</TabsTrigger>
              </TabsList>

              <TabsContent value="feed" className="space-y-6 focus-visible:outline-none focus:outline-none">
                {posts.map((post) => (
                  <Post 
                    key={post.id} 
                    post={post} 
                    onDelete={handleDeletePost}
                    onUpdate={handleUpdatePost}
                  />
                ))}
              </TabsContent>

              <TabsContent value="reels" className="focus-visible:outline-none focus:outline-none">
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3 gap-4">
                  {reels.map((reel) => (
                    <Reel key={reel.id} reel={reel} />
                  ))}
                </div>
              </TabsContent>
            </Tabs>
          </motion.main>

          {/* Sidebar derecho - Sticky */}
          <motion.aside variants={itemVariants} className="hidden lg:block lg:col-span-3 space-y-6">
            <div className="sticky top-28 space-y-6">
              <Card className="border-0 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.07)] bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl hover:shadow-[0_8px_30px_rgb(0,0,0,0.12)] transition-shadow duration-300 overflow-hidden rounded-[1.25rem]">
                <CardHeader className="pb-4 px-5 pt-5 border-b border-slate-100 dark:border-slate-800/80">
                  <CardTitle className="text-base font-bold tracking-tight flex items-center gap-2 text-slate-800 dark:text-slate-100">
                    <TrendingUp className="w-4 h-4 text-emerald-500 fill-emerald-500/20" />
                    Tendencias hoy
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-5 px-5 py-5">
                  {news.map((item) => (
                    <NewsCard key={item.id} news={item} />
                  ))}
                </CardContent>
              </Card>

              {/* Footer / Links rápidos del sistema */}
              <div className="px-3 text-[13px] font-medium text-slate-400 dark:text-slate-500 flex flex-wrap gap-x-3 gap-y-2 leading-relaxed">
                <a href="#" className="hover:underline hover:text-slate-800 dark:hover:text-slate-300 transition-colors">Privacidad</a>
                <a href="#" className="hover:underline hover:text-slate-800 dark:hover:text-slate-300 transition-colors">Términos</a>
                <a href="#" className="hover:underline hover:text-slate-800 dark:hover:text-slate-300 transition-colors">Publicidad</a>
                <a href="#" className="hover:underline hover:text-slate-800 dark:hover:text-slate-300 transition-colors">Opciones de anuncios</a>
                <a href="#" className="hover:underline hover:text-slate-800 dark:hover:text-slate-300 transition-colors">Cookies</a>
                <span className="text-slate-400 dark:text-slate-600">Nexly © 2026</span>
              </div>
            </div>
          </motion.aside>

        </div>
      </motion.div>
    </div>
  );
}