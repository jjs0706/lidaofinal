// 贝壳系统
interface ShellRecord {
  id: string;
  type: 'record' | 'word_count' | 'sandbox' | 'streak' | 'gift';
  amount: number;
  timestamp: string;
  source?: string;
}

interface ShellStorage {
  total: number;
  records: ShellRecord[];
  streak: number;
  lastRecordDate: string;
}

// 家具系统
interface Furniture {
  id: string;
  name: string;
  category: 'hardware' | 'furniture' | 'decoration' | 'pet' | 'clinical';
  price: number;
  icon: string;
  description: string;
  isLimited?: boolean;
  unlockCondition?: {
    type: 'mood' | 'streak' | 'records';
    value: number;
  };
  dimensions: {
    width: number;
    height: number;
  };
  clinicalInfo?: {
    technique: string;
    theory: string;
    researcher: string;
    year: number;
    description: string;
    function: string;
  };
}

interface PlacedFurniture {
  id: string;
  furnitureId: string;
  x: number;
  y: number;
  rotation: number;
  scale: number;
  zIndex: number;
}

// 房间系统
interface RoomState {
  id: string;
  level: number; // 1-5，从简陋帐篷到海景小屋
  background: string; // 背景类型
  weather: 'sunny' | 'cloudy' | 'rainy' | 'sunset';
  furniture: PlacedFurniture[];
  lastUpdated: string;
}

// 商店系统
interface ShopItem extends Furniture {
  inStock: boolean;
  stock?: number;
  isNew?: boolean;
  isFeatured?: boolean;
}

// 存储键名
export const SHELL_STORAGE_KEY = 'lidao_shells';
export const ROOM_STORAGE_KEY = 'lidao_room';
export const FURNITURE_STORAGE_KEY = 'lidao_furniture';

// 初始数据
export const initialShellStorage: ShellStorage = {
  total: 0,
  records: [],
  streak: 0,
  lastRecordDate: ''
};

export const initialRoomState: RoomState = {
  id: 'default',
  level: 1,
  background: 'basic',
  weather: 'sunny',
  furniture: [],
  lastUpdated: new Date().toISOString()
};

// 家具列表
export const furnitureItems: Furniture[] = [
  // 硬装
  {
    id: 'wallpaper-beach',
    name: '沙滩墙纸',
    category: 'hardware',
    price: 50,
    icon: '🏖️',
    description: '带有沙滩图案的墙纸',
    dimensions: { width: 100, height: 100 }
  },
  {
    id: 'floor-wood',
    name: '木质地板',
    category: 'hardware',
    price: 30,
    icon: '🪵',
    description: '温暖的木质地板',
    dimensions: { width: 100, height: 100 }
  },
  
  // 大件
  {
    id: 'bed-basic',
    name: '简易床',
    category: 'furniture',
    price: 80,
    icon: '🛏️',
    description: '舒适的单人床',
    dimensions: { width: 60, height: 40 }
  },
  {
    id: 'bookshelf',
    name: '书架',
    category: 'furniture',
    price: 60,
    icon: '📚',
    description: '装满书籍的书架',
    dimensions: { width: 40, height: 50 }
  },
  
  // 装饰
  {
    id: 'plant-small',
    name: '小盆栽',
    category: 'decoration',
    price: 20,
    icon: '🌱',
    description: '可爱的小盆栽',
    dimensions: { width: 20, height: 30 }
  },
  {
    id: 'painting-sea',
    name: '海景画',
    category: 'decoration',
    price: 40,
    icon: '🌊',
    description: '美丽的海景画',
    dimensions: { width: 30, height: 20 }
  },
  
  // 宠物
  {
    id: 'cat',
    name: '流浪猫',
    category: 'pet',
    price: 100,
    icon: '🐱',
    description: '可爱的流浪猫',
    dimensions: { width: 25, height: 20 }
  },
  {
    id: 'seagull',
    name: '海鸥',
    category: 'pet',
    price: 80,
    icon: '🐦',
    description: '自由的海鸥',
    dimensions: { width: 30, height: 25 }
  },
  
  // 临床家具
  {
    id: 'carpet-safety',
    name: '避风港地毯',
    category: 'clinical',
    price: 150,
    icon: '🧘',
    description: '正念接地练习工具',
    dimensions: { width: 80, height: 80 },
    clinicalInfo: {
      technique: '正念接地',
      theory: 'Grounded Theory',
      researcher: 'Dewe',
      year: 1987,
      description: '通过5-4-3-2-1感官练习帮助用户回到当下',
      function: '点击地毯，AI引导进行“5-4-3-2-1”感官练习'
    }
  },
  {
    id: 'bookshelf-narrative',
    name: '叙事书架',
    category: 'clinical',
    price: 200,
    icon: '📖',
    description: '表达性写作工具',
    dimensions: { width: 50, height: 60 },
    clinicalInfo: {
      technique: '表达性写作',
      theory: 'Expressive Writing',
      researcher: 'Pennebaker',
      year: 1997,
      description: '存放过去的日记，书架越高象征自我整合度越高',
      function: '存放过去的日记，显示用户对自我生命故事的整合度'
    }
  },
  {
    id: 'plant-lively',
    name: '生机绿植',
    category: 'clinical',
    price: 100,
    icon: '🌿',
    description: '注意力恢复工具',
    dimensions: { width: 30, height: 40 },
    clinicalInfo: {
      technique: '注意力恢复',
      theory: 'Attention Restoration Theory',
      researcher: 'Kaplan',
      year: 1989,
      description: '随用户记录频率而成长，自然元素能修复疲劳的认知功能',
      function: '随用户记录频率而成长，提供自然元素疗愈'
    }
  },
  {
    id: 'lighthouse-warm',
    name: '暖光灯塔',
    category: 'clinical',
    price: 250,
    icon: '🏮',
    description: '认知重构工具',
    dimensions: { width: 30, height: 50 },
    clinicalInfo: {
      technique: '认知重构',
      theory: 'Cognitive Behavioral Therapy',
      researcher: 'Beck',
      year: 1979,
      description: '当用户识别并挑战了自动负性思维后，灯塔亮度提升',
      function: '识别并挑战自动负性思维后，灯塔亮度提升'
    }
  },
  {
    id: 'pillow-gravity',
    name: '重力抱枕',
    category: 'clinical',
    price: 180,
    icon: '🛋️',
    description: '深层触压输入工具',
    dimensions: { width: 40, height: 30 },
    clinicalInfo: {
      technique: '深层触压输入',
      theory: 'Deep Touch Pressure',
      researcher: 'Grandiner',
      year: 2009,
      description: '模拟重力毯效果，在极度焦虑时提供安慰',
      function: '点击抱枕触发白噪音和呼吸引导'
    }
  },
  {
    id: 'candle-compassion',
    name: '自悯烛台',
    category: 'clinical',
    price: 120,
    icon: '🕯️',
    description: '自悯练习工具',
    isLimited: true,
    unlockCondition: { type: 'mood', value: 6 },
    dimensions: { width: 20, height: 30 },
    clinicalInfo: {
      technique: '自悯',
      theory: 'Self-Compassion',
      researcher: 'Neff',
      year: 2003,
      description: '提醒用户对自己温柔也是一种力量',
      function: '提供自悯练习引导'
    }
  },
  
  // 限定家具
  {
    id: 'sunflower',
    name: '向日葵',
    category: 'decoration',
    price: 60,
    icon: '🌻',
    description: '阳光的向日葵，心情好的时候才会出现',
    isLimited: true,
    unlockCondition: { type: 'mood', value: 8 },
    dimensions: { width: 25, height: 40 }
  }
];

