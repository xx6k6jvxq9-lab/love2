import React from 'react';
import { Post, Character } from '../types';
import { Heart, MessageCircle, Share2 } from 'lucide-react';

interface WorldBookAppProps {
  posts: Post[];
  characters: Character[];
}

export default function WorldBookApp({ posts, characters }: WorldBookAppProps) {
  return (
    <div className="flex flex-col h-full bg-gray-50">
      <div className="px-4 py-4 bg-white border-b border-gray-100 sticky top-0 z-10">
        <h1 className="text-xl font-bold text-center text-gray-800">世界书</h1>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {posts.map(post => {
          const author = characters.find(c => c.id === post.authorId);
          if (!author) return null;
          
          return (
            <div key={post.id} className="bg-white rounded-2xl p-4 shadow-sm border border-pink-50">
              <div className="flex items-center mb-3">
                <img src={author.avatar} alt={author.name} className="w-10 h-10 rounded-full object-cover" />
                <div className="ml-3">
                  <div className="font-medium text-gray-900">{author.name}</div>
                  <div className="text-xs text-gray-400">
                    {new Date(post.timestamp).toLocaleString()}
                  </div>
                </div>
              </div>
              
              <p className="text-gray-800 mb-3 text-sm leading-relaxed">{post.content}</p>
              
              {post.imageUrl && (
                <img src={post.imageUrl} alt="post media" className="w-full rounded-xl mb-3 object-cover max-h-48" />
              )}
              
              <div className="flex items-center justify-between text-gray-500 pt-2 border-t border-gray-50">
                <button className="flex items-center gap-1 hover:text-pink-500 transition-colors">
                  <Heart className={`w-5 h-5 ${post.isLiked ? 'fill-pink-500 text-pink-500' : ''}`} />
                  <span className="text-xs">{post.likes}</span>
                </button>
                <button className="flex items-center gap-1 hover:text-blue-500 transition-colors">
                  <MessageCircle className="w-5 h-5" />
                  <span className="text-xs">评论</span>
                </button>
                <button className="flex items-center gap-1 hover:text-green-500 transition-colors">
                  <Share2 className="w-5 h-5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
