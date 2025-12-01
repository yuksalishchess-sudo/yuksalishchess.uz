import React, { useState, useEffect, useRef } from 'react';
import { Pause, Play, RefreshCw, ChevronLeft } from 'lucide-react';

interface ChessClockProps {
  onBack: () => void;
}

export const ChessClock: React.FC<ChessClockProps> = ({ onBack }) => {
  const [whiteTime, setWhiteTime] = useState(300); // Default 5 min
  const [blackTime, setBlackTime] = useState(300);
  const [activePlayer, setActivePlayer] = useState<'white' | 'black' | null>(null);
  const [timeControl, setTimeControl] = useState('5 min');
  const [isPaused, setIsPaused] = useState(true);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (activePlayer && !isPaused) {
      intervalRef.current = setInterval(() => {
        if (activePlayer === 'white') {
          setWhiteTime(t => Math.max(0, t - 1));
        } else {
          setBlackTime(t => Math.max(0, t - 1));
        }
      }, 1000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => {
        if(intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [activePlayer, isPaused]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const reset = (seconds: number, label: string) => {
    setWhiteTime(seconds);
    setBlackTime(seconds);
    setActivePlayer(null);
    setIsPaused(true);
    setTimeControl(label);
  };

  const toggleTimer = () => {
    if (activePlayer === null) setActivePlayer('white');
    setIsPaused(!isPaused);
  };

  const switchTurn = () => {
    if (isPaused) return;
    setActivePlayer(prev => prev === 'white' ? 'black' : 'white');
  };

  return (
    <div className="flex flex-col h-full items-center justify-center p-4 bg-slate-900">
      <button onClick={onBack} className="absolute top-4 left-4 text-slate-400 hover:text-white flex items-center gap-2">
         <ChevronLeft /> Back
      </button>

      <div className="flex gap-2 mb-8 flex-wrap justify-center">
        <button onClick={() => reset(60, '1 min')} className="px-4 py-2 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700">1 min</button>
        <button onClick={() => reset(180, '3 min')} className="px-4 py-2 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700">3 min</button>
        <button onClick={() => reset(300, '5 min')} className="px-4 py-2 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 bg-amber-600/20 text-amber-500">5 min</button>
        <button onClick={() => reset(600, '10 min')} className="px-4 py-2 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700">10 min</button>
      </div>

      <div className="w-full max-w-md flex flex-col gap-4 h-[60vh]">
        {/* Black Clock (Top, upside down for opponent usually, but digital here) */}
        <button 
            onClick={switchTurn}
            disabled={activePlayer !== 'black' || isPaused}
            className={`flex-1 rounded-2xl flex items-center justify-center text-6xl font-bold transition-all
              ${activePlayer === 'black' ? 'bg-slate-700 text-white scale-105 shadow-[0_0_30px_rgba(255,255,255,0.1)]' : 'bg-slate-800 text-slate-500'}
            `}
        >
          {formatTime(blackTime)}
        </button>

        {/* Controls */}
        <div className="flex justify-center gap-6 py-4">
           <button onClick={toggleTimer} className="p-4 bg-amber-500 rounded-full hover:bg-amber-600 text-white shadow-lg">
              {isPaused ? <Play size={32} fill="currentColor" /> : <Pause size={32} fill="currentColor" />}
           </button>
           <button onClick={() => reset(whiteTime, timeControl)} className="p-4 bg-slate-700 rounded-full hover:bg-slate-600 text-slate-300">
              <RefreshCw size={32} />
           </button>
        </div>

        {/* White Clock (Bottom) */}
        <button 
            onClick={switchTurn}
            disabled={activePlayer !== 'white' || isPaused}
            className={`flex-1 rounded-2xl flex items-center justify-center text-6xl font-bold transition-all
              ${activePlayer === 'white' ? 'bg-amber-500 text-white scale-105 shadow-[0_0_30px_rgba(245,158,11,0.4)]' : 'bg-slate-800 text-slate-500'}
            `}
        >
          {formatTime(whiteTime)}
        </button>
      </div>
    </div>
  );
};