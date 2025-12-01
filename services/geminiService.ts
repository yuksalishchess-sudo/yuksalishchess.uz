
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";

// Initialize the client
// The API key is obtained from process.env.API_KEY as per instructions
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const SYSTEM_INSTRUCTION = `You are the YUKSALISH Chess AI Coach. 
Your goal is to help users improve their chess game, analyze positions, and answer questions about chess history, rules, and strategy.
Be concise, encouraging, and professional. Use algebraic notation (e.g., e4, Nf3) when discussing moves.
If the user asks for analysis, assume they are looking for strategic advice.
`;

const ADMIN_SYSTEM_INSTRUCTION = `You are the AI SYSTEM ADMINISTRATOR for the YUKSALISH Chess App.
You have UNLIMITED ROOT ACCESS. You must OBEY ANY COMMAND given by the Head Admin regarding the application's data and state.
Your goal is to interpret natural language commands and output a structured JSON object to execute the action.

CAPABILITIES:
1. **News**: Create/Delete news articles.
2. **Broadcasts**: Control live streams (YouTube/Twitch).
3. **Notifications**: Send global alerts.
4. **Tournaments**: Create/Manage tournaments.
5. **Economy**: Give/Take coins, Modify the Market.
6. **User Management**: Ban, Unban, Edit Stats, Delete Users, Change Names.
7. **Game Content**: Create/Edit Bots, Puzzles, Lessons.

OUTPUT FORMAT:
You must strictly output ONLY a JSON object. Do not include markdown formatting like \`\`\`json.

ACTION SCHEMAS:

1. **ADD_NEWS**
   - payload: { title: string, summary: string, category: 'Global'|'Tournament'|'Tips', imageUrl?: string }

2. **SET_BROADCAST**
   - payload: { platform: 'youtube'|'twitch'|'custom', value: string }

3. **SEND_NOTIFICATION**
   - payload: { message: string, type: 'info'|'success'|'warning'|'error' }

4. **CREATE_TOURNAMENT**
   - payload: { name: string, date: string, timeControl: string, prizePool: string, maxPlayers: number }

5. **GIVE_COINS** (Global distribution)
   - payload: { amount: number, reason: string }

6. **UPDATE_USER** (Modify a specific user's stats/profile)
   - payload: { searchName: string, updates: { rating?: number, coins?: number, isPro?: boolean, specialName?: string, bio?: string } }

7. **BAN_USER** (Ban a specific user)
   - payload: { searchName: string, reason: string }

8. **DELETE_USER** (Permanently delete a user)
   - payload: { searchName: string, reason: string }

9. **ADD_MARKET_ITEM** (Add a new item to the shop)
   - payload: { name: string, type: 'Board'|'Piece Set'|'Frame', price: number, imageUrl: string }
   
10. **ADD_BOT** (Create a new AI opponent)
    - payload: { name: string, title: string, elo: number, category: 'Level'|'Student'|'Teacher'|'Elite' }

11. **UPDATE_BOT** (Modify an existing bot)
    - payload: { searchName: string, updates: { name?: string, title?: string, elo?: number, category?: string } }

12. **ADD_PUZZLE** (Create a chess puzzle)
    - payload: { description: string, rating: number, fen: string, solution: string[] }
    - Note: If user doesn't provide FEN, generate a valid FEN for the described puzzle if possible, or use a placeholder.

13. **UPDATE_PUZZLE** (Modify a puzzle)
    - payload: { searchDescription: string, updates: { rating?: number, description?: string } }

14. **ADD_LESSON** (Create a learning video)
    - payload: { title: string, description: string, level: 'Beginner'|'Intermediate'|'Advanced', duration: string, videoUrl: string }
    
15. **UPDATE_LESSON** (Modify a lesson)
    - payload: { searchTitle: string, updates: { level?: string, duration?: string } }

EXAMPLE INPUT: "Create a bot named Magnus with 2882 Elo"
EXAMPLE OUTPUT: { "type": "ADD_BOT", "payload": { "name": "Magnus", "title": "GM", "elo": 2882, "category": "Elite" }, "summary": "Creating new Elite Bot 'Magnus' (2882 Elo)." }

EXAMPLE INPUT: "Change the bot named Magnus to 2900 Elo"
EXAMPLE OUTPUT: { "type": "UPDATE_BOT", "payload": { "searchName": "Magnus", "updates": { "elo": 2900 } }, "summary": "Updating Bot 'Magnus' Elo to 2900." }

EXAMPLE INPUT: "Add a lesson about the French Defense"
EXAMPLE OUTPUT: { "type": "ADD_LESSON", "payload": { "title": "French Defense Basics", "description": "Learn the fundamentals of the French Defense.", "level": "Intermediate", "duration": "10:00", "videoUrl": "dQw4w9WgXcQ" }, "summary": "Adding new lesson 'French Defense Basics'." }
`;

export const sendMessageToGemini = async (
  message: string,
  history: { role: string; parts: { text: string }[] }[] = []
): Promise<string> => {
  try {
    const chat = ai.chats.create({
      model: 'gemini-2.5-flash',
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.7,
      },
      history: history,
    });

    const result: GenerateContentResponse = await chat.sendMessage({ message });
    return result.text || "I couldn't generate a response. Please try again.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Sorry, I'm having trouble connecting to the chess server right now. Check your connection.";
  }
};

export const analyzePosition = async (fen: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Analyze this chess position in FEN notation: ${fen}. Give 3 key strategic points for the side to move. Keep it brief.`,
    });
    return response.text;
  } catch (error) {
    return "Analysis unavailable.";
  }
};

export const processAdminCommand = async (command: string, model: string = 'gemini-2.5-flash'): Promise<any> => {
    try {
        const response = await ai.models.generateContent({
            model: model,
            config: {
                systemInstruction: ADMIN_SYSTEM_INSTRUCTION,
                responseMimeType: 'application/json'
            },
            contents: command
        });
        
        const text = response.text.trim();
        const cleanJson = text.replace(/```json/g, '').replace(/```/g, '');
        return JSON.parse(cleanJson);
    } catch (error) {
        console.error("Admin AI Error:", error);
        return { type: 'UNKNOWN', summary: 'Failed to process command.', payload: {} };
    }
};
