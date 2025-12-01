
import React, { useState } from 'react';
import { User, TimeControl, GameMode, GameChallenge } from '../types';
import { Clock, Zap, Coffee, Sun, Crown, User as UserIcon, Plus } from 'lucide-react';

interface LobbyProps {
  currentUser: User;
  challenges: GameChallenge[];
  onCreateGame: (timeControl: TimeControl, color: 'white' | 'black' | 'random', isRated: boolean) => void;
  onJoinGame: (challenge: GameChallenge) => void;
}

const PRESET_CONTROLS = [
  { label: '1+0', initial: 60, increment: 0, mode: GameMode.BULLET, icon: <Zap size={16}/> },
  { label: '2+1', initial: 120, increment: 1, mode: GameMode.BULLET, icon: <Zap size={16}/> },
  { label: '3+0', initial: 180, increment: 0, mode: GameMode.BLITZ, icon: <Sun size={16}/> },
  { label: '3+2', initial: 180, increment: 2, mode: GameMode.BLITZ, icon: <Sun size={16}/> },
  { label: '5+0', initial: 300, increment: 0, mode: GameMode.BLITZ, icon: <Sun size={16}/> },
  { label: '10+0', initial: 600, increment: 0, mode: GameMode.RAPID, icon: <Clock size={16}/> },
  { label: '15+10', initial: 900, increment: 10, mode: GameMode.RAPID, icon: <Clock size={16}/> },
  { label: '30+0', initial: 1800, increment: 0, mode: GameMode.CLASSICAL, icon: <Coffee size={16}/> },
];

