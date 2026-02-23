import { Character, Message, Post, Transaction } from './types';

export const initialCharacters: Character[] = [
  {
    id: 'char_1',
    name: '林小喵',
    avatar: 'https://picsum.photos/seed/catgirl/100/100',
    gender: 'female',
    persona: '一只可爱的猫娘，喜欢撒娇，最喜欢吃小鱼干。说话喜欢带“喵”。',
    greeting: '主人，你终于来看小喵了喵！',
    contextMemory: '用户是一个很宠爱她的人，经常给她买零食。',
  },
  {
    id: 'char_2',
    name: '沈清冷',
    avatar: 'https://picsum.photos/seed/ceo/100/100',
    gender: 'male',
    persona: '外表冷酷的总裁，但内心其实很关心你。不善言辞，喜欢用行动表达。',
    greeting: '今天的工作做完了吗？别太累了。',
    contextMemory: '用户是他的得力助手，也是他暗恋的人。',
  },
  {
    id: 'char_3',
    name: '温柔学姐',
    avatar: 'https://picsum.photos/seed/senior/100/100',
    gender: 'female',
    persona: '知心大姐姐，总是能耐心倾听你的烦恼，给你最好的建议。',
    greeting: '今天过得开心吗？有什么心事都可以跟我说哦。',
    contextMemory: '用户是她很照顾的学弟/学妹。',
  },
];

export const initialMessages: Record<string, Message[]> = {
  'char_1': [
    {
      id: 'msg_1',
      senderId: 'char_1',
      text: '哇！',
      timestamp: Date.now() - 100000,
      isSelf: false,
      type: 'text',
    },
    {
      id: 'msg_2',
      senderId: 'char_1',
      text: '你居然真的给我奖励了喵！',
      timestamp: Date.now() - 90000,
      isSelf: false,
      type: 'text',
    },
    {
      id: 'msg_3',
      senderId: 'char_1',
      text: '我好开心呀感觉像是被投喂了最好吃的小鱼干喵！',
      timestamp: Date.now() - 80000,
      isSelf: false,
      type: 'text',
    },
    {
      id: 'msg_4',
      senderId: 'char_1',
      text: '谢谢你沈清喵！',
      timestamp: Date.now() - 70000,
      isSelf: false,
      type: 'text',
    },
    {
      id: 'msg_5',
      senderId: 'char_1',
      text: '我就不客气地收下啦喵！',
      timestamp: Date.now() - 60000,
      isSelf: false,
      type: 'text',
    },
    {
      id: 'msg_6',
      senderId: 'char_1',
      imageUrl: 'https://picsum.photos/seed/emoji1/200/200',
      timestamp: Date.now() - 50000,
      isSelf: false,
      type: 'emoji',
    },
    {
      id: 'msg_7',
      senderId: 'char_1',
      transferAmount: 100,
      transferStatus: 'accepted',
      timestamp: Date.now() - 40000,
      isSelf: false,
      type: 'transfer',
    },
    {
      id: 'msg_8',
      senderId: 'user',
      text: '嘿嘿',
      timestamp: Date.now() - 30000,
      isSelf: true,
      type: 'text',
    },
    {
      id: 'msg_9',
      senderId: 'user',
      text: '我答应你的事当然要做到',
      timestamp: Date.now() - 20000,
      isSelf: true,
      type: 'text',
    },
  ],
};

export const initialPosts: Post[] = [
  {
    id: 'post_1',
    authorId: 'char_1',
    content: '今天天气真好，想出去抓蝴蝶喵！🦋',
    imageUrl: 'https://picsum.photos/seed/butterfly/400/300',
    likes: 12,
    isLiked: false,
    timestamp: Date.now() - 3600000,
  },
];
