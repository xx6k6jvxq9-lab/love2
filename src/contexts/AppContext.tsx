import React, { createContext, useContext, useState, useEffect } from 'react';
import { Character, Message, Post, Transaction, WorldSetting, ApiConfig, ChatSettings } from '../types';
import { INITIAL_CHARACTERS, INITIAL_WALLET_BALANCE } from '../constants';

interface AppState {
  characters: Character[];
  worldSettings: WorldSetting[];
  apiConfigs: ApiConfig[];
  messages: Record<string, Message[]>; // charId -> messages
  posts: Post[];
  walletBalance: number;
  transactions: Transaction[];
  activeApp: string | null; // 'chat', 'world', 'sleep', 'wallet', 'settings', 'memory', 'sms', 'api' or null (home)
  activeChatId: string | null;
}

interface AppContextType extends AppState {
  setCharacters: React.Dispatch<React.SetStateAction<Character[]>>;
  setWorldSettings: React.Dispatch<React.SetStateAction<WorldSetting[]>>;
  setApiConfigs: React.Dispatch<React.SetStateAction<ApiConfig[]>>;
  addMessage: (charId: string, message: Omit<Message, 'id' | 'timestamp'>) => void;
  importMessages: (charId: string, messages: Message[]) => void;
  deleteMessage: (charId: string, messageId: string) => void;
  clearMessages: (charId: string) => void;
  updateChatSettings: (charId: string, settings: Partial<ChatSettings>) => void;
  addPost: (post: Omit<Post, 'id' | 'timestamp' | 'likes' | 'isLiked'>) => void;
  toggleLike: (postId: string) => void;
  transferMoney: (targetId: string, amount: number, type: 'in' | 'out') => boolean;
  toggleWorldSetting: (id: string) => void;
  saveApiConfig: (config: ApiConfig) => void;
  deleteApiConfig: (id: string) => void;
  setActiveApiConfig: (id: string) => void;
  openApp: (appName: string) => void;
  closeApp: () => void;
  openChat: (charId: string) => void;
  goBack: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [characters, setCharacters] = useState<Character[]>(INITIAL_CHARACTERS);
  const [worldSettings, setWorldSettings] = useState<WorldSetting[]>([
    { id: '1', title: '赛博朋克世界', content: '这是一个高科技低生活的世界，霓虹灯闪烁，义体改造普遍。', isActive: false },
    { id: '2', title: '网络热梗：V我50', content: '今天是肯德基疯狂星期四，V我50。', isActive: true },
  ]);
  const [apiConfigs, setApiConfigs] = useState<ApiConfig[]>([
    {
      id: 'default_gemini',
      provider: 'gemini',
      name: 'Google Gemini (默认)',
      baseUrl: 'https://generativelanguage.googleapis.com/v1beta',
      apiKey: '',
      defaultModel: 'gemini-2.5-flash',
      temperature: 0.7,
      isActive: true,
    }
  ]);
  const [messages, setMessages] = useState<Record<string, Message[]>>({});
  const [posts, setPosts] = useState<Post[]>([]);
  const [walletBalance, setWalletBalance] = useState(INITIAL_WALLET_BALANCE);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [activeApp, setActiveApp] = useState<string | null>(null);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);

  // Initialize empty messages for characters
  useEffect(() => {
    const initialMsgs: Record<string, Message[]> = {};
    characters.forEach(char => {
      if (!messages[char.id]) {
        initialMsgs[char.id] = [
          {
            id: 'init_' + char.id,
            senderId: char.id,
            text: char.greeting,
            timestamp: Date.now(),
            isSelf: false,
            type: 'text',
          }
        ];
      }
    });
    if (Object.keys(initialMsgs).length > 0) {
      setMessages(prev => ({ ...prev, ...initialMsgs }));
    }
  }, [characters]);

  const addMessage = (charId: string, message: Omit<Message, 'id' | 'timestamp'>) => {
    const newMessage: Message = {
      ...message,
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      timestamp: Date.now(),
    };
    setMessages(prev => ({
      ...prev,
      [charId]: [...(prev[charId] || []), newMessage],
    }));
  };

  const deleteMessage = (charId: string, messageId: string) => {
    setMessages(prev => ({
      ...prev,
      [charId]: prev[charId]?.filter(m => m.id !== messageId) || [],
    }));
  };

  const clearMessages = (charId: string) => {
    setMessages(prev => ({
      ...prev,
      [charId]: [],
    }));
  };

  const importMessages = (charId: string, msgs: Message[]) => {
    setMessages(prev => ({
      ...prev,
      [charId]: msgs,
    }));
  };

  const updateChatSettings = (charId: string, settings: Partial<ChatSettings>) => {
    setCharacters(prev => prev.map(c => {
      if (c.id === charId) {
        return {
          ...c,
          chatSettings: {
            muted: false,
            sticky: false,
            ...c.chatSettings,
            ...settings
          }
        };
      }
      return c;
    }));
  };

  const addPost = (post: Omit<Post, 'id' | 'timestamp' | 'likes' | 'isLiked'>) => {
    const newPost: Post = {
      ...post,
      id: Date.now().toString(),
      timestamp: Date.now(),
      likes: 0,
      isLiked: false,
    };
    setPosts(prev => [newPost, ...prev]);
  };

  const toggleLike = (postId: string) => {
    setPosts(prev => prev.map(p => {
      if (p.id === postId) {
        return { ...p, isLiked: !p.isLiked, likes: p.isLiked ? p.likes - 1 : p.likes + 1 };
      }
      return p;
    }));
  };

  const transferMoney = (targetId: string, amount: number, type: 'in' | 'out') => {
    if (type === 'out' && walletBalance < amount) return false;

    setWalletBalance(prev => type === 'out' ? prev - amount : prev + amount);
    
    const newTransaction: Transaction = {
      id: Date.now().toString(),
      amount,
      type,
      targetId,
      timestamp: Date.now(),
    };
    setTransactions(prev => [newTransaction, ...prev]);
    return true;
  };

  const toggleWorldSetting = (id: string) => {
    setWorldSettings(prev => prev.map(setting => 
      setting.id === id ? { ...setting, isActive: !setting.isActive } : setting
    ));
  };

  const saveApiConfig = (config: ApiConfig) => {
    setApiConfigs(prev => {
      const exists = prev.find(c => c.id === config.id);
      let newConfigs;
      if (exists) {
        newConfigs = prev.map(c => c.id === config.id ? config : c);
      } else {
        newConfigs = [...prev, config];
      }
      
      if (config.isActive) {
        newConfigs = newConfigs.map(c => c.id === config.id ? c : { ...c, isActive: false });
      }
      if (!newConfigs.some(c => c.isActive) && newConfigs.length > 0) {
        newConfigs[0].isActive = true;
      }
      return newConfigs;
    });
  };

  const deleteApiConfig = (id: string) => {
    setApiConfigs(prev => {
      const newConfigs = prev.filter(c => c.id !== id);
      if (newConfigs.length > 0 && !newConfigs.some(c => c.isActive)) {
        newConfigs[0].isActive = true;
      }
      return newConfigs;
    });
  };

  const setActiveApiConfig = (id: string) => {
    setApiConfigs(prev => prev.map(c => ({
      ...c,
      isActive: c.id === id
    })));
  };

  const openApp = (appName: string) => {
    setActiveApp(appName);
    setActiveChatId(null);
  };

  const closeApp = () => {
    setActiveApp(null);
    setActiveChatId(null);
  };

  const openChat = (charId: string) => {
    setActiveChatId(charId);
    // If we are not in an app that supports chat, maybe default to 'chat' app?
    // But usually openChat is called from within Chat app or SMS app.
    if (!activeApp) setActiveApp('chat');
  };

  const goBack = () => {
    if (activeChatId) {
      setActiveChatId(null);
    } else {
      setActiveApp(null);
    }
  };

  return (
    <AppContext.Provider value={{
      characters,
      worldSettings,
      apiConfigs,
      messages,
      posts,
      walletBalance,
      transactions,
      activeApp,
      activeChatId,
      setCharacters,
      setWorldSettings,
      setApiConfigs,
      addMessage,
      importMessages,
      deleteMessage,
      clearMessages,
      updateChatSettings,
      addPost,
      toggleLike,
      transferMoney,
      toggleWorldSetting,
      saveApiConfig,
      deleteApiConfig,
      setActiveApiConfig,
      openApp,
      closeApp,
      openChat,
      goBack,
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};
