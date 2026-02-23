import React, { useState } from 'react';
import { useApp } from '../contexts/AppContext';
import { ApiConfig } from '../types';
import { ChevronLeft, Plus, Save, Trash2, Check, Cpu, Key, Link as LinkIcon, Server, Edit2, RefreshCw } from 'lucide-react';

export const ApiSettingsScreen: React.FC = () => {
  const { apiConfigs, saveApiConfig, deleteApiConfig, setActiveApiConfig, goBack } = useApp();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [formData, setFormData] = useState<Partial<ApiConfig>>({});
  const [availableModels, setAvailableModels] = useState<string[]>([]);
  const [isFetchingModels, setIsFetchingModels] = useState(false);

  const handleEdit = (config: ApiConfig) => {
    setFormData(config);
    setEditingId(config.id);
    setIsCreating(false);
    setAvailableModels([]);
  };

  const handleCreate = () => {
    setFormData({
      provider: 'custom',
      name: '',
      baseUrl: '',
      apiKey: '',
      defaultModel: '',
      temperature: 0.7,
      isActive: false,
    });
    setEditingId(null);
    setIsCreating(true);
    setAvailableModels([]);
  };

  const handleSave = () => {
    if (!formData.name || !formData.baseUrl) {
      alert('名称和 Base URL 不能为空');
      return;
    }

    // 清理 URL
    let cleanUrl = formData.baseUrl;
    cleanUrl = cleanUrl.replace(/\/$/, '');
    cleanUrl = cleanUrl.replace(/\/chat\/completions$/, '');
    cleanUrl = cleanUrl.replace(/\/v1$/, ''); 

    const newConfig: ApiConfig = {
      id: isCreating ? Date.now().toString() : (editingId as string),
      provider: formData.provider as any || 'custom',
      name: formData.name,
      baseUrl: cleanUrl,
      apiKey: formData.apiKey || '',
      defaultModel: formData.defaultModel || '',
      temperature: formData.temperature ?? 0.7,
      isActive: formData.isActive || false,
    };

    saveApiConfig(newConfig);
    setEditingId(null);
    setIsCreating(false);
  };

  const getProviderIcon = (provider: string) => {
    switch (provider) {
      case 'openai': return <div className="w-10 h-10 bg-green-100 text-green-600 rounded-xl flex items-center justify-center"><Cpu size={20} /></div>;
      case 'anthropic': return <div className="w-10 h-10 bg-orange-100 text-orange-600 rounded-xl flex items-center justify-center"><Cpu size={20} /></div>;
      case 'gemini': return <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center"><Cpu size={20} /></div>;
      default: return <div className="w-10 h-10 bg-gray-100 text-gray-600 rounded-xl flex items-center justify-center"><Server size={20} /></div>;
    }
  };

  const handleTestConnection = async () => {
    alert(`正在测试连接到 ${formData.baseUrl}...\n(模拟测试成功)`);
  };

  const fetchModels = async () => {
    if (!formData.baseUrl) {
      alert('请先输入 Base URL');
      return;
    }
    
    setIsFetchingModels(true);
    
    try {
      let url = formData.baseUrl;
      // 自动清理 URL: 去除末尾斜杠，去除常见的具体端点后缀
      url = url.replace(/\/$/, '');
      url = url.replace(/\/chat\/completions$/, '');
      url = url.replace(/\/v1$/, ''); // 有些人可能填了 /v1，但我们后面逻辑会处理

      const isGemini = formData.provider === 'gemini' || url.includes('googleapis.com');
      
      // 尝试列表：构建可能的端点
      const tryUrls = [`${url}/models`];
      
      if (formData.provider === 'custom') {
        // 如果 URL 中没有包含 /v1，尝试添加 /v1/models (针对 OpenAI 中转服务)
        if (!url.includes('/v1')) {
          tryUrls.push(`${url}/v1/models`);
        }
        // 最后尝试直接请求 Base URL (针对完全自定义路径)
        tryUrls.push(url);
      }

      let data: any = null;
      let lastError: Error | null = null;
      let successUrl = '';

      for (const targetUrl of tryUrls) {
        try {
          let fetchUrl = targetUrl;
          const headers: Record<string, string> = {};
          
          if (isGemini) {
            if (formData.apiKey) {
              fetchUrl += `?key=${formData.apiKey}`;
            }
          } else {
            if (formData.apiKey) {
              headers['Authorization'] = `Bearer ${formData.apiKey}`;
            }
          }

          const response = await fetch(fetchUrl, {
            method: 'GET',
            headers,
          });

          const contentType = response.headers.get('content-type');
          if (contentType && contentType.includes('text/html')) {
            throw new Error(`端点返回了 HTML 页面而非 JSON 数据 (请求地址: ${fetchUrl})`);
          }

          if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status} (请求地址: ${fetchUrl})`);
          }

          data = await response.json();
          successUrl = fetchUrl;
          break; // 成功获取，跳出循环
        } catch (error) {
          lastError = error instanceof Error ? error : new Error(String(error));
          // 继续尝试下一个 URL
        }
      }

      if (!data) {
        throw lastError || new Error('未知错误');
      }

      let models: string[] = [];

      if (data.data && Array.isArray(data.data)) {
        // OpenAI format
        models = data.data.map((m: any) => m.id);
      } else if (data.models && Array.isArray(data.models)) {
        // Gemini format
        models = data.models.map((m: any) => m.name.replace('models/', ''));
      } else {
        // Fallback
        if (Array.isArray(data)) {
           models = data.map((m: any) => m.id || m.name || m);
        }
      }
      
      if (models.length === 0) {
        alert('连接成功但未找到可用模型');
      } else {
        setAvailableModels(models);
        if (!formData.defaultModel) {
          setFormData(prev => ({ ...prev, defaultModel: models[0] }));
        }
        alert(`成功从 ${successUrl} 拉取 ${models.length} 个模型！`);
      }
    } catch (error) {
      console.error('Fetch models error:', error);
      alert('拉取模型失败，请检查 URL 和 API Key。\n' + (error instanceof Error ? error.message : String(error)));
    } finally {
      setIsFetchingModels(false);
    }
  };

  if (editingId || isCreating) {
    return (
      <div className="h-full flex flex-col bg-white">
        <div className="h-14 px-4 flex items-center justify-between bg-gray-50 border-b border-gray-100">
          <button onClick={() => { setEditingId(null); setIsCreating(false); }} className="p-2 -ml-2 hover:bg-gray-200 rounded-full">
            <ChevronLeft size={24} />
          </button>
          <span className="font-semibold">{isCreating ? '添加 API' : '编辑 API'}</span>
          <button onClick={handleSave} className="p-2 -mr-2 text-blue-600 hover:bg-blue-50 rounded-full">
            <Save size={24} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">提供商 (Provider)</label>
            <select
              value={formData.provider || 'custom'}
              onChange={e => setFormData({ ...formData, provider: e.target.value as any })}
              className="w-full px-4 py-3 bg-gray-50 rounded-xl outline-none focus:ring-2 focus:ring-blue-200"
            >
              <option value="openai">OpenAI</option>
              <option value="anthropic">Anthropic</option>
              <option value="gemini">Google Gemini</option>
              <option value="custom">自定义 (Custom)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">配置名称</label>
            <input
              type="text"
              value={formData.name || ''}
              onChange={e => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-4 py-3 bg-gray-50 rounded-xl outline-none focus:ring-2 focus:ring-blue-200"
              placeholder="例如：我的 OpenAI 接口"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Base URL</label>
            <div className="flex items-center bg-gray-50 rounded-xl focus-within:ring-2 focus-within:ring-blue-200 pr-2">
              <div className="pl-4 pr-2 text-gray-400"><LinkIcon size={18} /></div>
              <input
                type="text"
                value={formData.baseUrl || ''}
                onChange={e => setFormData({ ...formData, baseUrl: e.target.value })}
                className="w-full py-3 bg-transparent outline-none"
                placeholder="https://api.openai.com/v1"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">API Key</label>
            <div className="flex items-center bg-gray-50 rounded-xl focus-within:ring-2 focus-within:ring-blue-200 pr-2">
              <div className="pl-4 pr-2 text-gray-400"><Key size={18} /></div>
              <input
                type="password"
                value={formData.apiKey || ''}
                onChange={e => setFormData({ ...formData, apiKey: e.target.value })}
                className="w-full py-3 bg-transparent outline-none"
                placeholder="sk-..."
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-medium text-gray-500">默认模型 (Model)</label>
              <button 
                onClick={fetchModels}
                disabled={isFetchingModels}
                className="text-xs text-blue-500 flex items-center gap-1 hover:text-blue-600 disabled:opacity-50"
              >
                <RefreshCw size={12} className={isFetchingModels ? "animate-spin" : ""} />
                拉取模型
              </button>
            </div>
            
            {availableModels.length > 0 ? (
              <select
                value={formData.defaultModel || ''}
                onChange={e => setFormData({ ...formData, defaultModel: e.target.value })}
                className="w-full px-4 py-3 bg-gray-50 rounded-xl outline-none focus:ring-2 focus:ring-blue-200"
              >
                {availableModels.map(model => (
                  <option key={model} value={model}>{model}</option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                value={formData.defaultModel || ''}
                onChange={e => setFormData({ ...formData, defaultModel: e.target.value })}
                className="w-full px-4 py-3 bg-gray-50 rounded-xl outline-none focus:ring-2 focus:ring-blue-200"
                placeholder="例如：gpt-4o"
              />
            )}
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-medium text-gray-500">温度参数 (Temperature)</label>
              <span className="text-xs font-medium text-blue-600">{formData.temperature ?? 0.7}</span>
            </div>
            <input
              type="range"
              min="0"
              max="2"
              step="0.1"
              value={formData.temperature ?? 0.7}
              onChange={e => setFormData({ ...formData, temperature: parseFloat(e.target.value) })}
              className="w-full accent-blue-500"
            />
            <div className="flex justify-between text-[10px] text-gray-400 mt-1">
              <span>精确 (0.0)</span>
              <span>创造性 (2.0)</span>
            </div>
          </div>

          <div className="pt-4">
            <button 
              onClick={handleTestConnection}
              className="w-full py-3 bg-gray-100 text-gray-700 font-medium rounded-xl hover:bg-gray-200 transition-colors"
            >
              测试连接
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-[#F5F5F7]">
      <div className="h-14 px-4 flex items-center justify-between bg-white/80 backdrop-blur-sm border-b border-gray-100">
        <button onClick={goBack} className="p-2 -ml-2 hover:bg-gray-100 rounded-full">
          <ChevronLeft size={24} />
        </button>
        <span className="font-semibold">API 设置</span>
        <button onClick={handleCreate} className="p-2 -mr-2 hover:bg-gray-100 rounded-full">
          <Plus size={24} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <div className="text-xs text-gray-500 px-2 mb-2">
          配置大语言模型 API，角色将使用选中的 API 进行回复。
        </div>

        {apiConfigs.map(config => (
          <div 
            key={config.id} 
            className={`bg-white rounded-2xl p-4 shadow-sm border-2 transition-colors ${config.isActive ? 'border-blue-500' : 'border-transparent'}`}
          >
            <div className="flex items-center gap-3 mb-3">
              {getProviderIcon(config.provider)}
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-gray-900 truncate">{config.name}</h3>
                <p className="text-xs text-gray-500 truncate">{config.baseUrl}</p>
              </div>
              <div 
                onClick={() => setActiveApiConfig(config.id)}
                className={`w-6 h-6 rounded-full border-2 flex items-center justify-center cursor-pointer transition-colors ${config.isActive ? 'bg-blue-500 border-blue-500' : 'border-gray-300'}`}
              >
                {config.isActive && <Check size={14} className="text-white" />}
              </div>
            </div>
            
            <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-50">
              <div className="text-xs text-gray-400">
                模型: {config.defaultModel || '未设置'}
              </div>
              <div className="flex gap-2">
                <button onClick={() => handleEdit(config)} className="p-1.5 text-gray-400 hover:text-blue-500 hover:bg-blue-50 rounded-lg">
                  <Edit2 size={16} />
                </button>
                {apiConfigs.length > 1 && (
                  <button onClick={() => deleteApiConfig(config.id)} className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg">
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
