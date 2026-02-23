import React from 'react';
import { useApp } from '../contexts/AppContext';
import { ChevronLeft, User, Bell, Shield, HelpCircle, LogOut } from 'lucide-react';

export const SettingsScreen: React.FC = () => {
  const { goBack } = useApp();

  return (
    <div className="h-full flex flex-col bg-gray-50">
      <div className="h-14 px-4 flex items-center justify-between bg-white border-b border-gray-100">
        <button onClick={goBack} className="p-2 -ml-2 hover:bg-gray-100 rounded-full">
          <ChevronLeft size={24} />
        </button>
        <span className="font-semibold">设置</span>
        <div className="w-8" />
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {/* Profile Card */}
        <div className="bg-white p-4 rounded-2xl shadow-sm flex items-center gap-4">
          <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=ShenQing&backgroundColor=e6e6e6" alt="me" className="w-16 h-16 rounded-full bg-gray-100" />
          <div className="flex-1">
            <h3 className="font-bold text-gray-900 text-lg">沈清</h3>
            <p className="text-xs text-gray-500">ID: 888888</p>
          </div>
          <button className="px-4 py-1.5 bg-gray-100 rounded-full text-xs font-medium text-gray-600">
            编辑
          </button>
        </div>

        {/* Settings Groups */}
        <div className="space-y-3">
          <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
            <div className="p-4 flex items-center gap-3 hover:bg-gray-50 cursor-pointer border-b border-gray-50">
              <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600">
                <User size={18} />
              </div>
              <span className="flex-1 text-sm font-medium">账号与安全</span>
            </div>
            <div className="p-4 flex items-center gap-3 hover:bg-gray-50 cursor-pointer">
              <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center text-green-600">
                <Bell size={18} />
              </div>
              <span className="flex-1 text-sm font-medium">消息通知</span>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
            <div className="p-4 flex items-center gap-3 hover:bg-gray-50 cursor-pointer border-b border-gray-50">
              <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center text-purple-600">
                <Shield size={18} />
              </div>
              <span className="flex-1 text-sm font-medium">隐私设置</span>
            </div>
            <div className="p-4 flex items-center gap-3 hover:bg-gray-50 cursor-pointer">
              <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center text-orange-600">
                <HelpCircle size={18} />
              </div>
              <span className="flex-1 text-sm font-medium">帮助与反馈</span>
            </div>
          </div>
        </div>

        <button className="w-full py-3 bg-white text-red-500 font-medium rounded-2xl shadow-sm mt-4">
          退出登录
        </button>
      </div>
    </div>
  );
};
