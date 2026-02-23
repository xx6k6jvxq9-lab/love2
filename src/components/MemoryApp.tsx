import React from 'react';
import { Character } from '../types';
import { Brain, Edit3 } from 'lucide-react';

interface MemoryAppProps {
  characters: Character[];
}

export default function MemoryApp({ characters }: MemoryAppProps) {
  return (
    <div className="flex flex-col h-full bg-gray-50">
      <div className="px-4 py-6 pb-2 bg-white sticky top-0 z-10 border-b border-gray-100">
        <h1 className="text-2xl font-bold text-gray-900">记忆管理</h1>
        <p className="text-sm text-gray-500 mt-1">管理角色对你的上下文记忆</p>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {characters.map(char => (
          <div key={char.id} className="bg-white rounded-2xl p-4 shadow-sm">
            <div className="flex items-center mb-4">
              <img src={char.avatar} alt={char.name} className="w-12 h-12 rounded-full" />
              <div className="ml-3 flex-1">
                <h3 className="font-bold text-gray-900">{char.name}</h3>
                <p className="text-xs text-pink-500 bg-pink-50 inline-block px-2 py-1 rounded-md mt-1">
                  当前记忆点: {char.contextMemory.length} 字
                </p>
              </div>
              <button className="p-2 text-gray-400 hover:text-pink-500 transition-colors bg-gray-50 rounded-full">
                <Edit3 className="w-5 h-5" />
              </button>
            </div>
            
            <div className="bg-gray-50 rounded-xl p-3 relative">
              <Brain className="w-4 h-4 text-gray-400 absolute top-3 left-3" />
              <p className="text-sm text-gray-600 pl-6 leading-relaxed">
                {char.contextMemory}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
