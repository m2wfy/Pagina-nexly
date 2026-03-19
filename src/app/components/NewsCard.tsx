import { Card } from './ui/card';
import { Clock } from 'lucide-react';

export interface NewsData {
  id: string;
  title: string;
  source: string;
  time: string;
  image: string;
  category: string;
}

interface NewsCardProps {
  news: NewsData;
}

export function NewsCard({ news }: NewsCardProps) {
  return (
    <Card className="overflow-hidden border-0 shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer group bg-slate-50/50 dark:bg-slate-800/50 hover:bg-white dark:hover:bg-slate-800 rounded-2xl flex items-center pr-2">
      <div className="w-24 h-24 sm:w-28 sm:h-28 flex-shrink-0 p-2">
        <img
          src={news.image}
          alt={news.title}
          className="w-full h-full object-cover rounded-xl group-hover:scale-105 transition-transform duration-500"
        />
      </div>
      <div className="p-3 pl-2 flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1.5 flex-wrap">
          <span className="text-[10px] sm:text-[11px] font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-500/10 px-2 py-0.5 rounded-md uppercase tracking-wider">
            {news.category}
          </span>
          <div className="flex items-center gap-1 text-[11px] sm:text-xs text-slate-500 font-medium">
            <Clock className="w-3 h-3" />
            {news.time}
          </div>
        </div>
        <h3 className="font-bold text-[13px] sm:text-[14px] leading-tight line-clamp-2 mb-1.5 text-slate-800 dark:text-slate-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
          {news.title}
        </h3>
        <p className="text-[11px] sm:text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wide">
          {news.source}
        </p>
      </div>
    </Card>
  );
}
