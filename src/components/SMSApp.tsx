import React from 'react';
import { Character, Message } from '../types';
import { ChevronRight } from 'lucide-react';

interface SMSAppProps {
  characters: Character[];
  messages: Record<string, Message[]>;
  onSelectChat: (characterId: string) => void;
}

export default function SMSApp({ characters, messages, onSelectChat }: SMSAppProps) {
  return (
    <div className="flex flex-col h-full bg-white">
      <div className="px-4 py-6 pb-2">
        <h1 className="text-2xl font-bold text-gray-900">信息</h1>
      </div>
      
      <div className="flex-1 overflow-y-auto">
        {characters.map(char => {
          const charMessages = messages[char.id] || [];
          const lastMessage = charMessages[charMessages.length - 1];
          
          return (
            <div 
              key={char.id}
              onClick={() => onSelectChat(char.id)}
              className="flex items-center px-4 py-3 border-b border-gray-100 hover:bg-gray-50 active:bg-gray-100 cursor-pointer transition-colors"
            >
              <img src={char.avatar} alt={char.name} className="w-12 h-12 rounded-full object-cover" />
              <div className="ml-3 flex-1 min-w-0">
                <div className="flex justify-between items-baseline mb-1">
                  <h3 className="text-base font-medium text-gray-900 truncate">{char.name}</h3>
                  <span className="text-xs text-gray-400">
                    {lastMessage ? new Date(lastMessage.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : ''}
                  </span>
                </div>
                <p className="text-sm text-gray-500 truncate">
                  {lastMessage?.type === 'text' ? lastMessage.text : 
                   lastMessage?.type === 'image' ? '[图片]' : 
                   lastMessage?.type === 'emoji' ? '[表情]' : 
                   lastMessage?.type === 'transfer' ? '[转账]' : '暂无消息'}
                </p>
              </div>
              <ChevronRight className="w-5 h-5 text-gray-300 ml-2" />
            </div>
          );
        })}
      </div>
    </div>
  );
}
