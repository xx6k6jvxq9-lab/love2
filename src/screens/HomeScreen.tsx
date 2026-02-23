import React, { useState, useEffect } from 'react';
import { useApp } from '../contexts/AppContext';
import { AppIcon } from '../components/AppIcon';
import { Settings, Brain, MessageSquare } from 'lucide-react';

export const HomeScreen: React.FC = () => {
  const { openApp } = useApp();
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="h-full flex flex-col relative overflow-hidden">
      {/* Wallpaper */}
      <div className="absolute inset-0 z-0">
        <img 
          src="https://c-ssl.duitang.com/uploads/blog/202312/07/bYS2pPewsLZ7GZn.jpeg" 
          alt="wallpaper" 
          className="w-full h-full object-cover"
          referrerPolicy="no-referrer"
        />
      </div>

      {/* Clock Widget */}
      <div className="px-6 pt-12 pb-2 z-10">
        <div className="w-full h-32 bg-black/10 backdrop-blur-xl rounded-3xl shadow-xl border border-white/20 flex flex-col items-center justify-center text-white">
          <span className="text-6xl font-bold tracking-wider drop-shadow-[0_4px_4px_rgba(0,0,0,0.25)]">
            {time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })}
          </span>
          <span className="text-base text-white font-semibold mt-1 drop-shadow-md tracking-wide">
            {time.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })}
          </span>
        </div>
      </div>

      {/* Main Grid */}
      <div className="flex-1 px-6 pt-2 grid grid-cols-4 gap-x-4 gap-y-6 content-start z-10">
        <AppIcon imageUrl="https://i.pinimg.com/736x/03/66/5f/03665f1f284c136d1b1b1f77a40df122.jpg" label="Chat" onClick={() => openApp('chat')} />
        <AppIcon imageUrl="https://i.pinimg.com/736x/03/66/5f/03665f1f284c136d1b1b1f77a40df122.jpg" label="世界书" onClick={() => openApp('world')} />
        <AppIcon imageUrl="https://i.pinimg.com/736x/03/66/5f/03665f1f284c136d1b1b1f77a40df122.jpg" label="好眠" onClick={() => openApp('sleep')} />
        <AppIcon imageUrl="https://i.pinimg.com/736x/03/66/5f/03665f1f284c136d1b1b1f77a40df122.jpg" label="钱包" onClick={() => openApp('wallet')} />
        <AppIcon imageUrl="https://i.pinimg.com/736x/03/66/5f/03665f1f284c136d1b1b1f77a40df122.jpg" label="API" onClick={() => openApp('api')} />
      </div>

      {/* Dock */}
      <div className="mx-4 mb-4 p-4 bg-white/10 backdrop-blur-xl rounded-[2.5rem] flex justify-around items-center shadow-lg border border-white/20 z-10">
        <div className="flex flex-col items-center gap-1 cursor-pointer active:scale-95 transition-transform" onClick={() => openApp('settings')}>
          <div className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center border border-white/30 shadow-sm overflow-hidden">
            <img src="https://i.pinimg.com/736x/03/66/5f/03665f1f284c136d1b1b1f77a40df122.jpg" alt="Settings" className="w-full h-full object-cover" />
          </div>
          <span className="text-[10px] text-black font-medium">设置</span>
        </div>
        
        <div className="flex flex-col items-center gap-1 cursor-pointer active:scale-95 transition-transform" onClick={() => openApp('memory')}>
          <div className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center border border-white/30 shadow-sm overflow-hidden">
            <img src="https://i.pinimg.com/736x/03/66/5f/03665f1f284c136d1b1b1f77a40df122.jpg" alt="Memory" className="w-full h-full object-cover" />
          </div>
          <span className="text-[10px] text-black font-medium">记忆</span>
        </div>

        <div className="flex flex-col items-center gap-1 cursor-pointer active:scale-95 transition-transform" onClick={() => openApp('sms')}>
          <div className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center border border-white/30 shadow-sm overflow-hidden">
            <img src="https://i.pinimg.com/736x/03/66/5f/03665f1f284c136d1b1b1f77a40df122.jpg" alt="SMS" className="w-full h-full object-cover" />
          </div>
          <span className="text-[10px] text-black font-medium">短信</span>
        </div>
      </div>
    </div>
  );
};
