import React, { useState } from 'react';
import { useApp } from '../contexts/AppContext';
import { ChevronLeft, Video, Info, Plus, Mic, ArrowUp, Image as ImageIcon, Search, SquarePen } from 'lucide-react';

export const SmsScreen: React.FC = () => {
  const { characters, messages, addMessage, goBack } = useApp();
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [inputText, setInputText] = useState('');

  const activeCharacter = characters.find(c => c.id === activeChatId);
  const currentMessages = activeChatId ? messages[activeChatId] : [];

  const handleSend = () => {
    if (!inputText.trim() || !activeChatId) return;
    
    addMessage(activeChatId, {
      senderId: 'user',
      text: inputText,
      isSelf: true,
      type: 'text',
    });
    setInputText('');

    // Simulate reply
    setTimeout(() => {
      const replies = [
        '收到啦！',
        '好的，没问题。',
        '待会聊。',
        '哈哈哈哈',
        '真的吗？',
      ];
      const randomReply = replies[Math.floor(Math.random() * replies.length)];
      addMessage(activeChatId, {
        senderId: activeChatId,
        text: randomReply,
        isSelf: false,
        type: 'text',
      });
    }, 2000);
  };

  // Detail View (Chat)
  if (activeChatId && activeCharacter) {
    return (
      <div className="h-full flex flex-col bg-gradient-to-b from-[#0f172a] via-[#312e81] to-[#4c1d95] text-white">
        {/* Starry Background Effect (Reused) */}
        <div className="absolute inset-0 opacity-30 pointer-events-none">
          <div className="absolute top-10 left-10 w-1 h-1 bg-white rounded-full animate-pulse"></div>
          <div className="absolute top-20 right-20 w-1.5 h-1.5 bg-white rounded-full animate-pulse delay-75"></div>
          <div className="absolute bottom-40 left-1/2 w-1 h-1 bg-white rounded-full animate-pulse delay-150"></div>
        </div>

        {/* iOS Header - Glass */}
        <div className="h-12 px-2 flex items-center justify-between bg-white/10 backdrop-blur-md border-b border-white/10 z-10 sticky top-0">
          <button 
            onClick={() => setActiveChatId(null)} 
            className="flex items-center text-blue-300 -ml-1 pr-2 active:opacity-70"
          >
            <ChevronLeft size={28} />
            <span className="text-[17px] -ml-1">列表</span>
          </button>
          
          <div className="flex flex-col items-center">
            <div className="w-8 h-8 rounded-full overflow-hidden mb-0.5 border border-white/20">
               <img src={activeCharacter.avatar} alt={activeCharacter.name} className="w-full h-full object-cover" />
            </div>
            <span className="text-[10px] text-white/80 font-medium">{activeCharacter.name}</span>
          </div>

          <button className="p-2 text-blue-300 active:opacity-70">
            <Video size={24} />
          </button>
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2 relative z-0">
          <div className="text-center text-[10px] text-white/40 font-medium my-4">
            iMessage
          </div>
          
          {currentMessages.map((msg) => (
            <div key={msg.id} className={`flex ${msg.isSelf ? 'justify-end' : 'justify-start'} mb-1`}>
              {!msg.isSelf && (
                <div className="w-8 h-8 rounded-full overflow-hidden mr-2 self-end mb-1 border border-white/20">
                   <img src={activeCharacter.avatar} alt="avatar" className="w-full h-full object-cover" />
                </div>
              )}
              
              <div className={`max-w-[70%] px-4 py-2 rounded-2xl text-[17px] leading-snug backdrop-blur-sm ${
                msg.isSelf 
                  ? 'bg-blue-500/80 text-white rounded-br-sm border border-blue-400/30' 
                  : 'bg-white/10 text-white rounded-bl-sm border border-white/10'
              }`}>
                {msg.text}
              </div>
            </div>
          ))}
        </div>

        {/* iOS Input Area - Glass */}
        <div className="bg-white/10 backdrop-blur-xl p-2 pb-6 flex items-end gap-3 border-t border-white/10 z-10">
          <button className="p-1.5 bg-white/10 rounded-full text-white/70 mb-1 hover:bg-white/20">
            <Plus size={20} />
          </button>
          
          <div className="flex-1 min-h-[36px] border border-white/20 bg-white/5 rounded-full px-4 py-1.5 flex items-center">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              className="w-full bg-transparent outline-none text-[17px] text-white placeholder-white/30"
              placeholder="iMessage"
            />
          </div>

          {inputText ? (
            <button onClick={handleSend} className="p-1.5 bg-blue-500 rounded-full text-white mb-1 hover:bg-blue-600">
              <ArrowUp size={20} />
            </button>
          ) : (
            <button className="p-1.5 text-white/70 mb-1 hover:text-white">
              <Mic size={24} />
            </button>
          )}
        </div>
      </div>
    );
  }

  // List View - Glass
  return (
    <div className="h-full flex flex-col bg-gradient-to-b from-[#0f172a] via-[#312e81] to-[#4c1d95] text-white">
      {/* Starry Background Effect (Reused) */}
      <div className="absolute inset-0 opacity-30 pointer-events-none">
        <div className="absolute top-10 left-10 w-1 h-1 bg-white rounded-full animate-pulse"></div>
        <div className="absolute top-20 right-20 w-1.5 h-1.5 bg-white rounded-full animate-pulse delay-75"></div>
        <div className="absolute bottom-40 left-1/2 w-1 h-1 bg-white rounded-full animate-pulse delay-150"></div>
      </div>

      {/* iOS List Header */}
      <div className="px-4 pt-4 pb-2 flex items-center justify-between z-10">
        <button onClick={goBack} className="text-blue-300 text-[17px] flex items-center active:opacity-70">
           <ChevronLeft size={24} className="-ml-2" />
           <span className="-ml-1">主屏幕</span>
        </button>
        <button className="text-blue-300 active:opacity-70">
          <SquarePen size={24} />
        </button>
      </div>
      
      <div className="px-4 pb-2 z-10">
        <h1 className="text-3xl font-bold text-white drop-shadow-md">信息</h1>
      </div>

      {/* Search Bar */}
      <div className="px-4 pb-2 z-10">
        <div className="bg-white/10 backdrop-blur-md rounded-xl h-9 flex items-center px-3 gap-2 border border-white/10">
          <Search size={16} className="text-white/50" />
          <span className="text-[17px] text-white/50">搜索</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto pl-4 z-10">
        {characters.map((char, index) => {
          const lastMsg = messages[char.id]?.[messages[char.id].length - 1];
          const isLast = index === characters.length - 1;
          
          return (
            <div 
              key={char.id} 
              onClick={() => setActiveChatId(char.id)}
              className="flex items-center py-2 pr-4 cursor-pointer group active:bg-white/5 rounded-l-xl transition-colors"
            >
              <div className="relative mr-3">
                <img src={char.avatar} alt={char.name} className="w-12 h-12 rounded-full border border-white/20" />
                <div className="absolute -top-0.5 -right-0.5 w-3 h-3 bg-blue-500 rounded-full border-2 border-[#1e1b4b]"></div>
              </div>
              
              <div className={`flex-1 min-w-0 py-2 ${!isLast ? 'border-b border-white/10' : ''}`}>
                <div className="flex justify-between items-baseline mb-0.5">
                  <span className="font-semibold text-white text-[17px]">{char.name}</span>
                  <span className="text-[15px] text-white/40 flex items-center gap-1">
                    {lastMsg ? new Date(lastMsg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : ''}
                    <ChevronLeft size={16} className="rotate-180 text-white/30" />
                  </span>
                </div>
                <p className="text-[15px] text-white/60 truncate leading-tight">
                  {lastMsg ? lastMsg.text : '暂无消息'}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
