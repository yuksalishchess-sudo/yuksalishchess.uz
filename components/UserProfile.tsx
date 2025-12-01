
import React, { useState } from 'react';
import { User } from '../types';
import { Trophy, Medal, Calendar, Edit2, Save, X, Target, Zap, Crown, TrendingUp } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

interface UserProfileProps {
  user: User;
  isOwnProfile: boolean;
  onUpdateBio?: (newBio: string) => void;
  onBack?: () => void;
}

export const UserProfile: React.FC<UserProfileProps> = ({ user, isOwnProfile, onUpdateBio, onBack }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [bioInput, setBioInput] = useState(user.bio || '');

  const handleSave = () => {
    if (onUpdateBio) {
      onUpdateBio(bioInput);
    }
    setIsEditing(false);
  };

  const winData = [
    { name: 'Won', value: Math.floor(user.gamesPlayed * (user.winRate / 100)), color: '#f59e0b' }, // Amber
    { name: 'Lost', value: Math.floor(user.gamesPlayed * ((100 - user.winRate - 10) / 100)), color: '#ef4444' }, // Red
    { name: 'Draw', value: Math.floor(user.gamesPlayed * 0.1), color: '#94a3b8' }, // Slate
  ];

  const accuracy = user.accuracy || 72.5; // Default mock if missing

  return (
    <div className="p-4 md:p-8 max-w-5xl mx-auto animate-fade-in">
      {onBack && (
          <button onClick={onBack} className="mb-4 text-slate-400 hover:text-white flex items-center gap-2">
              ← Back to Community
          </button>
      )}

      {/* Header Card */}
      <div className="bg-slate-800 rounded-2xl p-8 border border-slate-700 mb-8 relative overflow-hidden shadow-2xl">
        {/* Background Accent */}
        <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-r from-amber-600/20 to-amber-900/20"></div>
        
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center gap-8 pt-4">
            <div className="relative group">
                <img 
                    src={user.avatarUrl || "https://ui-avatars.com/api/?name=Guest"} 
                    alt="Profile" 
                    className="w-32 h-32 rounded-full border-4 border-amber-500 shadow-lg object-cover bg-slate-900" 
                />
                {user.isPro && (
                    <div className="absolute -bottom-2 -right-2 bg-gradient-to-r from-amber-400 to-yellow-600 text-white p-2 rounded-full border-2 border-slate-800 shadow-lg">
                        <Crown size={20} fill="currentColor" />
                    </div>
                )}
            </div>
            
            <div className="flex-1 w-full">
                <div className="flex justify-between items-start">
                    <div>
                        <h1 className="text-3xl font-bold text-white mb-1 flex items-center gap-2">
                            {user.specialName}
                            <span className="text-sm font-normal text-slate-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-700">
                                {user.loginId ? `@${user.loginId}` : `#${user.id.slice(0,4)}`}
                            </span>
                        </h1>
                        <p className="text-slate-400 flex items-center gap-2 text-sm mb-4">
                            <Calendar size={14} /> Joined {user.joinDate || '2024'}
                        </p>
                    </div>
                    {isOwnProfile && !isEditing && (
                        <button onClick={() => setIsEditing(true)} className="p-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-slate-300 transition-colors">
                            <Edit2 size={18} />
                        </button>
                    )}
                </div>

                {/* Bio Section */}
                <div className="bg-slate-900/50 rounded-xl p-4 border border-slate-700/50">
                    {isEditing ? (
                        <div className="flex flex-col gap-2">
                            <textarea 
                                value={bioInput}
                                onChange={(e) => setBioInput(e.target.value)}
                                className="w-full bg-slate-800 border border-slate-600 rounded-lg p-3 text-white focus:border-amber-500 outline-none min-h-[80px]"
                                placeholder="Tell the community about yourself..."
                            />
                            <div className="flex justify-end gap-2">
                                <button onClick={() => setIsEditing(false)} className="px-3 py-1 text-sm text-slate-400 hover:text-white">Cancel</button>
                                <button onClick={handleSave} className="px-3 py-1 text-sm bg-amber-500 hover:bg-amber-600 text-white rounded font-bold flex items-center gap-1">
                                    <Save size={14} /> Save Bio
                                </button>
                            </div>
                        </div>
                    ) : (
                        <p className="text-slate-300 italic">
                            {user.bio || "No bio yet. Just a mysterious chess player."}
                        </p>
                    )}
                </div>
            </div>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
          {/* Stats Column */}
          <div className="md:col-span-1 space-y-6">
              
              {/* Accuracy Card */}
              <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 relative overflow-hidden">
                  <div className="flex justify-between items-start mb-2 relative z-10">
                      <div>
                          <h3 className="text-sm font-bold text-slate-400 uppercase">Avg. Accuracy</h3>
                          <div className="text-4xl font-bold text-white">{accuracy}%</div>
                      </div>
                      <div className="p-3 bg-green-500/20 rounded-xl text-green-500">
                          <Target size={24} />
                      </div>
                  </div>
                  <div className="w-full bg-slate-700 h-2 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-red-500 via-amber-500 to-green-500" style={{ width: `${accuracy}%` }}></div>
                  </div>
                  <p className="text-xs text-slate-500 mt-2">Based on all analyzed games</p>
              </div>

              {/* Win/Loss Card */}
              <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
                  <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                      <TrendingUp className="text-amber-500"/> Performance
                  </h3>
                  
                  <div className="flex justify-between items-center mb-6">
                      <div className="text-center">
                          <div className="text-xs text-slate-400 uppercase font-bold">Rating</div>
                          <div className="text-3xl font-bold text-amber-500">{user.yelo}</div>
                      </div>
                      <div className="text-center">
                          <div className="text-xs text-slate-400 uppercase font-bold">Games</div>
                          <div className="text-3xl font-bold text-white">{user.gamesPlayed}</div>
                      </div>
                  </div>

                  <div className="h-48 w-full relative">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={winData}
                            cx="50%"
                            cy="50%"
                            innerRadius={40}
                            outerRadius={60}
                            paddingAngle={5}
                            dataKey="value"
                            stroke="none"
                          >
                            {winData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip 
                            contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', borderRadius: '8px' }}
                            itemStyle={{ color: '#fff' }}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                          <div className="text-center">
                              <span className="block text-xl font-bold text-white">{user.winRate}%</span>
                              <span className="text-[10px] text-slate-400 uppercase">Win Rate</span>
                          </div>
                      </div>
                  </div>
                  
                  <div className="flex justify-between text-xs text-slate-400 px-4 mt-2">
                      <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-amber-500"></div> Won</span>
                      <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-red-500"></div> Lost</span>
                      <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-slate-400"></div> Draw</span>
                  </div>
              </div>
          </div>

          {/* Achievements Column */}
          <div className="md:col-span-2 space-y-6">
              <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 h-full">
                  <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                      <Trophy className="text-amber-500"/> Achievements & Badges
                  </h3>

                  {(!user.achievements || user.achievements.length === 0) ? (
                      <div className="text-center py-12 text-slate-500 border-2 border-dashed border-slate-700 rounded-xl">
                          <Medal size={48} className="mx-auto mb-2 opacity-50"/>
                          <p>No achievements unlocked yet.</p>
                      </div>
                  ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {user.achievements.map((achievement, idx) => (
                              <div key={idx} className="flex items-center gap-4 p-4 bg-slate-700/50 rounded-xl border border-slate-700 hover:border-amber-500 transition-colors">
                                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center shadow-lg shrink-0">
                                      {idx % 2 === 0 ? <Crown size={24} className="text-white"/> : <Zap size={24} className="text-white"/>}
                                  </div>
                                  <div>
                                      <h4 className="font-bold text-white">{achievement}</h4>
                                      <p className="text-xs text-slate-400">Unlocked 2024</p>
                                  </div>
                              </div>
                          ))}
                      </div>
                  )}
              </div>
          </div>
      </div>
    </div>
  );
};