export const Lobby: React.FC<LobbyProps> = ({ currentUser, challenges, onCreateGame, onJoinGame }) => {
  const [selectedPreset, setSelectedPreset] = useState(PRESET_CONTROLS[4]); // Default 5+0
  const [selectedColor, setSelectedColor] = useState<'white' | 'black' | 'random'>('random');
  const [isRated, setIsRated] = useState(true);
  const [activeTab, setActiveTab] = useState<'quick' | 'custom'>('quick');

  // Custom setup
  const [customMinutes, setCustomMinutes] = useState(10);
  const [customIncrement, setCustomIncrement] = useState(5);

  const handleCreate = () => {
    let tc: TimeControl;
    
    if (activeTab === 'quick') {
        tc = { label: selectedPreset.label, initial: selectedPreset.initial, increment: selectedPreset.increment };
    } else {
        tc = { label: `${customMinutes}+${customIncrement}`, initial: customMinutes * 60, increment: customIncrement };
    }
    
    onCreateGame(tc, selectedColor, isRated);
  };

  const getModeIcon = (mode: GameMode) => {
      switch(mode) {
          case GameMode.BULLET: return <Zap size={14} className="text-amber-500"/>;
          case GameMode.BLITZ: return <Sun size={14} className="text-yellow-400"/>;
          case GameMode.RAPID: return <Clock size={14} className="text-green-400"/>;
          case GameMode.CLASSICAL: return <Coffee size={14} className="text-blue-400"/>;
          default: return <Clock size={14}/>;
      }
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6 h-full max-w-7xl mx-auto p-4 animate-fade-in">
      
      {/* Create Game Panel */}
      <div className="w-full lg:w-1/3 bg-slate-800 rounded-xl border border-slate-700 p-6 flex flex-col shadow-xl">
          <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
              <Plus className="text-amber-500"/> Create Game
          </h2>

          {/* Tabs */}
          <div className="flex bg-slate-900 rounded-lg p-1 mb-6 border border-slate-700">
              <button onClick={() => setActiveTab('quick')} className={`flex-1 py-2 text-sm font-bold rounded ${activeTab === 'quick' ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-white'}`}>Quick Pairing</button>
              <button onClick={() => setActiveTab('custom')} className={`flex-1 py-2 text-sm font-bold rounded ${activeTab === 'custom' ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-white'}`}>Custom</button>
          </div>

          {activeTab === 'quick' ? (
              <div className="grid grid-cols-2 gap-3 mb-6">
                  {PRESET_CONTROLS.map(preset => (
                      <button 
                          key={preset.label}
                          onClick={() => setSelectedPreset(preset)}
                          className={`p-3 rounded-lg border flex flex-col items-center justify-center gap-1 transition-all ${selectedPreset.label === preset.label ? 'bg-amber-600 border-amber-500 text-white shadow-lg' : 'bg-slate-900 border-slate-700 text-slate-400 hover:border-slate-500'}`}
                      >
                          <div className="font-bold text-lg">{preset.label}</div>
                          <div className="text-xs uppercase opacity-70 flex items-center gap-1">{preset.icon} {preset.mode}</div>
                      </button>
                  ))}
              </div>
          ) : (
              <div className="space-y-4 mb-6 bg-slate-900 p-4 rounded-xl border border-slate-700">
                  <div>
                      <label className="text-xs font-bold text-slate-400 uppercase">Minutes per side: {customMinutes}</label>
                      <input type="range" min="1" max="180" value={customMinutes} onChange={(e) => setCustomMinutes(parseInt(e.target.value))} className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-amber-500"/>
                  </div>
                  <div>
                      <label className="text-xs font-bold text-slate-400 uppercase">Increment (seconds): {customIncrement}</label>
                      <input type="range" min="0" max="60" value={customIncrement} onChange={(e) => setCustomIncrement(parseInt(e.target.value))} className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-amber-500"/>
                  </div>
              </div>
          )}

          {/* Options */}
          <div className="flex gap-4 mb-6">
              <div className="flex-1 bg-slate-900 rounded-lg p-1 flex border border-slate-700">
                  <button onClick={() => setSelectedColor('white')} className={`flex-1 flex justify-center py-2 rounded ${selectedColor === 'white' ? 'bg-slate-200 text-black' : 'text-slate-500 hover:text-white'}`}><div className="w-4 h-4 bg-white rounded-full border border-black"></div></button>
                  <button onClick={() => setSelectedColor('random')} className={`flex-1 flex justify-center py-2 rounded font-bold ${selectedColor === 'random' ? 'bg-slate-700 text-white' : 'text-slate-500 hover:text-white'}`}>?</button>
                  <button onClick={() => setSelectedColor('black')} className={`flex-1 flex justify-center py-2 rounded ${selectedColor === 'black' ? 'bg-black text-white border border-slate-600' : 'text-slate-500 hover:text-white'}`}><div className="w-4 h-4 bg-black rounded-full border border-slate-500"></div></button>
              </div>
              <button 
                  onClick={() => setIsRated(!isRated)} 
                  className={`px-4 rounded-lg font-bold border flex items-center gap-2 ${isRated ? 'bg-green-900/30 text-green-400 border-green-600' : 'bg-slate-900 text-slate-400 border-slate-700'}`}
              >
                  {isRated ? 'Rated' : 'Casual'}
              </button>
          </div>

          <button onClick={handleCreate} className="w-full py-4 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl text-lg shadow-lg shadow-amber-900/20 transition-all active:scale-95">
              Create Game
          </button>
      </div>

      {/* Lobby List */}
      <div className="flex-1 bg-slate-800 rounded-xl border border-slate-700 flex flex-col shadow-xl overflow-hidden">
          <div className="p-4 border-b border-slate-700 bg-slate-900/50 flex justify-between items-center">
              <h2 className="font-bold text-white flex items-center gap-2"><UserIcon size={20}/> Open Challenges</h2>
              <div className="text-xs text-slate-400">{challenges.length} games available</div>
          </div>
          
          <div className="flex-1 overflow-y-auto custom-scrollbar">
              <table className="w-full text-left border-collapse">
                  <thead className="bg-slate-900 text-xs font-bold text-slate-500 uppercase sticky top-0 z-10">
                      <tr>
                          <th className="p-4">Player</th>
                          <th className="p-4">Rating</th>
                          <th className="p-4">Time</th>
                          <th className="p-4">Mode</th>
                          <th className="p-4 text-right">Action</th>
                      </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-700">
                      {challenges.length === 0 ? (
                          <tr>
                              <td colSpan={5} className="p-8 text-center text-slate-500">No open challenges. Be the first to create one!</td>
                          </tr>
                      ) : (
                          challenges.map(game => (
                              <tr key={game.id} className="hover:bg-slate-700/50 transition-colors group">
                                  <td className="p-4 font-bold text-white flex items-center gap-2">
                                      <div className={`w-2 h-2 rounded-full ${game.status === 'open' ? 'bg-green-500' : 'bg-red-500'}`}></div>
                                      {game.creator.specialName}
                                      {game.creator.isPro && <Crown size={12} className="text-amber-500" fill="currentColor"/>}
                                  </td>
                                  <td className="p-4 text-slate-300">{game.creator.yelo}</td>
                                  <td className="p-4 font-mono text-white">{game.timeControl.label}</td>
                                  <td className="p-4">
                                      <div className="flex items-center gap-2 text-slate-300">
                                          {getModeIcon(game.mode)}
                                          <span className="text-sm">{game.mode}</span>
                                          {!game.isRated && <span className="text-[10px] bg-slate-600 px-1 rounded text-white">Casual</span>}
                                      </div>
                                  </td>
                                  <td className="p-4 text-right">
                                      <button 
                                          onClick={() => onJoinGame(game)}
                                          className="bg-slate-700 hover:bg-green-600 text-white px-6 py-2 rounded-lg font-bold transition-all shadow opacity-0 group-hover:opacity-100"
                                      >
                                          Play
                                      </button>
                                  </td>
                              </tr>
                          ))
                      )}
                  </tbody>
              </table>
          </div>
      </div>
    </div>
  );
};
