import React, { useState, useRef } from 'react';
import { useApp } from '../contexts/AppContext';
import { Character, WorldSetting } from '../types';
import { ChevronLeft, Plus, Edit2, Trash2, Save, X, Globe, Users, Check, BookOpen, Import, Image as ImageIcon } from 'lucide-react';
import { resizeImage } from '../utils';

export const WorldBookScreen: React.FC = () => {
  const { characters, setCharacters, worldSettings, setWorldSettings, toggleWorldSetting, goBack } = useApp();
  const [activeTab, setActiveTab] = useState<'roles' | 'settings'>('roles');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);
  
  // Character Form State
  const [editingCharId, setEditingCharId] = useState<string | null>(null);
  const [isCreatingChar, setIsCreatingChar] = useState(false);
  const [charFormData, setCharFormData] = useState<Partial<Character>>({});

  // Setting Form State
  const [editingSettingId, setEditingSettingId] = useState<string | null>(null);
  const [isCreatingSetting, setIsCreatingSetting] = useState(false);
  const [settingFormData, setSettingFormData] = useState<Partial<WorldSetting>>({});

  // --- Import Handler ---
  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const content = event.target?.result as string;
        if (file.name.endsWith('.json')) {
          const data = JSON.parse(content);
          
          // Helper to generate ID
          const genId = () => Date.now().toString() + Math.random().toString(36).substr(2, 5);

          if (Array.isArray(data)) {
             if (data.length > 0) {
               // Detect Characters
               if (data[0].name && (data[0].persona || data[0].greeting)) {
                 const newChars = data.map((c: any) => ({
                   id: genId(),
                   name: c.name || '未命名',
                   avatar: c.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${genId()}&backgroundColor=ffdfbf`,
                   gender: c.gender || 'female',
                   persona: c.persona || '',
                   greeting: c.greeting || '',
                   contextMemory: c.contextMemory || '',
                 }));
                 setCharacters(prev => [...prev, ...newChars]);
                 alert(`成功导入 ${newChars.length} 个角色`);
               } 
               // Detect Settings
               else if (data[0].title && data[0].content) {
                 const newSettings = data.map((s: any) => ({
                   id: genId(),
                   title: s.title || '未命名设定',
                   content: s.content || '',
                   isActive: s.isActive ?? true
                 }));
                 setWorldSettings(prev => [...prev, ...newSettings]);
                 alert(`成功导入 ${newSettings.length} 条设定`);
               }
               // Detect "World Book" format (common in some AI dungeon apps, often has 'entries' or 'keys')
               else if (data[0].keys && data[0].entry) {
                  const newSettings = data.map((s: any) => ({
                   id: genId(),
                   title: s.keys || '未命名设定',
                   content: s.entry || '',
                   isActive: true
                 }));
                 setWorldSettings(prev => [...prev, ...newSettings]);
                 alert(`成功导入 ${newSettings.length} 条设定 (通用格式)`);
               }
             }
          } else {
             // Single Object
             if (data.name && (data.persona || data.greeting)) {
                setCharacters(prev => [...prev, {
                   id: genId(),
                   name: data.name,
                   avatar: data.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${genId()}&backgroundColor=ffdfbf`,
                   gender: data.gender || 'female',
                   persona: data.persona || '',
                   greeting: data.greeting || '',
                   contextMemory: data.contextMemory || '',
                }]);
                alert('成功导入 1 个角色');
             } else if (data.title && data.content) {
                setWorldSettings(prev => [...prev, {
                   id: genId(),
                   title: data.title,
                   content: data.content,
                   isActive: true
                }]);
                alert('成功导入 1 条设定');
             }
          }
        } else {
          // Treat text/md files as a single world setting
          const newSetting: WorldSetting = {
            id: Date.now().toString(),
            title: file.name.replace(/\.[^/.]+$/, ""), // remove extension
            content: content,
            isActive: true
          };
          setWorldSettings(prev => [...prev, newSetting]);
          alert('成功导入设定');
        }
      } catch (error) {
        alert('导入失败：文件格式错误');
        console.error(error);
      }
      // Reset input
      if (fileInputRef.current) fileInputRef.current.value = '';
    };
    
    reader.readAsText(file);
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        const resizedImage = await resizeImage(file, 500);
        setCharFormData(prev => ({ ...prev, avatar: resizedImage }));
      } catch (error) {
        console.error("Error resizing image:", error);
      }
    }
  };

  // --- Character Handlers ---
  const handleEditChar = (char: Character) => {
    setCharFormData(char);
    setEditingCharId(char.id);
    setIsCreatingChar(false);
  };

  const handleCreateChar = () => {
    setCharFormData({
      name: '',
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${Date.now()}&backgroundColor=ffdfbf`,
      gender: 'female',
      persona: '',
      greeting: '',
      contextMemory: '',
    });
    setEditingCharId(null);
    setIsCreatingChar(true);
  };

  const handleSaveChar = () => {
    if (!charFormData.name || !charFormData.persona) return;

    if (isCreatingChar) {
      const newChar: Character = {
        ...charFormData as Character,
        id: Date.now().toString(),
      };
      setCharacters(prev => [...prev, newChar]);
    } else if (editingCharId) {
      setCharacters(prev => prev.map(c => c.id === editingCharId ? { ...c, ...charFormData } as Character : c));
    }

    setEditingCharId(null);
    setIsCreatingChar(false);
  };

  const handleDeleteChar = (id: string) => {
    if (confirm('确定要删除这个角色吗？')) {
      setCharacters(prev => prev.filter(c => c.id !== id));
    }
  };

  // --- Setting Handlers ---
  const handleEditSetting = (setting: WorldSetting) => {
    setSettingFormData(setting);
    setEditingSettingId(setting.id);
    setIsCreatingSetting(false);
  };

  const handleCreateSetting = () => {
    setSettingFormData({
      title: '',
      content: '',
      isActive: true,
    });
    setEditingSettingId(null);
    setIsCreatingSetting(true);
  };

  const handleSaveSetting = () => {
    if (!settingFormData.title || !settingFormData.content) return;

    if (isCreatingSetting) {
      const newSetting: WorldSetting = {
        ...settingFormData as WorldSetting,
        id: Date.now().toString(),
      };
      setWorldSettings(prev => [...prev, newSetting]);
    } else if (editingSettingId) {
      setWorldSettings(prev => prev.map(s => s.id === editingSettingId ? { ...s, ...settingFormData } as WorldSetting : s));
    }

    setEditingSettingId(null);
    setIsCreatingSetting(false);
  };

  const handleDeleteSetting = (id: string) => {
    if (confirm('确定要删除这个设定吗？')) {
      setWorldSettings(prev => prev.filter(s => s.id !== id));
    }
  };

  // --- Render Views ---

  if (editingCharId || isCreatingChar) {
    return (
      <div className="h-full flex flex-col bg-white">
        <div className="h-14 px-4 flex items-center justify-between bg-gray-50 border-b border-gray-100">
          <button onClick={() => { setEditingCharId(null); setIsCreatingChar(false); }} className="p-2 -ml-2 hover:bg-gray-200 rounded-full">
            <ChevronLeft size={24} />
          </button>
          <span className="font-semibold">{isCreatingChar ? '创建角色' : '编辑角色'}</span>
          <button onClick={handleSaveChar} className="p-2 -mr-2 text-green-600 hover:bg-green-50 rounded-full">
            <Save size={24} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="flex justify-center">
            <div 
              className="relative w-24 h-24 rounded-3xl bg-gray-100 shadow-sm overflow-hidden cursor-pointer group border-2 border-transparent hover:border-blue-400 transition-all"
              onClick={() => avatarInputRef.current?.click()}
            >
              <img src={charFormData.avatar} alt="avatar" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <ImageIcon className="text-white" size={24} />
              </div>
            </div>
            <input 
              type="file" 
              ref={avatarInputRef} 
              className="hidden" 
              accept="image/*" 
              onChange={handleAvatarChange} 
            />
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">姓名</label>
              <input
                type="text"
                value={charFormData.name || ''}
                onChange={e => setCharFormData({ ...charFormData, name: e.target.value })}
                className="w-full px-4 py-3 bg-gray-50 rounded-xl outline-none focus:ring-2 focus:ring-pink-200"
                placeholder="给角色起个名字"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">性别</label>
              <select
                value={charFormData.gender || 'female'}
                onChange={e => setCharFormData({ ...charFormData, gender: e.target.value })}
                className="w-full px-4 py-3 bg-gray-50 rounded-xl outline-none focus:ring-2 focus:ring-pink-200"
              >
                <option value="female">女</option>
                <option value="male">男</option>
                <option value="other">其他</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">人设 (Persona)</label>
              <textarea
                value={charFormData.persona || ''}
                onChange={e => setCharFormData({ ...charFormData, persona: e.target.value })}
                className="w-full px-4 py-3 bg-gray-50 rounded-xl outline-none focus:ring-2 focus:ring-pink-200 min-h-[100px]"
                placeholder="描述角色的性格、外貌、喜好..."
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">开场白</label>
              <textarea
                value={charFormData.greeting || ''}
                onChange={e => setCharFormData({ ...charFormData, greeting: e.target.value })}
                className="w-full px-4 py-3 bg-gray-50 rounded-xl outline-none focus:ring-2 focus:ring-pink-200"
                placeholder="角色第一次见到你时会说什么？"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">上下文记忆点</label>
              <textarea
                value={charFormData.contextMemory || ''}
                onChange={e => setCharFormData({ ...charFormData, contextMemory: e.target.value })}
                className="w-full px-4 py-3 bg-gray-50 rounded-xl outline-none focus:ring-2 focus:ring-pink-200"
                placeholder="角色需要记住的重要信息..."
              />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (editingSettingId || isCreatingSetting) {
    return (
      <div className="h-full flex flex-col bg-white">
        <div className="h-14 px-4 flex items-center justify-between bg-gray-50 border-b border-gray-100">
          <button onClick={() => { setEditingSettingId(null); setIsCreatingSetting(false); }} className="p-2 -ml-2 hover:bg-gray-200 rounded-full">
            <ChevronLeft size={24} />
          </button>
          <span className="font-semibold">{isCreatingSetting ? '添加设定' : '编辑设定'}</span>
          <button onClick={handleSaveSetting} className="p-2 -mr-2 text-green-600 hover:bg-green-50 rounded-full">
            <Save size={24} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">标题</label>
              <input
                type="text"
                value={settingFormData.title || ''}
                onChange={e => setSettingFormData({ ...settingFormData, title: e.target.value })}
                className="w-full px-4 py-3 bg-gray-50 rounded-xl outline-none focus:ring-2 focus:ring-blue-200"
                placeholder="例如：赛博朋克世界观、网络热梗..."
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">内容描述</label>
              <textarea
                value={settingFormData.content || ''}
                onChange={e => setSettingFormData({ ...settingFormData, content: e.target.value })}
                className="w-full px-4 py-3 bg-gray-50 rounded-xl outline-none focus:ring-2 focus:ring-blue-200 min-h-[200px]"
                placeholder="详细描述这个设定，角色将会学习并应用这些知识..."
              />
            </div>
            
            <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl">
               <div 
                 onClick={() => setSettingFormData({ ...settingFormData, isActive: !settingFormData.isActive })}
                 className={`w-6 h-6 rounded-full border-2 flex items-center justify-center cursor-pointer ${settingFormData.isActive ? 'bg-green-500 border-green-500' : 'border-gray-300'}`}
               >
                 {settingFormData.isActive && <Check size={14} className="text-white" />}
               </div>
               <span className="text-sm text-gray-700">默认启用此设定</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-[#FDF6F6]">
      <div className="h-14 px-4 flex items-center justify-between bg-white/80 backdrop-blur-sm border-b border-gray-100">
        <button onClick={goBack} className="p-2 -ml-2 hover:bg-gray-100 rounded-full">
          <ChevronLeft size={24} />
        </button>
        <span className="font-semibold">世界书</span>
        <div className="flex items-center gap-1 -mr-2">
          <input 
            type="file" 
            ref={fileInputRef} 
            className="hidden" 
            accept=".json,.txt,.md" 
            onChange={handleImport} 
          />
          <button 
            onClick={() => fileInputRef.current?.click()} 
            className="p-2 hover:bg-gray-100 rounded-full text-gray-600"
            title="导入"
          >
            <Import size={24} />
          </button>
          <button 
            onClick={activeTab === 'roles' ? handleCreateChar : handleCreateSetting} 
            className="p-2 hover:bg-gray-100 rounded-full"
            title="添加"
          >
            <Plus size={24} />
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex p-2 bg-white border-b border-gray-100">
        <button 
          onClick={() => setActiveTab('roles')}
          className={`flex-1 py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition-colors ${activeTab === 'roles' ? 'bg-pink-100 text-pink-600' : 'text-gray-500 hover:bg-gray-50'}`}
        >
          <Users size={16} />
          角色列表
        </button>
        <button 
          onClick={() => setActiveTab('settings')}
          className={`flex-1 py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition-colors ${activeTab === 'settings' ? 'bg-blue-100 text-blue-600' : 'text-gray-500 hover:bg-gray-50'}`}
        >
          <BookOpen size={16} />
          世界设定
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {activeTab === 'roles' ? (
          <div className="grid grid-cols-1 gap-4">
            {characters.map(char => (
              <div key={char.id} className="bg-white p-4 rounded-2xl shadow-sm flex items-center gap-4">
                <img src={char.avatar} alt={char.name} className="w-16 h-16 rounded-2xl bg-gray-100" />
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-gray-900">{char.name}</h3>
                  <p className="text-xs text-gray-500 line-clamp-2 mt-1">{char.persona}</p>
                </div>
                <div className="flex flex-col gap-2">
                  <button onClick={() => handleEditChar(char)} className="p-2 text-gray-400 hover:text-blue-500 hover:bg-blue-50 rounded-lg">
                    <Edit2 size={18} />
                  </button>
                  <button onClick={() => handleDeleteChar(char.id)} className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg">
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))}
            {characters.length === 0 && (
              <div className="text-center text-gray-400 py-10">
                暂无角色，点击右上角添加
              </div>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {worldSettings.map(setting => (
              <div key={setting.id} className={`bg-white p-4 rounded-2xl shadow-sm border-l-4 ${setting.isActive ? 'border-green-500' : 'border-gray-300'}`}>
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Globe size={18} className={setting.isActive ? 'text-green-500' : 'text-gray-400'} />
                    <h3 className="font-bold text-gray-900">{setting.title}</h3>
                  </div>
                  <div className="flex items-center gap-1">
                    <button 
                      onClick={() => toggleWorldSetting(setting.id)}
                      className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${setting.isActive ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-500'}`}
                    >
                      {setting.isActive ? '已启用' : '未启用'}
                    </button>
                  </div>
                </div>
                <p className="text-sm text-gray-600 line-clamp-3 mb-3 bg-gray-50 p-3 rounded-xl">
                  {setting.content}
                </p>
                <div className="flex justify-end gap-2">
                  <button onClick={() => handleEditSetting(setting)} className="p-2 text-gray-400 hover:text-blue-500 hover:bg-blue-50 rounded-lg">
                    <Edit2 size={16} />
                  </button>
                  <button onClick={() => handleDeleteSetting(setting.id)} className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
             {worldSettings.length === 0 && (
              <div className="text-center text-gray-400 py-10">
                暂无世界设定，点击右上角添加
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