// 背景类型
export const roomBackgrounds = [
  { id: 'basic', name: '基础帐篷', price: 0, description: '简陋的初始帐篷' },
  { id: 'cabin', name: '木屋', price: 200, description: '温馨的木质小屋' },
  { id: 'beach-house', name: '海景小屋', price: 500, description: '美丽的海景小屋' },
  { id: 'treehouse', name: '树屋', price: 800, description: '独特的树屋' },
  { id: 'castle', name: '城堡', price: 1500, description: '华丽的城堡' }
];

// 天气类型
export const roomWeathers = [
  { id: 'sunny', name: '晴天', description: '阳光明媚' },
  { id: 'cloudy', name: '多云', description: '多云天气' },
  { id: 'rainy', name: '雨天', description: '下雨了' },
  { id: 'sunset', name: '日落', description: '美丽的日落' }
];

// 贝壳操作函数
export const getShells = (): ShellStorage => {
  const shellsStr = localStorage.getItem(SHELL_STORAGE_KEY);
  if (shellsStr) {
    return JSON.parse(shellsStr);
  }
  return initialShellStorage;
};

export const saveShells = (shells: ShellStorage): void => {
  localStorage.setItem(SHELL_STORAGE_KEY, JSON.stringify(shells));
};

export const addShells = (amount: number, type: ShellRecord['type'], source?: string): void => {
  const shells = getShells();
  const newRecord: ShellRecord = {
    id: Date.now().toString(36) + Math.random().toString(36).substr(2),
    type,
    amount,
    timestamp: new Date().toISOString(),
    source
  };
  
  shells.total += amount;
  shells.records.unshift(newRecord);
  saveShells(shells);
};

export const subtractShells = (amount: number): boolean => {
  const shells = getShells();
  if (shells.total >= amount) {
    shells.total -= amount;
    saveShells(shells);
    return true;
  }
  return false;
};

// 房间操作函数
export const getRoomState = (): RoomState => {
  const roomStr = localStorage.getItem(ROOM_STORAGE_KEY);
  if (roomStr) {
    return JSON.parse(roomStr);
  }
  return initialRoomState;
};

export const saveRoomState = (room: RoomState): void => {
  localStorage.setItem(ROOM_STORAGE_KEY, JSON.stringify(room));
};

// 计算连续记录天数
export const updateStreak = (): void => {
  const shells = getShells();
  const today = new Date().toDateString();
  const lastDate = shells.lastRecordDate ? new Date(shells.lastRecordDate).toDateString() : '';
  
  if (lastDate !== today) {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toDateString();
    
    if (lastDate === yesterdayStr) {
      shells.streak += 1;
    } else {
      shells.streak = 1;
    }
    
    shells.lastRecordDate = new Date().toISOString();
    
    // 连续7天奖励
    if (shells.streak === 7) {
      addShells(50, 'streak', '连续7天奖励');
    }
    
    saveShells(shells);
  }
};
