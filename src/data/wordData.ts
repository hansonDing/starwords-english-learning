import type { Word, Achievement } from '@/types';
import { appAsset } from '@/lib/assets';

/* ------------------------------------------------------------------ */
/*  词汇数据库 — 200 个儿童常用英语词汇                                */
/*  分 40 周，每周 5 词。单词发音统一使用浏览器 TTS（读单词本身，       */
/*  语速可调）；前 20 个词的 mp3 音频实为例句朗读，仅供句子拓展         */
/*  使用。第 3 周 mp3 与词条错位，不启用。新增词汇使用 SVG 字母卡片     */
/*  兜底，避免缺图。                                                   */
/* ------------------------------------------------------------------ */

interface WordEntry {
  id: string;
  word: string;
  phonetic: string;
  meaning: string;
  phrase: string;
  phraseMeaning: string;
  difficulty: number;
  week: number;
  imageName: string | null;
}

const WORD_ENTRIES: WordEntry[] = [
  {
    "id": "w1-1",
    "word": "Apple",
    "phonetic": "/ˈæp.əl/",
    "meaning": "苹果",
    "phrase": "I eat a red apple.",
    "phraseMeaning": "我吃一个红苹果。",
    "difficulty": 1,
    "week": 1,
    "imageName": "apple"
  },
  {
    "id": "w1-2",
    "word": "Banana",
    "phonetic": "/bəˈnɑː.nə/",
    "meaning": "香蕉",
    "phrase": "I like yellow bananas.",
    "phraseMeaning": "我喜欢黄香蕉。",
    "difficulty": 1,
    "week": 1,
    "imageName": "banana"
  },
  {
    "id": "w1-3",
    "word": "Orange",
    "phonetic": "/ˈɒr.ɪndʒ/",
    "meaning": "橙子",
    "phrase": "The orange is sweet.",
    "phraseMeaning": "这个橙子很甜。",
    "difficulty": 1,
    "week": 1,
    "imageName": "orange"
  },
  {
    "id": "w1-4",
    "word": "Grape",
    "phonetic": "/ɡreɪp/",
    "meaning": "葡萄",
    "phrase": "I see purple grapes.",
    "phraseMeaning": "我看见紫色的葡萄。",
    "difficulty": 2,
    "week": 1,
    "imageName": "grape"
  },
  {
    "id": "w1-5",
    "word": "Watermelon",
    "phonetic": "/ˈwɔː.təˌmel.ən/",
    "meaning": "西瓜",
    "phrase": "The watermelon is big.",
    "phraseMeaning": "这个西瓜很大。",
    "difficulty": 2,
    "week": 1,
    "imageName": "watermelon"
  },
  {
    "id": "w2-1",
    "word": "Cat",
    "phonetic": "/kæt/",
    "meaning": "猫",
    "phrase": "The cat is cute.",
    "phraseMeaning": "这只猫很可爱。",
    "difficulty": 1,
    "week": 2,
    "imageName": "cat"
  },
  {
    "id": "w2-2",
    "word": "Dog",
    "phonetic": "/dɒɡ/",
    "meaning": "狗",
    "phrase": "The dog can run.",
    "phraseMeaning": "狗会跑。",
    "difficulty": 1,
    "week": 2,
    "imageName": "dog"
  },
  {
    "id": "w2-3",
    "word": "Bird",
    "phonetic": "/bɜːrd/",
    "meaning": "鸟",
    "phrase": "The blue bird can fly.",
    "phraseMeaning": "蓝色的鸟会飞。",
    "difficulty": 1,
    "week": 2,
    "imageName": "bird"
  },
  {
    "id": "w2-4",
    "word": "Fish",
    "phonetic": "/fɪʃ/",
    "meaning": "鱼",
    "phrase": "The fish can swim.",
    "phraseMeaning": "鱼会游。",
    "difficulty": 1,
    "week": 2,
    "imageName": "fish"
  },
  {
    "id": "w2-5",
    "word": "Rabbit",
    "phonetic": "/ˈræb.ɪt/",
    "meaning": "兔子",
    "phrase": "The rabbit can jump.",
    "phraseMeaning": "兔子会跳。",
    "difficulty": 2,
    "week": 2,
    "imageName": "rabbit"
  },
  {
    "id": "w3-1",
    "word": "Book",
    "phonetic": "/bʊk/",
    "meaning": "书",
    "phrase": "I read a book.",
    "phraseMeaning": "我读一本书。",
    "difficulty": 1,
    "week": 3,
    "imageName": "book"
  },
  {
    "id": "w3-2",
    "word": "Pencil",
    "phonetic": "/ˈpen.səl/",
    "meaning": "铅笔",
    "phrase": "I write with a pencil.",
    "phraseMeaning": "我用铅笔写字。",
    "difficulty": 1,
    "week": 3,
    "imageName": "pencil"
  },
  {
    "id": "w3-3",
    "word": "Bag",
    "phonetic": "/bæɡ/",
    "meaning": "书包",
    "phrase": "My bag is blue.",
    "phraseMeaning": "我的书包是蓝色的。",
    "difficulty": 1,
    "week": 3,
    "imageName": "bag"
  },
  {
    "id": "w3-4",
    "word": "Ball",
    "phonetic": "/bɔːl/",
    "meaning": "球",
    "phrase": "I play with a ball.",
    "phraseMeaning": "我玩球。",
    "difficulty": 1,
    "week": 3,
    "imageName": "ball"
  },
  {
    "id": "w3-5",
    "word": "Car",
    "phonetic": "/kɑːr/",
    "meaning": "汽车",
    "phrase": "The car is fast.",
    "phraseMeaning": "汽车很快。",
    "difficulty": 1,
    "week": 3,
    "imageName": "car"
  },
  {
    "id": "w4-1",
    "word": "Sun",
    "phonetic": "/sʌn/",
    "meaning": "太阳",
    "phrase": "The sun is shining.",
    "phraseMeaning": "太阳当空照。",
    "difficulty": 1,
    "week": 4,
    "imageName": "sun"
  },
  {
    "id": "w4-2",
    "word": "Moon",
    "phonetic": "/muːn/",
    "meaning": "月亮",
    "phrase": "I see the moon.",
    "phraseMeaning": "我看见月亮。",
    "difficulty": 1,
    "week": 4,
    "imageName": "moon"
  },
  {
    "id": "w4-3",
    "word": "Flower",
    "phonetic": "/ˈflaʊ.ər/",
    "meaning": "花",
    "phrase": "The flower is pretty.",
    "phraseMeaning": "这朵花很漂亮。",
    "difficulty": 2,
    "week": 4,
    "imageName": "flower"
  },
  {
    "id": "w4-4",
    "word": "Tree",
    "phonetic": "/triː/",
    "meaning": "树",
    "phrase": "The tree is tall.",
    "phraseMeaning": "这棵树很高。",
    "difficulty": 1,
    "week": 4,
    "imageName": "tree"
  },
  {
    "id": "w4-5",
    "word": "Star",
    "phonetic": "/stɑːr/",
    "meaning": "星星",
    "phrase": "I see a bright star.",
    "phraseMeaning": "我看见一颗明亮的星星。",
    "difficulty": 1,
    "week": 4,
    "imageName": "star"
  },
  {
    "id": "w5-1",
    "word": "Mother",
    "phonetic": "/mother/",
    "meaning": "妈妈",
    "phrase": "I see a mother.",
    "phraseMeaning": "我看见妈妈。",
    "difficulty": 2,
    "week": 5,
    "imageName": null
  },
  {
    "id": "w5-2",
    "word": "Father",
    "phonetic": "/father/",
    "meaning": "爸爸",
    "phrase": "I see a father.",
    "phraseMeaning": "我看见爸爸。",
    "difficulty": 2,
    "week": 5,
    "imageName": null
  },
  {
    "id": "w5-3",
    "word": "Sister",
    "phonetic": "/sister/",
    "meaning": "姐妹",
    "phrase": "I see a sister.",
    "phraseMeaning": "我看见姐妹。",
    "difficulty": 2,
    "week": 5,
    "imageName": null
  },
  {
    "id": "w5-4",
    "word": "Brother",
    "phonetic": "/brother/",
    "meaning": "兄弟",
    "phrase": "I see a brother.",
    "phraseMeaning": "我看见兄弟。",
    "difficulty": 2,
    "week": 5,
    "imageName": null
  },
  {
    "id": "w5-5",
    "word": "Baby",
    "phonetic": "/baby/",
    "meaning": "婴儿",
    "phrase": "I see a baby.",
    "phraseMeaning": "我看见婴儿。",
    "difficulty": 1,
    "week": 5,
    "imageName": null
  },
  {
    "id": "w6-1",
    "word": "Head",
    "phonetic": "/head/",
    "meaning": "头",
    "phrase": "I see a head.",
    "phraseMeaning": "我看见头。",
    "difficulty": 1,
    "week": 6,
    "imageName": null
  },
  {
    "id": "w6-2",
    "word": "Eye",
    "phonetic": "/eye/",
    "meaning": "眼睛",
    "phrase": "I see an eye.",
    "phraseMeaning": "我看见眼睛。",
    "difficulty": 1,
    "week": 6,
    "imageName": null
  },
  {
    "id": "w6-3",
    "word": "Ear",
    "phonetic": "/ear/",
    "meaning": "耳朵",
    "phrase": "I see an ear.",
    "phraseMeaning": "我看见耳朵。",
    "difficulty": 1,
    "week": 6,
    "imageName": null
  },
  {
    "id": "w6-4",
    "word": "Nose",
    "phonetic": "/nose/",
    "meaning": "鼻子",
    "phrase": "I see a nose.",
    "phraseMeaning": "我看见鼻子。",
    "difficulty": 1,
    "week": 6,
    "imageName": null
  },
  {
    "id": "w6-5",
    "word": "Mouth",
    "phonetic": "/mouth/",
    "meaning": "嘴巴",
    "phrase": "I see a mouth.",
    "phraseMeaning": "我看见嘴巴。",
    "difficulty": 1,
    "week": 6,
    "imageName": null
  },
  {
    "id": "w7-1",
    "word": "Hat",
    "phonetic": "/hat/",
    "meaning": "帽子",
    "phrase": "I see a hat.",
    "phraseMeaning": "我看见帽子。",
    "difficulty": 1,
    "week": 7,
    "imageName": null
  },
  {
    "id": "w7-2",
    "word": "Shirt",
    "phonetic": "/shirt/",
    "meaning": "衬衫",
    "phrase": "I see a shirt.",
    "phraseMeaning": "我看见衬衫。",
    "difficulty": 1,
    "week": 7,
    "imageName": null
  },
  {
    "id": "w7-3",
    "word": "Pants",
    "phonetic": "/pants/",
    "meaning": "裤子",
    "phrase": "I see a pants.",
    "phraseMeaning": "我看见裤子。",
    "difficulty": 1,
    "week": 7,
    "imageName": null
  },
  {
    "id": "w7-4",
    "word": "Shoes",
    "phonetic": "/shoes/",
    "meaning": "鞋子",
    "phrase": "I see a shoes.",
    "phraseMeaning": "我看见鞋子。",
    "difficulty": 1,
    "week": 7,
    "imageName": null
  },
  {
    "id": "w7-5",
    "word": "Socks",
    "phonetic": "/socks/",
    "meaning": "袜子",
    "phrase": "I see a socks.",
    "phraseMeaning": "我看见袜子。",
    "difficulty": 1,
    "week": 7,
    "imageName": null
  },
  {
    "id": "w8-1",
    "word": "Bread",
    "phonetic": "/bread/",
    "meaning": "面包",
    "phrase": "I see a bread.",
    "phraseMeaning": "我看见面包。",
    "difficulty": 1,
    "week": 8,
    "imageName": null
  },
  {
    "id": "w8-2",
    "word": "Rice",
    "phonetic": "/rice/",
    "meaning": "米饭",
    "phrase": "I see a rice.",
    "phraseMeaning": "我看见米饭。",
    "difficulty": 1,
    "week": 8,
    "imageName": null
  },
  {
    "id": "w8-3",
    "word": "Noodles",
    "phonetic": "/noodles/",
    "meaning": "面条",
    "phrase": "I see a noodles.",
    "phraseMeaning": "我看见面条。",
    "difficulty": 2,
    "week": 8,
    "imageName": null
  },
  {
    "id": "w8-4",
    "word": "Egg",
    "phonetic": "/egg/",
    "meaning": "鸡蛋",
    "phrase": "I see an egg.",
    "phraseMeaning": "我看见鸡蛋。",
    "difficulty": 1,
    "week": 8,
    "imageName": null
  },
  {
    "id": "w8-5",
    "word": "Chicken",
    "phonetic": "/chicken/",
    "meaning": "鸡肉",
    "phrase": "I see a chicken.",
    "phraseMeaning": "我看见鸡肉。",
    "difficulty": 2,
    "week": 8,
    "imageName": null
  },
  {
    "id": "w9-1",
    "word": "Water",
    "phonetic": "/water/",
    "meaning": "水",
    "phrase": "I see a water.",
    "phraseMeaning": "我看见水。",
    "difficulty": 1,
    "week": 9,
    "imageName": null
  },
  {
    "id": "w9-2",
    "word": "Milk",
    "phonetic": "/milk/",
    "meaning": "牛奶",
    "phrase": "I see a milk.",
    "phraseMeaning": "我看见牛奶。",
    "difficulty": 1,
    "week": 9,
    "imageName": null
  },
  {
    "id": "w9-3",
    "word": "Juice",
    "phonetic": "/juice/",
    "meaning": "果汁",
    "phrase": "I see a juice.",
    "phraseMeaning": "我看见果汁。",
    "difficulty": 1,
    "week": 9,
    "imageName": null
  },
  {
    "id": "w9-4",
    "word": "Tea",
    "phonetic": "/tea/",
    "meaning": "茶",
    "phrase": "I see a tea.",
    "phraseMeaning": "我看见茶。",
    "difficulty": 1,
    "week": 9,
    "imageName": null
  },
  {
    "id": "w9-5",
    "word": "Soup",
    "phonetic": "/soup/",
    "meaning": "汤",
    "phrase": "I see a soup.",
    "phraseMeaning": "我看见汤。",
    "difficulty": 1,
    "week": 9,
    "imageName": null
  },
  {
    "id": "w10-1",
    "word": "Door",
    "phonetic": "/door/",
    "meaning": "门",
    "phrase": "I see a door.",
    "phraseMeaning": "我看见门。",
    "difficulty": 1,
    "week": 10,
    "imageName": null
  },
  {
    "id": "w10-2",
    "word": "Window",
    "phonetic": "/window/",
    "meaning": "窗户",
    "phrase": "I see a window.",
    "phraseMeaning": "我看见窗户。",
    "difficulty": 2,
    "week": 10,
    "imageName": null
  },
  {
    "id": "w10-3",
    "word": "Bed",
    "phonetic": "/bed/",
    "meaning": "床",
    "phrase": "I see a bed.",
    "phraseMeaning": "我看见床。",
    "difficulty": 1,
    "week": 10,
    "imageName": null
  },
  {
    "id": "w10-4",
    "word": "Chair",
    "phonetic": "/chair/",
    "meaning": "椅子",
    "phrase": "I see a chair.",
    "phraseMeaning": "我看见椅子。",
    "difficulty": 1,
    "week": 10,
    "imageName": null
  },
  {
    "id": "w10-5",
    "word": "Table",
    "phonetic": "/table/",
    "meaning": "桌子",
    "phrase": "I see a table.",
    "phraseMeaning": "我看见桌子。",
    "difficulty": 1,
    "week": 10,
    "imageName": null
  },
  {
    "id": "w11-1",
    "word": "Teacher",
    "phonetic": "/teacher/",
    "meaning": "老师",
    "phrase": "I see a teacher.",
    "phraseMeaning": "我看见老师。",
    "difficulty": 2,
    "week": 11,
    "imageName": null
  },
  {
    "id": "w11-2",
    "word": "Student",
    "phonetic": "/student/",
    "meaning": "学生",
    "phrase": "I see a student.",
    "phraseMeaning": "我看见学生。",
    "difficulty": 2,
    "week": 11,
    "imageName": null
  },
  {
    "id": "w11-3",
    "word": "Desk",
    "phonetic": "/desk/",
    "meaning": "课桌",
    "phrase": "I see a desk.",
    "phraseMeaning": "我看见课桌。",
    "difficulty": 1,
    "week": 11,
    "imageName": null
  },
  {
    "id": "w11-4",
    "word": "Ruler",
    "phonetic": "/ruler/",
    "meaning": "尺子",
    "phrase": "I see a ruler.",
    "phraseMeaning": "我看见尺子。",
    "difficulty": 1,
    "week": 11,
    "imageName": null
  },
  {
    "id": "w11-5",
    "word": "Eraser",
    "phonetic": "/eraser/",
    "meaning": "橡皮",
    "phrase": "I see an eraser.",
    "phraseMeaning": "我看见橡皮。",
    "difficulty": 2,
    "week": 11,
    "imageName": null
  },
  {
    "id": "w12-1",
    "word": "Doll",
    "phonetic": "/doll/",
    "meaning": "玩偶",
    "phrase": "I see a doll.",
    "phraseMeaning": "我看见玩偶。",
    "difficulty": 1,
    "week": 12,
    "imageName": null
  },
  {
    "id": "w12-2",
    "word": "Kite",
    "phonetic": "/kite/",
    "meaning": "风筝",
    "phrase": "I see a kite.",
    "phraseMeaning": "我看见风筝。",
    "difficulty": 1,
    "week": 12,
    "imageName": null
  },
  {
    "id": "w12-3",
    "word": "Robot",
    "phonetic": "/robot/",
    "meaning": "机器人",
    "phrase": "I see a robot.",
    "phraseMeaning": "我看见机器人。",
    "difficulty": 1,
    "week": 12,
    "imageName": null
  },
  {
    "id": "w12-4",
    "word": "Blocks",
    "phonetic": "/blocks/",
    "meaning": "积木",
    "phrase": "I see a blocks.",
    "phraseMeaning": "我看见积木。",
    "difficulty": 2,
    "week": 12,
    "imageName": null
  },
  {
    "id": "w12-5",
    "word": "Puzzle",
    "phonetic": "/puzzle/",
    "meaning": "拼图",
    "phrase": "I see a puzzle.",
    "phraseMeaning": "我看见拼图。",
    "difficulty": 2,
    "week": 12,
    "imageName": null
  },
  {
    "id": "w13-1",
    "word": "Bus",
    "phonetic": "/bus/",
    "meaning": "公交车",
    "phrase": "I see a bus.",
    "phraseMeaning": "我看见公交车。",
    "difficulty": 1,
    "week": 13,
    "imageName": null
  },
  {
    "id": "w13-2",
    "word": "Train",
    "phonetic": "/train/",
    "meaning": "火车",
    "phrase": "I see a train.",
    "phraseMeaning": "我看见火车。",
    "difficulty": 1,
    "week": 13,
    "imageName": null
  },
  {
    "id": "w13-3",
    "word": "Bike",
    "phonetic": "/bike/",
    "meaning": "自行车",
    "phrase": "I see a bike.",
    "phraseMeaning": "我看见自行车。",
    "difficulty": 1,
    "week": 13,
    "imageName": null
  },
  {
    "id": "w13-4",
    "word": "Plane",
    "phonetic": "/plane/",
    "meaning": "飞机",
    "phrase": "I see a plane.",
    "phraseMeaning": "我看见飞机。",
    "difficulty": 1,
    "week": 13,
    "imageName": null
  },
  {
    "id": "w13-5",
    "word": "Boat",
    "phonetic": "/boat/",
    "meaning": "船",
    "phrase": "I see a boat.",
    "phraseMeaning": "我看见船。",
    "difficulty": 1,
    "week": 13,
    "imageName": null
  },
  {
    "id": "w14-1",
    "word": "Rain",
    "phonetic": "/rain/",
    "meaning": "雨",
    "phrase": "I see a rain.",
    "phraseMeaning": "我看见雨。",
    "difficulty": 1,
    "week": 14,
    "imageName": null
  },
  {
    "id": "w14-2",
    "word": "Snow",
    "phonetic": "/snow/",
    "meaning": "雪",
    "phrase": "I see a snow.",
    "phraseMeaning": "我看见雪。",
    "difficulty": 1,
    "week": 14,
    "imageName": null
  },
  {
    "id": "w14-3",
    "word": "Wind",
    "phonetic": "/wind/",
    "meaning": "风",
    "phrase": "I see a wind.",
    "phraseMeaning": "我看见风。",
    "difficulty": 1,
    "week": 14,
    "imageName": null
  },
  {
    "id": "w14-4",
    "word": "Cloud",
    "phonetic": "/cloud/",
    "meaning": "云",
    "phrase": "I see a cloud.",
    "phraseMeaning": "我看见云。",
    "difficulty": 1,
    "week": 14,
    "imageName": null
  },
  {
    "id": "w14-5",
    "word": "Rainbow",
    "phonetic": "/rainbow/",
    "meaning": "彩虹",
    "phrase": "I see a rainbow.",
    "phraseMeaning": "我看见彩虹。",
    "difficulty": 2,
    "week": 14,
    "imageName": null
  },
  {
    "id": "w15-1",
    "word": "Park",
    "phonetic": "/park/",
    "meaning": "公园",
    "phrase": "I see a park.",
    "phraseMeaning": "我看见公园。",
    "difficulty": 1,
    "week": 15,
    "imageName": null
  },
  {
    "id": "w15-2",
    "word": "Zoo",
    "phonetic": "/zoo/",
    "meaning": "动物园",
    "phrase": "I see a zoo.",
    "phraseMeaning": "我看见动物园。",
    "difficulty": 1,
    "week": 15,
    "imageName": null
  },
  {
    "id": "w15-3",
    "word": "Museum",
    "phonetic": "/museum/",
    "meaning": "博物馆",
    "phrase": "I see a museum.",
    "phraseMeaning": "我看见博物馆。",
    "difficulty": 2,
    "week": 15,
    "imageName": null
  },
  {
    "id": "w15-4",
    "word": "Library",
    "phonetic": "/library/",
    "meaning": "图书馆",
    "phrase": "I see a library.",
    "phraseMeaning": "我看见图书馆。",
    "difficulty": 2,
    "week": 15,
    "imageName": null
  },
  {
    "id": "w15-5",
    "word": "Store",
    "phonetic": "/store/",
    "meaning": "商店",
    "phrase": "I see a store.",
    "phraseMeaning": "我看见商店。",
    "difficulty": 1,
    "week": 15,
    "imageName": null
  },
  {
    "id": "w16-1",
    "word": "Run",
    "phonetic": "/run/",
    "meaning": "跑",
    "phrase": "I see a run.",
    "phraseMeaning": "我看见跑。",
    "difficulty": 1,
    "week": 16,
    "imageName": null
  },
  {
    "id": "w16-2",
    "word": "Jump",
    "phonetic": "/jump/",
    "meaning": "跳",
    "phrase": "I see a jump.",
    "phraseMeaning": "我看见跳。",
    "difficulty": 1,
    "week": 16,
    "imageName": null
  },
  {
    "id": "w16-3",
    "word": "Walk",
    "phonetic": "/walk/",
    "meaning": "走",
    "phrase": "I see a walk.",
    "phraseMeaning": "我看见走。",
    "difficulty": 1,
    "week": 16,
    "imageName": null
  },
  {
    "id": "w16-4",
    "word": "Sing",
    "phonetic": "/sing/",
    "meaning": "唱歌",
    "phrase": "I see a sing.",
    "phraseMeaning": "我看见唱歌。",
    "difficulty": 1,
    "week": 16,
    "imageName": null
  },
  {
    "id": "w16-5",
    "word": "Dance",
    "phonetic": "/dance/",
    "meaning": "跳舞",
    "phrase": "I see a dance.",
    "phraseMeaning": "我看见跳舞。",
    "difficulty": 1,
    "week": 16,
    "imageName": null
  },
  {
    "id": "w17-1",
    "word": "Happy",
    "phonetic": "/happy/",
    "meaning": "开心",
    "phrase": "I see a happy.",
    "phraseMeaning": "我看见开心。",
    "difficulty": 1,
    "week": 17,
    "imageName": null
  },
  {
    "id": "w17-2",
    "word": "Sad",
    "phonetic": "/sad/",
    "meaning": "难过",
    "phrase": "I see a sad.",
    "phraseMeaning": "我看见难过。",
    "difficulty": 1,
    "week": 17,
    "imageName": null
  },
  {
    "id": "w17-3",
    "word": "Angry",
    "phonetic": "/angry/",
    "meaning": "生气",
    "phrase": "I see an angry.",
    "phraseMeaning": "我看见生气。",
    "difficulty": 1,
    "week": 17,
    "imageName": null
  },
  {
    "id": "w17-4",
    "word": "Tired",
    "phonetic": "/tired/",
    "meaning": "累",
    "phrase": "I see a tired.",
    "phraseMeaning": "我看见累。",
    "difficulty": 1,
    "week": 17,
    "imageName": null
  },
  {
    "id": "w17-5",
    "word": "Scared",
    "phonetic": "/scared/",
    "meaning": "害怕",
    "phrase": "I see a scared.",
    "phraseMeaning": "我看见害怕。",
    "difficulty": 2,
    "week": 17,
    "imageName": null
  },
  {
    "id": "w18-1",
    "word": "Red",
    "phonetic": "/red/",
    "meaning": "红色",
    "phrase": "I see a red.",
    "phraseMeaning": "我看见红色。",
    "difficulty": 1,
    "week": 18,
    "imageName": null
  },
  {
    "id": "w18-2",
    "word": "Blue",
    "phonetic": "/blue/",
    "meaning": "蓝色",
    "phrase": "I see a blue.",
    "phraseMeaning": "我看见蓝色。",
    "difficulty": 1,
    "week": 18,
    "imageName": null
  },
  {
    "id": "w18-3",
    "word": "Yellow",
    "phonetic": "/yellow/",
    "meaning": "黄色",
    "phrase": "I see a yellow.",
    "phraseMeaning": "我看见黄色。",
    "difficulty": 2,
    "week": 18,
    "imageName": null
  },
  {
    "id": "w18-4",
    "word": "Green",
    "phonetic": "/green/",
    "meaning": "绿色",
    "phrase": "I see a green.",
    "phraseMeaning": "我看见绿色。",
    "difficulty": 1,
    "week": 18,
    "imageName": null
  },
  {
    "id": "w18-5",
    "word": "Purple",
    "phonetic": "/purple/",
    "meaning": "紫色",
    "phrase": "I see a purple.",
    "phraseMeaning": "我看见紫色。",
    "difficulty": 2,
    "week": 18,
    "imageName": null
  },
  {
    "id": "w19-1",
    "word": "One",
    "phonetic": "/one/",
    "meaning": "一",
    "phrase": "I see an one.",
    "phraseMeaning": "我看见一。",
    "difficulty": 1,
    "week": 19,
    "imageName": null
  },
  {
    "id": "w19-2",
    "word": "Two",
    "phonetic": "/two/",
    "meaning": "二",
    "phrase": "I see a two.",
    "phraseMeaning": "我看见二。",
    "difficulty": 1,
    "week": 19,
    "imageName": null
  },
  {
    "id": "w19-3",
    "word": "Three",
    "phonetic": "/three/",
    "meaning": "三",
    "phrase": "I see a three.",
    "phraseMeaning": "我看见三。",
    "difficulty": 1,
    "week": 19,
    "imageName": null
  },
  {
    "id": "w19-4",
    "word": "Four",
    "phonetic": "/four/",
    "meaning": "四",
    "phrase": "I see a four.",
    "phraseMeaning": "我看见四。",
    "difficulty": 1,
    "week": 19,
    "imageName": null
  },
  {
    "id": "w19-5",
    "word": "Five",
    "phonetic": "/five/",
    "meaning": "五",
    "phrase": "I see a five.",
    "phraseMeaning": "我看见五。",
    "difficulty": 1,
    "week": 19,
    "imageName": null
  },
  {
    "id": "w20-1",
    "word": "Circle",
    "phonetic": "/circle/",
    "meaning": "圆形",
    "phrase": "I see a circle.",
    "phraseMeaning": "我看见圆形。",
    "difficulty": 2,
    "week": 20,
    "imageName": null
  },
  {
    "id": "w20-2",
    "word": "Square",
    "phonetic": "/square/",
    "meaning": "正方形",
    "phrase": "I see a square.",
    "phraseMeaning": "我看见正方形。",
    "difficulty": 2,
    "week": 20,
    "imageName": null
  },
  {
    "id": "w20-3",
    "word": "Triangle",
    "phonetic": "/triangle/",
    "meaning": "三角形",
    "phrase": "I see a triangle.",
    "phraseMeaning": "我看见三角形。",
    "difficulty": 2,
    "week": 20,
    "imageName": null
  },
  {
    "id": "w20-4",
    "word": "Rectangle",
    "phonetic": "/rectangle/",
    "meaning": "长方形",
    "phrase": "I see a rectangle.",
    "phraseMeaning": "我看见长方形。",
    "difficulty": 3,
    "week": 20,
    "imageName": null
  },
  {
    "id": "w20-5",
    "word": "Heart",
    "phonetic": "/heart/",
    "meaning": "心形",
    "phrase": "I see a heart.",
    "phraseMeaning": "我看见心形。",
    "difficulty": 1,
    "week": 20,
    "imageName": null
  },
  {
    "id": "w21-1",
    "word": "Cow",
    "phonetic": "/cow/",
    "meaning": "奶牛",
    "phrase": "I see a cow.",
    "phraseMeaning": "我看见奶牛。",
    "difficulty": 1,
    "week": 21,
    "imageName": null
  },
  {
    "id": "w21-2",
    "word": "Pig",
    "phonetic": "/pig/",
    "meaning": "猪",
    "phrase": "I see a pig.",
    "phraseMeaning": "我看见猪。",
    "difficulty": 1,
    "week": 21,
    "imageName": null
  },
  {
    "id": "w21-3",
    "word": "Duck",
    "phonetic": "/duck/",
    "meaning": "鸭子",
    "phrase": "I see a duck.",
    "phraseMeaning": "我看见鸭子。",
    "difficulty": 1,
    "week": 21,
    "imageName": null
  },
  {
    "id": "w21-4",
    "word": "Horse",
    "phonetic": "/horse/",
    "meaning": "马",
    "phrase": "I see a horse.",
    "phraseMeaning": "我看见马。",
    "difficulty": 1,
    "week": 21,
    "imageName": null
  },
  {
    "id": "w21-5",
    "word": "Sheep",
    "phonetic": "/sheep/",
    "meaning": "绵羊",
    "phrase": "I see a sheep.",
    "phraseMeaning": "我看见绵羊。",
    "difficulty": 1,
    "week": 21,
    "imageName": null
  },
  {
    "id": "w22-1",
    "word": "Lion",
    "phonetic": "/lion/",
    "meaning": "狮子",
    "phrase": "I see a lion.",
    "phraseMeaning": "我看见狮子。",
    "difficulty": 1,
    "week": 22,
    "imageName": null
  },
  {
    "id": "w22-2",
    "word": "Tiger",
    "phonetic": "/tiger/",
    "meaning": "老虎",
    "phrase": "I see a tiger.",
    "phraseMeaning": "我看见老虎。",
    "difficulty": 1,
    "week": 22,
    "imageName": null
  },
  {
    "id": "w22-3",
    "word": "Bear",
    "phonetic": "/bear/",
    "meaning": "熊",
    "phrase": "I see a bear.",
    "phraseMeaning": "我看见熊。",
    "difficulty": 1,
    "week": 22,
    "imageName": null
  },
  {
    "id": "w22-4",
    "word": "Monkey",
    "phonetic": "/monkey/",
    "meaning": "猴子",
    "phrase": "I see a monkey.",
    "phraseMeaning": "我看见猴子。",
    "difficulty": 2,
    "week": 22,
    "imageName": null
  },
  {
    "id": "w22-5",
    "word": "Elephant",
    "phonetic": "/elephant/",
    "meaning": "大象",
    "phrase": "I see an elephant.",
    "phraseMeaning": "我看见大象。",
    "difficulty": 2,
    "week": 22,
    "imageName": null
  },
  {
    "id": "w23-1",
    "word": "Shark",
    "phonetic": "/shark/",
    "meaning": "鲨鱼",
    "phrase": "I see a shark.",
    "phraseMeaning": "我看见鲨鱼。",
    "difficulty": 1,
    "week": 23,
    "imageName": null
  },
  {
    "id": "w23-2",
    "word": "Whale",
    "phonetic": "/whale/",
    "meaning": "鲸鱼",
    "phrase": "I see a whale.",
    "phraseMeaning": "我看见鲸鱼。",
    "difficulty": 1,
    "week": 23,
    "imageName": null
  },
  {
    "id": "w23-3",
    "word": "Dolphin",
    "phonetic": "/dolphin/",
    "meaning": "海豚",
    "phrase": "I see a dolphin.",
    "phraseMeaning": "我看见海豚。",
    "difficulty": 2,
    "week": 23,
    "imageName": null
  },
  {
    "id": "w23-4",
    "word": "Crab",
    "phonetic": "/crab/",
    "meaning": "螃蟹",
    "phrase": "I see a crab.",
    "phraseMeaning": "我看见螃蟹。",
    "difficulty": 1,
    "week": 23,
    "imageName": null
  },
  {
    "id": "w23-5",
    "word": "Turtle",
    "phonetic": "/turtle/",
    "meaning": "乌龟",
    "phrase": "I see a turtle.",
    "phraseMeaning": "我看见乌龟。",
    "difficulty": 2,
    "week": 23,
    "imageName": null
  },
  {
    "id": "w24-1",
    "word": "Bee",
    "phonetic": "/bee/",
    "meaning": "蜜蜂",
    "phrase": "I see a bee.",
    "phraseMeaning": "我看见蜜蜂。",
    "difficulty": 1,
    "week": 24,
    "imageName": null
  },
  {
    "id": "w24-2",
    "word": "Ant",
    "phonetic": "/ant/",
    "meaning": "蚂蚁",
    "phrase": "I see an ant.",
    "phraseMeaning": "我看见蚂蚁。",
    "difficulty": 1,
    "week": 24,
    "imageName": null
  },
  {
    "id": "w24-3",
    "word": "Butterfly",
    "phonetic": "/butterfly/",
    "meaning": "蝴蝶",
    "phrase": "I see a butterfly.",
    "phraseMeaning": "我看见蝴蝶。",
    "difficulty": 3,
    "week": 24,
    "imageName": null
  },
  {
    "id": "w24-4",
    "word": "Spider",
    "phonetic": "/spider/",
    "meaning": "蜘蛛",
    "phrase": "I see a spider.",
    "phraseMeaning": "我看见蜘蛛。",
    "difficulty": 2,
    "week": 24,
    "imageName": null
  },
  {
    "id": "w24-5",
    "word": "Ladybug",
    "phonetic": "/ladybug/",
    "meaning": "瓢虫",
    "phrase": "I see a ladybug.",
    "phraseMeaning": "我看见瓢虫。",
    "difficulty": 2,
    "week": 24,
    "imageName": null
  },
  {
    "id": "w25-1",
    "word": "Carrot",
    "phonetic": "/carrot/",
    "meaning": "胡萝卜",
    "phrase": "I see a carrot.",
    "phraseMeaning": "我看见胡萝卜。",
    "difficulty": 2,
    "week": 25,
    "imageName": null
  },
  {
    "id": "w25-2",
    "word": "Potato",
    "phonetic": "/potato/",
    "meaning": "土豆",
    "phrase": "I see a potato.",
    "phraseMeaning": "我看见土豆。",
    "difficulty": 2,
    "week": 25,
    "imageName": null
  },
  {
    "id": "w25-3",
    "word": "Tomato",
    "phonetic": "/tomato/",
    "meaning": "西红柿",
    "phrase": "I see a tomato.",
    "phraseMeaning": "我看见西红柿。",
    "difficulty": 2,
    "week": 25,
    "imageName": null
  },
  {
    "id": "w25-4",
    "word": "Corn",
    "phonetic": "/corn/",
    "meaning": "玉米",
    "phrase": "I see a corn.",
    "phraseMeaning": "我看见玉米。",
    "difficulty": 1,
    "week": 25,
    "imageName": null
  },
  {
    "id": "w25-5",
    "word": "Onion",
    "phonetic": "/onion/",
    "meaning": "洋葱",
    "phrase": "I see an onion.",
    "phraseMeaning": "我看见洋葱。",
    "difficulty": 1,
    "week": 25,
    "imageName": null
  },
  {
    "id": "w26-1",
    "word": "Cake",
    "phonetic": "/cake/",
    "meaning": "蛋糕",
    "phrase": "I see a cake.",
    "phraseMeaning": "我看见蛋糕。",
    "difficulty": 1,
    "week": 26,
    "imageName": null
  },
  {
    "id": "w26-2",
    "word": "Cookie",
    "phonetic": "/cookie/",
    "meaning": "饼干",
    "phrase": "I see a cookie.",
    "phraseMeaning": "我看见饼干。",
    "difficulty": 2,
    "week": 26,
    "imageName": null
  },
  {
    "id": "w26-3",
    "word": "Icecream",
    "phonetic": "/icecream/",
    "meaning": "冰淇淋",
    "phrase": "I see an icecream.",
    "phraseMeaning": "我看见冰淇淋。",
    "difficulty": 2,
    "week": 26,
    "imageName": null
  },
  {
    "id": "w26-4",
    "word": "Candy",
    "phonetic": "/candy/",
    "meaning": "糖果",
    "phrase": "I see a candy.",
    "phraseMeaning": "我看见糖果。",
    "difficulty": 1,
    "week": 26,
    "imageName": null
  },
  {
    "id": "w26-5",
    "word": "Donut",
    "phonetic": "/donut/",
    "meaning": "甜甜圈",
    "phrase": "I see a donut.",
    "phraseMeaning": "我看见甜甜圈。",
    "difficulty": 1,
    "week": 26,
    "imageName": null
  },
  {
    "id": "w27-1",
    "word": "Cup",
    "phonetic": "/cup/",
    "meaning": "杯子",
    "phrase": "I see a cup.",
    "phraseMeaning": "我看见杯子。",
    "difficulty": 1,
    "week": 27,
    "imageName": null
  },
  {
    "id": "w27-2",
    "word": "Plate",
    "phonetic": "/plate/",
    "meaning": "盘子",
    "phrase": "I see a plate.",
    "phraseMeaning": "我看见盘子。",
    "difficulty": 1,
    "week": 27,
    "imageName": null
  },
  {
    "id": "w27-3",
    "word": "Spoon",
    "phonetic": "/spoon/",
    "meaning": "勺子",
    "phrase": "I see a spoon.",
    "phraseMeaning": "我看见勺子。",
    "difficulty": 1,
    "week": 27,
    "imageName": null
  },
  {
    "id": "w27-4",
    "word": "Fork",
    "phonetic": "/fork/",
    "meaning": "叉子",
    "phrase": "I see a fork.",
    "phraseMeaning": "我看见叉子。",
    "difficulty": 1,
    "week": 27,
    "imageName": null
  },
  {
    "id": "w27-5",
    "word": "Bowl",
    "phonetic": "/bowl/",
    "meaning": "碗",
    "phrase": "I see a bowl.",
    "phraseMeaning": "我看见碗。",
    "difficulty": 1,
    "week": 27,
    "imageName": null
  },
  {
    "id": "w28-1",
    "word": "Toothbrush",
    "phonetic": "/toothbrush/",
    "meaning": "牙刷",
    "phrase": "I see a toothbrush.",
    "phraseMeaning": "我看见牙刷。",
    "difficulty": 3,
    "week": 28,
    "imageName": null
  },
  {
    "id": "w28-2",
    "word": "Towel",
    "phonetic": "/towel/",
    "meaning": "毛巾",
    "phrase": "I see a towel.",
    "phraseMeaning": "我看见毛巾。",
    "difficulty": 1,
    "week": 28,
    "imageName": null
  },
  {
    "id": "w28-3",
    "word": "Soap",
    "phonetic": "/soap/",
    "meaning": "肥皂",
    "phrase": "I see a soap.",
    "phraseMeaning": "我看见肥皂。",
    "difficulty": 1,
    "week": 28,
    "imageName": null
  },
  {
    "id": "w28-4",
    "word": "Comb",
    "phonetic": "/comb/",
    "meaning": "梳子",
    "phrase": "I see a comb.",
    "phraseMeaning": "我看见梳子。",
    "difficulty": 1,
    "week": 28,
    "imageName": null
  },
  {
    "id": "w28-5",
    "word": "Mirror",
    "phonetic": "/mirror/",
    "meaning": "镜子",
    "phrase": "I see a mirror.",
    "phraseMeaning": "我看见镜子。",
    "difficulty": 2,
    "week": 28,
    "imageName": null
  },
  {
    "id": "w29-1",
    "word": "Pillow",
    "phonetic": "/pillow/",
    "meaning": "枕头",
    "phrase": "I see a pillow.",
    "phraseMeaning": "我看见枕头。",
    "difficulty": 2,
    "week": 29,
    "imageName": null
  },
  {
    "id": "w29-2",
    "word": "Blanket",
    "phonetic": "/blanket/",
    "meaning": "毯子",
    "phrase": "I see a blanket.",
    "phraseMeaning": "我看见毯子。",
    "difficulty": 2,
    "week": 29,
    "imageName": null
  },
  {
    "id": "w29-3",
    "word": "Lamp",
    "phonetic": "/lamp/",
    "meaning": "台灯",
    "phrase": "I see a lamp.",
    "phraseMeaning": "我看见台灯。",
    "difficulty": 1,
    "week": 29,
    "imageName": null
  },
  {
    "id": "w29-4",
    "word": "Clock",
    "phonetic": "/clock/",
    "meaning": "时钟",
    "phrase": "I see a clock.",
    "phraseMeaning": "我看见时钟。",
    "difficulty": 1,
    "week": 29,
    "imageName": null
  },
  {
    "id": "w29-5",
    "word": "Toybox",
    "phonetic": "/toybox/",
    "meaning": "玩具箱",
    "phrase": "I see a toybox.",
    "phraseMeaning": "我看见玩具箱。",
    "difficulty": 2,
    "week": 29,
    "imageName": null
  },
  {
    "id": "w30-1",
    "word": "Slide",
    "phonetic": "/slide/",
    "meaning": "滑梯",
    "phrase": "I see a slide.",
    "phraseMeaning": "我看见滑梯。",
    "difficulty": 1,
    "week": 30,
    "imageName": null
  },
  {
    "id": "w30-2",
    "word": "Swing",
    "phonetic": "/swing/",
    "meaning": "秋千",
    "phrase": "I see a swing.",
    "phraseMeaning": "我看见秋千。",
    "difficulty": 1,
    "week": 30,
    "imageName": null
  },
  {
    "id": "w30-3",
    "word": "Sandbox",
    "phonetic": "/sandbox/",
    "meaning": "沙坑",
    "phrase": "I see a sandbox.",
    "phraseMeaning": "我看见沙坑。",
    "difficulty": 2,
    "week": 30,
    "imageName": null
  },
  {
    "id": "w30-4",
    "word": "Seesaw",
    "phonetic": "/seesaw/",
    "meaning": "跷跷板",
    "phrase": "I see a seesaw.",
    "phraseMeaning": "我看见跷跷板。",
    "difficulty": 2,
    "week": 30,
    "imageName": null
  },
  {
    "id": "w30-5",
    "word": "Tunnel",
    "phonetic": "/tunnel/",
    "meaning": "隧道",
    "phrase": "I see a tunnel.",
    "phraseMeaning": "我看见隧道。",
    "difficulty": 2,
    "week": 30,
    "imageName": null
  },
  {
    "id": "w31-1",
    "word": "Drum",
    "phonetic": "/drum/",
    "meaning": "鼓",
    "phrase": "I see a drum.",
    "phraseMeaning": "我看见鼓。",
    "difficulty": 1,
    "week": 31,
    "imageName": null
  },
  {
    "id": "w31-2",
    "word": "Piano",
    "phonetic": "/piano/",
    "meaning": "钢琴",
    "phrase": "I see a piano.",
    "phraseMeaning": "我看见钢琴。",
    "difficulty": 1,
    "week": 31,
    "imageName": null
  },
  {
    "id": "w31-3",
    "word": "Guitar",
    "phonetic": "/guitar/",
    "meaning": "吉他",
    "phrase": "I see a guitar.",
    "phraseMeaning": "我看见吉他。",
    "difficulty": 2,
    "week": 31,
    "imageName": null
  },
  {
    "id": "w31-4",
    "word": "Violin",
    "phonetic": "/violin/",
    "meaning": "小提琴",
    "phrase": "I see a violin.",
    "phraseMeaning": "我看见小提琴。",
    "difficulty": 2,
    "week": 31,
    "imageName": null
  },
  {
    "id": "w31-5",
    "word": "Flute",
    "phonetic": "/flute/",
    "meaning": "长笛",
    "phrase": "I see a flute.",
    "phraseMeaning": "我看见长笛。",
    "difficulty": 1,
    "week": 31,
    "imageName": null
  },
  {
    "id": "w32-1",
    "word": "Soccer",
    "phonetic": "/soccer/",
    "meaning": "足球",
    "phrase": "I see a soccer.",
    "phraseMeaning": "我看见足球。",
    "difficulty": 2,
    "week": 32,
    "imageName": null
  },
  {
    "id": "w32-2",
    "word": "Tennis",
    "phonetic": "/tennis/",
    "meaning": "网球",
    "phrase": "I see a tennis.",
    "phraseMeaning": "我看见网球。",
    "difficulty": 2,
    "week": 32,
    "imageName": null
  },
  {
    "id": "w32-3",
    "word": "Baseball",
    "phonetic": "/baseball/",
    "meaning": "棒球",
    "phrase": "I see a baseball.",
    "phraseMeaning": "我看见棒球。",
    "difficulty": 2,
    "week": 32,
    "imageName": null
  },
  {
    "id": "w32-4",
    "word": "Basketball",
    "phonetic": "/basketball/",
    "meaning": "篮球",
    "phrase": "I see a basketball.",
    "phraseMeaning": "我看见篮球。",
    "difficulty": 3,
    "week": 32,
    "imageName": null
  },
  {
    "id": "w32-5",
    "word": "Skateboard",
    "phonetic": "/skateboard/",
    "meaning": "滑板",
    "phrase": "I see a skateboard.",
    "phraseMeaning": "我看见滑板。",
    "difficulty": 3,
    "week": 32,
    "imageName": null
  },
  {
    "id": "w33-1",
    "word": "Hammer",
    "phonetic": "/hammer/",
    "meaning": "锤子",
    "phrase": "I see a hammer.",
    "phraseMeaning": "我看见锤子。",
    "difficulty": 2,
    "week": 33,
    "imageName": null
  },
  {
    "id": "w33-2",
    "word": "Scissors",
    "phonetic": "/scissors/",
    "meaning": "剪刀",
    "phrase": "I see a scissors.",
    "phraseMeaning": "我看见剪刀。",
    "difficulty": 2,
    "week": 33,
    "imageName": null
  },
  {
    "id": "w33-3",
    "word": "Glue",
    "phonetic": "/glue/",
    "meaning": "胶水",
    "phrase": "I see a glue.",
    "phraseMeaning": "我看见胶水。",
    "difficulty": 1,
    "week": 33,
    "imageName": null
  },
  {
    "id": "w33-4",
    "word": "Tape",
    "phonetic": "/tape/",
    "meaning": "胶带",
    "phrase": "I see a tape.",
    "phraseMeaning": "我看见胶带。",
    "difficulty": 1,
    "week": 33,
    "imageName": null
  },
  {
    "id": "w33-5",
    "word": "Crayon",
    "phonetic": "/crayon/",
    "meaning": "蜡笔",
    "phrase": "I see a crayon.",
    "phraseMeaning": "我看见蜡笔。",
    "difficulty": 2,
    "week": 33,
    "imageName": null
  },
  {
    "id": "w34-1",
    "word": "Computer",
    "phonetic": "/computer/",
    "meaning": "电脑",
    "phrase": "I see a computer.",
    "phraseMeaning": "我看见电脑。",
    "difficulty": 2,
    "week": 34,
    "imageName": null
  },
  {
    "id": "w34-2",
    "word": "Tablet",
    "phonetic": "/tablet/",
    "meaning": "平板电脑",
    "phrase": "I see a tablet.",
    "phraseMeaning": "我看见平板电脑。",
    "difficulty": 2,
    "week": 34,
    "imageName": null
  },
  {
    "id": "w34-3",
    "word": "Phone",
    "phonetic": "/phone/",
    "meaning": "电话",
    "phrase": "I see a phone.",
    "phraseMeaning": "我看见电话。",
    "difficulty": 1,
    "week": 34,
    "imageName": null
  },
  {
    "id": "w34-4",
    "word": "Camera",
    "phonetic": "/camera/",
    "meaning": "相机",
    "phrase": "I see a camera.",
    "phraseMeaning": "我看见相机。",
    "difficulty": 2,
    "week": 34,
    "imageName": null
  },
  {
    "id": "w34-5",
    "word": "Keyboard",
    "phonetic": "/keyboard/",
    "meaning": "键盘",
    "phrase": "I see a keyboard.",
    "phraseMeaning": "我看见键盘。",
    "difficulty": 2,
    "week": 34,
    "imageName": null
  },
  {
    "id": "w35-1",
    "word": "Doctor",
    "phonetic": "/doctor/",
    "meaning": "医生",
    "phrase": "I see a doctor.",
    "phraseMeaning": "我看见医生。",
    "difficulty": 2,
    "week": 35,
    "imageName": null
  },
  {
    "id": "w35-2",
    "word": "Nurse",
    "phonetic": "/nurse/",
    "meaning": "护士",
    "phrase": "I see a nurse.",
    "phraseMeaning": "我看见护士。",
    "difficulty": 1,
    "week": 35,
    "imageName": null
  },
  {
    "id": "w35-3",
    "word": "Police",
    "phonetic": "/police/",
    "meaning": "警察",
    "phrase": "I see a police.",
    "phraseMeaning": "我看见警察。",
    "difficulty": 2,
    "week": 35,
    "imageName": null
  },
  {
    "id": "w35-4",
    "word": "Firefighter",
    "phonetic": "/firefighter/",
    "meaning": "消防员",
    "phrase": "I see a firefighter.",
    "phraseMeaning": "我看见消防员。",
    "difficulty": 3,
    "week": 35,
    "imageName": null
  },
  {
    "id": "w35-5",
    "word": "Driver",
    "phonetic": "/driver/",
    "meaning": "司机",
    "phrase": "I see a driver.",
    "phraseMeaning": "我看见司机。",
    "difficulty": 2,
    "week": 35,
    "imageName": null
  },
  {
    "id": "w36-1",
    "word": "Planet",
    "phonetic": "/planet/",
    "meaning": "行星",
    "phrase": "I see a planet.",
    "phraseMeaning": "我看见行星。",
    "difficulty": 2,
    "week": 36,
    "imageName": null
  },
  {
    "id": "w36-2",
    "word": "Rocket",
    "phonetic": "/rocket/",
    "meaning": "火箭",
    "phrase": "I see a rocket.",
    "phraseMeaning": "我看见火箭。",
    "difficulty": 2,
    "week": 36,
    "imageName": null
  },
  {
    "id": "w36-3",
    "word": "Astronaut",
    "phonetic": "/astronaut/",
    "meaning": "宇航员",
    "phrase": "I see an astronaut.",
    "phraseMeaning": "我看见宇航员。",
    "difficulty": 3,
    "week": 36,
    "imageName": null
  },
  {
    "id": "w36-4",
    "word": "Comet",
    "phonetic": "/comet/",
    "meaning": "彗星",
    "phrase": "I see a comet.",
    "phraseMeaning": "我看见彗星。",
    "difficulty": 1,
    "week": 36,
    "imageName": null
  },
  {
    "id": "w36-5",
    "word": "Galaxy",
    "phonetic": "/galaxy/",
    "meaning": "银河",
    "phrase": "I see a galaxy.",
    "phraseMeaning": "我看见银河。",
    "difficulty": 2,
    "week": 36,
    "imageName": null
  },
  {
    "id": "w37-1",
    "word": "Morning",
    "phonetic": "/morning/",
    "meaning": "早晨",
    "phrase": "I see a morning.",
    "phraseMeaning": "我看见早晨。",
    "difficulty": 2,
    "week": 37,
    "imageName": null
  },
  {
    "id": "w37-2",
    "word": "Night",
    "phonetic": "/night/",
    "meaning": "夜晚",
    "phrase": "I see a night.",
    "phraseMeaning": "我看见夜晚。",
    "difficulty": 1,
    "week": 37,
    "imageName": null
  },
  {
    "id": "w37-3",
    "word": "Today",
    "phonetic": "/today/",
    "meaning": "今天",
    "phrase": "I see a today.",
    "phraseMeaning": "我看见今天。",
    "difficulty": 1,
    "week": 37,
    "imageName": null
  },
  {
    "id": "w37-4",
    "word": "Tomorrow",
    "phonetic": "/tomorrow/",
    "meaning": "明天",
    "phrase": "I see a tomorrow.",
    "phraseMeaning": "我看见明天。",
    "difficulty": 2,
    "week": 37,
    "imageName": null
  },
  {
    "id": "w37-5",
    "word": "Yesterday",
    "phonetic": "/yesterday/",
    "meaning": "昨天",
    "phrase": "I see a yesterday.",
    "phraseMeaning": "我看见昨天。",
    "difficulty": 3,
    "week": 37,
    "imageName": null
  },
  {
    "id": "w38-1",
    "word": "Big",
    "phonetic": "/big/",
    "meaning": "大的",
    "phrase": "I see a big.",
    "phraseMeaning": "我看见大的。",
    "difficulty": 1,
    "week": 38,
    "imageName": null
  },
  {
    "id": "w38-2",
    "word": "Small",
    "phonetic": "/small/",
    "meaning": "小的",
    "phrase": "I see a small.",
    "phraseMeaning": "我看见小的。",
    "difficulty": 1,
    "week": 38,
    "imageName": null
  },
  {
    "id": "w38-3",
    "word": "Hot",
    "phonetic": "/hot/",
    "meaning": "热的",
    "phrase": "I see a hot.",
    "phraseMeaning": "我看见热的。",
    "difficulty": 1,
    "week": 38,
    "imageName": null
  },
  {
    "id": "w38-4",
    "word": "Cold",
    "phonetic": "/cold/",
    "meaning": "冷的",
    "phrase": "I see a cold.",
    "phraseMeaning": "我看见冷的。",
    "difficulty": 1,
    "week": 38,
    "imageName": null
  },
  {
    "id": "w38-5",
    "word": "Fast",
    "phonetic": "/fast/",
    "meaning": "快的",
    "phrase": "I see a fast.",
    "phraseMeaning": "我看见快的。",
    "difficulty": 1,
    "week": 38,
    "imageName": null
  },
  {
    "id": "w39-1",
    "word": "Mouse",
    "phonetic": "/mouse/",
    "meaning": "老鼠",
    "phrase": "I see a mouse.",
    "phraseMeaning": "我看见老鼠。",
    "difficulty": 1,
    "week": 39,
    "imageName": null
  },
  {
    "id": "w39-2",
    "word": "Hamster",
    "phonetic": "/hamster/",
    "meaning": "仓鼠",
    "phrase": "I see a hamster.",
    "phraseMeaning": "我看见仓鼠。",
    "difficulty": 2,
    "week": 39,
    "imageName": null
  },
  {
    "id": "w39-3",
    "word": "Parrot",
    "phonetic": "/parrot/",
    "meaning": "鹦鹉",
    "phrase": "I see a parrot.",
    "phraseMeaning": "我看见鹦鹉。",
    "difficulty": 2,
    "week": 39,
    "imageName": null
  },
  {
    "id": "w39-4",
    "word": "Goat",
    "phonetic": "/goat/",
    "meaning": "山羊",
    "phrase": "I see a goat.",
    "phraseMeaning": "我看见山羊。",
    "difficulty": 1,
    "week": 39,
    "imageName": null
  },
  {
    "id": "w39-5",
    "word": "Deer",
    "phonetic": "/deer/",
    "meaning": "鹿",
    "phrase": "I see a deer.",
    "phraseMeaning": "我看见鹿。",
    "difficulty": 1,
    "week": 39,
    "imageName": null
  },
  {
    "id": "w40-1",
    "word": "River",
    "phonetic": "/river/",
    "meaning": "河流",
    "phrase": "I see a river.",
    "phraseMeaning": "我看见河流。",
    "difficulty": 1,
    "week": 40,
    "imageName": null
  },
  {
    "id": "w40-2",
    "word": "Mountain",
    "phonetic": "/mountain/",
    "meaning": "山",
    "phrase": "I see a mountain.",
    "phraseMeaning": "我看见山。",
    "difficulty": 2,
    "week": 40,
    "imageName": null
  },
  {
    "id": "w40-3",
    "word": "Beach",
    "phonetic": "/beach/",
    "meaning": "海滩",
    "phrase": "I see a beach.",
    "phraseMeaning": "我看见海滩。",
    "difficulty": 1,
    "week": 40,
    "imageName": null
  },
  {
    "id": "w40-4",
    "word": "Forest",
    "phonetic": "/forest/",
    "meaning": "森林",
    "phrase": "I see a forest.",
    "phraseMeaning": "我看见森林。",
    "difficulty": 2,
    "week": 40,
    "imageName": null
  },
  {
    "id": "w40-5",
    "word": "Island",
    "phonetic": "/island/",
    "meaning": "岛屿",
    "phrase": "I see an island.",
    "phraseMeaning": "我看见岛屿。",
    "difficulty": 2,
    "week": 40,
    "imageName": null
  }
];

