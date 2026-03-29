import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Record, getRecords } from '../types';
import { addMockData } from '../utils/mockData';

// 获取情绪对应的表情
const getEmotionEmoji = (emotion: number): string => {
  if (emotion >= 8) return '😊';
  if (emotion >= 6) return '🙂';
  if (emotion >= 4) return '😐';
  if (emotion >= 2) return '😔';
  return '😢';
};

// 格式化时间显示
const formatTime = (date: string, time: string): string => {
  const today = new Date().toISOString().split('T')[0];
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
  
  if (date === today) {
    return `今天 ${time}`;
  } else if (date === yesterday) {
    return `昨天 ${time}`;
  } else {
    return `${date} ${time}`;
  }
};

// 获取欢迎语
const getWelcomeMessage = (): string => {
  const hour = new Date().getHours();
  if (hour < 6) return '夜深了，注意休息';
  if (hour < 12) return '早上好，新的一天开始了';
  if (hour < 18) return '下午好，记得放松一下';
  return '晚上好，今天过得怎么样';
};

const HomePage: React.FC = () => {
  const [welcomeMessage, setWelcomeMessage] = useState<string>('');
  const [recentRecords, setRecentRecords] = useState<Record[]>([]);
  const location = useLocation();
  
  useEffect(() => {
    setWelcomeMessage(getWelcomeMessage());
    loadRecords();
  }, [location]);
  
  const loadRecords = () => {
    const records = getRecords();
    setRecentRecords(records.slice(0, 3));
  };
  
  const dailyAffirmations = [
    "你今天很棒，值得被温柔对待",
    "每一天都是新的开始",
    "你的感受很重要",
    "慢慢来，一切都会好起来的",
    "你正在做的很好"
  ];
  
  const todayAffirmation = dailyAffirmations[new Date().getDate() % dailyAffirmations.length];
  
  return (
    <div className="home-page">
      <h1 className="welcome">{welcomeMessage}</h1>
      

      
      <div className="daily-affirmation-card">
        <div className="daily-affirmation-title">✨ 每日肯定</div>
        <div className="daily-affirmation-text">{todayAffirmation}</div>
      </div>
      
      <Link to="/record">
        <button className="record-btn">记录此刻</button>
      </Link>
      
      <button 
        onClick={addMockData}
        style={{
          margin: '1rem 0',
          padding: '0.75rem 1.5rem',
          background: '#8E7CC3',
          color: 'white',
          border: 'none',
          borderRadius: '8px',
          cursor: 'pointer',
          fontWeight: 500
        }}
      >
        添加模拟数据
      </button>
      
      <div className="card">
        <h2 style={{ marginBottom: '1rem', fontSize: '18px' }}>最近记录</h2>
        {recentRecords.length > 0 ? (
          recentRecords.map((record) => (
            <div key={record.id} className="story-card">
              <div className="story-thumbnail">
                <div style={{ 
                  width: '100%', 
                  height: '100%', 
                  background: 'linear-gradient(135deg, #87CEEB 0%, #B5EAD7 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '28px'
                }}>
                  {getEmotionEmoji(record.emotion)}
                </div>
              </div>
              <div className="story-content">
                <div className="story-title">{formatTime(record.date, record.time)}</div>
                <div className="story-description">
                  {record.tags.slice(0, 2).join(' · ')}
                  {record.tags.length > 2 && ` · +${record.tags.length - 2}`}
                </div>
                {record.note && (
                  <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                    {record.note.length > 30 ? record.note.substring(0, 30) + '...' : record.note}
                  </div>
                )}
              </div>
            </div>
          ))
        ) : (
          <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
            还没有记录，点击上方按钮开始记录吧！
          </div>
        )}
      </div>
    </div>
  );
};

export default HomePage;