
import React, { useState, useEffect, useMemo } from 'react';
import { 
  Menu, X, Home, Play, Puzzle, GraduationCap, Tv, Newspaper, 
  Users, ShoppingCart, Bot, Settings, LogOut,
  Bell, ChevronRight, Trophy, Clock, Check, Crown,
  CreditCard, Globe, Medal, User as UserIcon, Loader2, Video, MessageSquare, Heart, Shield, Info, AlertCircle, Search, Eye, Calendar, BrainCircuit, TrendingUp, Flag
} from 'lucide-react';
import { Page, User, GameMode, Language, BotProfile, TimeControl, GameConfig, Puzzle as PuzzleType, NewsItem, LiveStreamConfig, AppNotification, Tournament, MarketItem, Lesson, GameChallenge } from './types';
import { ChessBoard } from './components/ChessBoard';
import { ChessClock } from './components/ChessClock';
import { GameArena } from './components/GameArena';
import { ChatBot } from './components/ChatBot';
import { NewsFeed } from './components/NewsFeed';
import { Market } from './components/Market';
import { AdminPanel } from './components/AdminPanel';
import { UserProfile } from './components/UserProfile';
import { AnalysisBoard } from './components/AnalysisBoard';
import { Lobby } from './components/Lobby';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { Chess } from 'chess.js';

// --- DATA CONSTANTS ---

const TIME_CONTROLS: TimeControl[] = [
  { label: '1+0', initial: 60, increment: 0 },
  { label: '1+1', initial: 60, increment: 1 },
  { label: '2+1', initial: 120, increment: 1 },
  { label: '3+0', initial: 180, increment: 0 },
  { label: '3+1', initial: 180, increment: 1 },
  { label: '3+2', initial: 180, increment: 2 },
  { label: '5+0', initial: 300, increment: 0 },
  { label: '5+2', initial: 300, increment: 2 },
  { label: '5+3', initial: 300, increment: 3 },
  { label: '10+0', initial: 600, increment: 0 },
  { label: '10+10', initial: 600, increment: 10 },
  { label: '15+10', initial: 900, increment: 10 },
  { label: '30+0', initial: 1800, increment: 0 },
  { label: '30+15', initial: 1800, increment: 15 },
  { label: '45+10', initial: 2700, increment: 10 },
];

const INITIAL_NEWS: NewsItem[] = [
  {
    id: '1',
    title: 'World Championship 2024: Ding vs Gukesh',
    summary: 'The stage is set for the ultimate showdown in Singapore. Predictions favor the challenger.',
    category: 'Tournament',
    imageUrl: 'https://picsum.photos/400/200?random=1',
    date: 'Today'
  },
  {
    id: '2',
    title: 'New Yuksalish Grandmaster Series',
    summary: 'Join the new weekly tournament with a prize pool of 5000 Yuksa Coins.',
    category: 'Global',
    imageUrl: 'https://picsum.photos/400/200?random=2',
    date: 'Yesterday'
  },
  {
    id: '3',
    title: 'Mastering the Sicilian Defense',
    summary: 'IM Alisher shares his top secrets for crushing white in the open Sicilian.',
    category: 'Tips',
    imageUrl: 'https://picsum.photos/400/200?random=3',
    date: '2 days ago'
  }
];

const INITIAL_MARKET_ITEMS: MarketItem[] = [
  { id: '1', name: 'Golden Kingdom', type: 'Piece Set', price: 500, imageUrl: 'https://picsum.photos/200/200?random=10', owned: false },
  { id: '2', name: 'Neon Nights', type: 'Board', price: 300, imageUrl: 'https://picsum.photos/200/200?random=11', owned: true },
  { id: '3', name: 'Grandmaster Frame', type: 'Frame', price: 1000, imageUrl: 'https://picsum.photos/200/200?random=12', owned: false },
  { id: '4', name: 'Cyberpunk', type: 'Board', price: 450, imageUrl: 'https://picsum.photos/200/200?random=13', owned: false },
];

const INITIAL_BOTS: BotProfile[] = [
  // Levels
  { id: 'b1', name: 'Boshlang\'ich', title: '', yelo: 400, category: 'Level' },
  { id: 'b2', name: 'Havaskor', title: '', yelo: 1600, category: 'Level' },
  { id: 'b3', name: 'Tajribali', title: '', yelo: 1800, category: 'Level' },
  { id: 'b4', name: 'Mutaxassis', title: '', yelo: 2000, category: 'Level' },
  { id: 'b5', name: 'Master', title: '', yelo: 2100, category: 'Level' },
  { id: 'b6', name: 'Candidate Master', title: 'CM', yelo: 2200, category: 'Level' },
  { id: 'b7', name: 'FIDE Master', title: 'FM', yelo: 2300, category: 'Level' },
  { id: 'b8', name: 'International Master', title: 'IM', yelo: 2400, category: 'Level' },
  { id: 'b9', name: 'Grandmaster', title: 'GM', yelo: 2500, category: 'Level' },
  { id: 'b10', name: 'Yuksalish GM', title: 'YGM', yelo: 2600, category: 'Level' },
  { id: 'b11', name: 'Elita GM', title: 'EGM', yelo: 2700, category: 'Level' },
  { id: 'b12', name: 'Super GM', title: 'SGM', yelo: 2800, category: 'Level' },
  { id: 'b13', name: 'Super Yuksalish GM', title: 'SYGM', yelo: 2900, category: 'Level' },
  { id: 'b14', name: 'Yuksalish Masteri', title: 'YM', yelo: 3000, category: 'Level' },
  
  // Students
  { id: 's1', name: 'Muhammadsodiq Mashrabboyev', title: 'CM', yelo: 2200, category: 'Student' },
  { id: 's2', name: 'Abdumo\'min Ibrohimov', title: 'CM', yelo: 2200, category: 'Student' },
  
  // Teachers
  { id: 't1', name: 'Eldorbek Jo\'rayev', title: 'CM', yelo: 2200, category: 'Teacher' },
  { id: 't2', name: 'Abdumannon Burxonov', title: 'CM', yelo: 2200, category: 'Teacher' },
  { id: 't3', name: 'Murodjon Ustoz', title: '', yelo: 1200, category: 'Teacher' },
  { id: 't4', name: 'Javohirbek Tursunov', title: '', yelo: 1200, category: 'Teacher' },
  { id: 't5', name: 'Islombek Karimberdiyev', title: '', yelo: 1000, category: 'Teacher' },
  { id: 't6', name: 'Jaloliddin Inobuddinov', title: '', yelo: 1000, category: 'Teacher' },
  { id: 't7', name: 'Xusnidin Inobuddinov', title: '', yelo: 1000, category: 'Teacher' },
  { id: 't8', name: 'O\'rolbek Gulmanov', title: '', yelo: 1000, category: 'Teacher' },
  { id: 't9', name: 'Diyorbek Ustoz', title: '', yelo: 1000, category: 'Teacher' },
  { id: 't10', name: 'Sodiqjon Ustoz', title: '', yelo: 1000, category: 'Teacher' },
  { id: 't11', name: 'Sodiqbek Husanov', title: '', yelo: 1000, category: 'Teacher' },
  { id: 't12', name: 'Azizbek Tojiboyev', title: '', yelo: 2000, category: 'Teacher' },
  { id: 't13', name: 'Muhammadrizo Ustoz', title: '', yelo: 1000, category: 'Teacher' },
  { id: 't14', name: 'Jaxongir Ustoz', title: '', yelo: 1000, category: 'Teacher' },
  { id: 't15', name: 'Asliddin Ustoz', title: '', yelo: 1000, category: 'Teacher' },

  // Elite
  { id: 'e1', name: 'Muhammadali Eshonqulov', title: 'YM', yelo: 3000, category: 'Elite' },
];

const INITIAL_PUZZLES: PuzzleType[] = [
  { id: '1', rating: 800, description: "Mate in 1", fen: "4k3/8/4K3/8/8/8/8/5R2 w - - 0 1", solution: ["f1f8"] },
  { id: '2', rating: 1200, description: "Back rank mate", fen: "6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1", solution: ["e1e8"] },
  { id: '3', rating: 1500, description: "Queen Sacrifice", fen: "r1b2rk1/pp1p1ppp/2n1p3/q7/2P1n3/2N1BN2/PP2PPPP/R2QKB1R w KQ - 4 9", solution: ["d1d3", "e4c3", "d3c3"] }
];

const INITIAL_LESSONS: Lesson[] = [
    { id: '1', title: 'The Center', description: 'Mastering control of the center squares.', level: 'Beginner', duration: '12:30', thumbnailUrl: 'https://picsum.photos/300/200?random=20' },
    { id: '2', title: 'Pin Tactics', description: 'How to use pins to win material.', level: 'Intermediate', duration: '08:45', thumbnailUrl: 'https://picsum.photos/300/200?random=21' },
    { id: '3', title: 'King Safety', description: 'Keeping your king safe in the middlegame.', level: 'Beginner', duration: '15:00', thumbnailUrl: 'https://picsum.photos/300/200?random=22' },
];