/* 前 20 个词的 mp3 音频实为例句朗读（经转录核对），单词发音统一走 TTS，
   保证孩子听到的是单词本身。第 3 周音频与词条错位，排除在外。 */
const PHRASE_AUDIO_IDS = new Set([
  'w1-1', 'w1-2', 'w1-3', 'w1-4', 'w1-5',
  'w2-1', 'w2-2', 'w2-3', 'w2-4', 'w2-5',
  'w3-4',
  'w4-1', 'w4-2', 'w4-3', 'w4-4', 'w4-5',
]);

function placeholderImage(word: string): string {
  const initials = word.slice(0, 2).toUpperCase();
  const hue = Array.from(word).reduce((sum, char) => sum + char.charCodeAt(0), 0) % 360;
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">' +
    '<defs><linearGradient id="g" x1="0" x2="1" y1="0" y2="1">' +
    '<stop offset="0%" stop-color="hsl(' + hue + ', 80%, 62%)"/>' +
    '<stop offset="100%" stop-color="hsl(' + ((hue + 55) % 360) + ', 78%, 50%)"/>' +
    '</linearGradient></defs>' +
    '<rect width="128" height="128" rx="28" fill="url(#g)"/>' +
    '<circle cx="100" cy="28" r="18" fill="rgba(255,255,255,0.24)"/>' +
    '<text x="64" y="76" text-anchor="middle" font-family="Nunito, Arial, sans-serif" font-size="38" font-weight="900" fill="white">' + initials + '</text>' +
    '</svg>';
  return 'data:image/svg+xml,' + encodeURIComponent(svg);
}

