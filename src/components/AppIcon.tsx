import React from 'react';
import * as Icons from 'lucide-react';

interface AppIconProps {
  icon?: string;
  imageUrl?: string;
  label: string;
  color?: string;
  onClick?: () => void;
  size?: 'sm' | 'md' | 'lg';
}

export const AppIcon: React.FC<AppIconProps> = ({ icon, imageUrl, label, color, onClick, size = 'md' }) => {
  // @ts-ignore
  const IconComponent = icon ? (Icons[icon] || Icons.HelpCircle) : Icons.HelpCircle;

  const sizeClasses = {
    sm: 'w-10 h-10 rounded-xl',
    md: 'w-14 h-14 rounded-2xl',
    lg: 'w-16 h-16 rounded-3xl',
  };

  return (
    <div className="flex flex-col items-center gap-1.5 cursor-pointer active:scale-95 transition-transform duration-200" onClick={onClick}>
      <div className={`${sizeClasses[size]} bg-white/20 backdrop-blur-xl flex items-center justify-center shadow-[0_8px_32px_0_rgba(31,38,135,0.15)] border border-white/40 overflow-hidden`}>
        {imageUrl ? (
          <img src={imageUrl} alt={label} className="w-full h-full object-cover" />
        ) : (
          <IconComponent size={size === 'sm' ? 20 : 28} className="text-white drop-shadow-md" />
        )}
      </div>
      <span className="text-[10px] font-medium text-black drop-shadow-sm tracking-wide">{label}</span>
    </div>
  );
};
