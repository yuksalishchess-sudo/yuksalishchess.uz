
import React, { useState, useEffect, useRef } from 'react';
import { Lock, Youtube, Plus, Trash2, Users, LayoutDashboard, LogOut, Save, Twitch, Link, Bot, Send, CheckCircle, XCircle, AlertTriangle, Trophy, Coins, Ban, ShoppingBag, BookOpen, Puzzle, Edit2, RotateCcw, Sparkles } from 'lucide-react';
import { NewsItem, LiveStreamConfig, AdminAction, Tournament, User, MarketItem, BotProfile, Puzzle as PuzzleType, Lesson } from '../types';
import { processAdminCommand } from '../services/geminiService';

interface AdminPanelProps {
  onLogout: () => void;
  liveStreamConfig: LiveStreamConfig;
  setLiveStreamConfig: (config: LiveStreamConfig) => void;
  newsItems: NewsItem[];
  setNewsItems: React.Dispatch<React.SetStateAction<NewsItem[]>>;
  setNotification: (msg: string, type: 'info' | 'success' | 'warning' | 'error') => void;
  tournaments: Tournament[];
  setTournaments: React.Dispatch<React.SetStateAction<Tournament[]>>;
  users: User[];
  setUsers: React.Dispatch<React.SetStateAction<User[]>>;
  marketItems: MarketItem[];
  setMarketItems: React.Dispatch<React.SetStateAction<MarketItem[]>>;
  bots: BotProfile[];
  setBots: React.Dispatch<React.SetStateAction<BotProfile[]>>;
  puzzles: PuzzleType[];
  setPuzzles: React.Dispatch<React.SetStateAction<PuzzleType[]>>;
  lessons: Lesson[];
  setLessons: React.Dispatch<React.SetStateAction<Lesson[]>>;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({ 
  onLogout, 
  liveStreamConfig, 
  setLiveStreamConfig,
  newsItems,
  setNewsItems,
  setNotification,
  tournaments,
  setTournaments,
  users,
  setUsers,
  marketItems,
  setMarketItems,
  bots,
  setBots,
  puzzles,
  setPuzzles,
  lessons,
  setLessons
}) => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'broadcast' | 'news' | 'users' | 'ai' | 'tournaments' | 'bots' | 'puzzles' | 'learning'>('dashboard');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loginId, setLoginId] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  // Local state for form inputs
  const [broadcastInput, setBroadcastInput] = useState(liveStreamConfig.value);
  const [platform, setPlatform] = useState<'youtube' | 'twitch' | 'custom'>(liveStreamConfig.platform);
  const [newNews, setNewNews] = useState({ title: '', summary: '', imageUrl: '', category: 'Global' });

  // EDIT STATE HANDLERS
  const [editingId, setEditingId] = useState<string | null>(null);

  // Tournament Form State
  const [newTournament, setNewTournament] = useState({ name: '', date: '', timeControl: '', prizePool: '', maxPlayers: 100 });

  // Bot Form State
  const [newBot, setNewBot] = useState({ name: '', title: 'GM', yelo: 2500, category: 'Elite' });

  // Puzzle Form State
  const [newPuzzle, setNewPuzzle] = useState({ description: '', rating: 1000, fen: '', solution: '' });

  // Lesson Form State
  const [newLesson, setNewLesson] = useState({ title: '', description: '', level: 'Beginner', duration: '', videoUrl: '', thumbnailUrl: '' });

  // AI Assistant State
  const [aiInput, setAiInput] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [pendingAction, setPendingAction] = useState<AdminAction | null>(null);
  const [aiModel, setAiModel] = useState('gemini-2.5-flash');

  // Sync local input with prop if it changes externally
  useEffect(() => {
    setBroadcastInput(liveStreamConfig.value);
    setPlatform(liveStreamConfig.platform);
  }, [liveStreamConfig]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (loginId === 'yuksalish' && password === 'chess') {
      setIsAuthenticated(true);
      setError('');
    } else {
      setError('Invalid Administrator Credentials');
    }
  };

  const handleAddNews = (e: React.FormEvent) => {
    e.preventDefault();
    const item: NewsItem = {
      id: Date.now().toString(),
      title: newNews.title,
      summary: newNews.summary,
      imageUrl: newNews.imageUrl || 'https://picsum.photos/400/200',
      category: newNews.category as any,
      date: 'Just Now'
    };
    setNewsItems(prev => [item, ...prev]);
    setNewNews({ title: '', summary: '', imageUrl: '', category: 'Global' });
    setNotification('News published!', 'success');
  };

  const handleDeleteNews = (id: string) => {
    if(confirm('Are you sure you want to delete this news item?')) {
        setNewsItems(newsItems.filter(n => n.id !== id));
    }
  };

  const updateBroadcast = (newPlatform: 'youtube' | 'twitch' | 'custom', id: string) => {
    let cleanId = id.trim();
    if (newPlatform === 'youtube') {
        if (cleanId.includes('v=')) {
            cleanId = cleanId.split('v=')[1].split('&')[0];
        } else if (cleanId.includes('youtu.be/')) {
            cleanId = cleanId.split('youtu.be/')[1].split('?')[0];
        }
    } else if (newPlatform === 'twitch') {
        const match = cleanId.match(/twitch\.tv\/([a-zA-Z0-9_]+)/);
        if (match && match[1]) cleanId = match[1];
    }
    setLiveStreamConfig({ platform: newPlatform, value: cleanId });
    setBroadcastInput(cleanId);
    setPlatform(newPlatform);
  };

  const handleSaveBroadcast = () => {
    updateBroadcast(platform, broadcastInput);
    setNotification('Broadcast updated!', 'success');
  };

  const handleAddTournament = (e: React.FormEvent) => {
      e.preventDefault();
      const t: Tournament = {
          id: 't' + Date.now(),
          name: newTournament.name,
          date: newTournament.date,
          timeControl: newTournament.timeControl,
          prizePool: newTournament.prizePool,
          maxPlayers: newTournament.maxPlayers,
          registeredPlayers: 0,
          status: 'Upcoming'
      };
      setTournaments(prev => [...prev, t]);
      setNewTournament({ name: '', date: '', timeControl: '', prizePool: '', maxPlayers: 100 });
      setNotification('Tournament created!', 'success');
  };

  const deleteTournament = (id: string) => {
      if(confirm('Delete this tournament?')) {
          setTournaments(prev => prev.filter(t => t.id !== id));
      }
  };

  // --- BOT MANAGEMENT ---
  const handleBotSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (editingId) {
          // Update
          setBots(prev => prev.map(b => b.id === editingId ? { ...b, ...newBot, yelo: Number(newBot.yelo), category: newBot.category as any } : b));
          setNotification('Bot updated!', 'success');
          setEditingId(null);
      } else {
          // Create
          const bot: BotProfile = {
              id: 'b' + Date.now(),
              name: newBot.name,
              title: newBot.title,
              yelo: Number(newBot.yelo),
              category: newBot.category as any
          };
          setBots(prev => [...prev, bot]);
          setNotification('Bot created!', 'success');
      }
      setNewBot({ name: '', title: 'GM', yelo: 2500, category: 'Elite' });
  };

  const handleEditBot = (bot: BotProfile) => {
      setNewBot({ name: bot.name, title: bot.title, yelo: bot.yelo, category: bot.category });
      setEditingId(bot.id);
  };

  const handleDeleteBot = (id: string) => {
      if(confirm('Delete this bot?')) setBots(prev => prev.filter(b => b.id !== id));
  };

  // --- PUZZLE MANAGEMENT ---
  const handlePuzzleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (editingId) {
          setPuzzles(prev => prev.map(p => p.id === editingId ? {
              ...p,
              description: newPuzzle.description,
              rating: Number(newPuzzle.rating),
              fen: newPuzzle.fen,
              solution: newPuzzle.solution.split(',').map(s => s.trim())
          } : p));
          setNotification('Puzzle updated!', 'success');
          setEditingId(null);
      } else {
          const p: PuzzleType = {
              id: 'p' + Date.now(),
              description: newPuzzle.description,
              rating: Number(newPuzzle.rating),
              fen: newPuzzle.fen,
              solution: newPuzzle.solution.split(',').map(s => s.trim())
          };
          setPuzzles(prev => [...prev, p]);
          setNotification('Puzzle created!', 'success');
      }
      setNewPuzzle({ description: '', rating: 1000, fen: '', solution: '' });
  };

  const handleEditPuzzle = (p: PuzzleType) => {
      setNewPuzzle({
          description: p.description,
          rating: p.rating,
          fen: p.fen,
          solution: p.solution.join(', ')
      });
      setEditingId(p.id);
  };

  // --- LESSON MANAGEMENT ---
  const handleLessonSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (editingId) {
          setLessons(prev => prev.map(l => l.id === editingId ? {
              ...l,
              title: newLesson.title,
              description: newLesson.description,
              level: newLesson.level as any,
              duration: newLesson.duration,
              videoUrl: newLesson.videoUrl
          } : l));
          setNotification('Lesson updated!', 'success');
          setEditingId(null);
      } else {
          const l: Lesson = {
              id: 'l' + Date.now(),
              title: newLesson.title,
              description: newLesson.description,
              level: newLesson.level as any,
              duration: newLesson.duration,
              videoUrl: newLesson.videoUrl,
              thumbnailUrl: newLesson.thumbnailUrl || 'https://picsum.photos/300/200'
          };
          setLessons(prev => [...prev, l]);
          setNotification('Lesson created!', 'success');
      }
      setNewLesson({ title: '', description: '', level: 'Beginner', duration: '', videoUrl: '', thumbnailUrl: '' });
  };

  const handleEditLesson = (l: Lesson) => {
      setNewLesson({
          title: l.title,
          description: l.description,
          level: l.level,
          duration: l.duration,
          videoUrl: l.videoUrl || '',
          thumbnailUrl: l.thumbnailUrl
      });
      setEditingId(l.id);
  };

  // Helper to find user by fuzzy search
  const findUser = (searchName: string) => {
      const lower = searchName.toLowerCase();
      return users.find(u => 
          u.specialName.toLowerCase().includes(lower) || 
          u.firstName.toLowerCase().includes(lower) || 
          u.lastName.toLowerCase().includes(lower)
      );
  };

  // --- AI LOGIC ---
  const handleAiSubmit = async () => {
      if (!aiInput.trim()) return;
      setAiLoading(true);
      setPendingAction(null);
      
      const action = await processAdminCommand(aiInput, aiModel);
      setPendingAction(action);
      setAiLoading(false);
  };

  const confirmAiAction = () => {
      if (!pendingAction) return;

      switch(pendingAction.type) {
          case 'ADD_NEWS':
              const { title, summary, category, imageUrl } = pendingAction.payload;
              const item: NewsItem = {
                  id: Date.now().toString(),
                  title, summary, imageUrl: imageUrl || 'https://picsum.photos/400/200', category: category || 'Global', date: 'Just Now'
              };
              setNewsItems(prev => [item, ...prev]);
              setNotification('AI successfully published new article.', 'success');
              break;
          case 'SET_BROADCAST':
              updateBroadcast(pendingAction.payload.platform, pendingAction.payload.value);
              setNotification('AI successfully updated live broadcast.', 'success');
              break;
          case 'SEND_NOTIFICATION':
              setNotification(pendingAction.payload.message, pendingAction.payload.type || 'info');
              break;
          case 'CREATE_TOURNAMENT':
              const t: Tournament = {
                  id: 't' + Date.now(),
                  ...pendingAction.payload,
                  registeredPlayers: 0,
                  status: 'Upcoming'
              };
              setTournaments(prev => [...prev, t]);
              setNotification(`Tournament '${pendingAction.payload.name}' created successfully.`, 'success');
              break;
          case 'GIVE_COINS':
              const amount = pendingAction.payload.amount || 0;
              setUsers(prev => prev.map(u => ({ ...u, coins: u.coins + amount })));
              setNotification(`Distributed ${amount} Coins to all users.`, 'success');
              break;
          case 'UPDATE_USER':
              const targetUpdate = findUser(pendingAction.payload.searchName);
              if (targetUpdate) {
                  setUsers(prev => prev.map(u => u.id === targetUpdate.id ? { ...u, ...pendingAction.payload.updates } : u));
                  setNotification(`Updated user '${targetUpdate.specialName}'.`, 'success');
              } else {
                  setNotification(`User '${pendingAction.payload.searchName}' not found.`, 'error');
              }
              break;
          case 'BAN_USER':
              const targetBan = findUser(pendingAction.payload.searchName);
              if (targetBan) {
                  setUsers(prev => prev.map(u => u.id === targetBan.id ? { ...u, isBanned: true } : u));
                  setNotification(`BANNED user '${targetBan.specialName}'.`, 'warning');
              } else {
                  setNotification(`User '${pendingAction.payload.searchName}' not found.`, 'error');
              }
              break;
          case 'DELETE_USER':
              const targetDel = findUser(pendingAction.payload.searchName);
              if (targetDel) {
                  setUsers(prev => prev.filter(u => u.id !== targetDel.id));
                  setNotification(`PERMANENTLY DELETED user '${targetDel.specialName}'.`, 'error');
              } else {
                  setNotification(`User '${pendingAction.payload.searchName}' not found.`, 'error');
              }
              break;
          case 'ADD_MARKET_ITEM':
              const newItem: MarketItem = {
                  id: 'm' + Date.now(),
                  name: pendingAction.payload.name,
                  type: pendingAction.payload.type,
                  price: pendingAction.payload.price,
                  imageUrl: pendingAction.payload.imageUrl || 'https://picsum.photos/200/200',
                  owned: false
              };
              setMarketItems(prev => [...prev, newItem]);
              setNotification(`Added '${newItem.name}' to the Market.`, 'success');
              break;
          case 'ADD_BOT':
               const botPayload = pendingAction.payload;
               setBots(prev => [...prev, { id: 'b'+Date.now(), name: botPayload.name, title: botPayload.title, yelo: botPayload.elo, category: botPayload.category }]);
               setNotification(`Added Bot '${botPayload.name}'.`, 'success');
               break;
          case 'UPDATE_BOT':
               const botUpdateTarget = bots.find(b => b.name.toLowerCase().includes(pendingAction.payload.searchName.toLowerCase()));
               if (botUpdateTarget) {
                   setBots(prev => prev.map(b => b.id === botUpdateTarget.id ? { ...b, ...pendingAction.payload.updates } : b));
                   setNotification(`Updated bot '${botUpdateTarget.name}'.`, 'success');
               } else {
                   setNotification('Bot not found.', 'error');
               }
               break;
          case 'ADD_PUZZLE':
               const puzPayload = pendingAction.payload;
               setPuzzles(prev => [...prev, { id: 'p'+Date.now(), description: puzPayload.description, rating: puzPayload.rating, fen: puzPayload.fen || 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', solution: puzPayload.solution || [] }]);
               setNotification('Added new puzzle.', 'success');
               break;
          case 'ADD_LESSON':
               const lesPayload = pendingAction.payload;
               setLessons(prev => [...prev, { id: 'l'+Date.now(), title: lesPayload.title, description: lesPayload.description, level: lesPayload.level, duration: lesPayload.duration, videoUrl: lesPayload.videoUrl, thumbnailUrl: 'https://picsum.photos/300/200' }]);
               setNotification('Added new lesson.', 'success');
               break;
          default:
              setNotification('Unknown action type.', 'error');
      }
      setPendingAction(null);
      setAiInput('');
  };

  if (!isAuthenticated) {
    return (
      <div className="h-full flex items-center justify-center bg-slate-950 p-4">
        <div className="w-full max-w-md bg-slate-900 border border-slate-700 rounded-2xl p-8 shadow-2xl">
          <div className="flex justify-center mb-6">
            <div className="w-16 h-16 bg-red-600 rounded-2xl flex items-center justify-center shadow-lg shadow-red-900/50">
              <Lock size={32} className="text-white" />
            </div>
          </div>
          <h2 className="text-2xl font-bold text-white text-center mb-2">Admin Control</h2>
          <p className="text-slate-400 text-center mb-6">Restricted Access Area</p>
          
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Login ID</label>
              <input 
                type="text" 
                value={loginId}
                onChange={e => setLoginId(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-white focus:border-red-500 outline-none"
                placeholder="Enter Admin ID"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Password</label>
              <input 
                type="password" 
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-white focus:border-red-500 outline-none"
                placeholder="Enter Password"
              />
            </div>
            {error && <p className="text-red-500 text-sm text-center font-bold">{error}</p>}
            <button type="submit" className="w-full bg-red-600 hover:bg-red-500 text-white font-bold py-3 rounded-lg transition-colors">
              Access Panel
            </button>
          </form>
          <button onClick={onLogout} className="w-full mt-4 text-slate-500 hover:text-white text-sm">Return to App</button>
        </div>
      </div>
    );
  }

  const renderPreview = () => {
      if (!liveStreamConfig.value) return null;
      
      const hostname = window.location.hostname;
      const origin = window.location.origin;

      if (liveStreamConfig.platform === 'youtube') {
          return (
             <iframe 
                width="100%" height="100%" 
                src={`https://www.youtube.com/embed/${liveStreamConfig.value}?origin=${origin}&rel=0`} 
                title="YT Preview" frameBorder="0" allowFullScreen
             ></iframe>
          );
      }
      if (liveStreamConfig.platform === 'twitch') {
          return (
              <iframe
                  src={`https://player.twitch.tv/?channel=${liveStreamConfig.value}&parent=${hostname}`}
                  width="100%" height="100%"
                  allowFullScreen
              ></iframe>
          );
      }
      return (
          <iframe 
             src={liveStreamConfig.value} 
             width="100%" height="100%" 
             title="Custom Preview" frameBorder="0" allowFullScreen
          ></iframe>
      );
  };

  return (
    <div className="flex h-screen bg-slate-950 text-white overflow-hidden">
      {/* Admin Sidebar */}
      <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col">
        <div className="p-6 border-b border-slate-800">
           <div className="text-xl font-bold flex items-center gap-2">
             <div className="w-8 h-8 bg-red-600 rounded flex items-center justify-center">A</div>
             YUKSALISH <span className="text-red-500 text-xs bg-red-900/20 px-1 rounded border border-red-900">ADMIN</span>
           </div>
        </div>
        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
           <button onClick={() => setActiveTab('dashboard')} className={`w-full flex items-center gap-3 p-3 rounded-lg text-left ${activeTab === 'dashboard' ? 'bg-red-600 text-white' : 'text-slate-400 hover:bg-slate-800'}`}>
              <LayoutDashboard size={20}/> Dashboard
           </button>
           <button onClick={() => setActiveTab('ai')} className={`w-full flex items-center gap-3 p-3 rounded-lg text-left ${activeTab === 'ai' ? 'bg-amber-600 text-white' : 'text-slate-400 hover:bg-slate-800'}`}>
              <Bot size={20}/> AI Assistant
           </button>
           <button onClick={() => setActiveTab('broadcast')} className={`w-full flex items-center gap-3 p-3 rounded-lg text-left ${activeTab === 'broadcast' ? 'bg-red-600 text-white' : 'text-slate-400 hover:bg-slate-800'}`}>
              <Youtube size={20}/> Live Broadcast
           </button>
           <button onClick={() => setActiveTab('tournaments')} className={`w-full flex items-center gap-3 p-3 rounded-lg text-left ${activeTab === 'tournaments' ? 'bg-red-600 text-white' : 'text-slate-400 hover:bg-slate-800'}`}>
              <Trophy size={20}/> Tournaments
           </button>
           <button onClick={() => setActiveTab('bots')} className={`w-full flex items-center gap-3 p-3 rounded-lg text-left ${activeTab === 'bots' ? 'bg-red-600 text-white' : 'text-slate-400 hover:bg-slate-800'}`}>
              <Bot size={20}/> Bot Config
           </button>
           <button onClick={() => setActiveTab('puzzles')} className={`w-full flex items-center gap-3 p-3 rounded-lg text-left ${activeTab === 'puzzles' ? 'bg-red-600 text-white' : 'text-slate-400 hover:bg-slate-800'}`}>
              <Puzzle size={20}/> Puzzle Database
           </button>
           <button onClick={() => setActiveTab('learning')} className={`w-full flex items-center gap-3 p-3 rounded-lg text-left ${activeTab === 'learning' ? 'bg-red-600 text-white' : 'text-slate-400 hover:bg-slate-800'}`}>
              <BookOpen size={20}/> Learning Content
           </button>
           <button onClick={() => setActiveTab('news')} className={`w-full flex items-center gap-3 p-3 rounded-lg text-left ${activeTab === 'news' ? 'bg-red-600 text-white' : 'text-slate-400 hover:bg-slate-800'}`}>
              <LayoutDashboard size={20}/> News Management
           </button>
           <button onClick={() => setActiveTab('users')} className={`w-full flex items-center gap-3 p-3 rounded-lg text-left ${activeTab === 'users' ? 'bg-red-600 text-white' : 'text-slate-400 hover:bg-slate-800'}`}>
              <Users size={20}/> Users
           </button>
        </nav>
        <div className="p-4 border-t border-slate-800">
           <button onClick={onLogout} className="w-full flex items-center gap-3 p-3 text-slate-400 hover:text-white">
              <LogOut size={20}/> Exit Admin
           </button>
        </div>
      </aside>

      {/* Admin Content */}
      <main className="flex-1 overflow-y-auto bg-slate-950 p-8 custom-scrollbar">
         {activeTab === 'dashboard' && (
            <div className="max-w-4xl">
               <h1 className="text-3xl font-bold mb-6">System Overview</h1>
               <div className="grid grid-cols-4 gap-6 mb-8">
                  <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
                     <div className="text-slate-400 text-sm mb-1">Total Users</div>
                     <div className="text-3xl font-bold text-white">{users.length}</div>
                  </div>
                  <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
                     <div className="text-slate-400 text-sm mb-1">Bots</div>
                     <div className="text-3xl font-bold text-amber-500">{bots.length}</div>
                  </div>
                   <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
                     <div className="text-slate-400 text-sm mb-1">Puzzles</div>
                     <div className="text-3xl font-bold text-purple-500">{puzzles.length}</div>
                  </div>
                  <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
                     <div className="text-slate-400 text-sm mb-1">Market Items</div>
                     <div className="text-3xl font-bold text-green-500">{marketItems.length}</div>
                  </div>
               </div>
               
               <div className="bg-gradient-to-r from-amber-600 to-amber-800 rounded-xl p-8 flex items-center justify-between shadow-2xl">
                   <div>
                       <h2 className="text-2xl font-bold mb-2">Try the AI Assistant!</h2>
                       <p className="text-amber-100 max-w-lg">Control the entire application using natural language. Add news, change streams, create bots, or send alerts just by typing.</p>
                   </div>
                   <button onClick={() => setActiveTab('ai')} className="bg-white text-amber-900 font-bold px-6 py-3 rounded-lg hover:bg-amber-100 transition-colors flex items-center gap-2">
                       <Bot /> Open AI Admin
                   </button>
               </div>
            </div>
         )}

         {activeTab === 'ai' && (
             <div className="max-w-3xl mx-auto h-full flex flex-col">
                 <div className="text-center mb-8">
                     <div className="w-16 h-16 bg-amber-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg shadow-amber-900/50">
                         <Bot size={32} className="text-white"/>
                     </div>
                     <h1 className="text-3xl font-bold mb-2">AI Admin Assistant</h1>
                     <p className="text-slate-400 mb-4">Give me a command, review the action, and I'll execute it.</p>
                     
                     {/* Model Selector */}
                     <div className="flex justify-center items-center gap-2 mb-4">
                         <span className="text-xs font-bold text-slate-500 uppercase">Model:</span>
                         <select 
                            value={aiModel} 
                            onChange={(e) => setAiModel(e.target.value)}
                            className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-1 text-sm text-white focus:border-amber-500 outline-none"
                         >
                             <option value="gemini-2.5-flash">Gemini 2.5 Flash (Fast)</option>
                             <option value="gemini-3-pro-preview">Gemini 3 Pro Preview (Powerful)</option>
                         </select>
                     </div>
                 </div>

                 <div className="flex-1 bg-slate-900 rounded-xl border border-slate-800 p-6 flex flex-col gap-6 shadow-2xl relative overflow-hidden">
                     {/* Chat Output Area / Result Preview */}
                     <div className="flex-1 flex items-center justify-center">
                         {!pendingAction && !aiLoading && (
                             <div className="text-slate-600 text-center">
                                 <p className="mb-2">Examples:</p>
                                 <ul className="text-sm space-y-2">
                                     <li>"Make Jasur a Pro member with 5000 coins"</li>
                                     <li>"Create a bot named Hikaru (GM, 2800 YELO)"</li>
                                     <li>"Add a puzzle about a back-rank mate"</li>
                                     <li>"Add a lesson about the King's Indian Defense"</li>
                                 </ul>
                             </div>
                         )}

                         {aiLoading && (
                             <div className="flex flex-col items-center gap-4 animate-pulse">
                                 <div className="w-12 h-12 rounded-full border-4 border-amber-500 border-t-transparent animate-spin"></div>
                                 <p className="text-amber-500 font-bold">Analyzing Command...</p>
                                 <p className="text-xs text-slate-500">Using {aiModel}</p>
                             </div>
                         )}

                         {pendingAction && (
                             <div className="w-full max-w-lg bg-slate-800 rounded-xl border border-slate-700 p-6 animate-fade-in">
                                 <div className="flex items-center gap-3 mb-4 border-b border-slate-700 pb-4">
                                     <AlertTriangle className="text-amber-500" />
                                     <h3 className="text-lg font-bold text-white">Review Action</h3>
                                 </div>
                                 
                                 <div className="space-y-4 mb-6">
                                     <div className="bg-slate-900 p-3 rounded">
                                         <span className="text-xs text-slate-500 uppercase font-bold">Action Type</span>
                                         <div className="text-white font-mono">{pendingAction.type}</div>
                                     </div>
                                     <div>
                                         <span className="text-xs text-slate-500 uppercase font-bold">Summary</span>
                                         <p className="text-slate-300">{pendingAction.summary}</p>
                                     </div>
                                     <div>
                                         <span className="text-xs text-slate-500 uppercase font-bold">Payload Data</span>
                                         <pre className="text-xs text-green-400 bg-black/50 p-2 rounded overflow-x-auto">
                                             {JSON.stringify(pendingAction.payload, null, 2)}
                                         </pre>
                                     </div>
                                 </div>

                                 <div className="flex gap-3">
                                     <button onClick={() => setPendingAction(null)} className="flex-1 py-3 bg-slate-700 hover:bg-slate-600 rounded-lg font-bold text-slate-300 flex items-center justify-center gap-2">
                                         <XCircle size={18}/> Cancel
                                     </button>
                                     <button onClick={confirmAiAction} className="flex-1 py-3 bg-green-600 hover:bg-green-500 rounded-lg font-bold text-white flex items-center justify-center gap-2">
                                         <CheckCircle size={18}/> Confirm & Execute
                                     </button>
                                 </div>
                             </div>
                         )}
                     </div>

                     {/* Input Area */}
                     <div className="relative">
                         <input 
                            type="text" 
                            value={aiInput}
                            onChange={(e) => setAiInput(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleAiSubmit()}
                            placeholder="Type your command here..." 
                            className="w-full bg-slate-950 border border-slate-700 rounded-full py-4 pl-6 pr-14 text-white focus:border-amber-500 outline-none shadow-inner"
                            disabled={aiLoading}
                         />
                         <button 
                            onClick={handleAiSubmit}
                            disabled={aiLoading || !aiInput.trim()}
                            className="absolute right-2 top-2 p-2 bg-amber-500 hover:bg-amber-600 rounded-full text-white transition-colors disabled:opacity-50"
                         >
                             <Send size={20} />
                         </button>
                     </div>
                 </div>
             </div>
         )}

         {activeTab === 'users' && (
             <div className="max-w-4xl">
                 <h1 className="text-3xl font-bold mb-6 flex items-center gap-2"><Users className="text-amber-500"/> User Management</h1>
                 <p className="text-slate-400 mb-6">View and manage all registered users.</p>
                 
                 <div className="space-y-4">
                     {users.map(u => (
                         <div key={u.id} className={`bg-slate-800 p-4 rounded-xl border ${u.isBanned ? 'border-red-600 bg-red-900/10' : 'border-slate-700'} flex items-center justify-between`}>
                             <div className="flex items-center gap-4">
                                 <img src={u.avatarUrl} className="w-12 h-12 rounded-full bg-slate-900"/>
                                 <div>
                                     <div className="font-bold text-white flex items-center gap-2">
                                         {u.specialName}
                                         {u.isPro && <span className="bg-amber-500 text-black text-[10px] font-bold px-1 rounded">PRO</span>}
                                         {u.isBanned && <span className="bg-red-600 text-white text-[10px] font-bold px-1 rounded">BANNED</span>}
                                     </div>
                                     <div className="text-xs text-slate-400">YELO: {u.yelo} • Coins: {u.coins}</div>
                                 </div>
                             </div>
                             <div className="flex gap-2">
                                 {u.isBanned ? (
                                     <button 
                                         onClick={() => {
                                             if(confirm('Unban this user?')) {
                                                 setUsers(prev => prev.map(user => user.id === u.id ? { ...user, isBanned: false } : user));
                                             }
                                         }}
                                         className="px-3 py-1 rounded bg-green-600 text-white text-xs font-bold"
                                     >Unban</button>
                                 ) : (
                                     <button 
                                         onClick={() => {
                                             if(confirm('Ban this user?')) {
                                                 setUsers(prev => prev.map(user => user.id === u.id ? { ...user, isBanned: true } : user));
                                             }
                                         }}
                                         className="px-3 py-1 rounded bg-red-600 text-white text-xs font-bold"
                                     >Ban</button>
                                 )}
                             </div>
                         </div>
                     ))}
                 </div>
             </div>
         )}

         {activeTab === 'bots' && (
             <div className="max-w-4xl">
                 <h1 className="text-3xl font-bold mb-6 flex items-center gap-2"><Bot className="text-amber-500"/> Bot Configuration</h1>
                 
                 <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 mb-8 relative">
                     {editingId && (
                         <button onClick={() => { setEditingId(null); setNewBot({ name: '', title: 'GM', yelo: 2500, category: 'Elite' }); }} className="absolute top-4 right-4 text-xs text-slate-400 flex items-center gap-1 hover:text-white">
                             <RotateCcw size={12}/> Cancel Edit
                         </button>
                     )}
                     <h3 className="font-bold text-lg mb-4">{editingId ? 'Edit Bot' : 'Create New Bot'}</h3>
                     <form onSubmit={handleBotSubmit} className="grid grid-cols-2 gap-4">
                         <input type="text" placeholder="Bot Name (e.g. Magnus)" className="bg-slate-900 border border-slate-600 rounded p-3 text-white" value={newBot.name} onChange={e => setNewBot({...newBot, name: e.target.value})} required/>
                         <input type="text" placeholder="Title (GM, IM...)" className="bg-slate-900 border border-slate-600 rounded p-3 text-white" value={newBot.title} onChange={e => setNewBot({...newBot, title: e.target.value})} />
                         <input type="number" placeholder="YELO Rating" className="bg-slate-900 border border-slate-600 rounded p-3 text-white" value={newBot.yelo} onChange={e => setNewBot({...newBot, yelo: parseInt(e.target.value)})} required/>
                         <select className="bg-slate-900 border border-slate-600 rounded p-3 text-white" value={newBot.category} onChange={e => setNewBot({...newBot, category: e.target.value})}>
                            <option value="Level">Level</option>
                            <option value="Student">Student</option>
                            <option value="Teacher">Teacher</option>
                            <option value="Elite">Elite</option>
                         </select>
                         <button type="submit" className={`col-span-2 font-bold py-3 rounded text-white ${editingId ? 'bg-blue-600 hover:bg-blue-500' : 'bg-amber-600 hover:bg-amber-500'}`}>
                             {editingId ? 'Update Bot' : 'Create Bot'}
                         </button>
                     </form>
                 </div>

                 <div className="grid grid-cols-2 gap-4">
                     {bots.map(b => (
                         <div key={b.id} className="bg-slate-800 p-4 rounded-lg border border-slate-700 flex justify-between items-center group hover:border-amber-500 transition-colors">
                             <div>
                                 <div className="font-bold text-white">{b.title} {b.name}</div>
                                 <div className="text-xs text-slate-400">{b.category} • {b.yelo} YELO</div>
                             </div>
                             <div className="flex gap-2 opacity-50 group-hover:opacity-100 transition-opacity">
                                 <button onClick={() => handleEditBot(b)} className="text-blue-400 hover:bg-blue-900/20 p-2 rounded"><Edit2 size={18}/></button>
                                 <button onClick={() => handleDeleteBot(b.id)} className="text-red-500 hover:bg-red-900/20 p-2 rounded"><Trash2 size={18}/></button>
                             </div>
                         </div>
                     ))}
                 </div>
             </div>
         )}

         {activeTab === 'puzzles' && (
             <div className="max-w-4xl">
                 <h1 className="text-3xl font-bold mb-6 flex items-center gap-2"><Puzzle className="text-purple-500"/> Puzzle Database</h1>
                 
                 <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 mb-8 relative">
                     {editingId && (
                         <button onClick={() => { setEditingId(null); setNewPuzzle({ description: '', rating: 1000, fen: '', solution: '' }); }} className="absolute top-4 right-4 text-xs text-slate-400 flex items-center gap-1 hover:text-white">
                             <RotateCcw size={12}/> Cancel Edit
                         </button>
                     )}
                     <h3 className="font-bold text-lg mb-4">{editingId ? 'Edit Puzzle' : 'Add New Puzzle'}</h3>
                     <form onSubmit={handlePuzzleSubmit} className="space-y-4">
                         <div className="grid grid-cols-2 gap-4">
                            <input type="text" placeholder="Description (e.g. Mate in 2)" className="bg-slate-900 border border-slate-600 rounded p-3 text-white" value={newPuzzle.description} onChange={e => setNewPuzzle({...newPuzzle, description: e.target.value})} required/>
                            <input type="number" placeholder="Rating" className="bg-slate-900 border border-slate-600 rounded p-3 text-white" value={newPuzzle.rating} onChange={e => setNewPuzzle({...newPuzzle, rating: parseInt(e.target.value)})} required/>
                         </div>
                         <input type="text" placeholder="FEN String" className="w-full bg-slate-900 border border-slate-600 rounded p-3 text-white font-mono text-sm" value={newPuzzle.fen} onChange={e => setNewPuzzle({...newPuzzle, fen: e.target.value})} required/>
                         <input type="text" placeholder="Solution (UCI moves separated by comma, e.g. e2e4, e7e5)" className="w-full bg-slate-900 border border-slate-600 rounded p-3 text-white font-mono text-sm" value={newPuzzle.solution} onChange={e => setNewPuzzle({...newPuzzle, solution: e.target.value})} required/>
                         <button type="submit" className={`w-full font-bold py-3 rounded text-white ${editingId ? 'bg-blue-600 hover:bg-blue-500' : 'bg-purple-600 hover:bg-purple-500'}`}>
                             {editingId ? 'Update Puzzle' : 'Add Puzzle'}
                         </button>
                     </form>
                 </div>

                 <div className="space-y-2">
                     {puzzles.map(p => (
                         <div key={p.id} className="bg-slate-800 p-4 rounded-lg border border-slate-700 flex justify-between items-center group hover:border-purple-500 transition-colors">
                             <div>
                                 <div className="font-bold text-white">{p.description}</div>
                                 <div className="text-xs text-slate-400">Rating: {p.rating}</div>
                             </div>
                             <div className="flex gap-2 opacity-50 group-hover:opacity-100 transition-opacity">
                                 <button onClick={() => handleEditPuzzle(p)} className="text-blue-400 hover:bg-blue-900/20 p-2 rounded"><Edit2 size={18}/></button>
                                 <button onClick={() => { if(confirm('Delete puzzle?')) setPuzzles(prev => prev.filter(pz => pz.id !== p.id)); }} className="text-red-500 hover:bg-red-900/20 p-2 rounded"><Trash2 size={18}/></button>
                             </div>
                         </div>
                     ))}
                 </div>
             </div>
         )}

         {activeTab === 'learning' && (
             <div className="max-w-4xl">
                 <h1 className="text-3xl font-bold mb-6 flex items-center gap-2"><BookOpen className="text-green-500"/> Learning Content</h1>
                 
                 <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 mb-8 relative">
                     {editingId && (
                         <button onClick={() => { setEditingId(null); setNewLesson({ title: '', description: '', level: 'Beginner', duration: '', videoUrl: '', thumbnailUrl: '' }); }} className="absolute top-4 right-4 text-xs text-slate-400 flex items-center gap-1 hover:text-white">
                             <RotateCcw size={12}/> Cancel Edit
                         </button>
                     )}
                     <h3 className="font-bold text-lg mb-4">{editingId ? 'Edit Lesson' : 'Add Video Lesson'}</h3>
                     <form onSubmit={handleLessonSubmit} className="space-y-4">
                         <div className="grid grid-cols-2 gap-4">
                             <input type="text" placeholder="Lesson Title" className="bg-slate-900 border border-slate-600 rounded p-3 text-white" value={newLesson.title} onChange={e => setNewLesson({...newLesson, title: e.target.value})} required/>
                             <select className="bg-slate-900 border border-slate-600 rounded p-3 text-white" value={newLesson.level} onChange={e => setNewLesson({...newLesson, level: e.target.value})}>
                                 <option value="Beginner">Beginner</option>
                                 <option value="Intermediate">Intermediate</option>
                                 <option value="Advanced">Advanced</option>
                             </select>
                         </div>
                         <textarea placeholder="Description" className="w-full bg-slate-900 border border-slate-600 rounded p-3 text-white h-20" value={newLesson.description} onChange={e => setNewLesson({...newLesson, description: e.target.value})} required />
                         <div className="grid grid-cols-2 gap-4">
                             <input type="text" placeholder="Video URL / ID" className="bg-slate-900 border border-slate-600 rounded p-3 text-white" value={newLesson.videoUrl} onChange={e => setNewLesson({...newLesson, videoUrl: e.target.value})} />
                             <input type="text" placeholder="Duration (e.g. 10:00)" className="bg-slate-900 border border-slate-600 rounded p-3 text-white" value={newLesson.duration} onChange={e => setNewLesson({...newLesson, duration: e.target.value})} required/>
                         </div>
                         <button type="submit" className={`w-full font-bold py-3 rounded text-white ${editingId ? 'bg-blue-600 hover:bg-blue-500' : 'bg-green-600 hover:bg-green-500'}`}>
                             {editingId ? 'Update Lesson' : 'Add Lesson'}
                         </button>
                     </form>
                 </div>

                 <div className="grid grid-cols-2 gap-4">
                     {lessons.map(l => (
                         <div key={l.id} className="bg-slate-800 p-4 rounded-lg border border-slate-700 flex gap-4 group hover:border-green-500 transition-colors">
                             <img src={l.thumbnailUrl} className="w-24 h-16 object-cover rounded" alt=""/>
                             <div className="flex-1">
                                 <div className="font-bold text-white">{l.title}</div>
                                 <div className="text-xs text-slate-400">{l.level} • {l.duration}</div>
                             </div>
                             <div className="flex flex-col gap-2 opacity-50 group-hover:opacity-100 transition-opacity">
                                 <button onClick={() => handleEditLesson(l)} className="text-blue-400 hover:bg-blue-900/20 p-1 rounded"><Edit2 size={16}/></button>
                                 <button onClick={() => { if(confirm('Delete lesson?')) setLessons(prev => prev.filter(ls => ls.id !== l.id)); }} className="text-red-500 hover:bg-red-900/20 p-1 rounded"><Trash2 size={16}/></button>
                             </div>
                         </div>
                     ))}
                 </div>
             </div>
         )}
         {/* ... (Other tabs remain unchanged but accessible) ... */}
         {activeTab === 'broadcast' && (
            <div className="max-w-2xl">
               <h1 className="text-3xl font-bold mb-6 flex items-center gap-2"><Youtube className="text-red-600"/> Live Broadcast Control</h1>
               <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 mb-8">
                  <p className="text-slate-300 mb-4">Configure the live stream displayed in the 'Watch' section.</p>
                  
                  <div className="mb-4">
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Platform</label>
                      <div className="flex gap-2">
                          <button 
                            onClick={() => setPlatform('youtube')}
                            className={`flex items-center gap-2 px-4 py-2 rounded-lg border font-bold ${platform === 'youtube' ? 'bg-red-600 border-red-500 text-white' : 'bg-slate-900 border-slate-700 text-slate-400'}`}
                          >
                             <Youtube size={16}/> YouTube
                          </button>
                          <button 
                            onClick={() => setPlatform('twitch')}
                            className={`flex items-center gap-2 px-4 py-2 rounded-lg border font-bold ${platform === 'twitch' ? 'bg-purple-600 border-purple-500 text-white' : 'bg-slate-900 border-slate-700 text-slate-400'}`}
                          >
                             <Twitch size={16}/> Twitch
                          </button>
                          <button 
                            onClick={() => setPlatform('custom')}
                            className={`flex items-center gap-2 px-4 py-2 rounded-lg border font-bold ${platform === 'custom' ? 'bg-blue-600 border-blue-500 text-white' : 'bg-slate-900 border-slate-700 text-slate-400'}`}
                          >
                             <Link size={16}/> Custom URL
                          </button>
                      </div>
                  </div>

                  <label className="block text-xs font-bold text-slate-500 uppercase mb-2">
                     {platform === 'youtube' ? 'YouTube Video ID / URL' : platform === 'twitch' ? 'Twitch Channel URL / Name' : 'Embed URL'}
                  </label>
                  <div className="flex gap-4">
                     <input 
                        type="text" 
                        value={broadcastInput}
                        onChange={(e) => setBroadcastInput(e.target.value)}
                        className="flex-1 bg-slate-900 border border-slate-600 rounded-lg p-3 text-white font-mono"
                        placeholder={platform === 'youtube' ? 'Ex: dQw4w9WgXcQ' : platform === 'twitch' ? 'Ex: gmhikaru' : 'Ex: https://...'}
                     />
                     <button onClick={handleSaveBroadcast} className="bg-green-600 hover:bg-green-500 text-white px-6 rounded-lg font-bold flex items-center gap-2">
                        <Save size={18}/> Save
                     </button>
                  </div>
               </div>
               
               {/* Preview */}
               {liveStreamConfig.value && (
                  <>
                    <h3 className="text-xl font-bold mb-4">Current Preview</h3>
                    <div className="aspect-video bg-black rounded-xl overflow-hidden border border-slate-700">
                        {renderPreview()}
                    </div>
                  </>
               )}
            </div>
         )}
         {activeTab === 'news' && (
            <div className="max-w-4xl">
               <h1 className="text-3xl font-bold mb-6">News Management</h1>
               
               {/* Add News */}
               <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 mb-8">
                  <h3 className="font-bold text-lg mb-4 flex items-center gap-2"><Plus size={20}/> Publish New Article</h3>
                  <form onSubmit={handleAddNews} className="space-y-4">
                     <div className="grid grid-cols-2 gap-4">
                        <input 
                           type="text" 
                           placeholder="Article Title" 
                           className="bg-slate-900 border border-slate-600 rounded p-3 text-white"
                           value={newNews.title}
                           onChange={e => setNewNews({...newNews, title: e.target.value})}
                           required
                        />
                         <select 
                           className="bg-slate-900 border border-slate-600 rounded p-3 text-white"
                           value={newNews.category}
                           onChange={e => setNewNews({...newNews, category: e.target.value})}
                         >
                            <option value="Global">Global</option>
                            <option value="Tournament">Tournament</option>
                            <option value="Tips">Tips</option>
                         </select>
                     </div>
                     <textarea 
                        placeholder="Summary / Short Content" 
                        className="w-full bg-slate-900 border border-slate-600 rounded p-3 text-white h-24"
                        value={newNews.summary}
                        onChange={e => setNewNews({...newNews, summary: e.target.value})}
                        required
                     ></textarea>
                     <input 
                        type="text" 
                        placeholder="Image URL (Optional)" 
                        className="w-full bg-slate-900 border border-slate-600 rounded p-3 text-white"
                        value={newNews.imageUrl}
                        onChange={e => setNewNews({...newNews, imageUrl: e.target.value})}
                     />
                     <button type="submit" className="bg-blue-600 hover:bg-blue-500 text-white font-bold py-2 px-6 rounded">
                        Publish News
                     </button>
                  </form>
               </div>

               {/* News List */}
               <div className="space-y-4">
                  {newsItems.map(item => (
                     <div key={item.id} className="bg-slate-800 p-4 rounded-lg border border-slate-700 flex justify-between items-center">
                        <div className="flex gap-4">
                           <img src={item.imageUrl} className="w-16 h-16 rounded object-cover" alt="" />
                           <div>
                              <div className="font-bold text-white">{item.title}</div>
                              <div className="text-sm text-slate-400">{item.date} • {item.category}</div>
                           </div>
                        </div>
                        <button onClick={() => handleDeleteNews(item.id)} className="text-red-500 hover:bg-red-900/20 p-2 rounded">
                           <Trash2 size={20} />
                        </button>
                     </div>
                  ))}
               </div>
            </div>
         )}
      </main>
    </div>
  );
};
