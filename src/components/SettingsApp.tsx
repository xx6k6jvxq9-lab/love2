import React from 'react';
import { Character } from '../types';
import { Settings as SettingsIcon, User, Bell, Shield, HelpCircle, ChevronRight } from 'lucide-react';

interface SettingsAppProps {
  characters: Character[];
}

export default function SettingsApp({ characters }: SettingsAppProps) {
  return (
    <div className="flex flex-col h-full bg-gray-50">
      <div className="px-4 py-6 pb-2 bg-white sticky top-0 z-10">
        <h1 className="text-2xl font-bold text-gray-900">设置</h1>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {/* User Profile */}
        <div className="bg-white rounded-2xl p-4 shadow-sm flex items-center">
          <img src="https://picsum.photos/seed/user/100/100" alt="User" className="w-16 h-16 rounded-full" />
          <div className="ml-4 flex-1">
            <h2 className="text-lg font-bold text-gray-900">用户</h2>
            <p className="text-sm text-gray-500">ID: 88481234</p>
          </div>
          <ChevronRight className="w-5 h-5 text-gray-400" />
        </div>

        {/* Character Settings */}
        <div>
          <h3 className="text-sm font-bold text-gray-500 mb-2 px-2 uppercase tracking-wider">角色管理</h3>
          <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
            {characters.map((char, idx) => (
              <div key={char.id} className={`flex items-center p-4 hover:bg-gray-50 cursor-pointer ${idx !== characters.length - 1 ? 'border-b border-gray-100' : ''}`}>
                <img src={char.avatar} alt={char.name} className="w-10 h-10 rounded-full" />
                <div className="ml-3 flex-1">
                  <div className="font-medium text-gray-900">{char.name}</div>
                  <div className="text-xs text-gray-500 truncate">{char.persona}</div>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-300" />
              </div>
            ))}
            <div className="flex items-center justify-center p-4 text-pink-500 font-medium hover:bg-gray-50 cursor-pointer border-t border-gray-100">
              + 添加新角色
            </div>
          </div>
        </div>

        {/* General Settings */}
        <div>
          <h3 className="text-sm font-bold text-gray-500 mb-2 px-2 uppercase tracking-wider">通用</h3>
          <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
            <div className="flex items-center p-4 border-b border-gray-100 hover:bg-gray-50 cursor-pointer">
              <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-500 flex items-center justify-center mr-3">
                <Bell className="w-4 h-4" />
              </div>
              <span className="flex-1 text-gray-900">消息通知</span>
              <ChevronRight className="w-5 h-5 text-gray-300" />
            </div>
            <div className="flex items-center p-4 border-b border-gray-100 hover:bg-gray-50 cursor-pointer">
              <div className="w-8 h-8 rounded-full bg-green-100 text-green-500 flex items-center justify-center mr-3">
                <Shield className="w-4 h-4" />
              </div>
              <span className="flex-1 text-gray-900">隐私与安全</span>
              <ChevronRight className="w-5 h-5 text-gray-300" />
            </div>
            <div className="flex items-center p-4 hover:bg-gray-50 cursor-pointer">
              <div className="w-8 h-8 rounded-full bg-orange-100 text-orange-500 flex items-center justify-center mr-3">
                <HelpCircle className="w-4 h-4" />
              </div>
              <span className="flex-1 text-gray-900">帮助与反馈</span>
              <ChevronRight className="w-5 h-5 text-gray-300" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
