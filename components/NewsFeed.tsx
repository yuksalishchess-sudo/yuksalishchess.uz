
import React from 'react';
import { NewsItem } from '../types';
import { Calendar } from 'lucide-react';

interface NewsFeedProps {
  newsItems: NewsItem[];
}

export const NewsFeed: React.FC<NewsFeedProps> = ({ newsItems }) => {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-xl font-bold text-white">Latest News</h2>
        <button className="text-amber-500 text-sm hover:underline">View All</button>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {newsItems.map(news => (
          <div key={news.id} className="bg-slate-800 rounded-lg overflow-hidden hover:ring-2 hover:ring-amber-500 transition-all cursor-pointer group">
            <div className="h-40 overflow-hidden relative">
               <img src={news.imageUrl} alt={news.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
               <div className="absolute top-2 right-2 bg-black/60 backdrop-blur px-2 py-1 rounded text-xs font-bold text-white uppercase">
                 {news.category}
               </div>
            </div>
            <div className="p-4">
              <div className="flex items-center text-slate-400 text-xs gap-1 mb-2">
                 <Calendar size={12} />
                 <span>{news.date}</span>
              </div>
              <h3 className="font-bold text-white mb-1 line-clamp-1 group-hover:text-amber-500 transition-colors">{news.title}</h3>
              <p className="text-sm text-slate-400 line-clamp-2">{news.summary}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};