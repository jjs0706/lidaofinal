import { useState, useEffect } from 'react';
import { getRoomState, saveRoomState } from '../cabin/types';

interface EmotionDetectionProps {
  currentMood: number;
}

export const useEmotionDetection = ({ currentMood }: EmotionDetectionProps) => {
  const [lowMoodCount, setLowMoodCount] = useState(0);
  const [showDropAnimation, setShowDropAnimation] = useState(false);
  const [droppedItem, setDroppedItem] = useState<string | null>(null);

  const dropComfortItem = () => {
    const room = getRoomState();
    const comfortItems = [
      'weighted_blanket',
      'hot_tea',
      'soft_pillow',
      'warm_sweater'
    ];

    // 随机选择一个安慰道具
    const randomItem = comfortItems[Math.floor(Math.random() * comfortItems.length)];
    
    // 检查道具是否已存在
    const existingItem = room.furniture.find(item => item.furnitureId === randomItem);
    
    if (!existingItem) {
      // 添加新道具
      const newFurniture = {
        id: Date.now().toString(36) + Math.random().toString(36).substr(2),
        furnitureId: randomItem,
        x: 50 + Math.random() * 400,
        y: 50 + Math.random() * 200,
        rotation: Math.random() * 360,
        scale: 0.8 + Math.random() * 0.4,
        zIndex: room.furniture.length
      };

      room.furniture.push(newFurniture);
      room.lastUpdated = new Date().toISOString();
      saveRoomState(room);

      // 触发掉落动画
      setDroppedItem(randomItem);
      setShowDropAnimation(true);

      // 3秒后隐藏动画
      setTimeout(() => {
        setShowDropAnimation(false);
        setDroppedItem(null);
      }, 3000);
    }
  };

  // 暴露一个方法，让组件在保存记录时调用
  const checkAndDropComfort = () => {
    if (currentMood <= 3) {
      setLowMoodCount(prev => {
        const newCount = prev + 1;
        if (newCount >= 2) {
          // 触发掉落道具
          dropComfortItem();
          return 0; // 重置计数
        }
        return newCount;
      });
    } else {
      // 情绪好转，重置计数
      setLowMoodCount(0);
    }
  };

  return {
    lowMoodCount,
    showDropAnimation,
    droppedItem,
    checkAndDropComfort
  };
};
