import React, { useState, useEffect, useRef } from 'react';
import { Message, Character } from '../types';
import { ChevronLeft, MoreHorizontal, Image as ImageIcon, Smile, Mic, Plus, Send } from 'lucide-react';

interface ChatAppProps {
  character: Character;
  messages: Message[];
  onBack: () => void;
  onSendMessage: (msg: Omit<Message, 'id' | 'timestamp'>) => void;
}

export default function ChatApp({ character, messages, onBack, onSendMessage }: ChatAppProps) {
  const [inputText, setInputText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = () => {
    if (!inputText.trim()) return;
    onSendMessage({
      senderId: 'user',
      text: inputText,
      isSelf: true,
      type: 'text',
    });
    setInputText('');
  };

  const renderMessage = (msg: Message) => {
    if (msg.type === 'transfer') {
      return (
        <div className={`flex ${msg.isSelf ? 'justify-end' : 'justify-start'} mb-4`}>
          {!msg.isSelf && (
            <img src={character.avatar} alt="avatar" className="w-8 h-8 rounded-full mr-2 self-end" />
          )}
          <div className={`max-w-[70%] rounded-2xl p-3 ${msg.isSelf ? 'bg-[#F9A8D4] text-white' : 'bg-[#FDE68A] text-[#92400E]'}`}>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-white/50 flex items-center justify-center">
                <span className="text-lg">¥</span>
              </div>
              <div>
                <div className="font-bold text-lg">¥ {msg.transferAmount?.toFixed(2)}</div>
                <div className="text-xs opacity-80">
                  {msg.transferStatus === 'accepted' ? '已收款' : '待收款'}
                </div>
              </div>
            </div>
          </div>
          {msg.isSelf && (
            <img src="https://picsum.photos/seed/user/100/100" alt="avatar" className="w-8 h-8 rounded-full ml-2 self-end" />
          )}
        </div>
      );
    }

    if (msg.type === 'emoji' || msg.type === 'image') {
      return (
        <div className={`flex ${msg.isSelf ? 'justify-end' : 'justify-start'} mb-4`}>
          {!msg.isSelf && (
            <img src={character.avatar} alt="avatar" className="w-8 h-8 rounded-full mr-2 self-end" />
          )}
          <img src={msg.imageUrl} alt="media" className="max-w-[60%] rounded-2xl" />
          {msg.isSelf && (
            <img src="https://picsum.photos/seed/user/100/100" alt="avatar" className="w-8 h-8 rounded-full ml-2 self-end" />
          )}
        </div>
      );
    }

    return (
      <div className={`flex ${msg.isSelf ? 'justify-end' : 'justify-start'} mb-4`}>
        {!msg.isSelf && (
          <img src={character.avatar} alt="avatar" className="w-8 h-8 rounded-full mr-2 self-end" />
        )}
        <div className={`max-w-[70%] rounded-2xl p-3 text-sm ${msg.isSelf ? 'bg-[#C4F0C5] text-gray-800' : 'bg-white text-gray-800 shadow-sm'}`}>
          {msg.text}
        </div>
        {msg.isSelf && (
          <img src="https://picsum.photos/seed/user/100/100" alt="avatar" className="w-8 h-8 rounded-full ml-2 self-end" />
        )}
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full bg-[#FDF8F5]">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-white/80 backdrop-blur-md border-b border-pink-100 z-10 sticky top-0">
        <button onClick={onBack} className="p-2 -ml-2 text-pink-400 hover:bg-pink-50 rounded-full transition-colors">
          <ChevronLeft className="w-6 h-6" />
        </button>
        <div className="flex flex-col items-center">
          <span className="font-medium text-gray-800">{character.name}</span>
        </div>
        <button className="p-2 -mr-2 text-pink-400 hover:bg-pink-50 rounded-full transition-colors">
          <MoreHorizontal className="w-6 h-6" />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {messages.map((msg) => (
          <React.Fragment key={msg.id}>
            {renderMessage(msg)}
          </React.Fragment>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="bg-[#F5F5F5] p-3 pb-6 border-t border-gray-200">
        <div className="flex items-center gap-2">
          <button className="p-2 text-gray-500 hover:text-pink-500 transition-colors">
            <Mic className="w-6 h-6" />
          </button>
          <div className="flex-1 bg-white rounded-full flex items-center px-4 py-2 shadow-sm">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSend()}
              placeholder="发消息..."
              className="flex-1 bg-transparent outline-none text-sm"
            />
            <button className="p-1 text-gray-400 hover:text-pink-500 transition-colors">
              <Smile className="w-5 h-5" />
            </button>
          </div>
          {inputText.trim() ? (
            <button onClick={handleSend} className="p-2 bg-pink-400 text-white rounded-full shadow-sm hover:bg-pink-500 transition-colors">
              <Send className="w-5 h-5" />
            </button>
          ) : (
            <button className="p-2 text-gray-500 hover:text-pink-500 transition-colors">
              <Plus className="w-6 h-6" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