export const VOCABULARY_DATA: Word[] = WORD_ENTRIES.map((entry) => ({
  id: entry.id,
  word: entry.word,
  phonetic: entry.phonetic,
  meaning: entry.meaning,
  phrase: entry.phrase,
  phraseMeaning: entry.phraseMeaning,
  difficulty: entry.difficulty,
  week: entry.week,
  audioUrl: 'tts:' + entry.word,
  phraseAudioUrl: PHRASE_AUDIO_IDS.has(entry.id)
    ? appAsset('/audio/' + entry.id + '.mp3')
    : 'tts:' + entry.phrase,
  imageUrl: entry.imageName
    ? appAsset('/images/words/' + entry.imageName + '.png')
    : placeholderImage(entry.word),
}));

/* ---- 默认配置 ---- */
export const DEFAULT_VOICE_SPEED = 0.8;
export const WORDS_PER_WEEK = 5;

/* ---- 成就系统 ---- */
export const ACHIEVEMENTS: Achievement[] = [
  {
    id: 'first-word',
    name: '初次启航',
    description: '完成第一个单词的学习',
    icon: 'Sparkles',
    condition: (p) => p.words.filter((w) => w.score > 0).length >= 1,
  },
  {
    id: 'first-perfect',
    name: '完美发音',
    description: '获得一次 90 分以上的成绩',
    icon: 'Trophy',
    condition: (p) => p.words.some((w) => w.score >= 90),
  },
  {
    id: 'week-completed',
    name: '周冠军',
    description: '完成一周的所有 5 个单词',
    icon: 'Medal',
    condition: (p) => {
      const learnedCount = p.words.filter((w) => w.score > 0).length;
      return learnedCount >= 5;
    },
  },
  {
    id: 'five-words',
    name: '词汇达人',
    description: '累计学习 5 个单词',
    icon: 'BookOpen',
    condition: (p) => p.words.filter((w) => w.score > 0).length >= 5,
  },
  {
    id: 'ten-words',
    name: '学霸之路',
    description: '累计学习 10 个单词',
    icon: 'GraduationCap',
    condition: (p) => p.words.filter((w) => w.score > 0).length >= 10,
  },
  {
    id: 'streak-3',
    name: '坚持不懈',
    description: '连续学习 3 天',
    icon: 'Flame',
    condition: (p) => p.streakDays >= 3,
  },
];