const INITIAL_TOURNAMENTS: Tournament[] = [
    { id: 't1', name: 'Weekly Blitz Arena', date: 'Saturday 18:00', timeControl: '3+2', prizePool: '1000 Coins', status: 'Upcoming', registeredPlayers: 142, maxPlayers: 500 },
    { id: 't2', name: 'Beginners Rapid', date: 'Sunday 14:00', timeControl: '10+0', prizePool: '500 Coins', status: 'Upcoming', registeredPlayers: 56, maxPlayers: 200 },
];

// Mock Data for Social Community
const COMMUNITY_USERS: User[] = [
    {
        id: 'c1', firstName: 'Jasur', lastName: 'Aliyev', specialName: 'ChessKing99', loginId: 'jasur99', password: 'password', email: 'j@test.com',
        yelo: 1450, gamesPlayed: 320, winRate: 52, isPro: true, coins: 500,
        avatarUrl: 'https://ui-avatars.com/api/?name=Jasur+Aliyev&background=0D8ABC&color=fff',
        bio: "I love attacking chess! King's Gambit is my favorite.",
        achievements: ["Blitz Master", "Early Bird"],
        joinDate: "Jan 2024",
        accuracy: 75.4,
        friends: []
    },
    {
        id: 'c2', firstName: 'Malika', lastName: 'Tursunova', specialName: 'QueenM', loginId: 'malika_t', password: 'password', email: 'm@test.com',
        yelo: 1820, gamesPlayed: 1200, winRate: 65, isPro: false, coins: 120,
        avatarUrl: 'https://ui-avatars.com/api/?name=Malika+T&background=E11D48&color=fff',
        bio: "Aspiring Master. Teaching chess to kids on weekends.",
        achievements: ["Tactician", "Puzzle Solver 1000"],
        joinDate: "Dec 2023",
        accuracy: 82.1,
        friends: []
    },
    {
        id: 'c3', firstName: 'Bekzod', lastName: 'Rustamov', specialName: 'IronDefense', loginId: 'bekzod_r', password: 'password', email: 'b@test.com',
        yelo: 1600, gamesPlayed: 550, winRate: 48, isPro: true, coins: 300,
        avatarUrl: 'https://ui-avatars.com/api/?name=Bekzod+R&background=059669&color=fff',
        bio: "Solid player. I never resign!",
        achievements: ["Marathon Player", "Supporter"],
        joinDate: "Feb 2024",
        accuracy: 68.9,
        friends: []
    }
];

const INITIAL_CHALLENGES: GameChallenge[] = [
    { 
        id: 'g1', 
        creator: COMMUNITY_USERS[0], 
        timeControl: { label: '3+0', initial: 180, increment: 0 }, 
        color: 'random', 
        isRated: true, 
        mode: GameMode.BLITZ, 
        status: 'open' 
    },
    { 
        id: 'g2', 
        creator: COMMUNITY_USERS[1], 
        timeControl: { label: '10+0', initial: 600, increment: 0 }, 
        color: 'white', 
        isRated: true, 
        mode: GameMode.RAPID, 
        status: 'open' 
    },
    { 
        id: 'g3', 
        creator: { ...COMMUNITY_USERS[2], yelo: 1650 }, 
        timeControl: { label: '1+0', initial: 60, increment: 0 }, 
        color: 'black', 
        isRated: false, 
        mode: GameMode.BULLET, 
        status: 'open' 
    }
];

// --- GENERATING TOP 1000 PLAYERS (Data as of 01.12.2025 Projection) ---
const generateTop1000 = (): User[] => {
    const realElites: Partial<User>[] = [
        { specialName: 'Magnus Carlsen', yelo: 2835, firstName: 'Magnus', lastName: 'Carlsen' },
        { specialName: 'Hikaru Nakamura', yelo: 2802, firstName: 'Hikaru', lastName: 'Nakamura' },
        { specialName: 'Gukesh D', yelo: 2800, firstName: 'Gukesh', lastName: 'Dommaraju' },
        { specialName: 'Fabiano Caruana', yelo: 2798, firstName: 'Fabiano', lastName: 'Caruana' },
        { specialName: 'Arjun Erigaisi', yelo: 2795, firstName: 'Arjun', lastName: 'Erigaisi' },
        { specialName: 'Nodirbek Abdusattorov', yelo: 2785, firstName: 'Nodirbek', lastName: 'Abdusattorov' },
        { specialName: 'Alireza Firouzja', yelo: 2775, firstName: 'Alireza', lastName: 'Firouzja' },
        { specialName: 'Wei Yi', yelo: 2770, firstName: 'Yi', lastName: 'Wei' },
        { specialName: 'Ian Nepomniachtchi', yelo: 2768, firstName: 'Ian', lastName: 'Nepomniachtchi' },
        { specialName: 'Wesley So', yelo: 2760, firstName: 'Wesley', lastName: 'So' },
        { specialName: 'Praggnanandhaa R', yelo: 2755, firstName: 'R', lastName: 'Praggnanandhaa' },
        { specialName: 'Anish Giri', yelo: 2750, firstName: 'Anish', lastName: 'Giri' },
        { specialName: 'Ding Liren', yelo: 2745, firstName: 'Liren', lastName: 'Ding' },
        { specialName: 'Javokhir Sindarov', yelo: 2730, firstName: 'Javokhir', lastName: 'Sindarov' }, // Uzbek rising star
        { specialName: 'Nodirbek Yakubboev', yelo: 2715, firstName: 'Nodirbek', lastName: 'Yakubboev' }, // Uzbek rising star
        { specialName: 'Levon Aronian', yelo: 2712, firstName: 'Levon', lastName: 'Aronian' },
        { specialName: 'Viswanathan Anand', yelo: 2710, firstName: 'Viswanathan', lastName: 'Anand' },
        { specialName: 'Maxime Vachier-Lagrave', yelo: 2708, firstName: 'Maxime', lastName: 'Vachier-Lagrave' },
        { specialName: 'Jan-Krzysztof Duda', yelo: 2705, firstName: 'Jan', lastName: 'Duda' },
        { specialName: 'Shakhriyar Mamedyarov', yelo: 2700, firstName: 'Shakhriyar', lastName: 'Mamedyarov' },
    ];

    const allPlayers: User[] = [];

    // Add elites
    realElites.forEach((p, i) => {
        allPlayers.push({
            id: `top_${i + 1}`,
            firstName: p.firstName || '',
            lastName: p.lastName || '',
            specialName: p.specialName || '',
            loginId: `gm_${p.specialName?.split(' ')[0].toLowerCase()}`,
            email: 'fide@chess.com',
            yelo: p.yelo || 2700,
            gamesPlayed: 5000 + Math.floor(Math.random() * 2000),
            winRate: 60 + Math.floor(Math.random() * 15),
            isPro: true,
            coins: 99999,
            avatarUrl: `https://ui-avatars.com/api/?name=${p.specialName}&background=random&color=fff`,
            achievements: ['Grandmaster', 'Top 100'],
            joinDate: '2020',
            accuracy: 90 + Math.random() * 8,
            password: 'password'
        });
    });

    // Fill the rest up to 1000
    for (let i = realElites.length; i < 1000; i++) {
        const rating = 2699 - Math.floor((i / 1000) * 400); // Decaying rating from 2699 down to ~2300
        allPlayers.push({
            id: `top_${i + 1}`,
            firstName: 'Grandmaster',
            lastName: `${i + 1}`,
            specialName: `Grandmaster Rank #${i + 1}`,
            loginId: `gm_${i}`,
            email: 'gm@fide.com',
            yelo: rating,
            gamesPlayed: 2000 + Math.floor(Math.random() * 1000),
            winRate: 50 + Math.floor(Math.random() * 10),
            isPro: true,
            coins: 1000,
            avatarUrl: `https://ui-avatars.com/api/?name=GM+${i}&background=1e293b&color=cbd5e1`,
            achievements: ['FIDE Titled'],
            joinDate: '2021',
            accuracy: 85 + Math.random() * 10,
            password: 'password'
        });
    }

    return allPlayers;
};

const TOP_1000_PLAYERS = generateTop1000();

