import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getRoomState, saveRoomState, furnitureItems } from '../cabin/types';

const CabinEditorPage: React.FC = () => {
  const navigate = useNavigate();
  const canvasRef = useRef<HTMLDivElement>(null);
  
  const [room, setRoom] = useState(getRoomState());
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);
  const [selectedFurniture, setSelectedFurniture] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [dragFurnitureId, setDragFurnitureId] = useState<string | null>(null);
  
  const canvasSize = { width: 600, height: 400 };
  
  useEffect(() => {
    return () => {
      saveRoomState(room);
    };
  }, [room]);
  
  const handleCategoryClick = (categoryId: string) => {
    if (expandedCategory === categoryId) {
      setExpandedCategory(null);
    } else {
      setExpandedCategory(categoryId);
    }
  };
  
  const handleFurnitureClick = (furnitureId: string) => {
    const furniture = furnitureItems.find(f => f.id === furnitureId);
    if (furniture) {
      const newFurniture = {
        id: Date.now().toString(36) + Math.random().toString(36).substr(2),
        furnitureId,
        x: canvasSize.width / 2,
        y: canvasSize.height / 2,
        rotation: 0,
        scale: 1,
        zIndex: room.furniture.length + 1
      };
      
      setRoom(prev => ({
        ...prev,
        furniture: [...prev.furniture, newFurniture],
        lastUpdated: new Date().toISOString()
      }));
      
      setSelectedFurniture(newFurniture.id);
      setExpandedCategory(null);
    }
  };

  const handleFurnitureInteraction = (furnitureId: string) => {
    const furniture = furnitureItems.find(f => f.id === furnitureId);
    if (furniture?.clinicalInfo) {
      switch (furniture.id) {
        case 'carpet-safety':
          alert('🌍 5-4-3-2-1 感官练习\n\n5 种你能看到的东西\n4 种你能触摸到的东西\n3 种你能听到的声音\n2 种你能闻到的气味\n1 种你能尝到的味道');
          break;
        case 'pillow-gravity':
          alert('🧘 呼吸引导\n\n深呼吸...\n慢慢吸气，数到 4\n屏住呼吸，数到 4\n慢慢呼气，数到 6\n重复 5 次');
          break;
        case 'candle-compassion':
          alert('💖 自悯练习\n\n对自己说：\n"这是痛苦的时刻。"\n"痛苦是生活的一部分。"\n"我对自己的痛苦表示慈悲。"');
          break;
        case 'lighthouse-warm':
          alert('🏮 认知重构\n\n识别你的自动负性思维\n挑战它：这是事实还是想法？\n用更平衡的想法替代它');
          break;
        case 'plant-lively':
          alert('🌿 注意力恢复\n\n花一点时间观察周围的自然元素\n感受自然的平静和生命力\n让你的注意力得到休息');
          break;
        case 'bookshelf-narrative':
          alert('📖 表达性写作\n\n写下你今天的感受\n不要担心语法或逻辑\n只是自由地表达自己');
          break;
        default:
          break;
      }
    }
  };
  
  const handleFurnitureMouseDown = (e: React.MouseEvent | React.TouchEvent, furnitureId: string) => {
    e.stopPropagation();
    e.preventDefault();
    
    setSelectedFurniture(furnitureId);
    setIsDragging(true);
    setDragFurnitureId(furnitureId);
    
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    
    const furniture = room.furniture.find(f => f.id === furnitureId);
    if (furniture) {
      setDragStart({
        x: clientX - furniture.x,
        y: clientY - furniture.y
      });
    }
  };
  
  const handleCanvasMouseMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDragging || !dragFurnitureId || !canvasRef.current) return;
    
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    
    const rect = canvasRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(canvasSize.width, clientX - rect.left));
    const y = Math.max(0, Math.min(canvasSize.height, clientY - rect.top));
    
    setRoom(prev => ({
      ...prev,
      furniture: prev.furniture.map(f => {
        if (f.id === dragFurnitureId) {
          return { ...f, x, y };
        }
        return f;
      })
    }));
  };
  
  const handleCanvasMouseUp = () => {
    setIsDragging(false);
    setDragFurnitureId(null);
  };
  
  const handleDeleteFurniture = () => {
    if (!selectedFurniture) return;
    
    setRoom(prev => ({
      ...prev,
      furniture: prev.furniture.filter(f => f.id !== selectedFurniture),
      lastUpdated: new Date().toISOString()
    }));
    
    setSelectedFurniture(null);
  };
  
  const handleRotateFurniture = (direction: number) => {
    if (!selectedFurniture) return;
    
    setRoom(prev => ({
      ...prev,
      furniture: prev.furniture.map(f => {
        if (f.id === selectedFurniture) {
          return { ...f, rotation: (f.rotation + direction + 360) % 360 };
        }
        return f;
      }),
      lastUpdated: new Date().toISOString()
    }));
  };
  
  const handleScaleFurniture = (delta: number) => {
    if (!selectedFurniture) return;
    
    setRoom(prev => ({
      ...prev,
      furniture: prev.furniture.map(f => {
        if (f.id === selectedFurniture) {
          return { ...f, scale: Math.max(0.5, Math.min(2, f.scale + delta)) };
        }
        return f;
      }),
      lastUpdated: new Date().toISOString()
    }));
  };
  
  const getFurnitureInfo = (furnitureId: string) => {
    return furnitureItems.find(f => f.id === furnitureId);
  };

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100vh',
      background: '#f5f1e6',
      overflow: 'hidden'
    }}>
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
        <h2 style={{ fontSize: '18px', margin: 0, fontWeight: 600 }}>编辑小屋</h2>
        <button
          onClick={() => {
            saveRoomState(room);
            alert('保存成功！');
            navigate('/cabin');
          }}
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
          保存
        </button>
      </div>
      
      <div
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
          position: 'relative',
          padding: '1rem'
        }}
        onClick={() => setSelectedFurniture(null)}
      >
        <div
          ref={canvasRef}
          style={{
            width: canvasSize.width,
            height: canvasSize.height,
            background: 'linear-gradient(135deg, #d4c4a8 0%, #e8dcc8 100%)',
            borderRadius: '12px',
            boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
            position: 'relative',
            touchAction: 'none'
          }}
          onMouseMove={handleCanvasMouseMove}
          onMouseUp={handleCanvasMouseUp}
          onMouseLeave={handleCanvasMouseUp}
          onTouchMove={handleCanvasMouseMove}
          onTouchEnd={handleCanvasMouseUp}
        >
          <div style={{
            position: 'absolute',
            inset: 0,
            background: `linear-gradient(135deg, #${room.background === 'basic' ? 'd4c4a8' : room.background === 'cabin' ? 'b39a7a' : room.background === 'beach-house' ? '8b6f47' : room.background === 'treehouse' ? '6b5533' : '4a3620'} 0%, #${room.background === 'basic' ? 'e8dcc8' : room.background === 'cabin' ? 'd4c4a8' : room.background === 'beach-house' ? 'b39a7a' : room.background === 'treehouse' ? '8b6f47' : '6b5533'} 100%)`,
            borderRadius: '12px',
            pointerEvents: 'none'
          }} />
          
          <div style={{
            position: 'absolute',
            top: '20%',
            right: '10%',
            width: '20%',
            height: '30%',
            background: room.weather === 'sunny' ? '#87CEEB' : room.weather === 'cloudy' ? '#B0C4DE' : room.weather === 'rainy' ? '#708090' : '#FFA07A',
            border: '2px solid #666',
            borderRadius: '4px',
            pointerEvents: 'none'
          }} />
          
          <div style={{
            position: 'absolute',
            bottom: '0',
            left: '45%',
            width: '10%',
            height: '30%',
            background: '#8B4513',
            border: '2px solid #654321',
            borderBottom: 'none',
            borderRadius: '4px 4px 0 0',
            pointerEvents: 'none'
          }} />
          
          {room.furniture.map(furniture => {
            const furnitureInfo = getFurnitureInfo(furniture.furnitureId);
            const isSelected = selectedFurniture === furniture.id;
            const isClinical = furnitureInfo?.category === 'clinical';
            
            return (
              <div
                key={furniture.id}
                style={{
                  position: 'absolute',
                  left: furniture.x - 20,
                  top: furniture.y - 20,
                  width: '40px',
                  height: '40px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: `${24 * furniture.scale}px`,
                  cursor: isDragging ? 'grabbing' : isClinical ? 'pointer' : 'grab',
                  transform: `rotate(${furniture.rotation}deg)`,
                  zIndex: furniture.zIndex,
                  transition: isDragging ? 'none' : 'transform 0.1s',
                  userSelect: 'none',
                  WebkitUserSelect: 'none'
                }}
                onMouseDown={(e) => handleFurnitureMouseDown(e, furniture.id)}
                onTouchStart={(e) => handleFurnitureMouseDown(e, furniture.id)}
                onClick={(e) => {
                  e.stopPropagation();
                  if (isClinical) {
                    handleFurnitureInteraction(furniture.furnitureId);
                  }
                }}
              >
                <div style={{
                  width: '100%',
                  height: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: '8px',
                  background: isSelected ? 'rgba(107, 144, 199, 0.15)' : isClinical ? 'rgba(107, 144, 199, 0.05)' : 'transparent',
                  border: isSelected ? '2px solid var(--primary-color)' : isClinical ? '2px solid rgba(107, 144, 199, 0.3)' : '2px solid transparent',
                  boxShadow: isClinical ? '0 0 10px rgba(107, 144, 199, 0.3)' : 'none'
                }}>
                  {furnitureInfo?.icon || '📦'}
                  {isClinical && (
                    <div style={{
                      position: 'absolute',
                      bottom: '-8px',
                      right: '-8px',
                      width: '16px',
                      height: '16px',
                      borderRadius: '50%',
                      background: 'var(--primary-color)',
                      color: 'white',
                      fontSize: '10px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      💡
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      
      <div style={{
        background: 'white',
        borderTop: '1px solid #eee',
        flexShrink: 0
      }}>
        {selectedFurniture && (
          <div style={{
            background: '#f9f9f9',
            borderBottom: '1px solid #eee',
            padding: '0.75rem',
            display: 'flex',
            justifyContent: 'space-around',
            alignItems: 'center'
          }}>
            <button
              onClick={() => handleRotateFurniture(-45)}
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                border: 'none',
                background: '#f0f0f0',
                cursor: 'pointer',
                fontSize: '16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              ↺
            </button>
            <button
              onClick={() => handleRotateFurniture(45)}
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                border: 'none',
                background: '#f0f0f0',
                cursor: 'pointer',
                fontSize: '16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              ↻
            </button>
            <button
              onClick={() => handleScaleFurniture(0.1)}
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                border: 'none',
                background: '#f0f0f0',
                cursor: 'pointer',
                fontSize: '16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              +
            </button>
            <button
              onClick={() => handleScaleFurniture(-0.1)}
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                border: 'none',
                background: '#f0f0f0',
                cursor: 'pointer',
                fontSize: '16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              −
            </button>
            <button
              onClick={handleDeleteFurniture}
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                border: 'none',
                background: '#ffebee',
                cursor: 'pointer',
                fontSize: '16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              🗑️
            </button>
          </div>
        )}
        
        <div style={{
          display: 'flex',
          justifyContent: 'space-around',
          padding: '0.5rem 0.25rem'
        }}>
          {[
            { id: 'decoration', name: '装饰', icon: '🎨' },
            { id: 'furniture', name: '大件', icon: '🛋️' },
            { id: 'hardware', name: '硬装', icon: '🧱' },
            { id: 'pet', name: '宠物', icon: '🐱' },
            { id: 'clinical', name: '疗愈', icon: '🧘' }
          ].map(category => (
            <button
              key={category.id}
              onClick={() => handleCategoryClick(category.id)}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '0.25rem',
                padding: '0.5rem',
                background: expandedCategory === category.id ? 'rgba(107, 144, 199, 0.1)' : 'transparent',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                minWidth: '48px'
              }}
            >
              <span style={{ fontSize: '20px' }}>{category.icon}</span>
              <span style={{ fontSize: '11px', color: '#666' }}>{category.name}</span>
            </button>
          ))}
        </div>
        
        {expandedCategory && (
          <div style={{
            background: '#f9f9f9',
            borderTop: '1px solid #eee',
            padding: '0.75rem',
            maxHeight: '140px',
            overflowY: 'auto'
          }}>
            <div style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '0.5rem'
            }}>
              {furnitureItems
                .filter(item => item.category === expandedCategory)
                .map(item => (
                  <button
                    key={item.id}
                    onClick={() => handleFurnitureClick(item.id)}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '0.25rem',
                      padding: '0.5rem',
                      background: 'white',
                      border: '1px solid #ddd',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      minWidth: '60px',
                      transition: 'all 0.2s'
                    }}
                  >
                    <span style={{ fontSize: '20px' }}>{item.icon}</span>
                    <span style={{ fontSize: '10px', color: '#666', maxWidth: '50px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {item.name}
                    </span>
                  </button>
                ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CabinEditorPage;
