
export enum Page {
  HOME = 'HOME',
  GAME = 'GAME',
  PUZZLES = 'PUZZLES',
  LEARNING = 'LEARNING',
  WATCH = 'WATCH',
  NEWS = 'NEWS',
  SOCIAL = 'SOCIAL',
  MARKET = 'MARKET',
  CHATBOT = 'CHATBOT',
  SETTINGS = 'SETTINGS',
  PROFILE = 'PROFILE',
  CLOCK = 'CLOCK',
  ADMIN = 'ADMIN',
  ANALYSIS = 'ANALYSIS'
}

export enum GameMode {
  BULLET = 'Bullet',
  BLITZ = 'Blitz',
  RAPID = 'Rapid',
  CLASSICAL = 'Classical'
}

export type Language = 'uz' | 'en' | 'ru';

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  specialName: string; // Username
  loginId: string; // Custom Login ID
  password?: string; // For real auth validation
  email: string;
  yelo: number; // YUKALISH ELO (YELO)
  gamesPlayed: number;
  winRate: number;
  accuracy?: number;
  isPro: boolean;
  subscriptionTier?: string;
  coins: number; 
  avatarUrl?: string;
  bio?: string;
  achievements?: string[];
  joinDate?: string;
  isBanned?: boolean; 
  friends?: string[];
}

export interface NewsItem {
  id: string;
  title: string;
  summary: string;
  category: 'Global' | 'Tournament' | 'Tips';
  imageUrl: string;
  date: string;
}

export interface Tournament {
  id: string;
  name: string;
  date: string;
  timeControl: string;
  prizePool: string;
  status: 'Upcoming' | 'Live' | 'Completed';
  registeredPlayers: number;
  maxPlayers: number;
}

export interface MarketItem {
  id: string;
  name: string;
  type: 'Board' | 'Piece Set' | 'Frame';
  price: number;
  imageUrl: string;
  owned: boolean;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}

export interface BotProfile {
  id: string;
  name: string;
  title: string;
  yelo: number; // YELO
  category: 'Level' | 'Student' | 'Teacher' | 'Elite';
  avatar?: string;
}

export interface TimeControl {
  label: string;
  initial: number; // seconds
  increment: number; // seconds
}

export interface GameConfig {
  opponent: BotProfile | User;
  isBot: boolean;
  color: 'white' | 'black' | 'random';
  timeControl: TimeControl;
}

export interface Puzzle {
  id: string;
  fen: string;
  solution: string[];
  rating: number; // Puzzle YELO
  description: string;
}

export interface Lesson {
  id: string;
  title: string;
  description: string;
  thumbnailUrl: string;
  videoUrl?: string; 
  duration: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
}

export interface LiveStreamConfig {
  platform: 'youtube' | 'twitch' | 'custom';
  value: string;
}

export interface AppNotification {
  id: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  visible: boolean;
}

export interface GameChallenge {
  id: string;
  creator: User;
  timeControl: TimeControl;
  color: 'white' | 'black' | 'random';
  isRated: boolean;
  mode: GameMode;
  status: 'open' | 'accepted';
}

export interface AdminAction {
  type: 'ADD_NEWS' | 'SET_BROADCAST' | 'SEND_NOTIFICATION' | 'CREATE_TOURNAMENT' | 'UPDATE_TOURNAMENT' | 'GIVE_COINS' | 'UPDATE_USER' | 'BAN_USER' | 'DELETE_USER' | 'ADD_MARKET_ITEM' | 'ADD_BOT' | 'UPDATE_BOT' | 'ADD_PUZZLE' | 'UPDATE_PUZZLE' | 'ADD_LESSON' | 'UPDATE_LESSON' | 'UNKNOWN';
  payload: any;
  summary: string;
}