const TRANSLATIONS = {
  uz: {
    home: "Bosh sahifa",
    play: "O'yin",
    puzzles: "Jumboqlar",
    learning: "O'rganish",
    watch: "Kuzatish",
    news: "Yangiliklar",
    social: "Ijtimoiy",
    market: "Yuksalish Market",
    ai: "Chatbot AI",
    settings: "Sozlamalar",
    analysis: "Tahlil",
    login: "Kirish",
    register: "Ro'yxatdan o'tish",
    proBanner: "PRO bo'l va YUKSAL!",
    chessClock: "Shaxmat Soati",
    online: "Online O'yin",
    vsBot: "Bot bilan",
    logout: "Chiqish",
    coins: "Yuksa Coin",
    startGame: "O'yinni Boshlash",
    findingOpponent: "Raqib qidirilmoqda...",
    cancel: "Bekor qilish",
    white: "Oq",
    black: "Qora",
    random: "Tasodifiy",
    clubs: "Klublar",
    friends: "Do'stlar",
    forum: "Forum",
    lessons: "Darslar",
    videos: "Videolar"
  },
  en: {
    home: "Home",
    play: "Play",
    puzzles: "Puzzles",
    learning: "Learning",
    watch: "Watch",
    news: "News",
    social: "Social",
    market: "Market",
    ai: "AI Coach",
    settings: "Settings",
    analysis: "Analysis",
    login: "Login",
    register: "Register",
    proBanner: "Go PRO and RISE!",
    chessClock: "Chess Clock",
    online: "Play Online",
    vsBot: "Vs Computer",
    logout: "Logout",
    coins: "Yuksa Coins",
    startGame: "Start Game",
    findingOpponent: "Finding Opponent...",
    cancel: "Cancel",
    white: "White",
    black: "Black",
    random: "Random",
    clubs: "Clubs",
    friends: "Friends",
    forum: "Forum",
    lessons: "Lessons",
    videos: "Videos"
  },
  ru: {
    home: "Главная",
    play: "Играть",
    puzzles: "Задачи",
    learning: "Обучение",
    watch: "Смотреть",
    news: "Новости",
    social: "Сообщество",
    market: "Маркет",
    ai: "ИИ Тренер",
    settings: "Настройки",
    analysis: "Анализ",
    login: "Вход",
    register: "Регистрация",
    proBanner: "Стань PRO!",
    chessClock: "Шахматные часы",
    online: "Онлайн",
    vsBot: "Против бота",
    logout: "Выйти",
    coins: "Yuksa Монеты",
    startGame: "Начать игру",
    findingOpponent: "Поиск соперника...",
    cancel: "Отмена",
    white: "Белые",
    black: "Черные",
    random: "Случайно",
    clubs: "Клубы",
    friends: "Друзья",
    forum: "Форум",
    lessons: "Уроки",
    videos: "Видео"
  }
};

const SUBSCRIPTION_TIERS = [
  { name: 'Free', price: '0 UZS', color: 'bg-slate-700' },
  { name: 'Oltin (Gold)', price: '15,000 UZS', color: 'bg-yellow-500' },
  { name: 'Kumush (Silver)', price: '10,000 UZS', color: 'bg-slate-400' },
  { name: 'Olmos (Diamond)', price: '25,000 UZS', color: 'bg-blue-400' },
  { name: 'Platina', price: '40,000 UZS', color: 'bg-teal-400' },
  { name: 'Yuksalish Premium', price: '75,000 UZS', color: 'bg-purple-600' },
  { name: 'Yuksalish Team Pro', price: '100,000 UZS', color: 'bg-amber-600' },
];

const LanguageSwitcher: React.FC<{ current: Language; setLang: (l: Language) => void }> = ({ current, setLang }) => (
  <div className="flex bg-slate-800 rounded-lg p-1 border border-slate-700">
    {(['uz', 'en', 'ru'] as Language[]).map((l) => (
      <button
        key={l}
        onClick={() => setLang(l)}
        className={`px-3 py-1 rounded-md text-xs font-bold transition-colors uppercase ${
          current === l ? 'bg-amber-500 text-slate-900' : 'text-slate-400 hover:text-white'
        }`}
      >
        {l}
      </button>
    ))}
  </div>
);

const SidebarItem: React.FC<{
  page: Page;
  label: string;
  icon: React.ReactNode;
  active: boolean;
  onClick: () => void;
  isOpen: boolean;
}> = ({ label, icon, active, onClick, isOpen }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center gap-4 p-3 rounded-xl transition-all duration-200 group ${
      active 
        ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-lg shadow-amber-900/20' 
        : 'text-slate-400 hover:bg-slate-800 hover:text-white'
    }`}
    title={!isOpen ? label : ''}
  >
    <div className={`transition-transform duration-200 ${active ? 'scale-110' : 'group-hover:scale-110'}`}>
      {icon}
    </div>
    <span className={`font-medium whitespace-nowrap transition-all duration-300 ${isOpen ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-4 hidden'}`}>
      {label}
    </span>
    {active && isOpen && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-white animate-pulse"></div>}
  </button>
);

const ProModal: React.FC<{ onClose: () => void }> = ({ onClose }) => (
  <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
    <div className="bg-slate-900 border border-slate-700 w-full max-w-4xl rounded-2xl overflow-hidden relative shadow-2xl flex flex-col md:flex-row max-h-[90vh] overflow-y-auto">
      <button onClick={onClose} className="absolute top-4 right-4 z-10 text-slate-400 hover:text-white bg-black/20 rounded-full p-1">
        <X size={24} />
      </button>
      
      <div className="md:w-1/3 bg-gradient-to-br from-amber-600 to-amber-800 p-8 text-white flex flex-col justify-between">
        <div>
          <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mb-6 backdrop-blur">
            <Crown size={32} className="text-white" />
          </div>
          <h2 className="text-3xl font-bold mb-4">Yuksalish PRO</h2>
          <p className="text-amber-100 mb-8">Unlock your full potential with advanced analytics, unlimited puzzles, and exclusive lessons.</p>
          <ul className="space-y-3">
            <li className="flex items-center gap-2"><Check size={16}/> Unlimited Game Analysis</li>
            <li className="flex items-center gap-2"><Check size={16}/> No Ads</li>
            <li className="flex items-center gap-2"><Check size={16}/> Access to GM Lessons</li>
            <li className="flex items-center gap-2"><Check size={16}/> Profile Badge</li>
          </ul>
        </div>
        <div className="mt-8 text-xs text-amber-200">
          *Cancel anytime. Terms apply.
        </div>
      </div>

      <div className="md:w-2/3 p-8 bg-slate-900">
         <h3 className="text-xl font-bold text-white mb-6">Choose your plan</h3>
         <div className="grid gap-4">
            {SUBSCRIPTION_TIERS.map(tier => (
              <div key={tier.name} className={`p-4 rounded-xl border flex justify-between items-center cursor-pointer hover:border-amber-500 transition-all group ${tier.name === 'Yuksalish Premium' ? 'border-amber-500 bg-amber-900/10' : 'border-slate-700 bg-slate-800'}`}>
                 <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${tier.color} text-slate-900 shadow-lg`}>
                       <Crown size={18} fill="currentColor" />
                    </div>
                    <div>
                       <div className="font-bold text-white group-hover:text-amber-500 transition-colors">{tier.name}</div>
                       <div className="text-xs text-slate-400">Monthly subscription</div>
                    </div>
                 </div>
                 <div className="text-right">
                    <div className="font-bold text-white">{tier.price}</div>
                    <div className="text-xs text-slate-500">/mo</div>
                 </div>
              </div>
            ))}
         </div>
         <button className="w-full mt-8 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-amber-900/40 transition-all active:scale-95">
           Continue to Payment
         </button>
      </div>
    </div>
  </div>
);

const AuthModal: React.FC<{ onClose: () => void; onLogin: (user: User) => void; lang: Language; t: any; allUsers: User[] }> = ({ onClose, onLogin, lang, t, allUsers }) => {
  const [isRegister, setIsRegister] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
      firstName: '', lastName: '', specialName: '', loginId: '', password: '', email: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (isRegister) {
        // Validation check
        if (allUsers.find(u => u.loginId === formData.loginId)) {
            setError('Login ID already taken.');
            return;
        }
        if (allUsers.find(u => u.email === formData.email)) {
            setError('Email already registered.');
            return;
        }

        onLogin({
          id: 'u' + Date.now().toString(),
          firstName: formData.firstName || 'User',
          lastName: formData.lastName || 'Name',
          specialName: formData.specialName || 'Guest',
          loginId: formData.loginId,
          password: formData.password,
          email: formData.email,
          yelo: 1200, // Starting YELO
          gamesPlayed: 0,
          winRate: 0,
          isPro: false,
          coins: 100,
          avatarUrl: `https://ui-avatars.com/api/?name=${formData.specialName || 'User'}&background=F59E0B&color=fff`,
          bio: '',
          achievements: ['Newcomer'],
          joinDate: new Date().toLocaleDateString(),
          accuracy: 0,
          friends: []
        });
    } else {
        // Login Logic
        const foundUser = allUsers.find(u => u.loginId === formData.loginId && u.password === formData.password);
        if (foundUser) {
            onLogin(foundUser);
        } else {
            setError('Invalid Login ID or Password');
        }
    }
  };

  const handleGoogleLogin = () => {
      // Simulation of Google OAuth Flow with realistic profile creation
      const googleId = 'google_' + Date.now();
      onLogin({
          id: googleId,
          firstName: 'Google',
          lastName: 'User',
          specialName: `Player${Math.floor(Math.random() * 1000)}`,
          loginId: googleId,
          password: 'google_oauth_token',
          email: 'user@gmail.com',
          yelo: 1200,
          gamesPlayed: 0,
          winRate: 0,
          isPro: false,
          coins: 200, // Bonus for social login
          avatarUrl: 'https://ui-avatars.com/api/?name=Google+User&background=DB4437&color=fff',
          bio: 'Joined via Google',
          achievements: ['Social Connector'],
          joinDate: new Date().toLocaleDateString(),
          accuracy: 0,
          friends: []
      });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      setFormData({...formData, [e.target.name]: e.target.value});
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700 w-full max-w-md rounded-2xl p-8 relative shadow-2xl">
        <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-white">
          <X size={24} />
        </button>
        <h2 className="text-3xl font-bold text-white mb-2 text-center">YUKSALISH <span className="text-amber-500">Chess</span></h2>
        
        {/* Google Sign In */}
        <div className="mt-6 mb-4">
            <button onClick={handleGoogleLogin} className="w-full bg-white text-slate-900 font-bold py-3 rounded-lg flex items-center justify-center gap-3 hover:bg-slate-100 transition-colors">
                <svg viewBox="0 0 24 24" className="w-5 h-5" xmlns="http://www.w3.org/2000/svg"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.26..81-.58z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/><path d="M1 1h22v22H1z" fill="none"/></svg>
                Sign in with Google
            </button>
            <div className="relative my-4 text-center">
                <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-700"></div></div>
                <span className="relative bg-slate-900 px-4 text-sm text-slate-500">OR</span>
            </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegister && (
            <>
              <div className="grid grid-cols-2 gap-4">
                <input name="firstName" onChange={handleChange} type="text" placeholder="Ism (First Name)" className="bg-slate-800 border border-slate-700 rounded-lg p-3 text-white focus:border-amber-500 outline-none" required />
                <input name="lastName" onChange={handleChange} type="text" placeholder="Familiya (Last Name)" className="bg-slate-800 border border-slate-700 rounded-lg p-3 text-white focus:border-amber-500 outline-none" required />
              </div>
              <input name="specialName" onChange={handleChange} type="text" placeholder="Maxsus Nom (Username)" className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-white focus:border-amber-500 outline-none" required />
              <input name="email" onChange={handleChange} type="email" placeholder="Email" className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-white focus:border-amber-500 outline-none" required />
            </>
          )}
          <input name="loginId" onChange={handleChange} type="text" placeholder="Login ID" className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-white focus:border-amber-500 outline-none" required />
          <input name="password" onChange={handleChange} type="password" placeholder="Parol (Password)" className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-white focus:border-amber-500 outline-none" required />
          
          {error && <p className="text-red-500 text-sm text-center font-bold">{error}</p>}

          <button type="submit" className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-bold py-3 rounded-lg transition-all shadow-lg shadow-amber-900/50">
            {isRegister ? t.register : t.login}
          </button>
        </form>
        <p className="text-slate-500 text-center mt-6 text-sm">
          {isRegister ? "Already have an account?" : "New to Yuksalish?"} 
          <button onClick={() => setIsRegister(!isRegister)} className="text-amber-500 ml-1 hover:underline font-bold">
            {isRegister ? t.login : t.register}
          </button>
        </p>
      </div>
    </div>
  );
};

