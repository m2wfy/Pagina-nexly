import { Card } from './ui/card';
import { Play } from 'lucide-react';

export interface ReelData {
  id: string;
  author: string;
  thumbnail: string;
  title: string;
  views: string;
}

interface ReelProps {
  reel: ReelData;
}

export function Reel({ reel }: ReelProps) {
  return (
    <Card className="relative overflow-hidden cursor-pointer group border-0 rounded-2xl shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
      <div className="aspect-[9/16] relative bg-slate-100 dark:bg-slate-800">
        <img
          src={reel.thumbnail}
          alt={reel.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
        />
        
        {/* Play Overlay */}
        <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors flex items-center justify-center pointer-events-none">
          <div className="w-14 h-14 bg-white/30 backdrop-blur-md rounded-full flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-lg border border-white/40">
            <Play className="w-6 h-6 text-white ml-1 drop-shadow-md" fill="currentColor" />
          </div>
        </div>
        
        {/* Info Gradient Bottom */}
        <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/90 via-black/50 to-transparent">
          <p className="text-white text-[13px] font-bold mb-1 drop-shadow-md">{reel.author}</p>
          <p className="text-white/90 text-[13px] leading-tight line-clamp-2 font-medium drop-shadow-sm mb-1.5">{reel.title}</p>
          <div className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse"></div>
            <p className="text-white/80 text-[11px] font-semibold tracking-wide uppercase">{reel.views} views</p>
          </div>
        </div>
      </div>
    </Card>
  );
}
