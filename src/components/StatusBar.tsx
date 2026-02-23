import React, { useState, useEffect } from 'react';
import { Wifi, Battery, Signal } from 'lucide-react';

export const StatusBar: React.FC = () => {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="w-full h-8 px-6 flex justify-between items-center text-xs font-medium text-gray-800 z-50">
      <span>
        {time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })}
      </span>
      <div className="flex items-center gap-1.5">
        <Signal size={14} className="fill-current" />
        <Wifi size={14} />
        <Battery size={14} className="fill-current" />
      </div>
    </div>
  );
};
