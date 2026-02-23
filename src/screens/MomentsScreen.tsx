import React, { useState } from 'react';
import { useApp } from '../contexts/AppContext';
import { ChevronLeft, Heart, MessageCircle, Camera, Plus } from 'lucide-react';

interface MomentsScreenProps {
  onBack?: () => void;
}

export const MomentsScreen: React.FC<MomentsScreenProps> = ({ onBack }) => {
  const { characters, posts, addPost, toggleLike, goBack } = useApp();
  const [isPosting, setIsPosting] = useState(false);
  const [newPostContent, setNewPostContent] = useState('');

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      goBack();
    }
  };

  const handlePost = () => {
    if (!newPostContent.trim()) return;
    addPost({
      authorId: 'user',
      content: newPostContent,
      likes: 0,
    });
    setNewPostContent('');
    setIsPosting(false);
  };

  const getAuthor = (id: string) => {
    if (id === 'user') {
      return {
        name: '沈清',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=ShenQing&backgroundColor=e6e6e6',
      };
    }
    return characters.find(c => c.id === id) || { name: '未知用户', avatar: '' };
  };

  if (isPosting) {
    return (
      <div className="h-full flex flex-col bg-white">
        <div className="h-14 px-4 flex items-center justify-between bg-gray-50 border-b border-gray-100">
          <button onClick={() => setIsPosting(false)} className="text-gray-600">取消</button>
          <span className="font-semibold">发表动态</span>
          <button 
            onClick={handlePost}
            className={`px-4 py-1.5 rounded-full text-sm font-medium ${newPostContent.trim() ? 'bg-[#95EC69] text-white' : 'bg-gray-200 text-gray-400'}`}
          >
            发表
          </button>
        </div>
        <div className="p-4">
          <textarea
            className="w-full h-40 outline-none text-base resize-none"
            placeholder="这一刻的想法..."
            value={newPostContent}
            onChange={e => setNewPostContent(e.target.value)}
            autoFocus
          />
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-white">
      {/* Header with Parallax-like Cover */}
      <div className="relative">
        <div className="h-64 bg-gradient-to-b from-pink-200 to-purple-200 relative overflow-hidden">
            <img src="https://picsum.photos/seed/cover/800/600" className="w-full h-full object-cover opacity-80" alt="cover" />
            <div className="absolute top-4 left-4 z-10">
                <button onClick={handleBack} className="p-2 bg-black/20 backdrop-blur-md rounded-full text-white">
                    <ChevronLeft size={24} />
                </button>
            </div>
        </div>
        
        {/* User Info on Cover */}
        <div className="absolute -bottom-8 right-4 flex items-end gap-3 z-10">
            <div className="text-white font-bold text-lg drop-shadow-md mb-2">沈清</div>
            <img 
                src="https://api.dicebear.com/7.x/avataaars/svg?seed=ShenQing&backgroundColor=e6e6e6" 
                alt="me" 
                className="w-20 h-20 rounded-2xl border-4 border-white bg-white shadow-sm"
            />
        </div>
      </div>

      <div className="h-12 bg-white"></div> {/* Spacer for avatar overlap */}

      <div className="flex-1 overflow-y-auto px-4 pb-4 space-y-8">
        {/* Post Button */}
        <div className="flex justify-end -mt-2 mb-4">
            <button onClick={() => setIsPosting(true)} className="p-2 bg-gray-100 rounded-full text-gray-600">
                <Camera size={20} />
            </button>
        </div>

        {posts.length === 0 && (
            <div className="text-center text-gray-400 py-10 text-sm">
                暂无动态，快来发布第一条吧！
            </div>
        )}

        {posts.map(post => {
          const author = getAuthor(post.authorId);
          return (
            <div key={post.id} className="flex gap-3 border-b border-gray-50 pb-6 last:border-0">
              <img src={author.avatar} alt={author.name} className="w-10 h-10 rounded-lg bg-gray-100 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="font-bold text-[#576B95] mb-1">{author.name}</div>
                <p className="text-gray-900 text-base leading-relaxed mb-2">{post.content}</p>
                {post.imageUrl && (
                  <img src={post.imageUrl} alt="post" className="max-w-[80%] max-h-60 rounded-lg mb-2 object-cover bg-gray-100" />
                )}
                
                <div className="flex items-center justify-between mt-2">
                  <span className="text-xs text-gray-400">{new Date(post.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                  <div className="flex items-center gap-4">
                    <button 
                        onClick={() => toggleLike(post.id)}
                        className={`flex items-center gap-1 text-xs ${post.isLiked ? 'text-red-500' : 'text-gray-500'}`}
                    >
                        <Heart size={16} className={post.isLiked ? 'fill-current' : ''} />
                        {post.likes > 0 && <span>{post.likes}</span>}
                    </button>
                    <button className="text-gray-500">
                        <MessageCircle size={16} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
