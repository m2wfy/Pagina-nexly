import { useState, useRef } from 'react';
import { auth } from '../utils/auth';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';
import { Image, X, Smile, Video, Globe, ChevronDown, Lock } from 'lucide-react';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from './ui/popover';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';

interface CreatePostProps {
  onPostCreated: (content: string, media?: { type: 'image' | 'video'; url: string }, location?: string, visibility?: 'public' | 'private') => void;
}

export function CreatePost({ onPostCreated }: CreatePostProps) {
  const [content, setContent] = useState('');
  const [isExpanded, setIsExpanded] = useState(false);
  const [selectedMedia, setSelectedMedia] = useState<{ type: 'image' | 'video'; url: string } | null>(null);
  const [visibility, setVisibility] = useState<'public' | 'private'>('public');
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const user = auth.getCurrentUser();

  const emojis = [
    '😀', '😂', '🤣', '😍', '🥰', '😘', '😎', '🤔', '😊', '🥳',
    '👍', '👏', '🔥', '✨', '❤️', '🌟', '🌈', '✅', '🚀'
  ];

  const handleSubmit = () => {
    if (!content.trim() && !selectedMedia) {
      toast.error('¿Qué tal si escribes algo primero?');
      return;
    }
    
    // Aquí pasamos la visibilidad al callback (podrías guardarla en la interfaz PostData si la extiendes)
    onPostCreated(content, selectedMedia || undefined, undefined, visibility);
    setContent('');
    setSelectedMedia(null);
    setIsExpanded(false);
    toast.success('¡Publicado con éxito!');
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>, type: 'image' | 'video') => {
    const file = e.target.files?.[0];
    if (file) {
      if (type === 'video' && file.size > 50 * 1024 * 1024) {
        toast.error('El video es demasiado grande (máx 50MB)');
        return;
      }
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedMedia({ type, url: reader.result as string });
        setIsExpanded(true);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeMedia = () => {
    setSelectedMedia(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (videoInputRef.current) videoInputRef.current.value = '';
  };

  return (
    <Card className={`border-0 shadow-xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl transition-all duration-500 rounded-[2rem] overflow-hidden ${isExpanded ? 'ring-2 ring-indigo-500/10' : ''}`}>
      <div className="p-5">
        <div className="flex gap-4">
          <div className="relative flex-shrink-0">
            <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg overflow-hidden">
              <img 
                src={user?.avatar || `https://ui-avatars.com/api/?name=${user?.name}&background=transparent&color=fff`} 
                alt={user?.name}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
          <div className="flex-1 flex flex-col gap-2">
            <div className="flex items-center gap-2 mb-1">
              <span className="font-bold text-sm text-slate-900 dark:text-white">{user?.name}</span>
              
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-[10px] font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
                    {visibility === 'public' ? <Globe className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
                    {visibility === 'public' ? 'Público' : 'Solo yo'}
                    <ChevronDown className="w-3 h-3 ml-0.5 opacity-50" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-40 rounded-xl bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 shadow-xl p-1">
                  <DropdownMenuItem 
                    onClick={() => setVisibility('public')}
                    className="flex items-center gap-3 p-2 rounded-lg cursor-pointer"
                  >
                    <div className={`p-1.5 rounded-md ${visibility === 'public' ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400' : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'}`}>
                      <Globe className="w-4 h-4" />
                    </div>
                    <div className="flex flex-col">
                      <span className="font-bold text-xs">Público</span>
                    </div>
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onClick={() => setVisibility('private')}
                    className="flex items-center gap-3 p-2 rounded-lg cursor-pointer"
                  >
                    <div className={`p-1.5 rounded-md ${visibility === 'private' ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400' : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'}`}>
                      <Lock className="w-4 h-4" />
                    </div>
                    <div className="flex flex-col">
                      <span className="font-bold text-xs">Solo yo</span>
                    </div>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

            </div>
            <Textarea
              placeholder={`¿En qué estás pensando, ${user?.name?.split(' ')[0]}?`}
              value={content}
              onFocus={() => setIsExpanded(true)}
              onChange={(e) => setContent(e.target.value)}
              className={`resize-none border-0 focus-visible:ring-0 p-0 text-lg bg-transparent placeholder:text-slate-400 dark:placeholder:text-slate-600 transition-all duration-300 min-h-[40px] ${
                isExpanded ? 'min-h-[100px]' : ''
              }`}
            />
          </div>
        </div>


        <AnimatePresence>
          {selectedMedia && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative mt-4 ml-16 rounded-3xl overflow-hidden border border-slate-100 dark:border-slate-800 shadow-2xl shadow-indigo-500/5 group"
            >
              {selectedMedia.type === 'image' ? (
                <img src={selectedMedia.url} className="w-full object-cover max-h-[400px]" />
              ) : (
                <video src={selectedMedia.url} controls className="w-full max-h-[400px]" />
              )}
              <button
                onClick={removeMedia}
                className="absolute top-3 right-3 w-8 h-8 bg-black/50 hover:bg-red-500 backdrop-blur-md rounded-full flex items-center justify-center transition-all opacity-0 group-hover:opacity-100"
              >
                <X className="w-4 h-4 text-white" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
        
        <AnimatePresence>
          {isExpanded && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between"
            >
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="icon"
                  className="w-10 h-10 rounded-full hover:bg-emerald-50 dark:hover:bg-emerald-500/10 text-emerald-500"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Image className="w-5 h-5" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="w-10 h-10 rounded-full hover:bg-blue-50 dark:hover:bg-blue-500/10 text-blue-500"
                  onClick={() => videoInputRef.current?.click()}
                >
                  <Video className="w-5 h-5" />
                </Button>
                
                <Popover>
                  <PopoverTrigger asChild>
                    <Button type="button" variant="ghost" size="icon" className="w-10 h-10 rounded-full hover:bg-amber-50 dark:hover:bg-amber-500/10 text-amber-500">
                      <Smile className="w-5 h-5" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-2 rounded-2xl shadow-2xl border-0 bg-white dark:bg-slate-900 ring-1 ring-black/5" sideOffset={8}>
                    <div className="grid grid-cols-5 gap-1">
                      {emojis.map((emoji, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onPointerDown={(e) => e.preventDefault()} // Evita que el textarea pierda el foco
                          onClick={() => setContent(c => c + emoji)}
                          className="text-2xl hover:bg-slate-100 dark:hover:bg-slate-800 p-2 rounded-xl transition-transform hover:scale-125 active:scale-95"
                        >
                          {emoji}
                        </button>
                      ))}
                    </div>
                  </PopoverContent>
                </Popover>

                <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={(e) => handleFileSelect(e, 'image')} />
                <input ref={videoInputRef} type="file" accept="video/*" className="hidden" onChange={(e) => handleFileSelect(e, 'video')} />
              </div>

              <motion.button 
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleSubmit}
                disabled={!content.trim() && !selectedMedia}
                className={`px-8 py-2.5 rounded-2xl font-black text-sm transition-all shadow-lg ${
                  content.trim() || selectedMedia 
                    ? 'bg-indigo-600 text-white shadow-indigo-500/25 hover:bg-indigo-700' 
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed shadow-none'
                }`}
              >
                Publicar
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Card>
  );
}