import React, { useState } from 'react';
import { useApp } from '../contexts/AppContext';
import { ChevronLeft, CloudRain, Wind, Waves, Music, Play, Pause } from 'lucide-react';

const SOUNDS = [
  { id: 'rain', name: '雨声', icon: CloudRain, color: 'bg-blue-500' },
  { id: 'wind', name: '风声', icon: Wind, color: 'bg-gray-400' },
  { id: 'waves', name: '海浪', icon: Waves, color: 'bg-cyan-500' },
  { id: 'piano', name: '钢琴', icon: Music, color: 'bg-purple-500' },
];

export const SleepScreen: React.FC = () => {
  const { goBack } = useApp();
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [timer, setTimer] = useState<number | null>(null);

  const toggleSound = (id: string) => {
    if (playingId === id) {
      setPlayingId(null);
    } else {
      setPlayingId(id);
    }
  };

  return (
    <div className="h-full flex flex-col bg-[#1A1B26] text-white">
      <div className="h-14 px-4 flex items-center justify-between border-b border-white/10">
        <button onClick={goBack} className="p-2 -ml-2 hover:bg-white/10 rounded-full">
          <ChevronLeft size={24} />
        </button>
        <span className="font-semibold">好眠</span>
        <div className="w-8" />
      </div>

      <div className="flex-1 p-6 flex flex-col items-center">
        <div className="mt-8 mb-12 relative">
          <div className={`w-48 h-48 rounded-full flex items-center justify-center border-4 border-white/20 ${playingId ? 'animate-pulse' : ''}`}>
            <div className="w-40 h-40 rounded-full bg-indigo-500/20 flex items-center justify-center backdrop-blur-sm">
              {playingId ? <Pause size={48} /> : <Play size={48} className="ml-2" />}
            </div>
          </div>
          {playingId && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-64 h-64 border border-white/5 rounded-full animate-ping opacity-20"></div>
            </div>
          )}
        </div>

        <h2 className="text-2xl font-light mb-2">
          {playingId ? SOUNDS.find(s => s.id === playingId)?.name : '选择助眠白噪音'}
        </h2>
        <p className="text-white/50 text-sm mb-12">
          {playingId ? '正在播放...' : '放松身心，安然入睡'}
        </p>

        <div className="grid grid-cols-2 gap-4 w-full">
          {SOUNDS.map(sound => (
            <button
              key={sound.id}
              onClick={() => toggleSound(sound.id)}
              className={`p-4 rounded-2xl flex items-center gap-4 transition-all ${
                playingId === sound.id ? 'bg-white/20 ring-1 ring-white/50' : 'bg-white/5 hover:bg-white/10'
              }`}
            >
              <div className={`w-10 h-10 rounded-full ${sound.color} flex items-center justify-center`}>
                <sound.icon size={20} className="text-white" />
              </div>
              <span className="font-medium">{sound.name}</span>
            </button>
          ))}
        </div>

        <div className="mt-auto w-full">
          <div className="flex justify-between text-xs text-white/40 mb-2">
            <span>定时关闭</span>
            <span>{timer ? `${timer}分钟` : '未设置'}</span>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-2">
            {[15, 30, 60, 90].map(t => (
              <button
                key={t}
                onClick={() => setTimer(t === timer ? null : t)}
                className={`px-4 py-2 rounded-full text-xs whitespace-nowrap ${
                  timer === t ? 'bg-indigo-500 text-white' : 'bg-white/10 text-white/60'
                }`}
              >
                {t}分钟
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
