import { useState } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { 
  Heart, MessageCircle, Share2, MoreHorizontal, Send, 
  Bookmark, Trash2, Edit2, PlayCircle, X, Check, Globe, ChevronDown, Flag
} from 'lucide-react';
import { auth } from '../utils/auth';
import { postsStore } from '../utils/posts';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from './ui/alert-dialog';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from './ui/dialog';
import { ReportModal } from './ReportModal';

export interface Comment {
  id: string;
  author: string;
  avatar?: string;
  content: string;
  timestamp: string;
  userId: string;
}

export interface PostData {
  id: string;
  author: string;
  userId: string;
  avatar?: string;
  content: string;
  media?: { type: 'image' | 'video'; url: string };
  timestamp: string;
  likes: number;
  comments: Comment[];
  shares: number;
}

interface PostProps {
  post: PostData;
  onDelete?: (postId: string) => void;
  onUpdate?: (post: PostData) => void;
}

export function Post({ post, onDelete, onUpdate }: PostProps) {
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [likeCount, setLikeCount] = useState(post.likes);
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [comments, setComments] = useState<Comment[]>(post.comments || []);
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editCommentText, setEditCommentText] = useState('');
  
  // States for Post Editing/Deletion
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editPostContent, setEditPostContent] = useState(post.content);
  
  // State for Reporting
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  
  const currentUser = auth.getCurrentUser();
  const isOwnPost = currentUser && (post.userId === currentUser.id || post.author === currentUser.name);

  const handleLike = () => {
    setLiked(!liked);
    setLikeCount(liked ? likeCount - 1 : likeCount + 1);
  };

  const handleSave = () => {
    setSaved(!saved);
    toast.success(saved ? 'Eliminado de guardados' : 'Guardado en tu colección');
  };

  const handleShare = () => {
    if (!currentUser) {
      toast.error('Debes iniciar sesión para compartir');
      return;
    }

    // Check if already shared
    const alreadyShared = postsStore.getByUser(currentUser.id).some(
      p => p.id === `share-${post.id}-${currentUser.id}`
    );
    if (alreadyShared) {
      toast('Ya habías compartido esta publicación', { description: 'Aparece en tu perfil.' });
      return;
    }

    const sharedPost = {
      ...post,
      id: `share-${post.id}-${currentUser.id}`,
      userId: currentUser.id,
      author: currentUser.name,
      avatar: currentUser.avatar,
      timestamp: 'Compartido ahora',
      sharedFrom: post.author,
    };
    postsStore.add(sharedPost);
    toast.success('¡Publicación compartida en tu perfil!', {
      description: 'Ya aparece en tu perfil.',
    });
  };

  const handleComment = () => {
    if (!commentText.trim() || !currentUser) return;

    const newComment: Comment = {
      id: Date.now().toString(),
      author: currentUser.name,
      avatar: currentUser.avatar,
      content: commentText,
      timestamp: 'Ahora',
      userId: currentUser.id,
    };

    const updatedComments = [...comments, newComment];
    setComments(updatedComments);
    setCommentText('');
    toast.success('Comentario añadido');
    onUpdate?.({ ...post, comments: updatedComments });
  };

  const handleDeleteComment = (commentId: string) => {
    const updatedComments = comments.filter(c => c.id !== commentId);
    setComments(updatedComments);
    toast.info('Comentario eliminado');
    onUpdate?.({ ...post, comments: updatedComments });
  };

  const handleEditComment = (comment: Comment) => {
    setEditingCommentId(comment.id);
    setEditCommentText(comment.content);
  };

  const saveEditedComment = () => {
    if (!editCommentText.trim()) return;
    const updatedComments = comments.map(c => 
      c.id === editingCommentId ? { ...c, content: editCommentText, timestamp: 'Editado ahora' } : c
    );
    setComments(updatedComments);
    setEditingCommentId(null);
    toast.success('Comentario actualizado');
    onUpdate?.({ ...post, comments: updatedComments });
  };

  const handleUpdatePost = () => {
    if (!editPostContent.trim()) {
      toast.error('La publicación no puede estar vacía');
      return;
    }
    const updatedPost = { ...post, content: editPostContent, timestamp: 'Editado ahora' };
    onUpdate?.(updatedPost);
    setIsEditDialogOpen(false);
    toast.success('Publicación actualizada');
  };

  return (
    <>
      <Card className="border-0 shadow-xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl transition-all duration-500 rounded-[2rem] overflow-hidden group">
        
        {/* Header */}
        <div className="p-5 pb-3">
          <div className="flex items-start justify-between">
            <div className="flex gap-4">
              <Link to={`/profile/${post.userId}`} className="relative block">
                <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg overflow-hidden group-hover:scale-105 transition-transform duration-300">
                  <img src={post.avatar || `https://ui-avatars.com/api/?name=${post.author}&background=6366f1&color=fff`} className="w-full h-full object-cover" />
                </div>
              </Link>
              <div>
                <div className="flex items-center gap-2">
                  <Link to={`/profile/${post.userId}`} className="font-bold text-slate-900 dark:text-white hover:text-indigo-500 transition-colors">
                    {post.author}
                  </Link>
                </div>
                <div className="flex items-center gap-2 mt-0.5">
                   <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">{post.timestamp}</p>
                   <span className="text-slate-300 dark:text-slate-700 text-xs">•</span>
                   <Globe className="w-3 h-3 text-slate-400" />
                </div>
              </div>
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="rounded-xl text-slate-400 hover:text-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 transition-colors">
                  <MoreHorizontal className="w-5 h-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="p-2 w-56 rounded-2xl border-0 shadow-2xl ring-1 ring-black/5 dark:ring-white/10 bg-white dark:bg-slate-900 backdrop-blur-xl">
                {isOwnPost && (
                  <>
                    <DropdownMenuItem 
                      onSelect={(e) => {
                        e.preventDefault();
                        setIsEditDialogOpen(true);
                      }}
                      className="flex items-center gap-3 p-3 rounded-xl cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                    >
                      <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-500/10 flex items-center justify-center text-indigo-500">
                        <Edit2 className="w-4 h-4" />
                      </div>
                      <span className="font-bold text-sm text-slate-700 dark:text-slate-200">Editar publicación</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      onSelect={(e) => {
                        e.preventDefault();
                        setIsDeleteDialogOpen(true);
                      }}
                      className="flex items-center gap-3 p-3 rounded-xl cursor-pointer hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
                    >
                      <div className="w-8 h-8 rounded-lg bg-red-50 dark:bg-red-500/10 flex items-center justify-center text-red-500">
                        <Trash2 className="w-4 h-4" />
                      </div>
                      <span className="font-bold text-sm text-red-500">Eliminar definitivamente</span>
                    </DropdownMenuItem>
                    <div className="h-px bg-slate-100 dark:bg-slate-800 my-2" />
                  </>
                )}
                <DropdownMenuItem className="flex items-center gap-3 p-3 rounded-xl cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                  <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                    <Bookmark className="w-4 h-4" />
                  </div>
                   <span className="font-bold text-sm text-slate-700 dark:text-slate-200">Guardar publicación</span>
                </DropdownMenuItem>
                <DropdownMenuItem 
                  onSelect={(e) => {
                    e.preventDefault();
                    setIsReportModalOpen(true);
                  }}
                  className="flex items-center gap-3 p-3 rounded-xl cursor-pointer hover:bg-amber-50 dark:hover:bg-amber-500/10 transition-colors"
                >
                  <div className="w-8 h-8 rounded-lg bg-amber-50 dark:bg-amber-500/10 flex items-center justify-center text-amber-500">
                    <Flag className="w-4 h-4" />
                  </div>
                  <span className="font-bold text-sm text-amber-600">Reportar contenido</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <p className="mt-5 text-[17px] sm:text-[18px] leading-relaxed text-slate-800 dark:text-slate-200 whitespace-pre-wrap font-medium">
            {post.content}
          </p>
        </div>

        {/* Media */}
        {post.media && (
          <div className="px-3 pb-3">
            <div className="relative rounded-[1.75rem] overflow-hidden bg-slate-100 dark:bg-slate-800 border border-slate-100 dark:border-slate-800/50 group/media shadow-sm">
              {post.media.type === 'image' ? (
                <img src={post.media.url} className="w-full object-cover max-h-[600px] transition-transform duration-700 group-hover/media:scale-[1.03]" />
              ) : (
                <div className="relative aspect-video flex items-center justify-center bg-black">
                   <video src={post.media.url} className="w-full max-h-[600px]" controls />
                </div>
              )}
            </div>
          </div>
        )}

        {/* Stats & Actions */}
        <div className="px-5 py-4">
          <div className="flex items-center justify-between text-[11px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100 dark:border-slate-800 pb-4 mb-3">
            <div className="flex items-center gap-2 text-pink-500">
              <div className="flex -space-x-1.5">
                 <div className="w-5 h-5 rounded-full bg-gradient-to-r from-pink-500 to-rose-500 flex items-center justify-center border-2 border-white dark:border-slate-900 z-10">
                   <Heart className="w-2 h-2 text-white fill-current" />
                 </div>
                 <div className="w-5 h-5 rounded-full bg-gradient-to-r from-indigo-500 to-blue-500 flex items-center justify-center border-2 border-white dark:border-slate-900">
                   <Check className="w-2 h-2 text-white" />
                 </div>
              </div>
              <span className="font-black">{likeCount} Reacciones</span>
            </div>
            <div className="flex gap-4">
              <span className="hover:text-indigo-500 cursor-pointer transition-colors" onClick={() => setShowComments(!showComments)}>{comments.length} Comentarios</span>
              <span>{post.shares} Compartidos</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={handleLike}
              className={`flex-1 flex items-center justify-center gap-2.5 py-3 rounded-2xl text-sm font-bold transition-all ${
                liked ? 'bg-pink-50 dark:bg-pink-500/10 text-pink-500 shadow-sm' : 'hover:bg-slate-50 dark:hover:bg-slate-800/50 text-slate-500'
              }`}
            >
              <Heart className={`w-5 h-5 ${liked ? 'fill-current animate-pulse' : ''}`} />
              Me gusta
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowComments(!showComments)}
              className={`flex-1 flex items-center justify-center gap-2.5 py-3 rounded-2xl text-sm font-bold transition-all ${
                showComments ? 'bg-indigo-50 dark:bg-indigo-500/10 text-indigo-500' : 'hover:bg-slate-50 dark:hover:bg-slate-800/50 text-slate-500'
              }`}
            >
              <MessageCircle className="w-5 h-5" />
              Comentar
            </motion.button>
            <motion.button 
              whileTap={{ scale: 0.95 }}
              onClick={handleShare}
              className="flex-1 flex items-center justify-center gap-2.5 py-3 rounded-2xl text-sm font-bold hover:bg-emerald-50 dark:hover:bg-emerald-500/10 hover:text-emerald-600 text-slate-500 transition-all"
            >
              <Share2 className="w-5 h-5" />
              Compartir
            </motion.button>
          </div>
        </div>

        {/* Comments Section */}
        <AnimatePresence>
          {showComments && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="px-5 border-t border-slate-100 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/20 overflow-hidden"
            >
              <div className="py-6">
                {/* Input */}
                <div className="flex gap-4 mb-8">
                  <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-indigo-500/20 to-purple-600/20 flex-shrink-0 overflow-hidden shadow-sm flex items-center justify-center border border-indigo-100 dark:border-indigo-500/20">
                    <img src={currentUser?.avatar || `https://ui-avatars.com/api/?name=${currentUser?.name}&background=transparent&color=6366f1`} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 relative">
                    <Input
                      placeholder="Escribe un comentario brillante..."
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleComment()}
                      className="bg-white dark:bg-slate-800 border-0 rounded-2xl px-5 h-12 focus-visible:ring-2 focus-visible:ring-indigo-500/20 shadow-sm pr-14 text-sm font-medium"
                    />
                    <motion.button 
                      whileTap={{ scale: 0.85 }}
                      onClick={handleComment}
                      disabled={!commentText.trim()}
                      className={`absolute right-2 top-2 w-8 h-8 rounded-xl flex items-center justify-center transition-all ${
                        commentText.trim() ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30' : 'text-slate-300'
                      }`}
                    >
                      <Send className="w-4 h-4" />
                    </motion.button>
                  </div>
                </div>

                {/* List */}
                <div className="space-y-6">
                  <AnimatePresence initial={false}>
                    {comments.map((comment) => (
                      <motion.div 
                        key={comment.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="flex gap-4 group/comment"
                      >
                        <div className="w-10 h-10 rounded-2xl bg-white dark:bg-slate-800 flex-shrink-0 overflow-hidden shadow-sm border border-slate-100 dark:border-slate-700">
                          <img src={comment.avatar || `https://ui-avatars.com/api/?name=${comment.author}&background=transparent&color=6366f1`} className="w-full h-full object-cover" />
                        </div>
                        <div className="flex-1">
                          {editingCommentId === comment.id ? (
                            <div className="flex flex-col gap-2">
                              <Input 
                                value={editCommentText}
                                onChange={(e) => setEditCommentText(e.target.value)}
                                className="bg-white dark:bg-slate-800 rounded-xl border-indigo-500/30"
                                autoFocus
                              />
                              <div className="flex gap-2">
                                <Button size="sm" className="bg-indigo-600 rounded-lg h-8 px-4 font-bold" onClick={saveEditedComment}>Guardar</Button>
                                <Button size="sm" variant="ghost" className="rounded-lg h-8 px-4 font-bold" onClick={() => setEditingCommentId(null)}>Cancelar</Button>
                              </div>
                            </div>
                          ) : (
                            <div className="bg-white dark:bg-slate-800/80 px-4 py-3 rounded-2xl rounded-tl-none border border-white dark:border-slate-800 shadow-sm inline-block max-w-[90%] relative">
                              <div className="flex items-center justify-between gap-6 mb-1">
                                <span className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider">{comment.author}</span>
                                {currentUser?.id === comment.userId && (
                                  <div className="flex items-center gap-1 opacity-0 group-hover/comment:opacity-100 transition-opacity">
                                    <button onClick={() => handleEditComment(comment)} className="p-1 hover:text-indigo-500 transition-colors text-slate-400">
                                      <Edit2 className="w-3 h-3" />
                                    </button>
                                    <button onClick={() => handleDeleteComment(comment.id)} className="p-1 hover:text-red-500 transition-colors text-slate-400">
                                      <Trash2 className="w-3 h-3" />
                                    </button>
                                  </div>
                                )}
                              </div>
                              <p className="text-[14px] font-medium text-slate-700 dark:text-slate-300 leading-relaxed">{comment.content}</p>
                            </div>
                          )}
                          <div className="flex items-center gap-4 mt-2 ml-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                            <span>{comment.timestamp}</span>
                            <button className="hover:text-pink-500 transition-colors">Me gusta</button>
                            <button className="hover:text-indigo-500 transition-colors">Responder</button>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </Card>

      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="rounded-3xl border-0 bg-white/90 dark:bg-slate-900/90 backdrop-blur-2xl shadow-2xl p-6 sm:max-w-xl">
           <DialogHeader>
             <DialogTitle className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
               <Edit2 className="w-5 h-5 text-indigo-500" />
               Editar publicación
             </DialogTitle>
           </DialogHeader>
           <div className="py-4">
             <Textarea 
               value={editPostContent}
               onChange={(e) => setEditPostContent(e.target.value)}
               className="min-h-[150px] bg-slate-50 dark:bg-slate-800/50 border-0 rounded-2xl focus-visible:ring-indigo-500/20 text-lg font-medium p-4"
               placeholder="¿Quieres cambiar lo que dijiste?"
             />
           </div>
           <DialogFooter className="flex gap-2 sm:justify-end mt-4">
             <Button type="button" variant="ghost" className="rounded-xl font-bold px-6" onClick={() => setIsEditDialogOpen(false)}>Cancelar</Button>
             <Button type="button" className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-bold px-8 shadow-lg shadow-indigo-500/25" onClick={handleUpdatePost}>Actualizar</Button>
           </DialogFooter>
        </DialogContent>
      </Dialog>
      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent className="rounded-[2.5rem] border-0 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden p-0 max-w-md mx-auto">
          <div className="p-10 pb-6 text-center">
             <div className="w-20 h-20 bg-red-50 dark:bg-red-500/10 rounded-3xl flex items-center justify-center mx-auto mb-6 scale-110 shadow-inner">
               <Trash2 className="w-10 h-10 text-red-500 animate-pulse" />
             </div>
             <AlertDialogHeader>
               <AlertDialogTitle className="text-3xl font-black text-slate-900 dark:text-white">¿Estás seguro?</AlertDialogTitle>
               <AlertDialogDescription className="text-slate-500 dark:text-slate-400 pt-3 font-bold text-base leading-relaxed">
                 Si eliminas esta publicación, desaparecerá de la existencia y no podrá ser recuperada. ¡Piénsalo bien!
               </AlertDialogDescription>
             </AlertDialogHeader>
          </div>
          <AlertDialogFooter className="bg-slate-50 dark:bg-slate-800/50 p-8 flex flex-col sm:flex-row items-center justify-center gap-4">
            <AlertDialogCancel className="w-full sm:w-auto h-14 rounded-2xl px-10 border-0 font-black text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700 transition-all uppercase tracking-widest text-xs">Mantenerla</AlertDialogCancel>
            <AlertDialogAction 
              onClick={() => onDelete?.(post.id)}
              className="w-full sm:w-auto bg-red-500 hover:bg-red-600 h-14 rounded-2xl px-12 font-black text-white shadow-xl shadow-red-500/30 uppercase tracking-widest text-xs transition-all"
            >
              Sí, bórrala
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
       </AlertDialog>

      <ReportModal 
        open={isReportModalOpen}
        onOpenChange={setIsReportModalOpen}
        targetId={post.id}
        targetType="post"
        targetAuthor={post.author}
        targetContent={post.content}
      />
    </>
  );
}