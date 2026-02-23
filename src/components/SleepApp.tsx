import React, { useState } from 'react';
import { Moon, Music, Wind, CloudRain, Volume2 } from 'lucide-react';

export default function SleepApp() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeSound, setActiveSound] = useState('rain');

  const sounds = [
    { id: 'rain', name: '雨声', icon: CloudRain },
    { id: 'wind', name: '微风', icon: Wind },
    { id: 'music', name: '轻音乐', icon: Music },
  ];

  return (
    <div className="flex flex-col h-full bg-gradient-to-b from-[#1A1A2E] to-[#16213E] text-white">
      <div className="px-4 py-6 flex justify-center items-center relative">
        <h1 className="text-xl font-medium tracking-widest text-blue-100">好眠</h1>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center p-6">
        <div className="relative w-48 h-48 mb-12">
          <div className={`absolute inset-0 bg-blue-500/20 rounded-full blur-2xl transition-all duration-3000 ${isPlaying ? 'scale-150 opacity-50' : 'scale-100 opacity-20'}`}></div>
          <div className="absolute inset-0 bg-gradient-to-tr from-blue-400 to-purple-400 rounded-full flex items-center justify-center shadow-lg shadow-blue-900/50">
            <Moon className="w-20 h-20 text-white drop-shadow-md" />
          </div>
        </div>

        <div className="text-center mb-12">
          <h2 className="text-2xl font-light mb-2">晚安，好梦</h2>
          <p className="text-blue-200/60 text-sm">让轻柔的声音伴你入睡</p>
        </div>

        <div className="w-full max-w-xs space-y-6">
          <div className="flex justify-between">
            {sounds.map(sound => {
              const Icon = sound.icon;
              const isActive = activeSound === sound.id;
              return (
                <button
                  key={sound.id}
                  onClick={() => setActiveSound(sound.id)}
                  className={`flex flex-col items-center gap-2 p-3 rounded-2xl transition-all ${isActive ? 'bg-white/10 text-white' : 'text-white/40 hover:text-white/80'}`}
                >
                  <Icon className="w-6 h-6" />
                  <span className="text-xs">{sound.name}</span>
                </button>
              );
            })}
          </div>

          <div className="bg-white/5 rounded-full p-4 flex items-center gap-4">
            <Volume2 className="w-5 h-5 text-white/60" />
            <div className="flex-1 h-1 bg-white/10 rounded-full overflow-hidden">
              <div className="h-full bg-blue-400 w-2/3 rounded-full"></div>
            </div>
          </div>

          <button 
            onClick={() => setIsPlaying(!isPlaying)}
            className="w-full py-4 rounded-full bg-white/10 hover:bg-white/20 transition-colors font-medium tracking-wider"
          >
            {isPlaying ? '暂停' : '开始助眠'}
          </button>
        </div>
      </div>
    </div>
  );
}
