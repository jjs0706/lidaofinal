import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getShells, getRoomState, roomBackgrounds, roomWeathers } from '../cabin/types';
import AIInteraction from '../ai/AIInteraction';

const CabinPage: React.FC = () => {
  const navigate = useNavigate();
  const [shells, setShells] = useState(0);
  const [streak, setStreak] = useState(0);
  const [room, setRoom] = useState(getRoomState());
  const [showShellHistory, setShowShellHistory] = useState(false);
  
  useEffect(() => {
    const shellData = getShells();
    setShells(shellData.total);
    setStreak(shellData.streak);
  }, []);
  
  const getBackgroundInfo = () => {
    return roomBackgrounds.find(bg => bg.id === room.background) || roomBackgrounds[0];
  };
  
  const getWeatherInfo = () => {
    return roomWeathers.find(w => w.id === room.weather) || roomWeathers[0];
  };
  
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100vh',
      background: '#f5f1e6',
      overflow: 'hidden'
    }}>
      {/* 顶部栏 */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '0.75rem 1rem',
        background: 'white',
        borderBottom: '1px solid #eee',
        flexShrink: 0
      }}>
        <h2 style={{ fontSize: '18px', margin: 0, fontWeight: 600 }}>我的小屋</h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <button
            onClick={() => setShowShellHistory(!showShellHistory)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.25rem',
              background: 'rgba(107, 144, 199, 0.1)',
              border: '1px solid var(--primary-color)',
              borderRadius: '16px',
              padding: '0.4rem 0.8rem',
              fontSize: '14px',
              cursor: 'pointer'
            }}
          >
            <span style={{ fontSize: '16px' }}>🐚</span>
            <span>{shells}</span>
          </button>
          <button
            onClick={() => navigate('/cabin-shop')}
            style={{
              background: 'var(--primary-color)',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              padding: '0.4rem 0.8rem',
              fontSize: '14px',
              cursor: 'pointer'
            }}
          >
            商店
          </button>
        </div>
      </div>
      
      {/* 贝壳历史弹窗 */}
      {showShellHistory && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            background: 'white',
            borderRadius: '16px',
            padding: '1.5rem',
            width: '90%',
            maxWidth: '400px',
            maxHeight: '80vh',
            overflowY: 'auto'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ margin: 0, fontSize: '16px' }}>贝壳历史</h3>
              <button
                onClick={() => setShowShellHistory(false)}
                style={{ background: 'none', border: 'none', fontSize: '18px', cursor: 'pointer' }}
              >
                ×
              </button>
            </div>
            <div style={{ marginBottom: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span>当前贝壳</span>
                <span style={{ fontWeight: 600 }}>{shells}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>连续记录</span>
                <span style={{ fontWeight: 600 }}>{streak} 天</span>
              </div>
            </div>
            <div style={{ borderTop: '1px solid #eee', paddingTop: '1rem' }}>
              <h4 style={{ margin: '0 0 0.75rem 0', fontSize: '14px' }}>最近记录</h4>
              <div style={{ fontSize: '13px' }}>
                {/* 这里可以显示贝壳获取历史 */}
                <div style={{ padding: '0.5rem', borderBottom: '1px solid #f0f0f0' }}>情绪记录 +1</div>
                <div style={{ padding: '0.5rem', borderBottom: '1px solid #f0f0f0' }}>字数达标 +5</div>
                <div style={{ padding: '0.5rem', borderBottom: '1px solid #f0f0f0' }}>完成沙盘 +10</div>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* 主内容区 */}
      <div style={{ flex: 1, overflow: 'auto', padding: '1rem' }}>
        {/* 房间信息 */}
        <div style={{
          background: 'white',
          borderRadius: '12px',
          padding: '1.5rem',
          marginBottom: '1rem',
          boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <div>
              <h3 style={{ margin: '0 0 0.25rem 0', fontSize: '16px' }}>
                {getBackgroundInfo().name}
              </h3>
              <p style={{ margin: 0, fontSize: '12px', color: 'var(--text-secondary)' }}>
                等级 {room.level} · {getWeatherInfo().name}
              </p>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                onClick={() => navigate('/cabin-editor')}
                style={{
                  background: 'var(--primary-color)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  padding: '0.4rem 0.8rem',
                  fontSize: '13px',
                  cursor: 'pointer'
                }}
              >
                编辑
              </button>
            </div>
          </div>
          
          {/* 房间预览 */}
          <div style={{
            width: '100%',
            aspectRatio: '4/3',
            background: `linear-gradient(135deg, #${room.level === 1 ? 'd4c4a8' : room.level === 2 ? 'b39a7a' : room.level === 3 ? '8b6f47' : room.level === 4 ? '6b5533' : '4a3620'} 0%, #${room.level === 1 ? 'e8dcc8' : room.level === 2 ? 'd4c4a8' : room.level === 3 ? 'b39a7a' : room.level === 4 ? '8b6f47' : '6b5533'} 100%)`,
            borderRadius: '8px',
            position: 'relative',
            overflow: 'hidden'
          }}>
            {/* 天气效果 */}
            {room.weather === 'rainy' && (
              <div style={{
                position: 'absolute',
                inset: 0,
                background: 'rgba(100, 100, 100, 0.3)'
              }} />
            )}
            {room.weather === 'sunset' && (
              <div style={{
                position: 'absolute',
                inset: 0,
                background: 'linear-gradient(0deg, rgba(255,165,0,0.3) 0%, rgba(255,99,71,0.5) 100%)'
              }} />
            )}
            
            {/* 窗户 */}
            <div style={{
              position: 'absolute',
              top: '20%',
              right: '10%',
              width: '20%',
              height: '30%',
              background: room.weather === 'sunny' ? '#87CEEB' : room.weather === 'cloudy' ? '#B0C4DE' : room.weather === 'rainy' ? '#708090' : '#FFA07A',
              border: '2px solid #666',
              borderRadius: '4px'
            }} />
            
            {/* 简单家具 */}
            <div style={{
              position: 'absolute',
              bottom: '10%',
              left: '10%',
              width: '30%',
              height: '20%',
              background: '#8B4513',
              border: '2px solid #654321',
              borderRadius: '4px'
            }} />
            
            <div style={{
              position: 'absolute',
              bottom: '10%',
              right: '10%',
              width: '25%',
              height: '15%',
              background: '#DAA520',
              border: '2px solid #B8860B',
              borderRadius: '4px'
            }} />
            
            {/* 渲染家具 */}
            {room.furniture.map((furniture) => {
              // 检查是否是梦境挂画
              if (furniture.furnitureId.startsWith('dream_painting_')) {
                return (
                  <div
                    key={furniture.id}
                    style={{
                      position: 'absolute',
                      left: `${furniture.x}px`,
                      top: `${furniture.y}px`,
                      width: '100px',
                      height: '100px',
                      transform: `rotate(${furniture.rotation}deg) scale(${furniture.scale})`,
                      zIndex: furniture.zIndex
                    }}
                  >
                    <div style={{
                      width: '100%',
                      height: '100%',
                      background: 'linear-gradient(135deg, #f5f1e6 0%, #e8dcc8 100%)',
                      border: '2px solid #ddd',
                      borderRadius: '8px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                    }}>
                      <span style={{ fontSize: '48px' }}>🖼️</span>
                    </div>
                  </div>
                );
              }
              // 其他家具可以在这里添加渲染逻辑
              return null;
            })}
          </div>
        </div>
        
        {/* 房间状态 */}
        <div style={{
          background: 'white',
          borderRadius: '12px',
          padding: '1.5rem',
          marginBottom: '1rem',
          boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
        }}>
          <h3 style={{ margin: '0 0 1rem 0', fontSize: '16px' }}>房间状态</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '24px', fontWeight: 600, color: 'var(--primary-color)' }}>
                {room.furniture.length}
              </div>
              <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>家具数量</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '24px', fontWeight: 600, color: 'var(--primary-color)' }}>
                {room.level}
              </div>
              <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>房间等级</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '24px', fontWeight: 600, color: 'var(--primary-color)' }}>
                {getWeatherInfo().name}
              </div>
              <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>当前天气</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '24px', fontWeight: 600, color: 'var(--primary-color)' }}>
                {streak}
              </div>
              <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>连续记录</div>
            </div>
          </div>
        </div>
        
        {/* 升级提示 */}
        {room.level < 5 && (
          <div style={{
            background: 'linear-gradient(135deg, #FFF3CD 0%, #FFEAA7 100%)',
            borderRadius: '12px',
            padding: '1.5rem',
            boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
            marginBottom: '1rem'
          }}>
            <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '16px', color: '#856404' }}>升级提示</h3>
            <p style={{ margin: '0 0 1rem 0', fontSize: '14px', color: '#856404' }}>
              记录更多情绪和沙盘，积累贝壳升级你的小屋！
            </p>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                onClick={() => navigate('/record')}
                style={{
                  flex: 1,
                  background: '#856404',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  padding: '0.5rem',
                  fontSize: '14px',
                  cursor: 'pointer'
                }}
              >
                去记录
              </button>
              <button
                onClick={() => navigate('/stories')}
                style={{
                  flex: 1,
                  background: 'transparent',
                  color: '#856404',
                  border: '1px solid #856404',
                  borderRadius: '6px',
                  padding: '0.5rem',
                  fontSize: '14px',
                  cursor: 'pointer'
                }}
              >
                去沙盘
              </button>
            </div>
          </div>
        )}

        {/* AI交互 */}
        <AIInteraction />
      </div>
    </div>
  );
};

export default CabinPage;
