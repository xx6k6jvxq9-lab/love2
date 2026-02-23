import React, { useState, useRef } from 'react';
import { Character, ChatSettings, WorldSetting } from '../types';
import { useApp } from '../contexts/AppContext';
import { ChevronLeft, ChevronRight, Upload, Link, MessageSquare, Database, Globe, Smile, Image as ImageIcon, Palette, Trash2, X, Bell, Pin, Plus, Download, FileJson, Check } from 'lucide-react';
import { resizeImage } from '../utils';

interface ChatSettingsPanelProps {
  character: Character;
  onBack: () => void;
  onUpdateCharacter: (updates: Partial<Character>) => void;
  onUpdateSettings: (settings: Partial<ChatSettings>) => void;
  onClearHistory: () => void;
}

export const ChatSettingsPanel: React.FC<ChatSettingsPanelProps> = ({
  character,
  onBack,
  onUpdateCharacter,
  onUpdateSettings,
  onClearHistory,
}) => {
  const { worldSettings, messages, importMessages } = useApp();
  const settings = character.chatSettings || {};
  
  // Modals State
  const [activeModal, setActiveModal] = useState<'none' | 'avatar' | 'world' | 'memory' | 'importExport' | 'background' | 'bubble' | 'sticker'>('none');
  
  // Input States
  const [avatarUrl, setAvatarUrl] = useState('');
  const [bgUrl, setBgUrl] = useState('');
  const [memoryText, setMemoryText] = useState(settings.globalMemory || '');
  
  // Refs
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const bgInputRef = useRef<HTMLInputElement>(null);
  const bubbleInputRef = useRef<HTMLInputElement>(null);
  const importInputRef = useRef<HTMLInputElement>(null);
  const stickerInputRef = useRef<HTMLInputElement>(null);

  // Handlers
  const handleAvatarFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        const resized = await resizeImage(file, 500);
        onUpdateCharacter({ avatar: resized });
        setActiveModal('none');
      } catch (err) {
        alert('图片处理失败');
      }
    }
  };

  const handleAvatarUrl = () => {
    if (avatarUrl) {
      onUpdateCharacter({ avatar: avatarUrl });
      setActiveModal('none');
      setAvatarUrl('');
    }
  };

  const handleBgFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        const resized = await resizeImage(file, 800);
        onUpdateSettings({ backgroundImage: resized });
        setActiveModal('none');
      } catch (err) {
        alert('图片处理失败');
      }
    }
  };

  const handleBgUrl = () => {
    if (bgUrl) {
      onUpdateSettings({ backgroundImage: bgUrl });
      setActiveModal('none');
      setBgUrl('');
    }
  };

  const handleBubbleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
     const file = e.target.files?.[0];
    if (file) {
      // JSON config import
      if (file.type === 'application/json' || file.name.endsWith('.json')) {
        const reader = new FileReader();
        reader.onload = (e) => {
          try {
            const data = JSON.parse(e.target.result as string);
            if (data.bubbleColor || data.bubbleImage) {
              onUpdateSettings({ 
                bubbleColor: data.bubbleColor, 
                bubbleImage: data.bubbleImage 
              });
              alert('气泡样式已导入');
            } else {
              alert('无效的气泡配置文件');
            }
          } catch (err) {
            alert('文件解析失败');
          }
        };
        reader.readAsText(file);
        return;
      }

      // Image import
      try {
        const resized = await resizeImage(file, 200);
        onUpdateSettings({ bubbleImage: resized, bubbleColor: undefined });
      } catch (err) {
        alert('图片处理失败');
      }
    }
  }

  const handleExport = () => {
    const data = JSON.stringify(messages[character.id] || [], null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${character.name}_chat.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result as string);
        if (Array.isArray(data)) {
          importMessages(character.id, data);
          alert(`成功导入 ${data.length} 条消息`);
          setActiveModal('none');
        } else {
          alert('无效的文件格式');
        }
      } catch (err) {
        alert('导入失败：文件解析错误');
      }
    };
    reader.readAsText(file);
  };

  const handleStickerImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    // Check if it's a JSON file
    const file = files[0];
    if (file.type === 'application/json' || file.name.endsWith('.json')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = JSON.parse(e.target.result as string);
          let newStickers: string[] = [];
          
          if (Array.isArray(data)) {
            newStickers = data.filter(item => typeof item === 'string');
          } else if (data.stickers && Array.isArray(data.stickers)) {
            newStickers = data.stickers.filter((item: any) => typeof item === 'string');
          }

          if (newStickers.length > 0) {
            const currentStickers = settings.stickers || [];
            onUpdateSettings({ stickers: [...currentStickers, ...newStickers] });
            alert(`成功导入 ${newStickers.length} 个表情包`);
          } else {
            alert('JSON 文件中未找到有效的表情包数据');
          }
        } catch (err) {
          alert('JSON 解析失败');
        }
      };
      reader.readAsText(file);
      return;
    }

    // Fallback to image files (multiple)
    const newStickers: string[] = [];
    for (let i = 0; i < files.length; i++) {
      try {
        const resized = await resizeImage(files[i], 200);
        newStickers.push(resized);
      } catch (err) {
        console.error('Sticker error', err);
      }
    }
    const currentStickers = settings.stickers || [];
    onUpdateSettings({ stickers: [...currentStickers, ...newStickers] });
  };

  const removeSticker = (index: number) => {
    const currentStickers = settings.stickers || [];
    const newStickers = currentStickers.filter((_, i) => i !== index);
    onUpdateSettings({ stickers: newStickers });
  };

  const SectionTitle = ({ children }: { children: React.ReactNode }) => (
    <div className="px-4 py-2 text-xs font-medium text-gray-500 mt-4">{children}</div>
  );

  const SettingRow = ({ 
    icon: Icon, 
    label, 
    rightContent, 
    onClick,
    description
  }: { 
    icon?: any, 
    label: string, 
    rightContent?: React.ReactNode, 
    onClick?: () => void,
    description?: string
  }) => (
    <div 
      className="flex items-center justify-between p-4 bg-white border-b border-gray-50 active:bg-gray-50 transition-colors cursor-pointer first:rounded-t-xl last:rounded-b-xl last:border-b-0"
      onClick={onClick}
    >
      <div className="flex items-center gap-3">
        {Icon && <Icon size={20} className="text-gray-500" />}
        <div className="flex flex-col">
          <span className="text-sm font-medium text-gray-900">{label}</span>
          {description && <span className="text-xs text-gray-400">{description}</span>}
        </div>
      </div>
      <div className="flex items-center gap-2">
        {rightContent}
      </div>
    </div>
  );

  // 预设气泡颜色
  const bubbleColors = [
    '#95EC69', // Default Green
    '#FFFFFF', // White
    '#DBEAFE', // Blue
    '#FCE7F3', // Pink
    '#FEF3C7', // Yellow
    '#E5E7EB', // Gray
    '#DDD6FE', // Purple
    '#D1FAE5', // Light Green
  ];

  return (
    <div className="h-full flex flex-col bg-[#F5F5F7]">
      {/* Header */}
      <div className="h-14 px-4 flex items-center justify-between bg-white/80 backdrop-blur-sm border-b border-gray-100 sticky top-0 z-10">
        <button onClick={onBack} className="p-2 -ml-2 hover:bg-gray-100 rounded-full">
          <ChevronLeft size={24} />
        </button>
        <span className="font-semibold text-lg">聊天设置</span>
        <div className="w-8" />
      </div>

      <div className="flex-1 overflow-y-auto pb-8">
        
        {/* 基本设置 */}
        <SectionTitle>基本设置</SectionTitle>
        <div className="mx-4 rounded-xl overflow-hidden shadow-sm">
          <SettingRow 
            label="角色头像" 
            onClick={() => setActiveModal('avatar')}
            rightContent={
              <>
                <img src={character.avatar} className="w-10 h-10 rounded-full object-cover bg-gray-100 border border-gray-100" />
                <ChevronRight size={16} className="text-gray-400" />
              </>
            }
          />
          <SettingRow 
            icon={Bell}
            label="消息免打扰" 
            rightContent={
              <div 
                onClick={(e) => { e.stopPropagation(); onUpdateSettings({ muted: !settings.muted }); }}
                className={`w-12 h-7 rounded-full p-1 transition-colors cursor-pointer ${settings.muted ? 'bg-[#07C160]' : 'bg-gray-200'}`}
              >
                <div className={`w-5 h-5 bg-white rounded-full shadow-sm transition-transform ${settings.muted ? 'translate-x-5' : ''}`} />
              </div>
            }
          />
           <SettingRow 
            icon={Pin}
            label="置顶聊天" 
            rightContent={
              <div 
                onClick={(e) => { e.stopPropagation(); onUpdateSettings({ sticky: !settings.sticky }); }}
                className={`w-12 h-7 rounded-full p-1 transition-colors cursor-pointer ${settings.sticky ? 'bg-[#07C160]' : 'bg-gray-200'}`}
              >
                <div className={`w-5 h-5 bg-white rounded-full shadow-sm transition-transform ${settings.sticky ? 'translate-x-5' : ''}`} />
              </div>
            }
          />
        </div>

        {/* 聊天记忆设置 */}
        <SectionTitle>聊天记忆设置</SectionTitle>
        <div className="mx-4 rounded-xl overflow-hidden shadow-sm">
           <SettingRow 
            icon={MessageSquare}
            label="记忆对话轮数" 
            rightContent={
              <input 
                type="number" 
                value={settings.contextLimit || 20}
                onChange={(e) => onUpdateSettings({ contextLimit: parseInt(e.target.value) || 20 })}
                onClick={(e) => e.stopPropagation()}
                className="w-16 text-right bg-transparent outline-none text-gray-500 text-sm"
              />
            }
          />
          <SettingRow 
            icon={Database}
            label="导入/导出聊天数据" 
            onClick={() => setActiveModal('importExport')}
            rightContent={<ChevronRight size={16} className="text-gray-400" />}
          />
           <SettingRow 
            icon={Database}
            label="全局记忆系统" 
            description={settings.enableGlobalMemory ? '已开启' : '已关闭'}
            onClick={() => setActiveModal('memory')}
            rightContent={<ChevronRight size={16} className="text-gray-400" />}
          />
          <SettingRow 
            icon={Globe}
            label="读取世界书" 
            description={worldSettings.find(w => w.id === settings.linkedWorldId)?.title || '未选择'}
            onClick={() => setActiveModal('world')}
            rightContent={<ChevronRight size={16} className="text-gray-400" />}
          />
        </div>

        {/* 互动设置 */}
        <SectionTitle>互动设置</SectionTitle>
        <div className="mx-4 rounded-xl overflow-hidden shadow-sm">
          <SettingRow 
            icon={ImageIcon}
            label="设置背景图" 
            onClick={() => setActiveModal('background')}
            rightContent={
              <>
                {settings.backgroundImage && <img src={settings.backgroundImage} className="w-8 h-8 rounded object-cover border border-gray-100" />}
                <ChevronRight size={16} className="text-gray-400" />
              </>
            }
          />
           <SettingRow 
            icon={Palette}
            label="聊天气泡" 
            onClick={() => setActiveModal('bubble')}
            rightContent={
              <div className="flex items-center gap-2">
                {settings.bubbleImage ? (
                   <img src={settings.bubbleImage} className="w-6 h-6 rounded object-cover border border-gray-100" />
                ) : (
                   <div 
                    className="w-6 h-6 rounded-full border border-gray-200" 
                    style={{ backgroundColor: settings.bubbleColor || '#FFFFFF' }}
                  />
                )}
                <ChevronRight size={16} className="text-gray-400" />
              </div>
            }
          />
          <SettingRow 
            icon={Smile}
            label="表情包管理" 
            onClick={() => setActiveModal('sticker')}
            rightContent={
              <div className="flex items-center gap-1">
                <span className="text-xs text-gray-400">{settings.stickers?.length || 0}个</span>
                <ChevronRight size={16} className="text-gray-400" />
              </div>
            }
          />
        </div>

        <div className="px-4 mt-6">
          <button 
            onClick={() => { if(confirm('确定清空？')) onClearHistory(); }}
            className="w-full py-3 bg-white text-red-500 font-medium rounded-xl shadow-sm active:bg-gray-50 transition-colors flex items-center justify-center gap-2"
          >
            <Trash2 size={18} />
            清空聊天记录
          </button>
        </div>
      </div>

      {/* Modals */}
      
      {/* Avatar Modal */}
      {activeModal === 'avatar' && (
        <div className="absolute inset-0 z-50 bg-black/50 flex items-center justify-center p-6 backdrop-blur-sm">
          <div className="bg-white w-full rounded-2xl p-6 shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-bold text-lg">设置头像</h3>
              <button onClick={() => setActiveModal('none')} className="p-1 hover:bg-gray-100 rounded-full">
                <X size={20} className="text-gray-500" />
              </button>
            </div>
            <div className="flex flex-col items-center gap-6">
              <img src={character.avatar} className="w-24 h-24 rounded-full bg-gray-100 object-cover shadow-inner" />
              <div className="w-full space-y-3">
                <button 
                  onClick={() => avatarInputRef.current?.click()}
                  className="w-full py-3 bg-gray-50 hover:bg-gray-100 text-gray-700 rounded-xl font-medium flex items-center justify-center gap-2 transition-colors"
                >
                  <Upload size={20} />
                  上传图片
                </button>
                <input type="file" ref={avatarInputRef} className="hidden" accept="image/*" onChange={handleAvatarFile} />
                <div className="relative">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"><Link size={18} /></div>
                  <input type="text" value={avatarUrl} onChange={(e) => setAvatarUrl(e.target.value)} placeholder="输入图片链接..." className="w-full pl-11 pr-16 py-3 bg-gray-50 rounded-xl outline-none focus:ring-2 focus:ring-blue-500/20 text-sm" />
                  {avatarUrl && <button onClick={handleAvatarUrl} className="absolute right-2 top-1/2 -translate-y-1/2 px-3 py-1.5 bg-blue-500 text-white text-xs font-medium rounded-lg hover:bg-blue-600 transition-colors">确认</button>}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* World Book Modal */}
      {activeModal === 'world' && (
        <div className="absolute inset-0 z-50 bg-black/50 flex items-center justify-center p-6 backdrop-blur-sm">
          <div className="bg-white w-full rounded-2xl p-6 shadow-2xl max-h-[80%] flex flex-col">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-lg">选择世界书</h3>
              <button onClick={() => setActiveModal('none')} className="p-1 hover:bg-gray-100 rounded-full">
                <X size={20} className="text-gray-500" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto space-y-2">
              {worldSettings.map(world => (
                <div 
                  key={world.id}
                  onClick={() => { onUpdateSettings({ linkedWorldId: world.id }); setActiveModal('none'); }}
                  className={`p-4 rounded-xl border-2 cursor-pointer transition-colors ${settings.linkedWorldId === world.id ? 'border-blue-500 bg-blue-50' : 'border-transparent bg-gray-50 hover:bg-gray-100'}`}
                >
                  <div className="font-bold text-gray-900">{world.title}</div>
                  <div className="text-xs text-gray-500 mt-1 line-clamp-2">{world.content}</div>
                </div>
              ))}
              <div 
                onClick={() => { onUpdateSettings({ linkedWorldId: undefined }); setActiveModal('none'); }}
                className={`p-4 rounded-xl border-2 cursor-pointer transition-colors text-center text-gray-500 ${!settings.linkedWorldId ? 'border-gray-300' : 'border-transparent bg-gray-50'}`}
              >
                不使用世界书
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Global Memory Modal */}
      {activeModal === 'memory' && (
        <div className="absolute inset-0 z-50 bg-black/50 flex items-center justify-center p-6 backdrop-blur-sm">
          <div className="bg-white w-full rounded-2xl p-6 shadow-2xl">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-lg">全局记忆系统</h3>
              <button onClick={() => setActiveModal('none')} className="p-1 hover:bg-gray-100 rounded-full">
                <X size={20} className="text-gray-500" />
              </button>
            </div>
            <div className="space-y-4">
               <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                <span className="font-medium">启用全局记忆</span>
                <div 
                  onClick={() => onUpdateSettings({ enableGlobalMemory: !settings.enableGlobalMemory })}
                  className={`w-12 h-7 rounded-full p-1 transition-colors cursor-pointer ${settings.enableGlobalMemory ? 'bg-[#07C160]' : 'bg-gray-200'}`}
                >
                  <div className={`w-5 h-5 bg-white rounded-full shadow-sm transition-transform ${settings.enableGlobalMemory ? 'translate-x-5' : ''}`} />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-2">记忆内容</label>
                <textarea 
                  value={memoryText}
                  onChange={(e) => setMemoryText(e.target.value)}
                  className="w-full h-32 p-3 bg-gray-50 rounded-xl outline-none resize-none text-sm"
                  placeholder="在这里输入需要全局记住的内容..."
                />
              </div>
              <button 
                onClick={() => { onUpdateSettings({ globalMemory: memoryText }); setActiveModal('none'); }}
                className="w-full py-3 bg-blue-500 text-white rounded-xl font-medium"
              >
                保存
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Import/Export Modal */}
      {activeModal === 'importExport' && (
        <div className="absolute inset-0 z-50 bg-black/50 flex items-center justify-center p-6 backdrop-blur-sm">
          <div className="bg-white w-full rounded-2xl p-6 shadow-2xl">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-lg">数据管理</h3>
              <button onClick={() => setActiveModal('none')} className="p-1 hover:bg-gray-100 rounded-full">
                <X size={20} className="text-gray-500" />
              </button>
            </div>
            <div className="space-y-3">
              <button 
                onClick={() => importInputRef.current?.click()}
                className="w-full p-4 bg-blue-50 hover:bg-blue-100 rounded-xl flex items-center gap-3 transition-colors"
              >
                <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white">
                  <Upload size={20} />
                </div>
                <div className="flex-1 text-left">
                  <div className="font-medium text-gray-900">导入数据</div>
                  <div className="text-xs text-gray-500">恢复之前的聊天记录 (JSON)</div>
                </div>
              </button>
              <input type="file" ref={importInputRef} className="hidden" accept=".json" onChange={handleImport} />

              <button 
                onClick={handleExport}
                className="w-full p-4 bg-green-50 hover:bg-green-100 rounded-xl flex items-center gap-3 transition-colors"
              >
                <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center text-white">
                  <Download size={20} />
                </div>
                <div className="flex-1 text-left">
                  <div className="font-medium text-gray-900">导出数据</div>
                  <div className="text-xs text-gray-500">保存当前聊天记录到本地</div>
                </div>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Background Setting Modal */}
      {activeModal === 'background' && (
        <div className="absolute inset-0 z-50 bg-black/50 flex items-center justify-center p-6 backdrop-blur-sm">
          <div className="bg-white w-full rounded-2xl p-6 shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-bold text-lg">设置背景</h3>
              <button onClick={() => setActiveModal('none')} className="p-1 hover:bg-gray-100 rounded-full">
                <X size={20} className="text-gray-500" />
              </button>
            </div>
            <div className="flex flex-col items-center gap-6">
              {settings.backgroundImage && (
                <img src={settings.backgroundImage} className="w-full h-32 rounded-xl bg-gray-100 object-cover shadow-inner" />
              )}
              <div className="w-full space-y-3">
                <button 
                  onClick={() => bgInputRef.current?.click()}
                  className="w-full py-3 bg-gray-50 hover:bg-gray-100 text-gray-700 rounded-xl font-medium flex items-center justify-center gap-2 transition-colors"
                >
                  <ImageIcon size={20} />
                  上传图片
                </button>
                <input type="file" ref={bgInputRef} className="hidden" accept="image/*" onChange={handleBgFile} />
                <div className="relative">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"><Link size={18} /></div>
                  <input type="text" value={bgUrl} onChange={(e) => setBgUrl(e.target.value)} placeholder="输入图片 URL..." className="w-full pl-11 pr-16 py-3 bg-gray-50 rounded-xl outline-none focus:ring-2 focus:ring-blue-500/20 text-sm" />
                  {bgUrl && <button onClick={handleBgUrl} className="absolute right-2 top-1/2 -translate-y-1/2 px-3 py-1.5 bg-blue-500 text-white text-xs font-medium rounded-lg hover:bg-blue-600 transition-colors">确认</button>}
                </div>
                {settings.backgroundImage && (
                   <button 
                    onClick={() => { onUpdateSettings({ backgroundImage: undefined }); setActiveModal('none'); }}
                    className="w-full py-2 text-red-500 text-sm"
                   >
                     移除背景
                   </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Sticker Modal */}
      {activeModal === 'sticker' && (
        <div className="absolute inset-0 z-50 bg-black/50 flex items-center justify-center p-6 backdrop-blur-sm">
          <div className="bg-white w-full rounded-2xl p-6 shadow-2xl max-h-[80%] flex flex-col">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-lg">表情包管理</h3>
              <button onClick={() => setActiveModal('none')} className="p-1 hover:bg-gray-100 rounded-full">
                <X size={20} className="text-gray-500" />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto mb-4">
              <div className="grid grid-cols-4 gap-3">
                {/* Upload Button */}
                <button 
                  onClick={() => stickerInputRef.current?.click()}
                  className="aspect-square bg-gray-50 rounded-xl flex flex-col items-center justify-center border-2 border-dashed border-gray-300 text-gray-400 hover:border-blue-400 hover:text-blue-500 transition-colors"
                >
                  <Plus size={24} />
                  <span className="text-[10px] mt-1">添加</span>
                </button>

                {/* Stickers List */}
                {(settings.stickers || []).map((sticker, index) => (
                  <div key={index} className="relative aspect-square bg-gray-50 rounded-xl overflow-hidden group border border-gray-100">
                    <img src={sticker} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => removeSticker(index)}
                        className="p-1.5 bg-white rounded-full text-red-500 hover:bg-red-50"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="text-xs text-gray-400 text-center">
              支持图片 (JPG, PNG, GIF) 或表情包数据包 (JSON)
            </div>
            <input type="file" ref={stickerInputRef} className="hidden" multiple accept="image/*,.json" onChange={handleStickerImport} />
          </div>
        </div>
      )}

      {/* Bubble Setting Modal */}
      {activeModal === 'bubble' && (
        <div className="absolute inset-0 z-50 bg-black/50 flex items-center justify-center p-6 backdrop-blur-sm">
          <div className="bg-white w-full rounded-2xl p-6 shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-bold text-lg">气泡样式</h3>
              <button onClick={() => setActiveModal('none')} className="p-1 hover:bg-gray-100 rounded-full">
                <X size={20} className="text-gray-500" />
              </button>
            </div>
            
            <div className="space-y-6">
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-3">选择颜色</label>
                <div className="grid grid-cols-4 gap-4">
                  {bubbleColors.map(color => (
                    <div 
                      key={color}
                      onClick={() => onUpdateSettings({ bubbleColor: color, bubbleImage: undefined })}
                      className={`w-12 h-12 rounded-full border-2 cursor-pointer flex items-center justify-center transition-all ${settings.bubbleColor === color && !settings.bubbleImage ? 'border-blue-500 ring-2 ring-blue-100' : 'border-gray-200'}`}
                      style={{ backgroundColor: color }}
                    >
                      {settings.bubbleColor === color && !settings.bubbleImage && <Check size={16} className="text-gray-600" />}
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-500 mb-3">自定义图片</label>
                {settings.bubbleImage ? (
                  <div className="relative w-full h-24 rounded-xl overflow-hidden border border-gray-200 group">
                    <img src={settings.bubbleImage} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => onUpdateSettings({ bubbleImage: undefined })}
                        className="px-3 py-1.5 bg-white rounded-lg text-xs font-medium text-red-500"
                      >
                        移除
                      </button>
                    </div>
                  </div>
                ) : (
                  <button 
                    onClick={() => bubbleInputRef.current?.click()}
                    className="w-full h-24 border-2 border-dashed border-gray-300 rounded-xl flex flex-col items-center justify-center text-gray-400 hover:border-blue-400 hover:text-blue-500 transition-colors"
                  >
                    <Upload size={24} className="mb-1" />
                    <span className="text-xs">上传气泡背景图</span>
                  </button>
                )}
                <input type="file" ref={bubbleInputRef} className="hidden" accept="image/*,.json" onChange={handleBubbleFile} />
                
                <div className="text-center mt-2">
                   <button 
                    onClick={() => bubbleInputRef.current?.click()}
                    className="text-xs text-blue-500 hover:underline"
                   >
                     导入气泡配置文件 (.json)
                   </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
