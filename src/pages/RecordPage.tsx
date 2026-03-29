import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Record, addRecord, generateId } from '../types';
import { addShells, updateStreak } from '../cabin/types';
import { useEmotionDetection } from '../utils/useEmotionDetection';
import { saveMoodBackground, setBackgroundImage } from '../utils/backgroundService';

// 预设情境标签
const presetTags = [
  '服药后', '饭后', '与人冲突', '独处', '睡前', '工作中', '学习中', '运动后', '放松', '社交'
];

// 获取情绪对应的表情
const getEmotionEmoji = (emotion: number): string => {
  if (emotion >= 8) return '😊';
  if (emotion >= 6) return '🙂';
  if (emotion >= 4) return '😐';
  if (emotion >= 2) return '😔';
  return '😢';
};

const RecordPage: React.FC = () => {
  const navigate = useNavigate();
  const [emotion, setEmotion] = useState<number>(5);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [note, setNote] = useState<string>('');
  const [isFullRecord, setIsFullRecord] = useState<boolean>(false);
  const [physicalSignals, setPhysicalSignals] = useState<string[]>([]);
  const [crisisLevel, setCrisisLevel] = useState<string>('无');
  
  const { showDropAnimation, droppedItem, checkAndDropComfort } = useEmotionDetection({ currentMood: emotion });
  
  // 处理情绪值变化
  const handleEmotionChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEmotion(parseInt(e.target.value));
  };
  
  // 处理标签选择
  const toggleTag = (tag: string) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter(t => t !== tag));
    } else if (selectedTags.length < 3) {
      setSelectedTags([...selectedTags, tag]);
    }
  };

  // 处理身体信号选择
  const togglePhysicalSignal = (signal: string) => {
    if (physicalSignals.includes(signal)) {
      setPhysicalSignals(physicalSignals.filter(s => s !== signal));
    } else {
      setPhysicalSignals([...physicalSignals, signal]);
    }
  };
  
  // 处理保存
  const handleSave = () => {
    const now = new Date();
    const record: Record = {
      id: generateId(),
      date: now.toISOString().split('T')[0],
      time: now.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
      emotion: emotion,
      tags: selectedTags,
      note: note,
      physicalSignals: isFullRecord ? physicalSignals : undefined,
      crisisLevel: isFullRecord ? crisisLevel : undefined
    };
    
    addRecord(record);
    
    // 贝壳奖励
    // 基础奖励：1贝壳
    addShells(1, 'record', '情绪记录');
    let totalReward = 1;
    
    // 字数达标奖励：+5贝壳
    if (note.length >= 100) {
      addShells(5, 'word_count', '字数达标');
      totalReward += 5;
    }
    
    // 更新连续记录
    updateStreak();
    
    // 检查是否需要掉落安慰道具
    checkAndDropComfort();
    
    // 更新背景图片
    saveMoodBackground(emotion);
    const appElement = document.querySelector('.app') as HTMLElement | null;
    if (appElement) {
      setBackgroundImage(appElement, emotion);
    }
    
    // 显示奖励弹窗
    showRewardModal(totalReward, note.length >= 100);
    
    // 重置表单
    setEmotion(5);
    setSelectedTags([]);
    setNote('');
    setIsFullRecord(false);
    setPhysicalSignals([]);
    setCrisisLevel('无');
    
    // 跳转到首页
    setTimeout(() => {
      navigate('/');
    }, 2000);
  };
  
  // 显示奖励弹窗
  const showRewardModal = (totalReward: number, hasWordBonus: boolean) => {
    const modal = document.createElement('div');
    modal.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0,0,0,0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 9999;
      animation: fadeIn 0.3s ease;
    `;
    
    modal.innerHTML = `
      <div style="
        background: white;
        border-radius: 20px;
        padding: 2rem;
        text-align: center;
        max-width: 300px;
        width: 90%;
        animation: scaleIn 0.3s ease;
        box-shadow: 0 20px 60px rgba(0,0,0,0.3);
      ">
        <div style="
          font-size: 60px;
          margin-bottom: 1rem;
          animation: bounce 0.5s ease infinite alternate;
        ">🐚</div>
        <h3 style="margin: 0 0 0.5rem 0; color: #333; font-size: 20px;">记录保存成功！</h3>
        <p style="margin: 0 0 1rem 0; color: #666; font-size: 14px;">获得贝壳奖励</p>
        <div style="
          background: linear-gradient(135deg, #6B90C7 0%, #8BA5D1 100%);
          color: white;
          padding: 1rem;
          border-radius: 12px;
          margin-bottom: 0.5rem;
        ">
          <div style="font-size: 32px; font-weight: bold;">+${totalReward}</div>
          <div style="font-size: 12px; opacity: 0.9;">贝壳</div>
        </div>
        ${hasWordBonus ? '<div style="color: #6B90C7; font-size: 12px; margin-top: 0.5rem;">✨ 包含字数达标奖励</div>' : ''}
      </div>
    `;
    
    // 添加动画样式
    const style = document.createElement('style');
    style.textContent = `
      @keyframes fadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
      }
      @keyframes scaleIn {
        from { transform: scale(0.8); opacity: 0; }
        to { transform: scale(1); opacity: 1; }
      }
      @keyframes bounce {
        from { transform: translateY(0); }
        to { transform: translateY(-10px); }
      }
    `;
    document.head.appendChild(style);
    
    document.body.appendChild(modal);
    
    // 2秒后自动关闭
    setTimeout(() => {
      modal.remove();
      style.remove();
    }, 2000);
  };
  
  return (
    <div className="record-page">
      <h2 style={{ marginBottom: '2rem', fontSize: '20px', textAlign: 'center' }}>记录此刻</h2>
      
      {/* 情绪值选择 */}
      <div style={{ textAlign: 'center' }}>
        <div className="emotion-emoji">{getEmotionEmoji(emotion)}</div>
        <p style={{ marginBottom: '1rem', fontSize: '16px' }}>情绪值: {emotion}/10</p>
        <input
          type="range"
          min="1"
          max="10"
          value={emotion}
          onChange={handleEmotionChange}
          style={{
            width: '100%',
            height: '8px',
            borderRadius: '4px',
            background: 'var(--light-gray)',
            outline: 'none',
            WebkitAppearance: 'none'
          }}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.5rem', fontSize: '12px', color: 'var(--text-secondary)' }}>
          <span>很差</span>
          <span>一般</span>
          <span>很好</span>
        </div>
      </div>
      
      {/* 情境标签 */}
      <div style={{ margin: '2rem 0' }}>
        <h3 style={{ marginBottom: '1rem', fontSize: '16px' }}>情境标签（最多选择3个）</h3>
        <div style={{ display: 'flex', flexWrap: 'wrap' }}>
          {presetTags.map((tag) => (
            <span
              key={tag}
              className={`tag ${selectedTags.includes(tag) ? 'active' : ''}`}
              onClick={() => toggleTag(tag)}
              style={{ cursor: 'pointer' }}
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
      
      {/* 文字输入 */}
      <div style={{ marginBottom: '2rem' }}>
        <h3 style={{ marginBottom: '1rem', fontSize: '16px' }}>发生了什么？</h3>
        <textarea
          className="input"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="记录你的感受..."
          rows={4}
        />
      </div>
      
      {/* 完整记录按钮 */}
      <button
        className="btn btn-secondary"
        style={{ width: '100%', marginBottom: '1rem' }}
        onClick={() => setIsFullRecord(!isFullRecord)}
      >
        {isFullRecord ? '收起完整记录' : '完整记录'}
      </button>
      
      {/* 完整记录内容 */}
      {isFullRecord && (
        <div className="card" style={{ marginBottom: '2rem' }}>
          <h3 style={{ marginBottom: '1rem', fontSize: '16px' }}>身体信号</h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
            {['头痛', '乏力', '心慌', '手抖', '胃不适', '其他'].map((signal) => (
              <span
                key={signal}
                className={`tag ${physicalSignals.includes(signal) ? 'active' : ''}`}
                onClick={() => togglePhysicalSignal(signal)}
                style={{ cursor: 'pointer' }}
              >
                {signal}
              </span>
            ))}
          </div>
          
          <h3 style={{ marginBottom: '1rem', fontSize: '16px' }}>危机信号</h3>
          <div style={{ marginBottom: '1.5rem' }}>
            {['无', '有，一闪而过', '有，反复出现，但能控制', '有，担心自己可能控制不住'].map((level) => (
              <div key={level} style={{ marginBottom: '0.5rem' }}>
                <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                  <input 
                    type="radio" 
                    name="crisis" 
                    style={{ marginRight: '0.5rem' }}
                    checked={crisisLevel === level}
                    onChange={() => setCrisisLevel(level)}
                  />
                  <span>{level}</span>
                </label>
              </div>
            ))}
          </div>
          
          <h3 style={{ marginBottom: '1rem', fontSize: '16px' }}>添加照片</h3>
          <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
            {[1, 2, 3].map((i) => (
              <div key={i} style={{ width: '80px', height: '80px', border: '2px dashed var(--border-color)', borderRadius: '8px', display: 'flex', justifyContent: 'center', alignItems: 'center', cursor: 'pointer' }}>
                <span style={{ color: 'var(--text-secondary)' }}>+</span>
              </div>
            ))}
          </div>
          
          <h3 style={{ marginBottom: '1rem', fontSize: '16px' }}>语音备忘录</h3>
          <button className="btn btn-secondary" style={{ width: '100%' }}>
            开始录音
          </button>
        </div>
      )}
      
      {/* 保存按钮 */}
      <button className="btn btn-primary" style={{ width: '100%' }} onClick={handleSave}>
        保存记录
      </button>
      
      {/* 掉落动画 */}
      {showDropAnimation && droppedItem && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 9999,
          animation: 'drop 1s ease-out forwards'
        }}>
          <div style={{
            background: 'white',
            padding: '1rem',
            borderRadius: '50%',
            boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            {droppedItem === 'weighted_blanket' && <span style={{ fontSize: '48px' }}>🧣</span>}
            {droppedItem === 'hot_tea' && <span style={{ fontSize: '48px' }}>☕</span>}
            {droppedItem === 'soft_pillow' && <span style={{ fontSize: '48px' }}>🛏️</span>}
            {droppedItem === 'warm_sweater' && <span style={{ fontSize: '48px' }}>🧥</span>}
          </div>
          <div style={{
            marginTop: '0.5rem',
            background: 'rgba(0,0,0,0.8)',
            color: 'white',
            padding: '0.5rem 1rem',
            borderRadius: '20px',
            fontSize: '14px',
            textAlign: 'center'
          }}>
            温柔的安慰已送达
          </div>
        </div>
      )}
      

    </div>
  );
};

export default RecordPage;