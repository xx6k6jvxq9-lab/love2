import React from 'react';
import { useApp } from '../contexts/AppContext';
import { HomeScreen } from '../screens/HomeScreen';
import { ChatScreen } from '../screens/ChatScreen';
import { WalletScreen } from '../screens/WalletScreen';
import { WorldBookScreen } from '../screens/WorldBookScreen';
import { SleepScreen } from '../screens/SleepScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { MemoryScreen } from '../screens/MemoryScreen';
import { MomentsScreen } from '../screens/MomentsScreen';
import { SmsScreen } from '../screens/SmsScreen';
import { ApiSettingsScreen } from '../screens/ApiSettingsScreen';
import { StatusBar } from './StatusBar';
import { ChevronLeft } from 'lucide-react';

// Placeholder for other apps
const PlaceholderApp: React.FC<{ title: string }> = ({ title }) => {
  const { goBack } = useApp();
  return (
    <div className="h-full flex flex-col bg-white">
      <div className="h-14 px-4 flex items-center gap-2 border-b border-gray-100">
        <button onClick={goBack} className="p-2 -ml-2 hover:bg-gray-100 rounded-full">
          <ChevronLeft size={24} />
        </button>
        <span className="font-semibold">{title}</span>
      </div>
      <div className="flex-1 flex items-center justify-center text-gray-400">
        功能开发中...
      </div>
    </div>
  );
};

export const PhoneContainer: React.FC = () => {
  const { activeApp } = useApp();

  const renderContent = () => {
    switch (activeApp) {
      case 'chat':
        return <ChatScreen />;
      case 'sms':
        return <SmsScreen />;
      case 'wallet':
        return <WalletScreen />;
      case 'world':
        return <WorldBookScreen />;
      case 'sleep':
        return <SleepScreen />;
      case 'settings':
        return <SettingsScreen />;
      case 'memory':
        return <MemoryScreen />;
      case 'moments':
        return <MomentsScreen />;
      case 'api':
        return <ApiSettingsScreen />;
      default:
        return <HomeScreen />;
    }
  };

  return (
    <div className="w-full h-full min-h-screen bg-gray-200 flex items-center justify-center p-4 font-sans">
      {/* iPhone 12 Mini Frame - Slightly Larger, No Notch, White Border */}
      <div className="relative w-[340px] h-[720px] bg-white rounded-[2.5rem] shadow-2xl border-[6px] border-gray-100 overflow-hidden ring-4 ring-white/50">
        
        {/* Screen Content */}
        <div className="w-full h-full bg-white overflow-hidden rounded-[2.2rem] flex flex-col relative">
          {/* Global Status Bar */}
          <div className="absolute top-0 left-0 w-full z-[50]">
            <StatusBar />
          </div>

          {/* Safe Area Spacer for Status Bar */}
          <div className={`flex-1 flex flex-col overflow-hidden ${activeApp ? 'pt-8' : ''}`}>
            {renderContent()}
          </div>
        </div>

      </div>
    </div>
  );
};
