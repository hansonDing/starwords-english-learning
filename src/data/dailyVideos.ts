export interface VideoData {
  page: number;
  title: string;
  enTitle: string;
  desc: string;
  category: string;
}

/* page 对应 Bilibili 合集里的集数 */
export const DAILY_VIDEOS: VideoData[] = [
  { page: 2, title: '划呀划小船', enTitle: 'Row Row Row Your Boat', desc: '坐上小船 gently down the stream，感受水波荡漾的快乐', category: '自然' },
  { page: 4, title: '早安大公鸡', enTitle: 'Good Morning, Mr. Rooster', desc: '跟着大公鸡学习早上好怎么说，开启美好的一天', category: '日常' },
  { page: 7, title: '头肩膝脚趾', enTitle: 'Head Shoulders Knees & Toes', desc: '边唱边指，认识身体的各个部位', category: '身体' },
  { page: 10, title: '老麦克唐纳', enTitle: 'Old MacDonald Had A Farm', desc: '参观农场，认识牛、猪、鸭等动物的叫声', category: '动物' },
  { page: 13, title: '如果你感到幸福', enTitle: "If You're Happy And You Know It", desc: '拍拍手、跺跺脚，用动作表达快乐的心情', category: '情绪' },
  { page: 20, title: '公交车的轮子', enTitle: 'The Wheels On The Bus', desc: '轮子在转呀转，雨刮器在刷呀刷，认识公交车部件', category: '交通' },
  { page: 44, title: '雨呀快走吧', enTitle: 'Rain Rain Go Away', desc: '小雨小雨快走开，好让我出去玩，学习天气相关词汇', category: '天气' },
];

export function getTodayIndex(date = new Date()): number {
  return date.getDay();
}

export function getDailyVideoForDate(date = new Date()): VideoData {
  return DAILY_VIDEOS[getTodayIndex(date)];
}
