import React, { useState } from 'react';
import { useApp } from '../contexts/AppContext';
import { ChevronLeft, MoreHorizontal, Send, Image as ImageIcon, Mic, Smile, PlusCircle, MessageCircle, Compass, User, Search, Plus, UserPlus, X, Wallet, Link, ArrowRight, Bell, BellOff, Pin, Trash2, Clock, FileText, ChevronRight, Users, Tag } from 'lucide-react';
import { Message, Character, ChatSettings } from '../types';
import { MomentsScreen } from './MomentsScreen';
import { ChatSettingsPanel } from '../components/ChatSettingsPanel';
import { resizeImage } from '../utils';

export const ChatScreen: React.FC = () => {
  const { characters, setCharacters, messages, activeChatId, openChat, goBack, addMessage, transferMoney, walletBalance, clearMessages, updateChatSettings, apiConfigs } = useApp();
  const [inputText, setInputText] = React.useState('');
  const [showEmoji, setShowEmoji] = React.useState(false);
  const [emojiTab, setEmojiTab] = React.useState<'emoji' | 'sticker'>('emoji');
  const [showPlusMenu, setShowPlusMenu] = React.useState(false);
  const [isTyping, setIsTyping] = React.useState(false);
  
  // Transfer Modal State
  const [showTransferModal, setShowTransferModal] = React.useState(false);
  const [transferAmount, setTransferAmount] = React.useState('');
  const [transferType, setTransferType] = React.useState<'out' | 'in'>('out');

  // Add Character Modal State
  const [showAddCharModal, setShowAddCharModal] = React.useState(false);
  const [addMode, setAddMode] = React.useState<'menu' | 'create' | 'link'>('menu');
  const [formData, setFormData] = React.useState<Partial<Character>>({});
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  
  // Avatar Edit State
  const [showAvatarEditModal, setShowAvatarEditModal] = React.useState(false);
  const [avatarUrlInput, setAvatarUrlInput] = React.useState('');
  const avatarEditInputRef = React.useRef<HTMLInputElement>(null);
  
  // Chat Details State
  const [showChatDetails, setShowChatDetails] = React.useState(false);
  const bgInputRef = React.useRef<HTMLInputElement>(null);

  const messagesEndRef = React.useRef<HTMLDivElement>(null);
  
  // Navigation State for Chat App
  const [activeTab, setActiveTab] = useState<'chats' | 'contacts' | 'discover' | 'me'>('chats');
  const [view, setView] = useState<'main' | 'moments'>('main');

  const activeCharacter = characters.find(c => c.id === activeChatId);
  const currentMessages = activeChatId ? messages[activeChatId] : [];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'auto' });
  };

  // Only scroll on new messages, not on mount to prevent jump
  React.useEffect(() => {
    if (currentMessages.length > 0) {
      scrollToBottom();
    }
  }, [currentMessages.length, showEmoji, showPlusMenu]);

  const handleSend = async () => {
    if (!inputText.trim() || !activeChatId) return;
    
    const textToSend = inputText;
    addMessage(activeChatId, {
      senderId: 'user',
      text: textToSend,
      isSelf: true,
      type: 'text',
    });
    setInputText('');
    setShowEmoji(false);
    setShowPlusMenu(false);
    setIsTyping(true);

    // 优先检查彩蛋逻辑 (本地响应，不消耗 API)
    const lowerText = textToSend.toLowerCase();
    if (lowerText.includes('钱') || lowerText.includes('买') || lowerText.includes('想吃') || lowerText.includes('穷') || lowerText.includes('测试转账')) {
       setTimeout(() => {
         addMessage(activeChatId, {
          senderId: activeChatId,
          text: '拿去花，不够再和我说~',
          isSelf: false,
          type: 'text',
        });
        
        const randomMoney = [520, 1314, 666, 888, 200, 100];
        const amount = randomMoney[Math.floor(Math.random() * randomMoney.length)];

        setTimeout(() => {
          transferMoney(activeChatId, amount, 'in');
          addMessage(activeChatId, {
            senderId: activeChatId,
            transferAmount: amount,
            transferStatus: 'accepted',
            isSelf: false,
            type: 'transfer',
          });
        }, 500);
        setIsTyping(false);
       }, 1000);
       return;
    }

    // 尝试调用真实 API
    const activeConfig = apiConfigs.find(c => c.isActive);
    
    if (activeCharacter && activeConfig && activeConfig.baseUrl) {
      // 检查 API Key 是否为空
      if (!activeConfig.apiKey) {
        addMessage(activeChatId, {
          senderId: activeChatId,
          text: '[系统提示] 检测到已激活的 API 配置未填写 API Key，请前往“API 设置”进行完善。',
          isSelf: false,
          type: 'text',
        });
        setIsTyping(false);
        return;
      }

      // 防御性清理 URL (兼容旧配置和协议缺失)
      let baseUrl = activeConfig.baseUrl;
      
      // 1. 确保有协议头
      if (!baseUrl.startsWith('http://') && !baseUrl.startsWith('https://')) {
        baseUrl = `https://${baseUrl}`;
      }

      // 2. 清理常见后缀 (注意：不要误删 /v1，除非它是多余的，但为了安全我们保留它，在拼接时判断)
      baseUrl = baseUrl.replace(/\/$/, '').replace(/\/chat\/completions$/, '');

      try {
        let replyText = '';
        const systemPrompt = `你现在的身份是"${activeCharacter.name}"。\n你的设定：${activeCharacter.persona || '无'}\n你的记忆：${activeCharacter.contextMemory || '无'}\n${activeCharacter.chatSettings?.globalMemory ? `全局记忆：${activeCharacter.chatSettings.globalMemory}` : ''}\n请保持角色的语气和风格进行回复，不要跳出角色。`;

        // 设置 30秒 超时
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 30000);

        try {
          if (activeConfig.provider === 'gemini') {
            const url = `${baseUrl}/models/${activeConfig.defaultModel}:generateContent?key=${activeConfig.apiKey}`;
            const fullPrompt = `${systemPrompt}\n\n用户：${textToSend}`;
            
            const res = await fetch(url, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ contents: [{ parts: [{ text: fullPrompt }] }] }),
              signal: controller.signal
            });
            
            if (!res.ok) {
               throw new Error(`HTTP Error: ${res.status} ${res.statusText}`);
            }
  
            const data = await res.json();
            if (data.error) {
              replyText = `[API Error] ${data.error.message || JSON.stringify(data.error)}`;
            } else {
              replyText = data.candidates?.[0]?.content?.parts?.[0]?.text || `[解析错误] 原始返回: ${JSON.stringify(data)}`;
            }
          } else {
            // OpenAI compatible
            // 智能路径拼接：如果 BaseURL 不包含 /v1 且不包含其他 API 版本号(如 /api/v3)，则默认添加 /v1
            let endpoint = '/chat/completions';
            if (!baseUrl.includes('/v1') && !baseUrl.includes('/api/v')) {
               endpoint = '/v1/chat/completions';
            }
            
            const url = `${baseUrl}${endpoint}`;
            const res = await fetch(url, {
              method: 'POST',
              headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${activeConfig.apiKey}`
              },
            body: JSON.stringify({
              model: activeConfig.defaultModel,
              messages: [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: textToSend }
              ],
              temperature: activeConfig.temperature ?? 0.7
            }),
              signal: controller.signal
            });
  
            if (!res.ok) {
               const errText = await res.text();
               throw new Error(`HTTP ${res.status}: ${errText.slice(0, 100)}...`);
            }
  
            const data = await res.json();
            if (data.error) {
              replyText = `[API Error] ${data.error.message || JSON.stringify(data.error)}`;
            } else if (data.choices && data.choices.length > 0) {
              replyText = data.choices[0].message?.content || data.choices[0].text || '[API 返回内容为空]';
            } else {
              replyText = `[解析错误] 原始返回: ${JSON.stringify(data)}`;
            }
          }
        } finally {
          clearTimeout(timeoutId);
        }

        addMessage(activeChatId, {
          senderId: activeChatId,
          text: replyText,
          isSelf: false,
          type: 'text',
        });
        setIsTyping(false);
        return; 
      } catch (e: any) {
        console.error('LLM Call Failed:', e);
        let errorMsg = e.message || String(e);
        if (e.name === 'AbortError') {
          errorMsg = '请求超时 (30秒)，请检查网络或代理设置';
        }
        addMessage(activeChatId, {
          senderId: activeChatId,
          text: `[系统错误] 无法连接大模型: ${errorMsg}`,
          isSelf: false,
          type: 'text',
        });
        setIsTyping(false);
        return;
      }
    } else {
      // 未配置 API
      addMessage(activeChatId, {
        senderId: activeChatId,
        text: '[系统提示] 您尚未配置或激活大模型 API，请前往“API 设置”添加并激活配置以开始对话。',
        isSelf: false,
        type: 'text',
      });
      setIsTyping(false);
    }
  };

  const handleSendSticker = (url: string) => {
    if (!activeChatId) return;
    addMessage(activeChatId, {
      senderId: 'user',
      imageUrl: url,
      isSelf: true,
      type: 'image',
    });
    setShowEmoji(false);
  };

  const handleTransferClick = () => {
    setShowTransferModal(true);
    setShowPlusMenu(false);
    setTransferAmount('');
    setTransferType('out');
  };

  const confirmTransfer = () => {
    if (!activeChatId || !transferAmount) return;
    const amount = parseFloat(transferAmount);
    if (isNaN(amount) || amount <= 0) {
      alert('请输入有效的金额');
      return;
    }

    if (transferType === 'out') {
      if (transferMoney(activeChatId, amount, 'out')) {
        addMessage(activeChatId, {
          senderId: 'user',
          transferAmount: amount,
          transferStatus: 'accepted',
          isSelf: true,
          type: 'transfer',
        });
        
        // Simulate reply
        setTimeout(() => {
          addMessage(activeChatId, {
            senderId: activeChatId,
            text: '哇！收到零花钱了喵！谢谢主人！',
            isSelf: false,
            type: 'text',
          });
        }, 1000);
      } else {
        alert('余额不足！');
        return;
      }
    } else {
      // Character transfers to User
      transferMoney(activeChatId, amount, 'in');
      addMessage(activeChatId, {
        senderId: activeChatId,
        transferAmount: amount,
        transferStatus: 'accepted',
        isSelf: false,
        type: 'transfer',
      });
    }
    setShowTransferModal(false);
  };

  const handleEmojiClick = (emoji: string) => {
    setInputText(prev => prev + emoji);
  };

  const resetAddModal = () => {
    setShowAddCharModal(false);
    setAddMode('menu');
    setFormData({});
  };

  const handleCreateChar = () => {
    if (!formData.name) return;
    
    const newChar: Character = {
      id: Date.now().toString(),
      name: formData.name,
      avatar: formData.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${Date.now()}&backgroundColor=ffdfbf`,
      gender: formData.gender || 'female',
      persona: formData.persona || '新角色',
      greeting: formData.greeting || '你好！',
      contextMemory: formData.contextMemory || '',
    };
    
    setCharacters(prev => [...prev, newChar]);
    resetAddModal();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, avatar: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAvatarUpdate = (newAvatar: string) => {
    if (!activeChatId) return;
    setCharacters(prev => prev.map(c => c.id === activeChatId ? { ...c, avatar: newAvatar } : c));
    setShowAvatarEditModal(false);
    setAvatarUrlInput('');
  };

  const handleAvatarFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        const resizedImage = await resizeImage(file, 500);
        handleAvatarUpdate(resizedImage);
      } catch (error) {
        console.error("Error resizing image:", error);
      }
    }
  };

  const handleBgFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && activeChatId) {
      try {
        const resizedImage = await resizeImage(file, 800);
        updateChatSettings(activeChatId, { backgroundImage: resizedImage });
      } catch (error) {
        console.error("Error resizing image:", error);
      }
    }
  };

  // If in a specific chat conversation
  if (activeChatId && activeCharacter) {
    // Chat Details Screen
    if (showChatDetails) {
      return (
        <ChatSettingsPanel
          character={activeCharacter}
          onBack={() => setShowChatDetails(false)}
          onUpdateCharacter={(updates) => {
            setCharacters(prev => prev.map(c => c.id === activeChatId ? { ...c, ...updates } : c));
          }}
          onUpdateSettings={(updates) => updateChatSettings(activeChatId, updates)}
          onClearHistory={() => {
            clearMessages(activeChatId);
            alert('聊天记录已清空');
          }}
        />
      );
    }

    return (
      <div 
        className="h-full flex flex-col bg-[#FDF6F6] bg-cover bg-center"
        style={{ backgroundImage: activeCharacter.chatSettings?.backgroundImage ? `url(${activeCharacter.chatSettings.backgroundImage})` : undefined }}
      >
        {/* Chat Header */}
        <div className="h-14 px-4 flex items-center justify-between bg-white/80 backdrop-blur-sm border-b border-gray-100 z-10">
          <button onClick={goBack} className="p-2 -ml-2 hover:bg-gray-100 rounded-full">
            <ChevronLeft size={24} className="text-gray-700" />
          </button>
          <div className="flex flex-col items-center cursor-pointer" onClick={() => setShowAvatarEditModal(true)}>
            <span className="font-medium text-gray-800">{activeCharacter.name}</span>
            <span className="text-[10px] text-green-500 flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span>
              在线
            </span>
          </div>
          <button className="p-2 -mr-2 hover:bg-gray-100 rounded-full" onClick={() => setShowChatDetails(true)}>
            <MoreHorizontal size={24} className="text-gray-700" />
          </button>
        </div>

        {/* Avatar Edit Modal */}
        {showAvatarEditModal && (
          <div className="absolute inset-0 z-50 bg-black/50 flex items-center justify-center p-6">
            <div className="bg-white w-full rounded-2xl p-6 shadow-xl">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-lg">修改头像</h3>
                <button onClick={() => setShowAvatarEditModal(false)} className="p-1 hover:bg-gray-100 rounded-full">
                  <X size={20} className="text-gray-500" />
                </button>
              </div>
              
              <div className="flex flex-col items-center gap-4">
                <img src={activeCharacter.avatar} alt="current" className="w-20 h-20 rounded-full bg-gray-100 object-cover" />
                
                <div className="w-full space-y-3">
                  <button 
                    onClick={() => avatarEditInputRef.current?.click()}
                    className="w-full py-3 bg-blue-50 text-blue-600 rounded-xl font-medium flex items-center justify-center gap-2"
                  >
                    <ImageIcon size={20} />
                    上传图片
                  </button>
                  <input 
                    type="file" 
                    ref={avatarEditInputRef} 
                    className="hidden" 
                    accept="image/*" 
                    onChange={handleAvatarFileChange} 
                  />
                  
                  <div className="relative">
                    <input
                      type="text"
                      value={avatarUrlInput}
                      onChange={(e) => setAvatarUrlInput(e.target.value)}
                      placeholder="或者输入图片 URL..."
                      className="w-full px-4 py-3 bg-gray-50 rounded-xl outline-none focus:ring-2 focus:ring-blue-200 text-sm"
                    />
                    {avatarUrlInput && (
                      <button 
                        onClick={() => handleAvatarUpdate(avatarUrlInput)}
                        className="absolute right-2 top-1/2 -translate-y-1/2 px-3 py-1 bg-blue-500 text-white text-xs rounded-lg"
                      >
                        确认
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4" onClick={() => { setShowEmoji(false); setShowPlusMenu(false); }}>
          {currentMessages.map((msg) => (
            <div key={msg.id} className={`flex ${msg.isSelf ? 'justify-end' : 'justify-start'} mb-4`}>
              {!msg.isSelf && (
                <img src={activeCharacter.avatar} alt="avatar" className="w-10 h-10 rounded-full mr-2 border border-gray-200" />
              )}
              
              <div className={`max-w-[70%] ${msg.type === 'transfer' ? 'w-64' : ''}`}>
                {msg.type === 'text' && (
                  <div 
                    className={`px-4 py-2.5 rounded-2xl text-sm shadow-sm ${
                      msg.isSelf 
                        ? 'bg-[#95EC69] text-black rounded-tr-none' 
                        : 'text-gray-800 rounded-tl-none'
                    }`}
                    style={!msg.isSelf ? { 
                      backgroundColor: activeCharacter.chatSettings?.bubbleColor || '#ffffff',
                      backgroundImage: activeCharacter.chatSettings?.bubbleImage ? `url(${activeCharacter.chatSettings.bubbleImage})` : undefined,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                    } : undefined}
                  >
                    {msg.text}
                  </div>
                )}

                {msg.type === 'transfer' && (
                  <div className={`bg-[#FA9D3B] p-4 rounded-xl text-white shadow-sm ${msg.isSelf ? 'rounded-tr-none' : 'rounded-tl-none'}`}>
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                        <span className="text-xl">¥</span>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-sm font-medium">
                          {msg.isSelf ? `转账给${activeCharacter.name}` : `转账给你`}
                        </span>
                        <span className="text-xs opacity-80">¥{msg.transferAmount?.toFixed(2)}</span>
                      </div>
                    </div>
                    <div className="border-t border-white/20 pt-1 mt-1">
                      <span className="text-[10px] opacity-90">微信转账</span>
                    </div>
                  </div>
                )}

                {msg.type === 'image' && msg.imageUrl && (
                  <img src={msg.imageUrl} alt="sticker" className={`max-w-[150px] rounded-xl ${msg.isSelf ? 'rounded-tr-none' : 'rounded-tl-none'}`} />
                )}
              </div>

              {msg.isSelf && (
                <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=ShenQing&backgroundColor=e6e6e6" alt="me" className="w-10 h-10 rounded-full ml-2 border border-gray-200" />
              )}
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="bg-gray-50 border-t border-gray-200 transition-all duration-300">
          <div className="px-3 py-2 flex items-end gap-2">
            <button 
              onClick={() => { setShowPlusMenu(!showPlusMenu); setShowEmoji(false); }}
              className={`p-2 hover:bg-gray-200 rounded-full ${showPlusMenu ? 'text-gray-800 bg-gray-200' : 'text-gray-500'}`}
            >
              <PlusCircle size={24} className={`transition-transform duration-200 ${showPlusMenu ? 'rotate-45' : ''}`} />
            </button>
            <div className="flex-1 bg-white rounded-xl min-h-[40px] flex items-center px-3 py-1 shadow-sm border border-gray-200">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                onFocus={() => { setShowEmoji(false); setShowPlusMenu(false); }}
                className="w-full bg-transparent outline-none text-sm"
                placeholder="发消息..."
              />
            </div>
            <button 
              onClick={() => { setShowEmoji(!showEmoji); setShowPlusMenu(false); }}
              className={`p-2 hover:bg-gray-200 rounded-full ${showEmoji ? 'text-gray-800 bg-gray-200' : 'text-gray-500'}`}
            >
              <Smile size={24} />
            </button>
            <button onClick={handleSend} className="p-2 text-white bg-[#95EC69] hover:bg-[#85D659] rounded-full shadow-sm active:scale-95 transition-transform">
              <Send size={20} className="ml-0.5" />
            </button>
          </div>
          
          {/* Emoji Picker */}
          {showEmoji && (
            <div className="h-64 flex flex-col bg-gray-100 border-t border-gray-200">
              <div className="flex border-b border-gray-200 bg-white">
                <button 
                  className={`flex-1 py-3 text-sm font-medium transition-colors ${emojiTab === 'emoji' ? 'text-blue-500 border-b-2 border-blue-500' : 'text-gray-500'}`}
                  onClick={() => setEmojiTab('emoji')}
                >
                  默认表情
                </button>
                <button 
                  className={`flex-1 py-3 text-sm font-medium transition-colors ${emojiTab === 'sticker' ? 'text-blue-500 border-b-2 border-blue-500' : 'text-gray-500'}`}
                  onClick={() => setEmojiTab('sticker')}
                >
                  我的表情
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-4">
                {emojiTab === 'emoji' ? (
                  <div className="grid grid-cols-8 gap-2">
                    {['😀', '😃', '😄', '😁', '😆', '😅', '😂', '🤣', '😊', '😇', '🙂', '🙃', '😉', '😌', '😍', '🥰', '😘', '😗', '😙', '😚', '😋', '😛', '😝', '😜', '🤪', '🤨', '🧐', '🤓', '😎', '🤩', '🥳', '😏', '😒', '😞', '😔', '😟', '😕', '🙁', '☹️', '😣', '😖', '😫', '😩', '🥺', '😢', '😭', '😤', '😠', '😡', '🤬', '🤯', '😳', '🥵', '🥶', '😱', '😨', '😰', '😥', '😓', '🤗', '🤔', '🤭', '🤫', '🤥', '😶', '😐', '😑', '😬', '🙄', '😯', '😦', '😧', '😮', '😲', '🥱', '😴', '🤤', '😪', '😵', '🤐', '🥴', '🤢', '🤮', '🤧', '😷', '🤒', '🤕', '🤑', '🤠', '😈', '👿', '👹', '👺', '🤡', '💩', '👻', '💀', '☠️', '👽', '👾', '🤖', '🎃', '😺', '😸', '😹', '😻', '😼', '😽', '🙀', '😿', '😾'].map(emoji => (
                      <button 
                        key={emoji} 
                        onClick={() => handleEmojiClick(emoji)}
                        className="text-2xl hover:bg-gray-200 rounded p-1 transition-colors"
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="grid grid-cols-4 gap-4">
                    {(activeCharacter.chatSettings?.stickers || []).map((sticker, i) => (
                      <img 
                        key={i} 
                        src={sticker} 
                        className="w-full aspect-square object-cover rounded-lg cursor-pointer hover:opacity-80 transition-opacity border border-gray-200 bg-white"
                        onClick={() => handleSendSticker(sticker)}
                      />
                    ))}
                    {(activeCharacter.chatSettings?.stickers?.length || 0) === 0 && (
                      <div className="col-span-4 text-center text-gray-400 py-10 text-xs">
                        暂无表情包<br/>请去聊天设置中导入
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Transfer Modal */}
          {showTransferModal && (
            <div className="absolute inset-0 z-50 bg-black/50 flex items-center justify-center p-6 backdrop-blur-sm">
              <div className="bg-white w-full rounded-2xl p-6 shadow-2xl">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="font-bold text-lg">转账</h3>
                  <button onClick={() => setShowTransferModal(false)} className="p-1 hover:bg-gray-100 rounded-full">
                    <X size={20} className="text-gray-500" />
                  </button>
                </div>
                
                <div className="space-y-6">
                  <div className="flex p-1 bg-gray-100 rounded-xl">
                    <button 
                      className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${transferType === 'out' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500'}`}
                      onClick={() => setTransferType('out')}
                    >
                      转账给TA
                    </button>
                    <button 
                      className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${transferType === 'in' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500'}`}
                      onClick={() => setTransferType('in')}
                    >
                      TA转账给我
                    </button>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-2">金额</label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-2xl font-bold text-gray-900 pointer-events-none">¥</span>
                      <input 
                        type="number" 
                        value={transferAmount}
                        onChange={(e) => setTransferAmount(e.target.value)}
                        className="w-full pl-12 pr-4 py-4 bg-gray-50 rounded-xl text-2xl font-bold outline-none focus:ring-2 focus:ring-orange-200"
                        placeholder="0.00"
                        autoFocus
                      />
                    </div>
                  </div>

                  <button 
                    onClick={confirmTransfer}
                    className="w-full py-3 bg-[#FA9D3B] text-white rounded-xl font-bold shadow-sm active:opacity-90 transition-opacity"
                  >
                    确认{transferType === 'out' ? '支付' : '收款'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Plus Menu (Transfer) */}
          {showPlusMenu && (
            <div className="h-48 p-6 bg-gray-100 border-t border-gray-200 grid grid-cols-4 gap-4">
              <button onClick={handleTransferClick} className="flex flex-col items-center gap-2">
                <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center shadow-sm active:bg-gray-50">
                  <Wallet size={28} className="text-orange-500" />
                </div>
                <span className="text-xs text-gray-500">转账</span>
              </button>
              <button className="flex flex-col items-center gap-2">
                <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center shadow-sm active:bg-gray-50">
                  <ImageIcon size={28} className="text-gray-500" />
                </div>
                <span className="text-xs text-gray-500">照片</span>
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // If viewing Moments
  if (view === 'moments') {
    return <MomentsScreen onBack={() => setView('main')} />;
  }

  // Main Chat App View (Tabs)
  return (
    <div className="h-full flex flex-col bg-white relative">
      {/* Header */}
      <div className="h-14 px-4 flex items-center justify-between bg-gray-50 border-b border-gray-100">
        {activeTab === 'chats' && (
          <>
            <button onClick={goBack} className="p-2 -ml-2 hover:bg-gray-200 rounded-full">
              <ChevronLeft size={24} />
            </button>
            <span className="font-semibold text-lg">心动</span>
            <button onClick={() => { setShowAddCharModal(true); setAddMode('menu'); }} className="p-2 -mr-2 hover:bg-gray-200 rounded-full">
              <PlusCircle size={24} />
            </button>
          </>
        )}
        {activeTab === 'contacts' && <span className="font-semibold text-lg mx-auto">通讯录</span>}
        {activeTab === 'discover' && <span className="font-semibold text-lg mx-auto">发现</span>}
        {activeTab === 'me' && <span className="font-semibold text-lg mx-auto">我</span>}
      </div>

      {/* Add Character Modal */}
      {showAddCharModal && (
        <div className="absolute inset-0 z-50 bg-black/50 flex items-center justify-center p-6">
          <div className="bg-white w-full rounded-2xl p-6 shadow-xl max-h-[80%] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-lg">
                {addMode === 'menu' && '添加'}
                {addMode === 'create' && '创建角色'}
                {addMode === 'link' && '联动世界书'}
              </h3>
              <button onClick={resetAddModal} className="p-1 hover:bg-gray-100 rounded-full">
                <X size={20} className="text-gray-500" />
              </button>
            </div>

            {addMode === 'menu' && (
              <div className="space-y-3">
                <button 
                  onClick={() => setAddMode('create')}
                  className="w-full p-4 bg-blue-50 hover:bg-blue-100 rounded-xl flex items-center gap-3 transition-colors"
                >
                  <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white">
                    <UserPlus size={20} />
                  </div>
                  <div className="flex-1 text-left">
                    <div className="font-medium text-gray-900">创建角色</div>
                    <div className="text-xs text-gray-500">新建一个全新的角色</div>
                  </div>
                  <ArrowRight size={16} className="text-gray-400" />
                </button>

                <button 
                  onClick={() => setAddMode('link')}
                  className="w-full p-4 bg-purple-50 hover:bg-purple-100 rounded-xl flex items-center gap-3 transition-colors"
                >
                  <div className="w-10 h-10 bg-purple-500 rounded-full flex items-center justify-center text-white">
                    <Link size={20} />
                  </div>
                  <div className="flex-1 text-left">
                    <div className="font-medium text-gray-900">联动世界书</div>
                    <div className="text-xs text-gray-500">从世界书中选择角色</div>
                  </div>
                  <ArrowRight size={16} className="text-gray-400" />
                </button>
              </div>
            )}

            {addMode === 'create' && (
              <div className="space-y-4">
                <div className="flex justify-center mb-2">
                  <div 
                    className="relative w-24 h-24 rounded-full bg-gray-100 overflow-hidden cursor-pointer border-2 border-dashed border-gray-300 hover:border-blue-400 transition-colors group"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    {formData.avatar ? (
                      <img src={formData.avatar} alt="avatar" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-gray-400 group-hover:text-blue-500">
                        <ImageIcon size={24} />
                        <span className="text-[10px] mt-1">上传头像</span>
                      </div>
                    )}
                  </div>
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    accept="image/*"
                    onChange={handleFileChange}
                  />
                </div>

                 <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">姓名</label>
                  <input
                    type="text"
                    value={formData.name || ''}
                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-3 bg-gray-50 rounded-xl outline-none focus:ring-2 focus:ring-blue-200"
                    placeholder="角色名字"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">性别</label>
                  <select
                    value={formData.gender || 'female'}
                    onChange={e => setFormData({ ...formData, gender: e.target.value })}
                    className="w-full px-4 py-3 bg-gray-50 rounded-xl outline-none focus:ring-2 focus:ring-blue-200"
                  >
                    <option value="female">女</option>
                    <option value="male">男</option>
                    <option value="other">其他</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">人设</label>
                  <textarea
                    value={formData.persona || ''}
                    onChange={e => setFormData({ ...formData, persona: e.target.value })}
                    className="w-full px-4 py-3 bg-gray-50 rounded-xl outline-none focus:ring-2 focus:ring-blue-200 h-20"
                    placeholder="性格、外貌..."
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">开场白</label>
                  <textarea
                    value={formData.greeting || ''}
                    onChange={e => setFormData({ ...formData, greeting: e.target.value })}
                    className="w-full px-4 py-3 bg-gray-50 rounded-xl outline-none focus:ring-2 focus:ring-blue-200 h-20"
                    placeholder="第一句话..."
                  />
                </div>
                <button 
                  onClick={handleCreateChar}
                  disabled={!formData.name}
                  className={`w-full py-3 rounded-xl font-medium text-white ${formData.name ? 'bg-[#07C160]' : 'bg-gray-300'}`}
                >
                  创建并添加
                </button>
                <button onClick={() => setAddMode('menu')} className="w-full py-2 text-gray-500 text-sm">
                  返回
                </button>
              </div>
            )}

            {addMode === 'link' && (
              <div className="space-y-2">
                <div className="max-h-60 overflow-y-auto">
                  {characters.map(char => (
                    <div key={char.id} onClick={() => { openChat(char.id); resetAddModal(); }} className="flex items-center p-3 hover:bg-gray-50 rounded-xl cursor-pointer">
                      <img src={char.avatar} className="w-10 h-10 rounded-full bg-gray-100 mr-3" />
                      <div className="flex-1">
                        <div className="font-medium">{char.name}</div>
                        <div className="text-xs text-gray-500 truncate">{char.persona}</div>
                      </div>
                      <Plus size={16} className="text-blue-500" />
                    </div>
                  ))}
                </div>
                <button onClick={() => setAddMode('menu')} className="w-full py-2 text-gray-500 text-sm mt-2">
                  返回
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {activeTab === 'chats' && (
          <>
            <div className="px-3 py-2">
              <div className="bg-gray-100 rounded-lg h-9 flex items-center justify-center text-gray-400 gap-1 text-sm">
                <Search size={16} />
                <span>搜索</span>
              </div>
            </div>
            {[...characters].sort((a, b) => {
              const aSticky = a.chatSettings?.sticky ? 1 : 0;
              const bSticky = b.chatSettings?.sticky ? 1 : 0;
              return bSticky - aSticky;
            }).map(char => {
              const lastMsg = messages[char.id]?.[messages[char.id].length - 1];
              const isMuted = char.chatSettings?.muted;
              return (
                <div 
                  key={char.id} 
                  onClick={() => openChat(char.id)}
                  className={`flex items-center p-4 hover:bg-gray-50 cursor-pointer border-b border-gray-50 ${char.chatSettings?.sticky ? 'bg-gray-50/80' : ''}`}
                >
                  <div className="relative">
                    <img src={char.avatar} alt={char.name} className="w-12 h-12 rounded-xl bg-gray-100" />
                    {!isMuted && <div className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full border-2 border-white"></div>}
                  </div>
                  <div className="ml-3 flex-1 min-w-0">
                    <div className="flex justify-between items-baseline mb-1">
                      <span className="font-medium text-gray-900">{char.name}</span>
                      <span className="text-xs text-gray-400">
                        {lastMsg ? new Date(lastMsg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : ''}
                      </span>
                    </div>
                    <div className="flex justify-between items-center gap-2">
                      <p className="text-sm text-gray-500 truncate flex-1">
                        {lastMsg ? (lastMsg.type === 'transfer' ? '[转账]' : lastMsg.text) : '暂无消息'}
                      </p>
                      {isMuted && <BellOff size={14} className="text-gray-400" />}
                    </div>
                  </div>
                </div>
              );
            })}
          </>
        )}

        {activeTab === 'discover' && (
          <div className="bg-gray-100 min-h-full pt-2">
            <div 
              onClick={() => setView('moments')}
              className="bg-white p-4 flex items-center gap-4 cursor-pointer active:bg-gray-50"
            >
              <span className="flex-1 font-medium text-gray-900">动态</span>
              <div className="w-2 h-2 bg-red-500 rounded-full"></div>
              <ChevronLeft size={16} className="rotate-180 text-gray-300" />
            </div>
          </div>
        )}

        {activeTab === 'me' && (
          <div className="bg-gray-100 min-h-full">
            <div className="bg-white p-6 mb-2 flex items-center gap-4">
              <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=ShenQing&backgroundColor=e6e6e6" alt="me" className="w-16 h-16 rounded-xl bg-gray-100" />
              <div className="flex-1">
                <h3 className="font-bold text-xl text-gray-900">沈清</h3>
                <p className="text-sm text-gray-500 mt-1">微信号: shenqing_888</p>
              </div>
            </div>
            <div className="bg-white p-4 flex items-center gap-4 border-b border-gray-50">
              <div className="w-6 h-6 bg-yellow-100 rounded flex items-center justify-center">
                <div className="w-4 h-4 bg-yellow-500 rounded-sm"></div>
              </div>
              <span className="flex-1 font-medium text-gray-900">服务</span>
              <ChevronLeft size={16} className="rotate-180 text-gray-300" />
            </div>
            <div className="bg-white p-4 flex items-center gap-4">
              <div className="w-6 h-6 bg-blue-100 rounded flex items-center justify-center">
                <div className="w-4 h-4 bg-blue-500 rounded-sm"></div>
              </div>
              <span className="flex-1 font-medium text-gray-900">设置</span>
              <ChevronLeft size={16} className="rotate-180 text-gray-300" />
            </div>
          </div>
        )}
        
        {activeTab === 'contacts' && (
          <div className="bg-gray-100 min-h-full">
            <div className="px-3 py-2 bg-gray-100">
              <div className="bg-white rounded-lg h-9 flex items-center justify-center text-gray-400 gap-1 text-sm">
                <Search size={16} />
                <span>搜索</span>
              </div>
            </div>
            
            <div className="bg-white mb-2">
              <div className="flex items-center p-3 hover:bg-gray-50 cursor-pointer border-b border-gray-50">
                <div className="w-10 h-10 rounded-lg bg-orange-500 flex items-center justify-center text-white mr-3">
                  <UserPlus size={20} />
                </div>
                <span className="font-medium text-gray-900">新的朋友</span>
              </div>
              <div className="flex items-center p-3 hover:bg-gray-50 cursor-pointer border-b border-gray-50">
                <div className="w-10 h-10 rounded-lg bg-green-500 flex items-center justify-center text-white mr-3">
                  <User size={20} />
                </div>
                <span className="font-medium text-gray-900">仅聊天的朋友</span>
              </div>
              <div className="flex items-center p-3 hover:bg-gray-50 cursor-pointer border-b border-gray-50">
                <div className="w-10 h-10 rounded-lg bg-blue-500 flex items-center justify-center text-white mr-3">
                  <Users size={20} />
                </div>
                <span className="font-medium text-gray-900">群聊</span>
              </div>
              <div className="flex items-center p-3 hover:bg-gray-50 cursor-pointer border-b border-gray-50">
                <div className="w-10 h-10 rounded-lg bg-blue-400 flex items-center justify-center text-white mr-3">
                  <Tag size={20} />
                </div>
                <span className="font-medium text-gray-900">标签</span>
              </div>
            </div>

            <div className="bg-white">
              <div className="px-3 py-1 bg-gray-100 text-xs text-gray-500 font-medium">星标朋友</div>
              {characters.map(char => (
                <div 
                  key={char.id} 
                  onClick={() => openChat(char.id)}
                  className="flex items-center p-3 hover:bg-gray-50 cursor-pointer border-b border-gray-50"
                >
                  <img src={char.avatar} alt={char.name} className="w-10 h-10 rounded-lg bg-gray-100 mr-3 object-cover" />
                  <span className="font-medium text-gray-900">{char.name}</span>
                </div>
              ))}
            </div>
            <div className="py-4 text-center text-gray-400 text-sm bg-gray-100">
              {characters.length} 个朋友
            </div>
          </div>
        )}
      </div>

      {/* Bottom Navigation */}
      <div className="h-14 bg-gray-50 border-t border-gray-200 flex items-center justify-around pb-1">
        <button onClick={() => setActiveTab('chats')} className={`flex flex-col items-center gap-0.5 ${activeTab === 'chats' ? 'text-[#07C160]' : 'text-gray-500'}`}>
          <MessageCircle size={24} className={activeTab === 'chats' ? 'fill-current' : ''} />
          <span className="text-[10px]">心动</span>
        </button>
        <button onClick={() => setActiveTab('contacts')} className={`flex flex-col items-center gap-0.5 ${activeTab === 'contacts' ? 'text-[#07C160]' : 'text-gray-500'}`}>
          <div className="w-6 h-6 border-2 border-current rounded-sm flex items-center justify-center">
             <User size={14} className="fill-current" />
          </div>
          <span className="text-[10px]">通讯录</span>
        </button>
        <button onClick={() => setActiveTab('discover')} className={`flex flex-col items-center gap-0.5 ${activeTab === 'discover' ? 'text-[#07C160]' : 'text-gray-500'}`}>
          <Compass size={24} className={activeTab === 'discover' ? 'fill-current' : ''} />
          <span className="text-[10px]">发现</span>
        </button>
        <button onClick={() => setActiveTab('me')} className={`flex flex-col items-center gap-0.5 ${activeTab === 'me' ? 'text-[#07C160]' : 'text-gray-500'}`}>
          <User size={24} className={activeTab === 'me' ? 'fill-current' : ''} />
          <span className="text-[10px]">我</span>
        </button>
      </div>
    </div>
  );
};
