import { addRecord, generateId } from '../types';
import { addSandboxSession, generateId as generateSandboxId } from '../sandbox/types';

// 模拟标签数据
const mockTags = [
  '开心', '难过', '焦虑', '平静', '兴奋', '疲惫', '感恩', '愤怒',
  '学习', '工作', '运动', '阅读', '社交', '休息', '旅行', '美食'
];

// 模拟日记记录
const generateMockRecords = () => {
  const records = [];
  const today = new Date();
  
  // 生成最近7天的记录
  for (let i = 6; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(today.getDate() - i);
    
    const record = {
      id: generateId(),
      date: date.toISOString().split('T')[0],
      time: `${Math.floor(Math.random() * 24).toString().padStart(2, '0')}:${Math.floor(Math.random() * 60).toString().padStart(2, '0')}`,
      emotion: Math.floor(Math.random() * 10) + 1, // 1-10
      tags: mockTags.sort(() => 0.5 - Math.random()).slice(0, Math.floor(Math.random() * 3) + 1),
      note: i % 2 === 0 ? '今天是充实的一天，做了很多有意义的事情。' : '有点疲惫，但还是坚持完成了任务。'
    };
    
    records.push(record);
  }
  
  return records;
};

// 模拟沙盘元素
const mockElements = [
  { name: '太阳', category: 'nature' },
  { name: '树', category: 'nature' },
  { name: '房子', category: 'building' },
  { name: '人', category: 'people' },
  { name: '狗', category: 'creature' },
  { name: '猫', category: 'creature' },
  { name: '汽车', category: 'treasure' },
  { name: '书', category: 'treasure' },
  { name: '球', category: 'shape' },
  { name: '山', category: 'nature' }
];

// 模拟沙盘会话
const generateMockSandboxSessions = () => {
  const sessions = [];
  const today = new Date();
  
  // 生成3个沙盘会话
  for (let i = 2; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(today.getDate() - i * 2);
    
    const elements = [];
    const actions = [];
    const elementCount = Math.floor(Math.random() * 5) + 3; // 3-7个元素
    
    for (let j = 0; j < elementCount; j++) {
      const element = mockElements[Math.floor(Math.random() * mockElements.length)];
      const elementId = generateSandboxId();
      
      elements.push({
        id: elementId,
        name: element.name,
        category: element.category,
        x: Math.random() * 500,
        y: Math.random() * 300,
        rotation: Math.random() * 360,
        scale: 0.8 + Math.random() * 0.4,
        zIndex: j
      });
      
      actions.push({
        id: generateSandboxId(),
        sessionId: '', // 会在添加会话时设置
        timestamp: date.toISOString(),
        actionType: 'add' as const,
        elementId,
        elementName: element.name,
        elementCategory: element.category,
        positionX: elements[j].x,
        positionY: elements[j].y,
        rotation: elements[j].rotation,
        scale: elements[j].scale,
        zIndex: elements[j].zIndex
      });
    }
    
    const sessionId = generateSandboxId();
    const session = {
      id: sessionId,
      createdAt: date.toISOString(),
      updatedAt: date.toISOString(),
      moodBefore: Math.floor(Math.random() * 10) + 1,
      moodAfter: Math.floor(Math.random() * 10) + 1,
      notes: '今天的沙盘体验很有意义，让我对自己的情绪有了更清晰的认识。',
      actions: actions.map(action => ({ ...action, sessionId })),
      elements
    };
    
    sessions.push(session);
  }
  
  return sessions;
};

// 添加模拟数据
export const addMockData = () => {
  // 添加日记记录
  const records = generateMockRecords();
  records.forEach(record => addRecord(record));
  
  // 添加沙盘会话
  const sessions = generateMockSandboxSessions();
  sessions.forEach(session => addSandboxSession(session));
  
  console.log('模拟数据添加成功！');
  console.log(`添加了 ${records.length} 条日记记录`);
  console.log(`添加了 ${sessions.length} 个沙盘会话`);
};
