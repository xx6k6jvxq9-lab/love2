export type MessageType = 'text' | 'image' | 'transfer' | 'emoji';

export interface ChatSettings {
  muted?: boolean;
  sticky?: boolean;
  backgroundImage?: string;
  contextLimit?: number;
  bubbleColor?: string;
  bubbleImage?: string;
  linkedWorldId?: string;
  enableGlobalMemory?: boolean;
  globalMemory?: string;
  stickers?: string[];
}

export interface WorldSetting {
  id: string;
  title: string;
  content: string;
  isActive: boolean;
}

export interface ApiConfig {
  id: string;
  provider: 'openai' | 'anthropic' | 'gemini' | 'custom';
  name: string;
  baseUrl: string;
  apiKey: string;
  defaultModel: string;
  temperature: number;
  isActive: boolean;
}

export interface Message {
  id: string;
  senderId: string;
  text?: string;
  imageUrl?: string;
  transferAmount?: number;
  transferStatus?: 'pending' | 'accepted' | 'rejected';
  timestamp: number;
  isSelf: boolean;
  type: MessageType;
}

export interface Character {
  id: string;
  name: string;
  avatar: string;
  gender: string;
  persona: string;
  greeting: string;
  contextMemory: string;
  chatSettings?: ChatSettings;
}

export interface Post {
  id: string;
  authorId: string;
  content: string;
  imageUrl?: string;
  likes: number;
  isLiked: boolean;
  timestamp: number;
}

export interface Transaction {
  id: string;
  amount: number;
  type: 'in' | 'out';
  targetId: string;
  timestamp: number;
}
