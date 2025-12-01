
import React from 'react';
import { MarketItem } from '../types';
import { ShoppingBag, Check } from 'lucide-react';

interface MarketProps {
  items: MarketItem[];
}

export const Market: React.FC<MarketProps> = ({ items }) => {
  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-white">Yuksalish Market</h2>
          <p className="text-slate-400">Customize your experience</p>
        </div>
        <div className="bg-amber-600 px-4 py-2 rounded-full font-bold text-white flex items-center gap-2">
          <div className="w-4 h-4 rounded-full border-2 border-amber-200 bg-amber-500"></div>
          1,250 Coins
        </div>
      </div>
      
      {items.length === 0 ? (
        <div className="text-center py-20 bg-slate-800 rounded-xl border border-slate-700">
           <p className="text-slate-400">The market is currently empty.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {items.map(item => (
            <div key={item.id} className="bg-slate-800 rounded-xl p-4 flex flex-col items-center border border-slate-700 hover:border-amber-500 transition-all shadow-lg hover:shadow-amber-900/20">
              <div className="w-full aspect-square rounded-lg bg-slate-900 mb-4 overflow-hidden relative group">
                  <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                  {item.owned && (
                    <div className="absolute top-2 right-2 bg-green-500 text-white p-1 rounded-full shadow-lg">
                      <Check size={12} />
                    </div>
                  )}
                  <div className="absolute bottom-2 left-2 bg-black/60 backdrop-blur px-2 py-1 rounded text-[10px] text-white uppercase font-bold">
                    {item.type}
                  </div>
              </div>
              <h3 className="font-bold text-white mb-1 text-center">{item.name}</h3>
              <p className="text-xs text-amber-500 mb-3 font-bold">{item.price} Coins</p>
              
              <button 
                disabled={item.owned}
                className={`w-full py-2 rounded-lg font-bold text-sm flex items-center justify-center gap-2 transition-transform active:scale-95
                  ${item.owned 
                    ? 'bg-slate-700 text-slate-400 cursor-default' 
                    : 'bg-amber-500 hover:bg-amber-600 text-white shadow-lg shadow-amber-900/30'}
                `}
              >
                {item.owned ? 'Owned' : (
                  <>
                    <ShoppingBag size={14} />
                    Buy
                  </>
                )}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