// --- NOTIFICATION BANNER ---
const NotificationBanner: React.FC<{ notification: AppNotification | null; onClose: () => void }> = ({ notification, onClose }) => {
    if (!notification || !notification.visible) return null;
    
    const colors = {
        info: 'bg-blue-600',
        success: 'bg-green-600',
        warning: 'bg-amber-600',
        error: 'bg-red-600'
    };

    return (
        <div className={`fixed top-4 left-1/2 transform -translate-x-1/2 z-[60] px-6 py-3 rounded-full shadow-2xl flex items-center gap-3 text-white ${colors[notification.type]} animate-bounce-in`}>
             {notification.type === 'warning' && <AlertCircle size={20}/>}
             {notification.type === 'success' && <Check size={20}/>}
             {notification.type === 'info' && <Info size={20}/>}
             <span className="font-bold">{notification.message}</span>
             <button onClick={onClose} className="bg-white/20 rounded-full p-1 hover:bg-white/40"><X size={14}/></button>
        </div>
    );
};

// --- MAIN APP ---

export const App: React.FC = () => {
  const [lang, setLang] = useState<Language>('uz');
  const [currentPage, setCurrentPage] = useState<Page>(Page.HOME);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  
  // -- AUTH STATE with Persistence --
  const [user, setUser] = useState<User | null>(() => {
      try {
          const savedUser = localStorage.getItem('yuksalish_active_user');
          return savedUser ? JSON.parse(savedUser) : null;
      } catch(e) { return null; }
  });

  const [showAuth, setShowAuth] = useState(false);
  const [showProModal, setShowProModal] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [viewingProfile, setViewingProfile] = useState<User | null>(null);

  // Sync active user to localstorage
  useEffect(() => {
      if (user) localStorage.setItem('yuksalish_active_user', JSON.stringify(user));
      else localStorage.removeItem('yuksalish_active_user');
  }, [user]);

  const [newsItems, setNewsItems] = useState<NewsItem[]>(() => {
    try {
      const saved = localStorage.getItem('yuksalish_news');
      return saved ? JSON.parse(saved) : INITIAL_NEWS;
    } catch (e) {
      return INITIAL_NEWS;
    }
  });
  
  const [liveStreamConfig, setLiveStreamConfig] = useState<LiveStreamConfig>(() => {
    try {
        const saved = localStorage.getItem('yuksalish_stream_config');
        return saved ? JSON.parse(saved) : { platform: 'youtube', value: '' };
    } catch(e) {
        return { platform: 'youtube', value: '' };
    }
  });

  const [tournaments, setTournaments] = useState<Tournament[]>(() => {
      try {
          const saved = localStorage.getItem('yuksalish_tournaments');
          return saved ? JSON.parse(saved) : INITIAL_TOURNAMENTS;
      } catch (e) {
          return INITIAL_TOURNAMENTS;
      }
  });

  const [users, setUsers] = useState<User[]>(() => {
      try {
          const saved = localStorage.getItem('yuksalish_users');
          return saved ? JSON.parse(saved) : COMMUNITY_USERS;
      } catch (e) {
          return COMMUNITY_USERS;
      }
  });

  const [marketItems, setMarketItems] = useState<MarketItem[]>(() => {
      try {
          const saved = localStorage.getItem('yuksalish_market');
          return saved ? JSON.parse(saved) : INITIAL_MARKET_ITEMS;
      } catch (e) {
          return INITIAL_MARKET_ITEMS;
      }
  });

  const [bots, setBots] = useState<BotProfile[]>(() => {
      try {
          const saved = localStorage.getItem('yuksalish_bots');
          return saved ? JSON.parse(saved) : INITIAL_BOTS;
      } catch (e) {
          return INITIAL_BOTS;
      }
  });

  const [puzzles, setPuzzles] = useState<PuzzleType[]>(() => {
      try {
          const saved = localStorage.getItem('yuksalish_puzzles');
          return saved ? JSON.parse(saved) : INITIAL_PUZZLES;
      } catch (e) {
          return INITIAL_PUZZLES;
      }
  });

  const [lessons, setLessons] = useState<Lesson[]>(() => {
      try {
          const saved = localStorage.getItem('yuksalish_lessons');
          return saved ? JSON.parse(saved) : INITIAL_LESSONS;
      } catch (e) {
          return INITIAL_LESSONS;
      }
  });

  // Top 1000 State
  const [socialTab, setSocialTab] = useState<'community' | 'top1000'>('community');
  const [socialSearch, setSocialSearch] = useState('');

  // Lobby State
  const [lobbyGames, setLobbyGames] = useState<GameChallenge[]>(INITIAL_CHALLENGES);
  const [waitingForOpponent, setWaitingForOpponent] = useState<boolean>(false);
  const [createdGameId, setCreatedGameId] = useState<string | null>(null);

  const [notification, setNotification] = useState<AppNotification | null>(null);

  const triggerNotification = (message: string, type: 'info' | 'success' | 'warning' | 'error' = 'info') => {
      setNotification({
          id: Date.now().toString(),
          message,
          type,
          visible: true
      });
      setTimeout(() => {
          setNotification(prev => prev ? { ...prev, visible: false } : null);
      }, 5000);
  };

  useEffect(() => { localStorage.setItem('yuksalish_news', JSON.stringify(newsItems)); }, [newsItems]);
  useEffect(() => { localStorage.setItem('yuksalish_stream_config', JSON.stringify(liveStreamConfig)); }, [liveStreamConfig]);
  useEffect(() => { localStorage.setItem('yuksalish_tournaments', JSON.stringify(tournaments)); }, [tournaments]);
  useEffect(() => { localStorage.setItem('yuksalish_users', JSON.stringify(users)); }, [users]);
  useEffect(() => { localStorage.setItem('yuksalish_market', JSON.stringify(marketItems)); }, [marketItems]);
  useEffect(() => { localStorage.setItem('yuksalish_bots', JSON.stringify(bots)); }, [bots]);
  useEffect(() => { localStorage.setItem('yuksalish_puzzles', JSON.stringify(puzzles)); }, [puzzles]);
  useEffect(() => { localStorage.setItem('yuksalish_lessons', JSON.stringify(lessons)); }, [lessons]);

  const [selectedBot, setSelectedBot] = useState<BotProfile | null>(null);
  const [gameSetup, setGameSetup] = useState<{ active: boolean; config: GameConfig | null }>({ active: false, config: null });
  const [findingMatch, setFindingMatch] = useState(false);
  const [setupColor, setSetupColor] = useState<'white' | 'black' | 'random'>('random');
  const [setupTime, setSetupTime] = useState<TimeControl>(TIME_CONTROLS[3]);
  const [gameTab, setGameTab] = useState<'match' | 'tournaments'>('match');
  const [activePuzzle, setActivePuzzle] = useState<PuzzleType | null>(null);

  const t = TRANSLATIONS[lang];

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 1024) setIsSidebarOpen(false);
      else setIsSidebarOpen(true);
    };
    window.addEventListener('resize', handleResize);
    handleResize();
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const navItems = [
    { page: Page.HOME, label: t.home, icon: <Home size={20} /> },
    { page: Page.GAME, label: t.play, icon: <Play size={20} /> },
    { page: Page.PUZZLES, label: t.puzzles, icon: <Puzzle size={20} /> },
    { page: Page.ANALYSIS, label: t.analysis, icon: <BrainCircuit size={20} /> },
    { page: Page.LEARNING, label: t.learning, icon: <GraduationCap size={20} /> },
    { page: Page.WATCH, label: t.watch, icon: <Tv size={20} /> },
    { page: Page.NEWS, label: t.news, icon: <Newspaper size={20} /> },
    { page: Page.SOCIAL, label: t.social, icon: <Users size={20} /> },
    { page: Page.MARKET, label: t.market, icon: <ShoppingCart size={20} /> },
    { page: Page.CHATBOT, label: t.ai, icon: <Bot size={20} /> },
    { page: Page.SETTINGS, label: t.settings, icon: <Settings size={20} /> },
  ];

  const handleStartGame = () => {
    if (!selectedBot) return;
    setGameSetup({
        active: true,
        config: {
            isBot: true,
            opponent: selectedBot,
            color: setupColor,
            timeControl: setupTime
        }
    });
    setSelectedBot(null);
  };

  const handleStartOnline = () => {
    setFindingMatch(true);
    setTimeout(() => {
        setFindingMatch(false);
        setGameSetup({
            active: true,
            config: {
                isBot: false,
                opponent: { 
                   id: 'opponent', specialName: 'Grandmaster2000', yelo: 1500, avatarUrl: 'https://ui-avatars.com/api/?name=GM',
                   firstName: 'Opp', lastName: 'onent', loginId: 'opp', email: 'opp@test.com', gamesPlayed: 100, winRate: 50, isPro: false, coins: 0
                } as User,
                color: Math.random() > 0.5 ? 'white' : 'black',
                timeControl: setupTime
            }
        });
    }, 2000);
  };

  // --- LOBBY HANDLERS ---
  const handleCreateChallenge = (tc: TimeControl, color: 'white' | 'black' | 'random', isRated: boolean) => {
      if (!user) {
          setShowAuth(true);
          return;
      }

      // Determine mode based on time
      let mode = GameMode.CLASSICAL;
      if (tc.initial < 180) mode = GameMode.BULLET;
      else if (tc.initial < 600) mode = GameMode.BLITZ;
      else if (tc.initial < 1800) mode = GameMode.RAPID;

      const newGame: GameChallenge = {
          id: 'my_game_' + Date.now(),
          creator: user,
          timeControl: tc,
          color,
          isRated,
          mode,
          status: 'open'
      };

      setLobbyGames(prev => [newGame, ...prev]);
      setCreatedGameId(newGame.id);
      setWaitingForOpponent(true);

      // SIMULATE OPPONENT JOINING (Since there's no real backend)
      setTimeout(() => {
          setWaitingForOpponent(false);
          setLobbyGames(prev => prev.filter(g => g.id !== newGame.id)); // Remove from lobby
          
          // Start Game
          const opponentColor = color === 'random' 
              ? (Math.random() > 0.5 ? 'white' : 'black') 
              : (color === 'white' ? 'black' : 'white');
          
          // Select a random opponent from top 1000 or community
          const randomOpponent = TOP_1000_PLAYERS[Math.floor(Math.random() * 50)]; 

          setGameSetup({
              active: true,
              config: {
                  isBot: false,
                  opponent: randomOpponent,
                  color: color === 'random' ? (opponentColor === 'white' ? 'black' : 'white') : color,
                  timeControl: tc
              }
          });
          triggerNotification("Match found! Game started.", "success");
      }, 4000); // 4 seconds wait
  };

  const handleJoinGame = (challenge: GameChallenge) => {
      if (!user) {
          setShowAuth(true);
          return;
      }

      // Remove from list
      setLobbyGames(prev => prev.filter(g => g.id !== challenge.id));

      // Determine my color
      let myColor: 'white' | 'black';
      if (challenge.color === 'random') myColor = Math.random() > 0.5 ? 'white' : 'black';
      else myColor = challenge.color === 'white' ? 'black' : 'white';

      setGameSetup({
          active: true,
          config: {
              isBot: false,
              opponent: challenge.creator,
              color: myColor,
              timeControl: challenge.timeControl
          }
      });
  };

  const handleCancelCreate = () => {
      if (createdGameId) {
          setLobbyGames(prev => prev.filter(g => g.id !== createdGameId));
          setCreatedGameId(null);
      }
      setWaitingForOpponent(false);
  };

  // Update stats after game
  const handleGameEndUpdate = (newYelo: number, result: 'win' | 'loss' | 'draw') => {
      if (!user) return;
      const updatedUser: User = {
          ...user,
          yelo: newYelo,
          gamesPlayed: user.gamesPlayed + 1,
          winRate: Math.round(((user.gamesPlayed * (user.winRate/100)) + (result === 'win' ? 1 : 0)) / (user.gamesPlayed + 1) * 100)
      };
      setUser(updatedUser);
      // Sync with community database if exists
      setUsers(prev => prev.map(u => u.id === user.id ? updatedUser : u));
  };

  const handlePuzzleMove = (source: string, target: string) => {
    if (!activePuzzle) return false;
    const attempt = source + target;
    if (activePuzzle.solution[0] === attempt) {
       alert("Correct!");
       setActivePuzzle(null);
       return true;
    }
    return false;
  };

  const handleViewProfile = (targetUser: User) => {
      setViewingProfile(targetUser);
      setCurrentPage(Page.PROFILE);
  };

  const handleToggleFriend = (targetId: string) => {
      if (!user) return;
      const isFriend = user.friends?.includes(targetId);
      
      let updatedFriends = user.friends || [];
      if (isFriend) {
          updatedFriends = updatedFriends.filter(id => id !== targetId);
          triggerNotification("Removed friend.", "info");
      } else {
          updatedFriends = [...updatedFriends, targetId];
          triggerNotification("Added friend!", "success");
      }
      
      const updatedUser = { ...user, friends: updatedFriends };
      setUser(updatedUser);
      setUsers(prev => prev.map(u => u.id === user.id ? updatedUser : u));
  };

  const handleUpdateBio = (newBio: string) => {
      if (user) {
          const updated = { ...user, bio: newBio };
          setUser(updated);
          setUsers(prev => prev.map(u => u.id === user.id ? updated : u));
      }
  };

  // Auth Handler to prevent duplicates and add new users to state
  const handleAuthLogin = (authenticatedUser: User) => {
      setUser(authenticatedUser);
      setShowAuth(false);
      
      // If this user doesn't exist in our 'database', add them (Registration case)
      if (!users.find(u => u.id === authenticatedUser.id)) {
          setUsers(prev => [...prev, authenticatedUser]);
      }
  };

  const renderBroadcast = () => {
      if (!liveStreamConfig.value) return null;
      const hostname = window.location.hostname;
      const origin = window.location.origin;

      if (liveStreamConfig.platform === 'youtube') {
          return (
             <iframe 
                width="100%" height="100%" 
                src={`https://www.youtube.com/embed/${liveStreamConfig.value}?origin=${origin}&rel=0`} 
                title="YouTube video player" 
                frameBorder="0" 
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                allowFullScreen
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
             title="Custom Stream" 
             frameBorder="0" 
             allowFullScreen
          ></iframe>
      );
  };

  const renderContent = () => {
    if (currentPage === Page.ADMIN) {
        return (
            <AdminPanel 
               onLogout={() => setCurrentPage(Page.HOME)}
               liveStreamConfig={liveStreamConfig}
               setLiveStreamConfig={setLiveStreamConfig}
               newsItems={newsItems}
               setNewsItems={setNewsItems}
               setNotification={triggerNotification}
               tournaments={tournaments}
               setTournaments={setTournaments}
               users={users}
               setUsers={setUsers}
               marketItems={marketItems}
               setMarketItems={setMarketItems}
               bots={bots}
               setBots={setBots}
               puzzles={puzzles}
               setPuzzles={setPuzzles}
               lessons={lessons}
               setLessons={setLessons}
            />
        );
    }

    if (gameSetup.active && gameSetup.config) {
        return (
            <GameArena 
               config={gameSetup.config} 
               user={user || { specialName: 'Guest', yelo: 800, avatarUrl: 'https://ui-avatars.com/api/?name=Guest' } as User}
               onExit={() => setGameSetup({ active: false, config: null })} 
               onUpdateUserStats={handleGameEndUpdate}
            />
        );
    }

    switch (currentPage) {
      case Page.CLOCK:
        return <ChessClock onBack={() => setCurrentPage(Page.HOME)} />;
      
      case Page.ANALYSIS:
        return <AnalysisBoard />;

      case Page.GAME:
        if (findingMatch) {
            return (
                <div className="flex flex-col items-center justify-center h-full">
                    <Loader2 size={64} className="text-amber-500 animate-spin mb-4" />
                    <h2 className="text-2xl font-bold text-white">{t.findingOpponent}</h2>
                    <button onClick={() => setFindingMatch(false)} className="mt-8 text-slate-400 hover:text-white underline">{t.cancel}</button>
                </div>
            );
        }

        // --- LOBBY WAITING SCREEN ---
        if (waitingForOpponent) {
            return (
                <div className="flex flex-col items-center justify-center h-full p-4 animate-fade-in">
                    <div className="bg-slate-800 p-8 rounded-2xl border border-slate-700 shadow-2xl text-center max-w-md w-full relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-amber-500 to-amber-700 animate-pulse"></div>
                        <Loader2 size={64} className="text-amber-500 animate-spin mx-auto mb-6" />
                        <h2 className="text-2xl font-bold text-white mb-2">Waiting for opponent...</h2>
                        <p className="text-slate-400 mb-8">Your game is visible in the lobby.</p>
                        
                        <div className="bg-slate-900 rounded-lg p-4 mb-6 text-left border border-slate-700">
                            <div className="flex justify-between text-sm mb-2">
                                <span className="text-slate-500">Time Control</span>
                                <span className="text-white font-mono font-bold">{lobbyGames.find(g => g.id === createdGameId)?.timeControl.label}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-slate-500">Rated</span>
                                <span className="text-green-400 font-bold">Yes</span>
                            </div>
                        </div>

                        <button onClick={handleCancelCreate} className="text-slate-400 hover:text-white underline text-sm">
                            Cancel Request
                        </button>
                    </div>
                </div>
            );
        }

        if (selectedBot) {
          return (
             <div className="flex flex-col items-center p-4 h-full">
                <button onClick={() => setSelectedBot(null)} className="self-start flex items-center gap-2 text-slate-400 hover:text-white mb-6">
                   <ChevronRight className="rotate-180" /> Back to Bots
                </button>
                <div className="bg-slate-800 p-8 rounded-2xl border border-slate-700 w-full max-w-lg shadow-2xl">
                    <div className="flex items-center gap-4 mb-8">
                        <div className="w-16 h-16 rounded-full bg-slate-700 flex items-center justify-center font-bold text-2xl text-amber-500 border-2 border-amber-500">
                           {selectedBot.title || <Bot size={32}/>}
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold text-white">{selectedBot.name}</h2>
                            <p className="text-slate-400">YELO: {selectedBot.yelo}</p>
                        </div>
                    </div>
                    <div className="space-y-6">
                        <div>
                            <label className="text-sm font-bold text-slate-400 mb-2 block">Choose Color</label>
                            <div className="flex gap-2">
                                <button onClick={() => setSetupColor('white')} className={`flex-1 p-3 rounded-lg border ${setupColor === 'white' ? 'bg-slate-200 text-black border-white' : 'bg-slate-900 text-slate-400 border-slate-700'}`}>{t.white}</button>
                                <button onClick={() => setSetupColor('random')} className={`flex-1 p-3 rounded-lg border ${setupColor === 'random' ? 'bg-amber-600 text-white border-amber-500' : 'bg-slate-900 text-slate-400 border-slate-700'}`}>{t.random}</button>
                                <button onClick={() => setSetupColor('black')} className={`flex-1 p-3 rounded-lg border ${setupColor === 'black' ? 'bg-black text-white border-slate-600' : 'bg-slate-900 text-slate-400 border-slate-700'}`}>{t.black}</button>
                            </div>
                        </div>
                        <div>
                             <label className="text-sm font-bold text-slate-400 mb-2 block">Time Control</label>
                             <div className="grid grid-cols-5 gap-2">
                                 {TIME_CONTROLS.map(tc => (
                                     <button key={tc.label} onClick={() => setSetupTime(tc)} className={`p-2 rounded text-xs font-bold border transition-all ${setupTime.label === tc.label ? 'bg-amber-500 text-slate-900 border-amber-400' : 'bg-slate-900 text-slate-400 border-slate-700 hover:border-slate-500'}`}>
                                        {tc.label}
                                     </button>
                                 ))}
                             </div>
                        </div>
                        <button onClick={handleStartGame} className="w-full bg-green-600 hover:bg-green-500 text-white font-bold py-4 rounded-xl text-lg transition-transform active:scale-95 shadow-lg">{t.startGame}</button>
                    </div>
                </div>
             </div>
          );
        }

        return (
          <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-8 h-full flex flex-col">
             <div className="flex justify-between items-center shrink-0">
                 <h2 className="text-3xl font-bold text-white">{t.play}</h2>
                 
                 <div className="bg-slate-800 p-1 rounded-lg border border-slate-700 flex">
                     <button onClick={() => setGameTab('match')} className={`px-4 py-2 rounded-md font-bold text-sm transition-colors ${gameTab === 'match' ? 'bg-amber-500 text-slate-900' : 'text-slate-400 hover:text-white'}`}>
                        Lobby
                     </button>
                     <button onClick={() => setGameTab('tournaments')} className={`px-4 py-2 rounded-md font-bold text-sm transition-colors ${gameTab === 'tournaments' ? 'bg-amber-500 text-slate-900' : 'text-slate-400 hover:text-white'}`}>
                        Tournaments
                     </button>
                 </div>
             </div>
             
             {gameTab === 'match' ? (
                 <div className="flex-1 min-h-0">
                     <Lobby 
                        currentUser={user || { ...COMMUNITY_USERS[0], specialName: 'Guest' }}
                        challenges={lobbyGames}
                        onCreateGame={handleCreateChallenge}
                        onJoinGame={handleJoinGame}
                     />
                     
                     <div className="mt-8">
                        <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                        <Bot className="text-amber-500"/> {t.vsBot}
                        </h3>
                        {/* BOT SELECTION (Reused) */}
                        {['Level', 'Student', 'Teacher', 'Elite'].map(cat => (
                        <div key={cat} className="mb-6">
                            <h4 className="text-sm font-bold text-slate-500 uppercase mb-3">{cat}s</h4>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                                {bots.filter(b => b.category === cat).map(bot => (
                                <button key={bot.id} onClick={() => setSelectedBot(bot)} className="bg-slate-800 p-3 rounded-lg border border-slate-700 hover:bg-slate-700 hover:border-amber-500 text-left flex items-center gap-3 transition-all">
                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm border ${cat === 'Elite' ? 'bg-amber-500 text-black border-white' : 'bg-slate-900 text-slate-300 border-slate-600'}`}>
                                        {bot.title || bot.yelo}
                                    </div>
                                    <div className="overflow-hidden">
                                        <div className="font-bold text-white truncate">{bot.name}</div>
                                        <div className="text-xs text-slate-400">YELO: {bot.yelo}</div>
                                    </div>
                                </button>
                                ))}
                            </div>
                        </div>
                        ))}
                     </div>
                 </div>
             ) : (
                 <div className="space-y-4">
                     {tournaments.length === 0 ? (
                         <div className="text-center text-slate-400 py-12">No upcoming tournaments. Check back later!</div>
                     ) : (
                         tournaments.map(tournament => (
                             <div key={tournament.id} className="bg-slate-800 rounded-xl p-6 border border-slate-700 hover:border-amber-500 transition-all flex flex-col md:flex-row items-center justify-between gap-6">
                                 <div className="flex-1">
                                     <div className="flex items-center gap-3 mb-2">
                                         <h3 className="text-xl font-bold text-white">{tournament.name}</h3>
                                         {tournament.status === 'Live' && <span className="bg-red-600 text-white text-xs px-2 py-1 rounded font-bold animate-pulse">LIVE</span>}
                                         {tournament.status === 'Upcoming' && <span className="bg-green-600 text-white text-xs px-2 py-1 rounded font-bold">UPCOMING</span>}
                                     </div>
                                     <div className="flex flex-wrap gap-4 text-sm text-slate-400">
                                         <div className="flex items-center gap-1"><Calendar size={14}/> {tournament.date}</div>
                                         <div className="flex items-center gap-1"><Clock size={14}/> {tournament.timeControl}</div>
                                         <div className="flex items-center gap-1"><Trophy size={14} className="text-amber-500"/> Prize: {tournament.prizePool}</div>
                                     </div>
                                 </div>
                                 <div className="text-center min-w-[100px]">
                                     <div className="text-2xl font-bold text-white">{tournament.registeredPlayers}</div>
                                     <div className="text-xs text-slate-500">/{tournament.maxPlayers} Players</div>
                                 </div>
                                 <button className="w-full md:w-auto px-6 py-3 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-lg shadow-lg">
                                     Join
                                 </button>
                             </div>
                         ))
                     )}
                 </div>
             )}
          </div>
        );

      case Page.PUZZLES:
        if (activePuzzle) {
            return (
                <div className="flex flex-col items-center p-4 h-full">
                    <button onClick={() => setActivePuzzle(null)} className="self-start mb-4 text-slate-400 hover:text-white flex items-center gap-2">
                        <ChevronLeft size={16}/> Back
                    </button>
                    <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 w-full max-w-lg shadow-2xl">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-xl font-bold text-white">Puzzle</h2>
                            <span className="text-amber-500 font-bold">{activePuzzle.rating} Rating</span>
                        </div>
                        <p className="text-slate-300 mb-6">{activePuzzle.description} • Find the best move</p>
                        <ChessBoard 
                            gamePosition={activePuzzle.fen} 
                            onPieceDrop={(s, t) => handlePuzzleMove(s, t)}
                            isPuzzle={true}
                        />
                    </div>
                </div>
            );
        }
        return (
            <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-6">
                <h2 className="text-3xl font-bold text-white flex items-center gap-2"><Puzzle size={32} className="text-purple-500"/> Daily Puzzles</h2>
                <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                    {puzzles.map(p => (
                        <div key={p.id} onClick={() => setActivePuzzle(p)} className="bg-slate-800 p-6 rounded-xl border border-slate-700 cursor-pointer hover:border-purple-500 transition-all hover:scale-105 group">
                             <div className="w-12 h-12 bg-purple-900/50 rounded-lg flex items-center justify-center mb-4 group-hover:bg-purple-600 transition-colors">
                                 <Puzzle className="text-purple-400 group-hover:text-white"/>
                             </div>
                             <div className="text-xl font-bold text-white mb-2">{p.description}</div>
                             <div className="text-slate-400 text-sm">Rating: {p.rating}</div>
                        </div>
                    ))}
                </div>
            </div>
        );

      case Page.LEARNING:
        return (
             <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-6">
                <h2 className="text-3xl font-bold text-white flex items-center gap-2"><GraduationCap size={32} className="text-green-500"/> Learning Center</h2>
                <div className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
                    {lessons.map(l => (
                        <div key={l.id} className="bg-slate-800 rounded-xl overflow-hidden border border-slate-700 hover:border-green-500 transition-all cursor-pointer group">
                             <div className="h-48 overflow-hidden relative">
                                 <img src={l.thumbnailUrl} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"/>
                                 <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                     <div className="bg-white/20 backdrop-blur rounded-full p-4">
                                         <Play fill="white" className="text-white" size={32}/>
                                     </div>
                                 </div>
                                 <div className="absolute bottom-2 right-2 bg-black/80 text-white text-xs px-2 py-1 rounded font-mono">{l.duration}</div>
                             </div>
                             <div className="p-4">
                                 <div className="flex justify-between items-start mb-2">
                                     <h3 className="font-bold text-white group-hover:text-green-400 transition-colors line-clamp-1">{l.title}</h3>
                                     <span className={`text-[10px] px-2 py-1 rounded uppercase font-bold ${l.level === 'Beginner' ? 'bg-green-900 text-green-400' : l.level === 'Intermediate' ? 'bg-yellow-900 text-yellow-400' : 'bg-red-900 text-red-400'}`}>
                                         {l.level}
                                     </span>
                                 </div>
                                 <p className="text-sm text-slate-400 line-clamp-2">{l.description}</p>
                             </div>
                        </div>
                    ))}
                </div>
             </div>
        );

      case Page.WATCH:
        return (
            <div className="flex flex-col h-full bg-black">
                <div className="flex-1 relative">
                    {renderBroadcast()}
                    <div className="absolute top-4 left-4 bg-red-600 text-white px-3 py-1 rounded flex items-center gap-2 animate-pulse shadow-lg">
                        <div className="w-2 h-2 bg-white rounded-full"></div>
                        <span className="text-xs font-bold uppercase">Live</span>
                    </div>
                </div>
                <div className="h-1/3 bg-slate-900 border-t border-slate-800 p-4">
                    <h3 className="text-white font-bold mb-2">Live Chat</h3>
                    <div className="h-full flex items-center justify-center text-slate-500">
                        Chat is disabled in this view.
                    </div>
                </div>
            </div>
        );

      case Page.NEWS:
        return (
            <div className="p-4 md:p-8 max-w-5xl mx-auto">
                <NewsFeed newsItems={newsItems} />
            </div>
        );

      case Page.SOCIAL:
        return (
            <div className="p-4 md:p-8 max-w-7xl mx-auto h-full flex flex-col">
                <div className="flex items-center justify-between mb-8">
                     <h2 className="text-3xl font-bold text-white flex items-center gap-2"><Users size={32} className="text-blue-500"/> Community</h2>
                     <div className="bg-slate-800 p-1 rounded-lg border border-slate-700 flex">
                         <button onClick={() => setSocialTab('community')} className={`px-4 py-2 rounded font-bold text-sm ${socialTab === 'community' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'}`}>Local Community</button>
                         <button onClick={() => setSocialTab('top1000')} className={`px-4 py-2 rounded font-bold text-sm ${socialTab === 'top1000' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'}`}>Top 1000 Global</button>
                     </div>
                </div>

                <div className="mb-6 relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={20}/>
                    <input 
                        type="text" 
                        placeholder="Search players..." 
                        value={socialSearch}
                        onChange={(e) => setSocialSearch(e.target.value)}
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl py-3 pl-12 pr-4 text-white focus:border-blue-500 outline-none"
                    />
                </div>
                
                <div className="flex-1 overflow-y-auto custom-scrollbar">
                    <div className="grid gap-4">
                        {(socialTab === 'community' ? users : TOP_1000_PLAYERS)
                            .filter(u => u.specialName.toLowerCase().includes(socialSearch.toLowerCase()))
                            .slice(0, 50) // Limit render for performance
                            .map((u, idx) => (
                            <div key={u.id} className="bg-slate-800 p-4 rounded-xl border border-slate-700 flex items-center justify-between hover:border-blue-500 transition-colors">
                                <div className="flex items-center gap-4 cursor-pointer" onClick={() => handleViewProfile(u)}>
                                    <div className="relative">
                                        <img src={u.avatarUrl} className="w-12 h-12 rounded-full bg-slate-700"/>
                                        <div className="absolute -top-2 -left-2 w-6 h-6 bg-slate-900 rounded-full flex items-center justify-center text-xs font-bold text-slate-500 border border-slate-700">
                                            {socialTab === 'top1000' ? idx + 1 : idx + 1}
                                        </div>
                                    </div>
                                    <div>
                                        <div className="font-bold text-white flex items-center gap-2">
                                            {u.specialName}
                                            {u.isPro && <Crown size={14} className="text-amber-500" fill="currentColor"/>}
                                            {u.yelo > 2700 && <span className="bg-red-600 text-white text-[10px] px-1 rounded font-bold">GM</span>}
                                        </div>
                                        <div className="text-xs text-slate-400">YELO: {u.yelo} • Win Rate: {u.winRate}%</div>
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                     <button onClick={() => handleViewProfile(u)} className="p-2 hover:bg-slate-700 rounded-full text-slate-400 hover:text-white transition-colors">
                                         <Eye size={20}/>
                                     </button>
                                     {user && user.id !== u.id && (
                                         <button 
                                            onClick={() => handleToggleFriend(u.id)}
                                            className={`p-2 rounded-full transition-colors ${user.friends?.includes(u.id) ? 'bg-green-600 text-white' : 'hover:bg-slate-700 text-slate-400 hover:text-green-500'}`}
                                         >
                                             {user.friends?.includes(u.id) ? <Check size={20}/> : <Plus size={20}/>}
                                         </button>
                                     )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        );

      case Page.MARKET:
        return <Market items={marketItems} />;

      case Page.CHATBOT:
        return (
            <div className="h-full p-4 md:p-8 max-w-4xl mx-auto">
                 <ChatBot />
            </div>
        );

      case Page.PROFILE:
        return <UserProfile user={viewingProfile || user || COMMUNITY_USERS[0]} isOwnProfile={user?.id === (viewingProfile?.id || user?.id)} onUpdateBio={handleUpdateBio} onBack={() => setCurrentPage(Page.SOCIAL)}/>;
        
      case Page.SETTINGS:
        return (
             <div className="p-4 md:p-8 max-w-2xl mx-auto">
                 <h2 className="text-3xl font-bold text-white mb-8 flex items-center gap-2"><Settings size={32}/> Settings</h2>
                 
                 <div className="space-y-6">
                     <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 flex justify-between items-center">
                         <div>
                             <h3 className="font-bold text-white">Language</h3>
                             <p className="text-sm text-slate-400">Choose your preferred language</p>
                         </div>
                         <LanguageSwitcher current={lang} setLang={setLang} />
                     </div>

                     <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 flex justify-between items-center">
                         <div>
                             <h3 className="font-bold text-white">Notifications</h3>
                             <p className="text-sm text-slate-400">Manage app notifications</p>
                         </div>
                         <div className="w-12 h-6 bg-green-600 rounded-full relative cursor-pointer">
                             <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full"></div>
                         </div>
                     </div>

                     {user && (
                         <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
                             <h3 className="font-bold text-white mb-4">Account</h3>
                             <button onClick={() => { setUser(null); setCurrentPage(Page.HOME); }} className="w-full py-3 border border-red-600 text-red-500 rounded-lg hover:bg-red-900/20 font-bold transition-colors">
                                 Sign Out
                             </button>
                         </div>
                     )}
                 </div>
             </div>
        );

      case Page.HOME:
      default:
        return (
          <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-8 animate-fade-in">
             
             {/* Hero Section */}
             <div className="grid md:grid-cols-3 gap-6">
                 <div className="md:col-span-2 bg-gradient-to-br from-indigo-900 to-slate-900 rounded-2xl p-8 border border-slate-700 relative overflow-hidden shadow-2xl group">
                     <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl group-hover:bg-amber-500/20 transition-all duration-700"></div>
                     <div className="relative z-10">
                         <h1 className="text-4xl md:text-5xl font-bold text-white mb-4 tracking-tight">
                             Play Chess <br/>
                             <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-orange-500">Master Strategy</span>
                         </h1>
                         <p className="text-slate-300 mb-8 max-w-md text-lg">
                             Join the Yuksalish community. Analyze games with AI, compete in tournaments, and improve your rating.
                         </p>
                         <div className="flex gap-4">
                             <button onClick={() => setCurrentPage(Page.GAME)} className="px-8 py-3 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl shadow-lg shadow-amber-900/30 transition-all hover:scale-105 active:scale-95 flex items-center gap-2">
                                 <Play fill="currentColor" size={20}/> Play Now
                             </button>
                             <button onClick={() => setCurrentPage(Page.PUZZLES)} className="px-8 py-3 bg-slate-700 hover:bg-slate-600 text-white font-bold rounded-xl border border-slate-600 transition-all hover:border-slate-500 flex items-center gap-2">
                                 <Puzzle size={20}/> Solve Puzzles
                             </button>
                         </div>
                     </div>
                 </div>

                 {/* Daily Puzzle Teaser */}
                 <div className="bg-slate-800 rounded-2xl p-6 border border-slate-700 flex flex-col items-center justify-center text-center hover:border-amber-500 transition-colors cursor-pointer group" onClick={() => setCurrentPage(Page.PUZZLES)}>
                      <div className="w-16 h-16 bg-slate-700 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                          <Puzzle size={32} className="text-amber-500"/>
                      </div>
                      <h3 className="text-xl font-bold text-white mb-2">Daily Puzzle</h3>
                      <p className="text-slate-400 text-sm mb-4">Mate in 2 • Rating 1200</p>
                      <span className="text-amber-500 text-sm font-bold group-hover:underline">Solve Now →</span>
                 </div>
             </div>

             {/* Pro Banner */}
             {!user?.isPro && (
                 <div onClick={() => setShowProModal(true)} className="bg-gradient-to-r from-amber-600 to-yellow-600 rounded-xl p-4 flex items-center justify-between cursor-pointer hover:shadow-lg hover:shadow-amber-900/40 transition-shadow">
                     <div className="flex items-center gap-4 text-white">
                         <div className="p-2 bg-white/20 rounded-lg"><Crown size={24}/></div>
                         <div>
                             <div className="font-bold text-lg">{t.proBanner}</div>
                             <div className="text-xs text-amber-100 opacity-90">Get unlimited analysis & remove ads.</div>
                         </div>
                     </div>
                     <ChevronRight className="text-white"/>
                 </div>
             )}

             <NewsFeed newsItems={newsItems} />
          </div>
        );
    }
  };

  return (
    <div className="flex h-screen bg-slate-950 text-white overflow-hidden font-sans selection:bg-amber-500/30">
      
      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
          <div className="fixed inset-0 bg-black/80 z-40 lg:hidden backdrop-blur-sm" onClick={() => setMobileMenuOpen(false)}></div>
      )}

      {/* Sidebar */}
      <aside className={`fixed lg:static top-0 left-0 h-full w-64 bg-slate-900 border-r border-slate-800 z-50 transform transition-transform duration-300 ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'} flex flex-col`}>
          <div className="p-6 border-b border-slate-800 flex items-center gap-3">
              <div className="w-10 h-10 bg-amber-500 rounded-xl flex items-center justify-center shadow-lg shadow-amber-900/50">
                  <Crown size={24} className="text-white" fill="currentColor"/>
              </div>
              <h1 className="text-2xl font-bold tracking-tight">
                  YUKSALISH <span className="text-amber-500 block text-xs tracking-widest uppercase">Chess Academy</span>
              </h1>
          </div>
          
          <nav className="flex-1 overflow-y-auto p-4 space-y-1 custom-scrollbar">
              {navItems.map(item => (
                  <SidebarItem 
                      key={item.page}
                      {...item}
                      active={currentPage === item.page}
                      onClick={() => {
                          setCurrentPage(item.page);
                          setMobileMenuOpen(false);
                      }}
                      isOpen={true}
                  />
              ))}
              
              <div className="my-4 border-t border-slate-800"></div>

              {/* Admin Link (Hidden typically) */}
              <button onClick={() => setCurrentPage(Page.ADMIN)} className="w-full flex items-center gap-4 p-3 rounded-xl text-slate-500 hover:text-white hover:bg-slate-800 transition-all text-sm font-bold opacity-50 hover:opacity-100">
                  <Shield size={18} /> Admin Access
              </button>
          </nav>

          {/* User Section */}
          <div className="p-4 border-t border-slate-800 bg-slate-900">
              {user ? (
                  <div className="flex items-center gap-3 p-2 rounded-xl hover:bg-slate-800 cursor-pointer transition-colors" onClick={() => setCurrentPage(Page.PROFILE)}>
                      <img src={user.avatarUrl} alt="User" className="w-10 h-10 rounded-full bg-slate-700"/>
                      <div className="overflow-hidden">
                          <div className="font-bold text-sm truncate text-white">{user.specialName}</div>
                          <div className="text-xs text-amber-500 font-bold">{user.yelo} YELO</div>
                      </div>
                  </div>
              ) : (
                  <button 
                      onClick={() => setShowAuth(true)}
                      className="w-full py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-bold transition-colors border border-slate-700"
                  >
                      Sign In
                  </button>
              )}
          </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full relative overflow-hidden">
          {/* Mobile Header */}
          <div className="lg:hidden h-16 bg-slate-900 border-b border-slate-800 flex items-center justify-between px-4 shrink-0 z-30">
              <button onClick={() => setMobileMenuOpen(true)} className="p-2 text-white">
                  <Menu size={24} />
              </button>
              <span className="font-bold text-lg">Yuksalish Chess</span>
              {user ? (
                 <div className="w-8 h-8 rounded-full bg-amber-500 flex items-center justify-center font-bold text-xs">
                     {user.specialName[0]}
                 </div>
              ) : (
                 <div className="w-8"></div>
              )}
          </div>

          <div className="flex-1 overflow-y-auto bg-slate-900 custom-scrollbar relative scroll-smooth">
             {renderContent()}
          </div>
      </main>

      {/* Modals */}
      {showAuth && <AuthModal onClose={() => setShowAuth(false)} onLogin={handleAuthLogin} lang={lang} t={t} allUsers={users}/>}
      {showProModal && <ProModal onClose={() => setShowProModal(false)} />}
      <NotificationBanner notification={notification} onClose={() => setNotification(null)} />

    </div>
  );
};
