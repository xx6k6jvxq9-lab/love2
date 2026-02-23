import React from 'react';
import { useApp } from '../contexts/AppContext';
import { ChevronLeft, Brain, Sparkles } from 'lucide-react';

export const MemoryScreen: React.FC = () => {
  const { characters, goBack } = useApp();

  return (
    <div className="h-full flex flex-col bg-[#FDF6F6]">
      <div className="h-14 px-4 flex items-center justify-between bg-white/80 backdrop-blur-sm border-b border-gray-100">
        <button onClick={goBack} className="p-2 -ml-2 hover:bg-gray-100 rounded-full">
          <ChevronLeft size={24} />
        </button>
        <span className="font-semibold">记忆碎片</span>
        <div className="w-8" />
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {characters.map(char => (
          <div key={char.id} className="bg-white p-5 rounded-2xl shadow-sm border border-pink-50">
            <div className="flex items-center gap-3 mb-3">
              <img src={char.avatar} alt={char.name} className="w-10 h-10 rounded-full bg-gray-100" />
              <span className="font-bold text-gray-800">{char.name}</span>
              <div className="ml-auto px-2 py-1 bg-pink-100 text-pink-600 text-[10px] rounded-full flex items-center gap-1">
                <Brain size={12} />
                <span>核心记忆</span>
              </div>
            </div>
            <div className="bg-gray-50 p-3 rounded-xl text-sm text-gray-600 leading-relaxed relative overflow-hidden">
              <Sparkles size={16} className="absolute top-2 right-2 text-yellow-400 opacity-50" />
              {char.contextMemory || '暂无记忆...'}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
