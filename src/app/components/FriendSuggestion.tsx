import { useState } from 'react';
import { Button } from './ui/button';
import { UserPlus, Check, X } from 'lucide-react';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

export interface FriendData {
  id: string;
  name: string;
  mutualFriends?: number;
  avatar?: string;
}

interface FriendSuggestionProps {
  friend: FriendData;
}

export function FriendSuggestion({ friend }: FriendSuggestionProps) {
  const [status, setStatus] = useState<'none' | 'pending' | 'added'>('none');

  const handleAddFriend = () => {
    setStatus('pending');
    toast.success(`Solicitud enviada a ${friend.name}`);
  };

  const handleCancelRequest = () => {
    setStatus('none');
    toast.info('Solicitud cancelada');
  };

  const getButtonContent = () => {
    switch (status) {
      case 'pending':
        return (
          <div className="flex items-center gap-1.5 focus:outline-none focus:ring-0">
            <Check className="w-3.5 h-3.5" />
            <span className="hidden xl:inline">Enviado</span>
          </div>
        );
      case 'added':
        return (
          <div className="flex items-center gap-1.5 focus:outline-none focus:ring-0">
            <Check className="w-3.5 h-3.5" />
            <span className="hidden xl:inline">Amigos</span>
          </div>
        );
      default:
        return (
          <div className="flex items-center gap-1.5 focus:outline-none focus:ring-0">
            <UserPlus className="w-3.5 h-3.5" />
            <span className="hidden xl:inline">Agregar</span>
          </div>
        );
    }
  };

  return (
    <div className="flex items-center justify-between p-2.5 hover:bg-slate-50 dark:hover:bg-slate-800/50 rounded-xl transition-all duration-300 group">
      <div className="flex items-center gap-3 flex-1 min-w-0 cursor-pointer">
        {friend.avatar ? (
          <img
            src={friend.avatar}
            alt={friend.name}
            className="w-10 h-10 rounded-full object-cover flex-shrink-0 group-hover:scale-105 transition-transform"
          />
        ) : (
          <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-pink-500 rounded-full flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
            <span className="text-white font-bold text-[13px]">
              {friend.name.charAt(0).toUpperCase()}
            </span>
          </div>
        )}
        <div className="min-w-0 flex-1">
          <p className="font-bold text-[13px] text-slate-800 dark:text-slate-100 truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">{friend.name}</p>
          {friend.mutualFriends && (
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              {friend.mutualFriends} amigos en común
            </p>
          )}
        </div>
      </div>
      <div className="flex items-center gap-1.5 flex-shrink-0 pl-2">
        {status === 'pending' ? (
          <>
            <motion.div whileTap={{ scale: 0.95 }}>
              <Button
                size="sm"
                variant="outline"
                className="h-8 rounded-lg border-indigo-200 dark:border-indigo-500/30 text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-500/10 hover:bg-indigo-100"
                disabled
              >
                {getButtonContent()}
              </Button>
            </motion.div>
            <motion.div whileTap={{ scale: 0.9 }}>
               <Button
                size="sm"
                variant="ghost"
                onClick={handleCancelRequest}
                className="w-8 h-8 p-0 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10"
              >
                <X className="w-4 h-4" />
               </Button>
            </motion.div>
          </>
        ) : (
          <motion.div whileTap={{ scale: 0.95 }}>
            <Button
              size="sm"
              variant={status === 'added' ? 'outline' : 'default'}
              onClick={handleAddFriend}
              className={`h-8 rounded-lg shadow-sm font-semibold transition-all ${
                status === 'added' 
                  ? '' 
                  : 'bg-indigo-600 hover:bg-indigo-700 text-white hover:shadow-md'
              }`}
              disabled={status === 'added'}
            >
              {getButtonContent()}
            </Button>
          </motion.div>
        )}
      </div>
    </div>
  );
}