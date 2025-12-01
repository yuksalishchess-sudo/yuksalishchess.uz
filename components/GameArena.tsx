
import React, { useState, useEffect, useRef } from 'react';
import { Chess } from 'chess.js';
import { ChessBoard } from './ChessBoard';
import { GameConfig, BotProfile, User } from '../types';
import { RotateCcw, X, Bot as BotIcon, User as UserIcon, History, BrainCircuit, Activity, TrendingUp } from 'lucide-react';

interface GameArenaProps {
  config: GameConfig;
  user: User;
  onExit: () => void;
  onUpdateUserStats?: (newYelo: number, result: 'win' | 'loss' | 'draw') => void;
}

export const GameArena: React.FC<GameArenaProps> = ({ config, user, onExit, onUpdateUserStats }) => {
  const [playerColor] = useState<'white' | 'black'>(() => {
    if (config.color === 'random') {
      return Math.random() > 0.5 ? 'white' : 'black';
    }
    return config.color;
  });

  const chessRef = useRef(new Chess());
  
  const [fen, setFen] = useState('start');
  const [moveHistory, setMoveHistory] = useState<string[]>([]);
  
  const [whiteTime, setWhiteTime] = useState(config.timeControl.initial);
  const [blackTime, setBlackTime] = useState(config.timeControl.initial);
  const [activeTurn, setActiveTurn] = useState<'w' | 'b'>('w');
  const [gameStatus, setGameStatus] = useState<string>('');
  const [isGameOver, setIsGameOver] = useState(false);
  const [gameResult, setGameResult] = useState<'win' | 'loss' | 'draw' | null>(null);
  const [yeloChange, setYeloChange] = useState<number>(0);

  const [engineReady, setEngineReady] = useState(false);
  const [isEngineThinking, setIsEngineThinking] = useState(false);
  const [engineEval, setEngineEval] = useState<string>('');
  const [bestLine, setBestLine] = useState<string>('');
  
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const moveListRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<Worker | null>(null);

  // Auto-scroll move list
  useEffect(() => {
    if (moveListRef.current) {
        moveListRef.current.scrollTop = moveListRef.current.scrollHeight;
    }
  }, [moveHistory]);

  // Initialize Stockfish
  useEffect(() => {
    if (!config.isBot) return;

    const initEngine = async () => {
        try {
            const response = await fetch('https://cdnjs.cloudflare.com/ajax/libs/stockfish.js/10.0.0/stockfish.js');
            if (!response.ok) throw new Error("Failed to load Stockfish");
            const script = await response.text();
            const blob = new Blob([script], { type: "application/javascript" });
            const workerUrl = URL.createObjectURL(blob);
            
            const worker = new Worker(workerUrl);
            engineRef.current = worker;

            worker.onmessage = (e) => {
                const msg = e.data;
                if (msg === 'uciok') {
                    setEngineReady(true);
                }

                if (typeof msg === 'string' && msg.startsWith('info')) {
                    const scoreMatch = msg.match(/score (cp|mate) (lowerbound |upperbound )?(-?\d+)/);
                    if (scoreMatch) {
                        const type = scoreMatch[1];
                        let val = parseInt(scoreMatch[3], 10);
                        if (chessRef.current.turn() === 'b') val = -val;

                        let text = '';
                        if (type === 'mate') {
                            text = val < 0 ? `-M${Math.abs(val)}` : `M${Math.abs(val)}`;
                        } else {
                            text = (val > 0 ? '+' : '') + (val / 100).toFixed(2);
                        }
                        setEngineEval(text);
                    }

                    const pvMatch = msg.match(/ pv (.+)/);
                    if (pvMatch) setBestLine(pvMatch[1].split(' ').slice(0, 3).join(' '));
                }

                if (typeof msg === 'string' && msg.startsWith('bestmove')) {
                    const move = msg.split(' ')[1];
                    if (move) {
                        makeAMove({
                            from: move.substring(0, 2),
                            to: move.substring(2, 4),
                            promotion: move.length > 4 ? move.substring(4, 5) : 'q'
                        });
                        setIsEngineThinking(false);
                    }
                }
            };

            worker.postMessage('uci');
            worker.postMessage('isready');
            worker.postMessage('ucinewgame');
        } catch (error) {
            console.error("Engine initialization failed:", error);
        }
    };

    initEngine();
    return () => { if (engineRef.current) engineRef.current.terminate(); };
  }, [config.isBot]);

  // Bot Logic
  useEffect(() => {
    if (isGameOver || gameStatus !== '' || !config.isBot || !engineReady) return;
    
    const isBotTurn = (playerColor === 'white' && activeTurn === 'b') || (playerColor === 'black' && activeTurn === 'w');
    
    if (isBotTurn) {
        setIsEngineThinking(true);
        const botYelo = (config.opponent as BotProfile).yelo || 1200;
        const { skillLevel, depth, moveTime } = calculateEngineParams(botYelo);

        if (engineRef.current) {
            engineRef.current.postMessage('stop');
            engineRef.current.postMessage(`setoption name Skill Level value ${skillLevel}`);
            engineRef.current.postMessage(`position fen ${chessRef.current.fen()}`);
            engineRef.current.postMessage(`go depth ${depth} movetime ${moveTime}`);
        }
    }
  }, [activeTurn, isGameOver, config, engineReady, gameStatus, playerColor]);

  // Timer Logic
  useEffect(() => {
    if (isGameOver) {
        if (timerRef.current) clearInterval(timerRef.current);
        return;
    }

    timerRef.current = setInterval(() => {
      if (activeTurn === 'w') {
        setWhiteTime(t => {
            if (t <= 0) {
                handleGameOver('Black', 'Timeout');
                return 0;
            }
            return t - 0.1;
        });
      } else {
        setBlackTime(t => {
            if (t <= 0) {
                handleGameOver('White', 'Timeout');
                return 0;
            }
            return t - 0.1;
        });
      }
    }, 100); 

    return () => {
        if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [activeTurn, isGameOver]);

  const calculateEngineParams = (yelo: number) => {
      let skillLevel = Math.max(0, Math.min(20, Math.floor((yelo - 400) / 130)));
      let moveTime = 1000;
      let depth = 5;

      if (yelo < 1000) { moveTime = 500; depth = 5; }
      else if (yelo < 1500) { moveTime = 1000; depth = 8; }
      else if (yelo < 2000) { moveTime = 1500; depth = 12; }
      else if (yelo < 2500) { moveTime = 2000; depth = 15; }
      else { moveTime = 3000; depth = 18; }

      return { skillLevel, depth, moveTime };
  };

  const calculateYeloChange = (result: 'win' | 'loss' | 'draw') => {
      // Simplified Elo Formula (K-factor 32)
      const K = 32;
      const myYelo = user.yelo;
      const oppYelo = (config.opponent as BotProfile).yelo || (config.opponent as User).yelo;
      
      const expectedScore = 1 / (1 + Math.pow(10, (oppYelo - myYelo) / 400));
      const actualScore = result === 'win' ? 1 : result === 'draw' ? 0.5 : 0;
      
      const change = Math.round(K * (actualScore - expectedScore));
      return change;
  };

  const handleGameOver = (winner: string, reason: string) => {
    setIsGameOver(true);
    setGameStatus(`${winner} wins by ${reason}!`);
    if (timerRef.current) clearInterval(timerRef.current);

    // Determine Result for User
    let result: 'win' | 'loss' | 'draw' = 'draw';
    if (reason === 'Draw' || reason === 'Stalemate' || reason === 'Repetition') {
        result = 'draw';
    } else {
        const playerWon = (playerColor === 'white' && winner === 'White') || (playerColor === 'black' && winner === 'Black');
        result = playerWon ? 'win' : 'loss';
    }

    setGameResult(result);
    const yeloDiff = calculateYeloChange(result);
    setYeloChange(yeloDiff);

    if (onUpdateUserStats) {
        onUpdateUserStats(user.yelo + yeloDiff, result);
    }
  };

  const makeAMove = (move: any) => {
    try {
      const result = chessRef.current.move(move);
      if (!result) return false;
      
      setFen(chessRef.current.fen());
      setMoveHistory(chessRef.current.history());
      setActiveTurn(chessRef.current.turn());

      if (chessRef.current.turn() === 'b') {
        setWhiteTime(t => t + config.timeControl.increment);
      } else {
        setBlackTime(t => t + config.timeControl.increment);
      }

      if (chessRef.current.isGameOver()) {
         if (chessRef.current.isCheckmate()) {
            handleGameOver(chessRef.current.turn() === 'w' ? 'Black' : 'White', 'Checkmate');
         } else if (chessRef.current.isDraw()) {
            handleGameOver('Draw', 'Draw');
         } else if (chessRef.current.isStalemate()) {
             handleGameOver('Draw', 'Stalemate');
         } else if (chessRef.current.isThreefoldRepetition()) {
             handleGameOver('Draw', 'Repetition');
         }
      }
      return true;
    } catch (e) {
      console.error("Move error:", e);
      return false;
    }
  };

  const onDrop = (source: string, target: string) => {
    if (isGameOver) return false;
    
    const currentTurn = chessRef.current.turn();
    const playerSide = playerColor === 'white' ? 'w' : 'b';
    
    if (currentTurn !== playerSide) return false;
    const piece = chessRef.current.get(source as any);
    if (!piece || piece.color !== playerSide) return false;

    return makeAMove({ from: source, to: target, promotion: 'q' });
  };

  const formatTime = (time: number) => {
    const totalSeconds = Math.max(0, Math.ceil(time));
    const m = Math.floor(totalSeconds / 60);
    const s = totalSeconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const isPlayerWhite = playerColor === 'white';
  const bottomPlayer = user;
  const bottomTime = isPlayerWhite ? whiteTime : blackTime;
  const bottomActive = isPlayerWhite ? activeTurn === 'w' : activeTurn === 'b';
  const topPlayer = config.opponent;
  const topTime = isPlayerWhite ? blackTime : whiteTime;
  const topActive = isPlayerWhite ? activeTurn === 'b' : activeTurn === 'w';

  const movePairs = [];
  for (let i = 0; i < moveHistory.length; i += 2) {
    movePairs.push({
      number: Math.floor(i / 2) + 1,
      white: moveHistory[i],
      black: moveHistory[i + 1] || ''
    });
  }

  const handleRematch = () => {
      chessRef.current = new Chess();
      setFen('start');
      setMoveHistory([]);
      setIsGameOver(false);
      setGameStatus('');
      setEngineEval('');
      setBestLine('');
      setGameResult(null);
      setWhiteTime(config.timeControl.initial);
      setBlackTime(config.timeControl.initial);
      setActiveTurn('w');
      setIsEngineThinking(false);
      if (engineRef.current) engineRef.current.postMessage('ucinewgame');
  };

  return (
    <div className="flex flex-col items-center h-full w-full max-w-7xl mx-auto p-4 gap-4">
      {/* Header */}
      <div className="w-full flex justify-between items-center bg-slate-800 p-4 rounded-lg border border-slate-700 shadow-lg">
         <div className="flex items-center gap-4">
             <button onClick={onExit} className="p-2 bg-slate-700 rounded-full hover:bg-slate-600">
                 <X size={20} className="text-white"/>
             </button>
             <div>
                 <h2 className="text-white font-bold text-lg flex items-center gap-2">
                    {config.isBot ? 'Vs Bot' : 'Online Match'} • {config.timeControl.label}
                 </h2>
                 <p className="text-slate-400 text-sm">{gameStatus || 'Game in progress'}</p>
             </div>
         </div>

         {config.isBot && engineEval && (
             <div className="hidden md:flex flex-col items-end px-4 border-r border-slate-700">
                 <div className="flex items-center gap-2 text-amber-500 font-bold font-mono text-lg">
                     <Activity size={18} />
                     {engineEval}
                 </div>
             </div>
         )}
      </div>

      <div className="flex flex-col lg:flex-row gap-8 w-full justify-center items-start">
          {/* Board Area */}
          <div className="flex-1 max-w-[600px] flex flex-col gap-2 w-full relative">
              {/* Game Over Overlay */}
              {isGameOver && gameResult && (
                  <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/60 backdrop-blur-sm rounded-lg">
                      <div className="bg-slate-900 border-2 border-amber-500 p-8 rounded-2xl shadow-2xl text-center animate-bounce-in">
                          <div className="text-4xl font-bold mb-2 uppercase text-white">
                              {gameResult === 'win' ? 'Victory!' : gameResult === 'loss' ? 'Defeat' : 'Draw'}
                          </div>
                          <div className={`text-2xl font-bold mb-6 flex items-center justify-center gap-2 ${yeloChange >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                              <TrendingUp size={24} /> 
                              {yeloChange > 0 ? '+' : ''}{yeloChange} YELO
                          </div>
                          <button onClick={handleRematch} className="bg-amber-500 hover:bg-amber-600 text-white font-bold py-3 px-8 rounded-full shadow-lg transition-transform hover:scale-105 flex items-center gap-2 mx-auto">
                              <RotateCcw size={20} /> Rematch
                          </button>
                      </div>
                  </div>
              )}

              {/* Top Player (Opponent) */}
              <div className={`flex items-center justify-between p-3 rounded-lg border transition-all ${topActive ? 'bg-slate-700 border-amber-500 shadow-lg shadow-amber-900/20' : 'bg-slate-800 border-slate-700'}`}>
                  <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-slate-600 flex items-center justify-center overflow-hidden relative">
                           {config.isBot ? <BotIcon size={24} className="text-slate-300"/> : <UserIcon size={24} className="text-slate-300"/>}
                           {config.isBot && isEngineThinking && (
                               <div className="absolute inset-0 bg-amber-500/40 animate-pulse border-2 border-amber-500 rounded-full"></div>
                           )}
                      </div>
                      <div>
                          <div className="text-white font-bold flex items-center gap-2">
                             {(topPlayer as BotProfile).name || (topPlayer as User).specialName}
                             {config.isBot && isEngineThinking && (
                                <span className="text-[10px] text-amber-500 font-bold bg-amber-900/50 px-2 rounded-full">Thinking</span>
                             )}
                          </div>
                          <div className="text-xs text-slate-400">YELO: {(topPlayer as BotProfile).yelo || (topPlayer as User).yelo}</div>
                      </div>
                  </div>
                  <div className={`text-2xl font-mono font-bold px-4 py-1 rounded bg-slate-900 ${topActive ? 'text-white' : 'text-slate-500'}`}>
                      {formatTime(topTime)}
                  </div>
              </div>

              {/* The Board */}
              <ChessBoard 
                gamePosition={fen} 
                onPieceDrop={onDrop}
                orientation={isPlayerWhite ? 'white' : 'black'}
              />

              {/* Bottom Player (You) */}
              <div className={`flex items-center justify-between p-3 rounded-lg border transition-all ${bottomActive ? 'bg-slate-700 border-amber-500 shadow-lg shadow-amber-900/20' : 'bg-slate-800 border-slate-700'}`}>
                  <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full overflow-hidden border border-slate-600">
                           <img src={user.avatarUrl} alt="You" className="w-full h-full object-cover"/>
                      </div>
                      <div>
                          <div className="text-white font-bold">{user.specialName}</div>
                          <div className="text-xs text-slate-400">YELO: {user.yelo}</div>
                      </div>
                  </div>
                  <div className={`text-2xl font-mono font-bold px-4 py-1 rounded bg-slate-900 ${bottomActive ? 'text-white' : 'text-slate-500'}`}>
                      {formatTime(bottomTime)}
                  </div>
              </div>
          </div>

          {/* Move History Panel */}
          <div className="w-full lg:w-80 bg-slate-800 rounded-lg border border-slate-700 flex flex-col h-[600px] shadow-xl">
             <div className="p-4 border-b border-slate-700 bg-slate-900/50 rounded-t-lg">
                <h3 className="text-white font-bold flex items-center gap-2">
                   <History size={20} className="text-amber-500" /> Move History
                </h3>
             </div>
             <div ref={moveListRef} className="flex-1 overflow-y-auto p-2 custom-scrollbar bg-slate-850">
                <table className="w-full text-sm">
                   <tbody>
                      {movePairs.map((pair, index) => {
                         const isLastRow = index === movePairs.length - 1;
                         return (
                             <tr key={pair.number} className="hover:bg-slate-800 transition-colors border-b border-slate-800/50">
                                <td className="py-2 text-center text-slate-500 bg-slate-900/30 w-12">{pair.number}.</td>
                                <td className={`py-2 pl-4 font-mono ${isLastRow && !pair.black ? 'text-amber-500 font-bold' : 'text-white'}`}>{pair.white}</td>
                                <td className={`py-2 pl-4 font-mono ${isLastRow && pair.black ? 'text-amber-500 font-bold' : 'text-white'}`}>{pair.black}</td>
                             </tr>
                         );
                      })}
                   </tbody>
                </table>
             </div>
          </div>
      </div>
    </div>
  );
};
