import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getShells, subtractShells, furnitureItems, roomBackgrounds, roomWeathers } from '../cabin/types';
import { getRecords } from '../types';

const CabinShopPage: React.FC = () => {
  const navigate = useNavigate();
  const [shells, setShells] = useState(0);
  const [activeTab, setActiveTab] = useState<'furniture' | 'background' | 'weather'>('furniture');
  const [selectedCategory, setSelectedCategory] = useState<'hardware' | 'furniture' | 'decoration' | 'pet'>('decoration');
  
  useEffect(() => {
    const shellData = getShells();
    setShells(shellData.total);
  }, []);
  
  const getAverageMood = (): number => {
    const records = getRecords();
    if (records.length === 0) return 5;
    const total = records.reduce((sum, r) => sum + r.emotion, 0);
    return total / records.length;
  };
  
  const isItemUnlocked = (item: any): boolean => {
    if (!item.unlockCondition) return true;
    
    switch (item.unlockCondition.type) {
      case 'mood':
        return getAverageMood() >= item.unlockCondition.value;
      case 'streak':
        return getShells().streak >= item.unlockCondition.value;
      case 'records':
        return getRecords().length >= item.unlockCondition.value;
      default:
        return true;
    }
  };
  
  const handleBuy = (item: any) => {
    if (!isItemUnlocked(item)) {
      alert('该物品尚未解锁！');
      return;
    }
    
    if (shells >= item.price) {
      const success = subtractShells(item.price);
      if (success) {
        setShells(shells - item.price);
        alert(`购买成功！花费 ${item.price} 贝壳`);
      }
    } else {
      alert('贝壳不足！');
    }
  };
  
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100vh',
      background: 'linear-gradient(135deg, #f5f1e6 0%, #e8dcc8 100%)',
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
        <button
          onClick={() => navigate('/cabin')}
          style={{
            background: 'none',
            border: 'none',
            fontSize: '16px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '0.25rem',
            color: '#666'
          }}
        >
          ← 返回
        </button>
        <h2 style={{ fontSize: '18px', margin: 0, fontWeight: 600 }}>漂流商店</h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
          <span style={{ fontSize: '16px' }}>🐚</span>
          <span style={{ fontWeight: 600 }}>{shells}</span>
        </div>
      </div>
      
      {/* 标签切换 */}
      <div style={{
        display: 'flex',
        background: 'white',
        borderBottom: '1px solid #eee',
        flexShrink: 0
      }}>
        <button
          onClick={() => setActiveTab('furniture')}
          style={{
            flex: 1,
            padding: '0.75rem',
            background: activeTab === 'furniture' ? 'var(--primary-color)' : 'transparent',
            color: activeTab === 'furniture' ? 'white' : 'var(--text-primary)',
            border: 'none',
            cursor: 'pointer',
            fontSize: '14px'
          }}
        >
          家具装饰
        </button>
        <button
          onClick={() => setActiveTab('background')}
          style={{
            flex: 1,
            padding: '0.75rem',
            background: activeTab === 'background' ? 'var(--primary-color)' : 'transparent',
            color: activeTab === 'background' ? 'white' : 'var(--text-primary)',
            border: 'none',
            cursor: 'pointer',
            fontSize: '14px'
          }}
        >
          房间升级
        </button>
        <button
          onClick={() => setActiveTab('weather')}
          style={{
            flex: 1,
            padding: '0.75rem',
            background: activeTab === 'weather' ? 'var(--primary-color)' : 'transparent',
            color: activeTab === 'weather' ? 'white' : 'var(--text-primary)',
            border: 'none',
            cursor: 'pointer',
            fontSize: '14px'
          }}
        >
          天气变化
        </button>
      </div>
      
      {/* 主内容区 */}
      <div style={{ flex: 1, overflow: 'auto', padding: '1rem' }}>
        {activeTab === 'furniture' && (
          <>
            {/* 家具分类 */}
            <div style={{
              display: 'flex',
              gap: '0.5rem',
              marginBottom: '1rem',
              overflowX: 'auto',
              paddingBottom: '0.5rem'
            }}>
              {
                [
                  { id: 'decoration', name: '装饰', icon: '🎨' },
                  { id: 'furniture', name: '大件', icon: '🛋️' },
                  { id: 'hardware', name: '硬装', icon: '🧱' },
                  { id: 'pet', name: '宠物', icon: '🐱' },
                  { id: 'clinical', name: '疗愈', icon: '🧘' }
                ].map(category => (
                  <button
                    key={category.id}
                    onClick={() => setSelectedCategory(category.id as any)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.25rem',
                      padding: '0.5rem 1rem',
                      background: selectedCategory === category.id ? 'var(--primary-color)' : 'white',
                      color: selectedCategory === category.id ? 'white' : 'var(--text-primary)',
                      border: '1px solid var(--border-color)',
                      borderRadius: '16px',
                      whiteSpace: 'nowrap',
                      cursor: 'pointer'
                    }}
                  >
                    <span>{category.icon}</span>
                    <span>{category.name}</span>
                  </button>
                ))
              }
            </div>
            
            {/* 家具列表 */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))',
              gap: '1rem'
            }}>
              {furnitureItems
                .filter(item => item.category === selectedCategory)
                .map(item => {
                  const unlocked = isItemUnlocked(item);
                  return (
                    <div
                      key={item.id}
                      style={{
                        background: 'white',
                        borderRadius: '12px',
                        padding: '1rem',
                        textAlign: 'center',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                        opacity: unlocked ? 1 : 0.6,
                        cursor: unlocked ? 'pointer' : 'not-allowed'
                      }}
                      onClick={() => handleBuy(item)}
                    >
                      <div style={{ fontSize: '32px', marginBottom: '0.5rem' }}>
                        {item.icon}
                      </div>
                      <h4 style={{ margin: '0 0 0.25rem 0', fontSize: '14px' }}>
                        {item.name}
                      </h4>
                      <p style={{ margin: '0 0 0.5rem 0', fontSize: '12px', color: 'var(--text-secondary)' }}>
                        {item.description}
                      </p>
                      {item.clinicalInfo && (
                        <div style={{
                          marginTop: '0.5rem',
                          padding: '0.5rem',
                          background: '#e3f2fd',
                          borderRadius: '6px',
                          fontSize: '11px',
                          color: 'var(--primary-color)',
                          marginBottom: '0.5rem'
                        }}>
                          <div>💡 {item.clinicalInfo.technique}</div>
                          <div>📚 {item.clinicalInfo.researcher} ({item.clinicalInfo.year})</div>
                        </div>
                      )}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--primary-color)' }}>
                          {item.price} 贝壳
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleBuy(item);
                          }}
                          style={{
                            background: unlocked ? 'var(--primary-color)' : '#ccc',
                            color: 'white',
                            border: 'none',
                            borderRadius: '6px',
                            padding: '0.25rem 0.5rem',
                            fontSize: '12px',
                            cursor: unlocked ? 'pointer' : 'not-allowed'
                          }}
                        >
                          购买
                        </button>
                      </div>
                      {!unlocked && (
                        <div style={{
                          marginTop: '0.5rem',
                          fontSize: '11px',
                          color: '#ff6b6b',
                          padding: '0.25rem',
                          background: '#ffe6e6',
                          borderRadius: '4px'
                        }}>
                          未解锁
                        </div>
                      )}
                    </div>
                  );
                })}
            </div>
          </>
        )}
        
        {activeTab === 'background' && (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
            gap: '1rem'
          }}>
            {roomBackgrounds.map(background => (
              <div
                key={background.id}
                style={{
                  background: 'white',
                  borderRadius: '12px',
                  padding: '1rem',
                  textAlign: 'center',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                  cursor: 'pointer'
                }}
                onClick={() => handleBuy(background)}
              >
                <div style={{
                  width: '100%',
                  height: '80px',
                  background: `linear-gradient(135deg, #${background.id === 'basic' ? 'd4c4a8' : background.id === 'cabin' ? 'b39a7a' : background.id === 'beach-house' ? '8b6f47' : background.id === 'treehouse' ? '6b5533' : '4a3620'} 0%, #${background.id === 'basic' ? 'e8dcc8' : background.id === 'cabin' ? 'd4c4a8' : background.id === 'beach-house' ? 'b39a7a' : background.id === 'treehouse' ? '8b6f47' : '6b5533'} 100%)`,
                  borderRadius: '8px',
                  marginBottom: '0.5rem'
                }} />
                <h4 style={{ margin: '0 0 0.25rem 0', fontSize: '14px' }}>
                  {background.name}
                </h4>
                <p style={{ margin: '0 0 0.5rem 0', fontSize: '12px', color: 'var(--text-secondary)' }}>
                  {background.description}
                </p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--primary-color)' }}>
                    {background.price} 贝壳
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleBuy(background);
                    }}
                    style={{
                      background: 'var(--primary-color)',
                      color: 'white',
                      border: 'none',
                      borderRadius: '6px',
                      padding: '0.25rem 0.5rem',
                      fontSize: '12px',
                      cursor: 'pointer'
                    }}
                  >
                    升级
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
        
        {activeTab === 'weather' && (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))',
            gap: '1rem'
          }}>
            {roomWeathers.map(weather => (
              <div
                key={weather.id}
                style={{
                  background: 'white',
                  borderRadius: '12px',
                  padding: '1rem',
                  textAlign: 'center',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                  cursor: 'pointer'
                }}
                onClick={() => handleBuy({ ...weather, price: 20 })}
              >
                <div style={{
                  width: '100%',
                  height: '60px',
                  background: weather.id === 'sunny' ? '#87CEEB' : weather.id === 'cloudy' ? '#B0C4DE' : weather.id === 'rainy' ? '#708090' : '#FFA07A',
                  borderRadius: '8px',
                  marginBottom: '0.5rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '24px'
                }}>
                  {weather.id === 'sunny' ? '☀️' : weather.id === 'cloudy' ? '☁️' : weather.id === 'rainy' ? '🌧️' : '🌅'}
                </div>
                <h4 style={{ margin: '0 0 0.25rem 0', fontSize: '14px' }}>
                  {weather.name}
                </h4>
                <p style={{ margin: '0 0 0.5rem 0', fontSize: '12px', color: 'var(--text-secondary)' }}>
                  {weather.description}
                </p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--primary-color)' }}>
                    20 贝壳
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleBuy({ ...weather, price: 20 });
                    }}
                    style={{
                      background: 'var(--primary-color)',
                      color: 'white',
                      border: 'none',
                      borderRadius: '6px',
                      padding: '0.25rem 0.5rem',
                      fontSize: '12px',
                      cursor: 'pointer'
                    }}
                  >
                    购买
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CabinShopPage;
