import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { SandboxSession, SandboxElement, SandboxAction, getSandboxSessions, generateId } from '../sandbox/types';
import { elements, elementCategories, ElementDefinition } from '../sandbox/elements';
import { analyzeSandbox } from '../ai/SandboxAnalysisService';

const CATEGORY_ICONS: Record<string, string> = {
  mythology: '🐉',
  religion: '⛪',
  nature: '🌳',
  custom: '🎃',
  shape: '🔴',
  number: '🔢',
  people: '👨',
  creature: '🐕',
  building: '🏠',
  treasure: '⭐'
};

const CATEGORY_NAMES: Record<string, string> = {
  mythology: '神话',
  religion: '宗教',
  nature: '自然',
  custom: '风俗',
  shape: '形状',
  number: '数字',
  people: '人物',
  creature: '动物',
  building: '建筑',
  treasure: '器物'
};

const SandboxPage: React.FC = () => {
  const navigate = useNavigate();
  const { sessionId } = useParams<{ sessionId?: string }>();
  const canvasRef = useRef<HTMLDivElement>(null);
  
  const [session, setSession] = useState<SandboxSession | null>(null);
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);
  const [selectedElement, setSelectedElement] = useState<SandboxElement | null>(null);
  const [showContextMenu, setShowContextMenu] = useState(false);
  const [contextMenuPos, setContextMenuPos] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [canvasScale, setCanvasScale] = useState(1);
  const [canvasOffset, setCanvasOffset] = useState({ x: 0, y: 0 });
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [autoSaveTimer, setAutoSaveTimer] = useState<ReturnType<typeof setTimeout> | null>(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  
  // 增大画布尺寸
  const canvasSize = { width: 800, height: 800 };
  // 增大物品基础尺寸
  const elementBaseSize = 80;
  
  useEffect(() => {
    if (sessionId) {
      const sessions = getSandboxSessions();
      const existingSession = sessions.find(s => s.id === sessionId);
      if (existingSession) {
        setSession(existingSession);
        return;
      }
    }
    
    const newSession: SandboxSession = {
      id: sessionId || generateId(),
      type: 'sandbox',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      actions: [],
      elements: []
    };
    setSession(newSession);
  }, [sessionId]);
  
  useEffect(() => {
    return () => {
      if (autoSaveTimer) {
        clearTimeout(autoSaveTimer);
      }
    };
  }, [autoSaveTimer]);
  
  const triggerAutoSave = useCallback(() => {
    setHasUnsavedChanges(true);
    if (autoSaveTimer) {
      clearTimeout(autoSaveTimer);
    }
    const timer = setTimeout(() => {
      handleSave(true);
    }, 30000);
    setAutoSaveTimer(timer);
  }, [autoSaveTimer, session]);
  
  const addAction = useCallback((actionType: SandboxAction['actionType'], element: SandboxElement) => {
    if (!session) return;
    
    const newAction: SandboxAction = {
      id: generateId(),
      sessionId: session.id,
      timestamp: new Date().toISOString(),
      actionType,
      elementId: element.id,
      elementName: element.name,
      elementCategory: element.category,
      positionX: element.x,
      positionY: element.y,
      rotation: element.rotation,
      scale: element.scale,
      zIndex: element.zIndex
    };
    
    setSession(prev => prev ? {
      ...prev,
      actions: [...prev.actions, newAction],
      updatedAt: new Date().toISOString()
    } : null);
    
    triggerAutoSave();
  }, [session, triggerAutoSave]);
  
  const handleCategoryClick = (categoryId: string) => {
    if (expandedCategory === categoryId) {
      setExpandedCategory(null);
    } else {
      setExpandedCategory(categoryId);
    }
  };
  
  const handleElementClick = (elementDef: ElementDefinition) => {
    if (!session || !canvasRef.current) return;
    
    const centerX = canvasSize.width / 2;
    const centerY = canvasSize.height / 2;
    
    const newElement: SandboxElement = {
      id: generateId(),
      name: elementDef.name,
      category: elementDef.category,
      x: centerX + (Math.random() - 0.5) * 100,
      y: centerY + (Math.random() - 0.5) * 100,
      rotation: 0,
      scale: 1.2,
      zIndex: session.elements.length + 1
    };
    
    setSession(prev => prev ? {
      ...prev,
      elements: [...prev.elements, newElement],
      updatedAt: new Date().toISOString()
    } : null);
    
    addAction('add', newElement);
    setSelectedElement(newElement);
    setExpandedCategory(null);
  };
  
  const handleCanvasElementMouseDown = (e: React.MouseEvent | React.TouchEvent, element: SandboxElement) => {
    e.stopPropagation();
    e.preventDefault();
    
    setSelectedElement(element);
    setIsDragging(true);
    
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    
    setDragStart({
      x: clientX - element.x * canvasScale,
      y: clientY - element.y * canvasScale
    });
  };
  
  const handleCanvasMouseMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDragging || !selectedElement || !session || !canvasRef.current) return;
    
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    
    const rect = canvasRef.current.getBoundingClientRect();
    const x = (clientX - rect.left) / canvasScale;
    const y = (clientY - rect.top) / canvasScale;
    
    const clampedX = Math.max(elementBaseSize/2, Math.min(canvasSize.width - elementBaseSize/2, x));
    const clampedY = Math.max(elementBaseSize/2, Math.min(canvasSize.height - elementBaseSize/2, y));
    
    const updatedElements = session.elements.map(el => {
      if (el.id === selectedElement.id) {
        return { ...el, x: clampedX, y: clampedY };
      }
      return el;
    });
    
    setSession(prev => prev ? { ...prev, elements: updatedElements } : null);
  };
  
  const handleCanvasMouseUp = () => {
    if (isDragging && selectedElement) {
      addAction('move', selectedElement);
    }
    setIsDragging(false);
  };
  
  const handleLongPress = (e: React.MouseEvent | React.TouchEvent, element: SandboxElement) => {
    e.preventDefault();
    e.stopPropagation();
    
    const clientX = 'clientX' in e ? e.clientX : e.touches[0].clientX;
    const clientY = 'clientY' in e ? e.clientY : e.touches[0].clientY;
    
    setSelectedElement(element);
    setContextMenuPos({ x: clientX, y: clientY });
    setShowContextMenu(true);
  };
  
  const handleRotate = (direction: number) => {
    if (!selectedElement || !session) return;
    
    const newRotation = (selectedElement.rotation + direction + 360) % 360;
    const updatedElements = session.elements.map(el => {
      if (el.id === selectedElement.id) {
        return { ...el, rotation: newRotation };
      }
      return el;
    });
    
    const updatedElement = { ...selectedElement, rotation: newRotation };
    setSession(prev => prev ? { ...prev, elements: updatedElements } : null);
    setSelectedElement(updatedElement);
    addAction('rotate', updatedElement);
    setShowContextMenu(false);
  };
  
  const handleScale = (delta: number) => {
    if (!selectedElement || !session) return;
    
    const newScale = Math.max(0.8, Math.min(2.5, selectedElement.scale + delta));
    const updatedElements = session.elements.map(el => {
      if (el.id === selectedElement.id) {
        return { ...el, scale: newScale };
      }
      return el;
    });
    
    const updatedElement = { ...selectedElement, scale: newScale };
    setSession(prev => prev ? { ...prev, elements: updatedElements } : null);
    setSelectedElement(updatedElement);
    addAction('scale', updatedElement);
    setShowContextMenu(false);
  };
  
  const handleDeleteElement = () => {
    if (!selectedElement || !session) return;
    
    addAction('delete', selectedElement);
    
    const updatedElements = session.elements.filter(el => el.id !== selectedElement.id);
    setSession(prev => prev ? { ...prev, elements: updatedElements } : null);
    setSelectedElement(null);
    setShowContextMenu(false);
  };
  
  const handleBringToFront = () => {
    if (!selectedElement || !session) return;
    
    const maxZ = Math.max(...session.elements.map(el => el.zIndex), 0);
    const updatedElements = session.elements.map(el => {
      if (el.id === selectedElement.id) {
        return { ...el, zIndex: maxZ + 1 };
      }
      return el;
    });
    
    const updatedElement = { ...selectedElement, zIndex: maxZ + 1 };
    setSession(prev => prev ? { ...prev, elements: updatedElements } : null);
    setSelectedElement(updatedElement);
    setShowContextMenu(false);
  };
  
  const handleSave = async (silent: boolean = false) => {
    if (!session) return;
    
    const sessions = getSandboxSessions();
    const existingIndex = sessions.findIndex(s => s.id === session.id);
    const isNewSession = existingIndex === -1;
    
    if (existingIndex >= 0) {
      sessions[existingIndex] = session;
    } else {
      sessions.unshift(session);
    }
    
    localStorage.setItem('lidao_sandbox_sessions', JSON.stringify(sessions));
    setHasUnsavedChanges(false);
    
    if (isNewSession) {
      const { addShells } = await import('../cabin/types');
      addShells(10, 'sandbox', '完成沙盘');
    }
    
    // 立即显示保存成功的反馈
    if (!silent) {
      if (isNewSession) {
        showSaveRewardModal(10);
      } else {
        alert('保存成功！');
      }
    }
    
    // 立即分析沙盘，不使用setTimeout，确保在页面退出前完成
    if (session.elements.length > 0) {
      analyzeSandboxSession(session);
    }
  };
  
  const analyzeSandboxSession = async (session: SandboxSession) => {
    try {
      const analysis = await analyzeSandbox({
        elements: session.elements.map(el => ({
          category: el.category,
          name: el.name
        }))
      });
      
      // 显示分析结果
      showAnalysisModal(analysis);
    } catch (error) {
      console.error('Error analyzing sandbox:', error);
    }
  };
  
  const showAnalysisModal = (analysis: any) => {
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
        max-width: 400px;
        width: 90%;
        max-height: 80vh;
        overflow-y: auto;
        animation: scaleIn 0.3s ease;
        box-shadow: 0 20px 60px rgba(0,0,0,0.3);
      ">
        <div style="font-size: 48px; margin-bottom: 1rem;">🧠</div>
        <h3 style="margin: 0 0 1rem 0; font-size: 20px; color: #333;">沙盘分析</h3>
        
        <div style="margin-bottom: 1.5rem; text-align: left;">
          <h4 style="margin: 0 0 0.5rem 0; font-size: 14px; color: var(--text-secondary);">分析结果</h4>
          <p style="font-size: 14px; line-height: 1.6; color: var(--text-primary);">
            ${analysis.interpretation}
          </p>
        </div>
        
        <div style="margin-bottom: 1.5rem; text-align: left;">
          <h4 style="margin: 0 0 0.5rem 0; font-size: 14px; color: var(--text-secondary);">引导思考</h4>
          <ul style="padding-left: 1.5rem; margin: 0;">
            ${analysis.questions.map((q: string) => `<li style="margin-bottom: 0.5rem; font-size: 14px; line-height: 1.5;">${q}</li>`).join('')}
          </ul>
        </div>
        
        <button
          onclick="this.closest('div').parentNode.remove()"
          style="
            width: 100%;
            padding: 0.75rem;
            background: var(--primary-color);
            color: white;
            border: none;
            border-radius: 8px;
            font-size: 16px;
            font-weight: 500;
            cursor: pointer;
            transition: all 0.3s ease;
          "
        >
          我知道了
        </button>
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
    `;
    document.head.appendChild(style);
    
    document.body.appendChild(modal);
    
    // 点击背景关闭
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.remove();
        style.remove();
      }
    });
  };

  // 显示保存奖励弹窗
  const showSaveRewardModal = (reward: number) => {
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
        <h3 style="margin: 0 0 0.5rem 0; color: #333; font-size: 20px;">沙盘保存成功！</h3>
        <p style="margin: 0 0 1rem 0; color: #666; font-size: 14px;">获得贝壳奖励</p>
        <div style="
          background: linear-gradient(135deg, #6B90C7 0%, #8BA5D1 100%);
          color: white;
          padding: 1rem;
          border-radius: 12px;
          margin-bottom: 0.5rem;
        ">
          <div style="font-size: 32px; font-weight: bold;">+${reward}</div>
          <div style="font-size: 12px; opacity: 0.9;">贝壳</div>
        </div>
      </div>
    `;
    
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
    
    setTimeout(() => {
      modal.remove();
      style.remove();
    }, 2000);
  };
  
  const handleClear = () => {
    if (!session) return;
    if (confirm('确定要清空画布吗？')) {
      setSession(prev => prev ? {
        ...prev,
        elements: [],
        actions: [],
        updatedAt: new Date().toISOString()
      } : null);
      setSelectedElement(null);
    }
  };
  
  const handleExport = () => {
    if (!session) return;
    const data = JSON.stringify(session, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sandbox-${session.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setShowMoreMenu(false);
  };
  
  const handleBack = () => {
    if (hasUnsavedChanges) {
      if (confirm('有未保存的更改，是否保存？')) {
        handleSave(false);
      }
    }
    navigate('/stories');
  };
  
  if (!session) {
    return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>加载中...</div>;
  }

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
        flexShrink: 0,
        boxShadow: '0 2px 10px rgba(0,0,0,0.05)'
      }}>
        <button
          onClick={handleBack}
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
        
        <h2 style={{ fontSize: '16px', margin: 0, fontWeight: 600 }}>
          沙盘故事
          {hasUnsavedChanges && <span style={{ color: '#ff9800', marginLeft: '0.5rem' }}>●</span>}
        </h2>
        
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button
            onClick={() => setShowMoreMenu(!showMoreMenu)}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '18px',
              cursor: 'pointer',
              padding: '0.25rem 0.5rem'
            }}
          >
            ⋯
          </button>
          <button
            onClick={() => handleSave(false)}
            style={{
              background: 'var(--primary-color)',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              padding: '0.4rem 0.8rem',
              fontSize: '14px',
              cursor: 'pointer',
              boxShadow: '0 2px 8px rgba(107, 144, 199, 0.3)'
            }}
          >
            保存
          </button>
        </div>
        
        {showMoreMenu && (
          <div style={{
            position: 'absolute',
            top: '50px',
            right: '1rem',
            background: 'white',
            borderRadius: '8px',
            boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
            overflow: 'hidden',
            zIndex: 100
          }}>
            <button
              onClick={handleClear}
              style={{
                display: 'block',
                width: '100%',
                padding: '0.75rem 1rem',
                background: 'none',
                border: 'none',
                textAlign: 'left',
                cursor: 'pointer',
                fontSize: '14px'
              }}
            >
              🗑️ 清空画布
            </button>
            <button
              onClick={handleExport}
              style={{
                display: 'block',
                width: '100%',
                padding: '0.75rem 1rem',
                background: 'none',
                border: 'none',
                textAlign: 'left',
                cursor: 'pointer',
                fontSize: '14px'
              }}
            >
              📤 导出数据
            </button>
          </div>
        )}
      </div>
      
      {/* 画布区域 */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
          position: 'relative',
          padding: '1rem',
          perspective: '1200px'
        }}
        onClick={() => {
          setSelectedElement(null);
          setShowContextMenu(false);
          setShowMoreMenu(false);
        }}
      >
        <div
          ref={canvasRef}
          style={{
            width: canvasSize.width,
            height: canvasSize.height,
            background: `
              linear-gradient(145deg, #f5f1e6 0%, #e8dcc8 50%, #d4c4a8 100%),
              url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='sand'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='5' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23sand)' opacity='0.15'/%3E%3C/svg%3E")
            `,
            borderRadius: '16px',
            boxShadow: `
              0 25px 50px -12px rgba(0, 0, 0, 0.25),
              0 0 0 1px rgba(0, 0, 0, 0.05),
              inset 0 2px 4px rgba(255, 255, 255, 0.5),
              inset 0 -2px 4px rgba(0, 0, 0, 0.05)
            `,
            position: 'relative',
            transform: `scale(${canvasScale}) rotateX(5deg)`,
            transformOrigin: 'center',
            touchAction: 'none',
            transformStyle: 'preserve-3d'
          }}
          onMouseMove={handleCanvasMouseMove}
          onMouseUp={handleCanvasMouseUp}
          onMouseLeave={handleCanvasMouseUp}
          onTouchMove={handleCanvasMouseMove}
          onTouchEnd={handleCanvasMouseUp}
        >
          {/* 3D边框效果 */}
          <div style={{
            position: 'absolute',
            inset: '-4px',
            borderRadius: '20px',
            background: 'linear-gradient(145deg, rgba(255,255,255,0.4) 0%, rgba(0,0,0,0.05) 100%)',
            zIndex: -1,
            transform: 'translateZ(-10px)'
          }} />
          
          {/* 沙子纹理层 */}
          <div style={{
            position: 'absolute',
            inset: 0,
            borderRadius: '16px',
            background: `
              radial-gradient(ellipse at 30% 20%, rgba(255,255,255,0.3) 0%, transparent 50%),
              radial-gradient(ellipse at 70% 80%, rgba(0,0,0,0.05) 0%, transparent 50%)
            `,
            pointerEvents: 'none'
          }} />
          
          {/* 绘制元素 */}
          {session.elements.map(element => {
            const elementDef = elements.find(el => el.name === element.name);
            const isSelected = selectedElement?.id === element.id;
            const size = elementBaseSize * element.scale;
            
            return (
              <div
                key={element.id}
                style={{
                  position: 'absolute',
                  left: element.x - size/2,
                  top: element.y - size/2,
                  width: size,
                  height: size,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: `${size * 0.6}px`,
                  cursor: isDragging ? 'grabbing' : 'grab',
                  transform: `rotate(${element.rotation}deg) translateZ(${isSelected ? 20 : 10}px)`,
                  zIndex: element.zIndex + (isSelected ? 1000 : 0),
                  transition: isDragging ? 'none' : 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                  userSelect: 'none',
                  WebkitUserSelect: 'none',
                  filter: isSelected ? 'drop-shadow(0 15px 30px rgba(0,0,0,0.3))' : 'drop-shadow(0 8px 16px rgba(0,0,0,0.2))',
                  transformStyle: 'preserve-3d'
                }}
                onMouseDown={(e) => handleCanvasElementMouseDown(e, element)}
                onTouchStart={(e) => handleCanvasElementMouseDown(e, element)}
                onContextMenu={(e) => handleLongPress(e, element)}
              >
                <div style={{
                  width: '100%',
                  height: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: '12px',
                  background: isSelected 
                    ? 'linear-gradient(145deg, rgba(107, 144, 199, 0.2) 0%, rgba(107, 144, 199, 0.1) 100%)'
                    : 'linear-gradient(145deg, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0.7) 100%)',
                  border: isSelected 
                    ? '3px solid var(--primary-color)' 
                    : '2px solid rgba(255,255,255,0.8)',
                  boxShadow: isSelected
                    ? '0 10px 40px rgba(107, 144, 199, 0.4), inset 0 2px 4px rgba(255,255,255,0.8)'
                    : '0 6px 20px rgba(0,0,0,0.15), inset 0 2px 4px rgba(255,255,255,0.9), inset 0 -2px 4px rgba(0,0,0,0.05)',
                  backdropFilter: 'blur(10px)',
                  transform: 'translateZ(5px)'
                }}>
                  <span style={{
                    filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.1))',
                    transform: 'translateZ(10px)'
                  }}>
                    {elementDef?.icon || '📦'}
                  </span>
                </div>
                
                {/* 底部阴影 */}
                <div style={{
                  position: 'absolute',
                  bottom: '-10px',
                  left: '50%',
                  transform: 'translateX(-50%) translateZ(-5px)',
                  width: '60%',
                  height: '20px',
                  background: 'radial-gradient(ellipse, rgba(0,0,0,0.2) 0%, transparent 70%)',
                  borderRadius: '50%',
                  filter: 'blur(4px)'
                }} />
              </div>
            );
          })}
        </div>
        
        {/* 缩放控制 */}
        <div style={{
          position: 'absolute',
          right: '1rem',
          top: '50%',
          transform: 'translateY(-50%)',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.5rem',
          background: 'white',
          padding: '0.5rem',
          borderRadius: '12px',
          boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
        }}>
          <button
            onClick={() => setCanvasScale(Math.min(1.5, canvasScale + 0.1))}
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '10px',
              border: '1px solid #ddd',
              background: 'white',
              fontSize: '20px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
            }}
          >
            +
          </button>
          <div style={{
            textAlign: 'center',
            fontSize: '12px',
            color: '#666',
            fontWeight: 500
          }}>
            {Math.round(canvasScale * 100)}%
          </div>
          <button
            onClick={() => setCanvasScale(Math.max(0.5, canvasScale - 0.1))}
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '10px',
              border: '1px solid #ddd',
              background: 'white',
              fontSize: '20px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
            }}
          >
            −
          </button>
        </div>
      </div>
      
      {/* 底部工具栏 */}
      <div style={{
        background: 'white',
        borderTop: '1px solid #eee',
        flexShrink: 0,
        boxShadow: '0 -2px 10px rgba(0,0,0,0.05)'
      }}>
        {/* 一级分类 */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-around',
          padding: '0.5rem 0.25rem'
        }}>
          {elementCategories.slice(0, 6).map(category => (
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
                borderRadius: '12px',
                cursor: 'pointer',
                minWidth: '56px',
                transition: 'all 0.2s'
              }}
            >
              <span style={{ fontSize: '24px' }}>{CATEGORY_ICONS[category.id]}</span>
              <span style={{ fontSize: '11px', color: '#666', fontWeight: 500 }}>{CATEGORY_NAMES[category.id]}</span>
            </button>
          ))}
          <button
            onClick={() => setExpandedCategory(expandedCategory ? null : 'more')}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '0.25rem',
              padding: '0.5rem',
              background: expandedCategory === 'more' ? 'rgba(107, 144, 199, 0.1)' : 'transparent',
              border: 'none',
              borderRadius: '12px',
              cursor: 'pointer',
              minWidth: '56px'
            }}
          >
            <span style={{ fontSize: '24px' }}>📋</span>
            <span style={{ fontSize: '11px', color: '#666', fontWeight: 500 }}>更多</span>
          </button>
        </div>
        
        {/* 二级元素面板 */}
        {expandedCategory && (
          <div style={{
            background: '#f9f9f9',
            borderTop: '1px solid #eee',
            padding: '0.75rem',
            maxHeight: '160px',
            overflowY: 'auto'
          }}>
            <div style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '0.75rem'
            }}>
              {(expandedCategory === 'more' ? elementCategories.slice(6) : [elementCategories.find(c => c.id === expandedCategory)!])
                .filter(Boolean)
                .flatMap(category => 
                  elements
                    .filter(el => el.category === category.id)
                    .map(element => (
                      <button
                        key={element.id}
                        onClick={() => handleElementClick(element)}
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          gap: '0.25rem',
                          padding: '0.75rem',
                          background: 'white',
                          border: '2px solid #eee',
                          borderRadius: '12px',
                          cursor: 'pointer',
                          minWidth: '72px',
                          transition: 'all 0.2s',
                          boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.borderColor = 'var(--primary-color)';
                          e.currentTarget.style.transform = 'scale(1.05) translateY(-2px)';
                          e.currentTarget.style.boxShadow = '0 8px 20px rgba(107, 144, 199, 0.2)';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.borderColor = '#eee';
                          e.currentTarget.style.transform = 'scale(1) translateY(0)';
                          e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.06)';
                        }}
                      >
                        <span style={{ fontSize: '28px' }}>{element.icon}</span>
                        <span style={{ fontSize: '11px', color: '#666', maxWidth: '60px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontWeight: 500 }}>
                          {element.name}
                        </span>
                      </button>
                    ))
                )}
            </div>
          </div>
        )}
      </div>
      
      {/* 长按菜单 */}
      {showContextMenu && selectedElement && (
        <>
          <div
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 998
            }}
            onClick={() => setShowContextMenu(false)}
          />
          <div style={{
            position: 'fixed',
            left: contextMenuPos.x,
            top: contextMenuPos.y,
            transform: 'translate(-50%, -50%)',
            background: 'white',
            borderRadius: '50%',
            padding: '0.75rem',
            boxShadow: '0 8px 32px rgba(0,0,0,0.2)',
            zIndex: 999,
            display: 'flex',
            flexDirection: 'column',
            gap: '0.5rem'
          }}>
            <button
              onClick={() => handleRotate(-15)}
              style={{
                width: '48px',
                height: '48px',
                borderRadius: '50%',
                border: 'none',
                background: '#f0f0f0',
                cursor: 'pointer',
                fontSize: '20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
              }}
              title="逆时针旋转"
            >
              ↺
            </button>
            <button
              onClick={() => handleRotate(15)}
              style={{
                width: '48px',
                height: '48px',
                borderRadius: '50%',
                border: 'none',
                background: '#f0f0f0',
                cursor: 'pointer',
                fontSize: '20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
              }}
              title="顺时针旋转"
            >
              ↻
            </button>
            <button
              onClick={() => handleScale(0.15)}
              style={{
                width: '48px',
                height: '48px',
                borderRadius: '50%',
                border: 'none',
                background: '#f0f0f0',
                cursor: 'pointer',
                fontSize: '20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
              }}
              title="放大"
            >
              🔍+
            </button>
            <button
              onClick={() => handleScale(-0.15)}
              style={{
                width: '48px',
                height: '48px',
                borderRadius: '50%',
                border: 'none',
                background: '#f0f0f0',
                cursor: 'pointer',
                fontSize: '20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
              }}
              title="缩小"
            >
              🔍−
            </button>
            <button
              onClick={handleBringToFront}
              style={{
                width: '48px',
                height: '48px',
                borderRadius: '50%',
                border: 'none',
                background: '#e3f2fd',
                cursor: 'pointer',
                fontSize: '20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
              }}
              title="置于顶层"
            >
              ⬆️
            </button>
            <button
              onClick={handleDeleteElement}
              style={{
                width: '48px',
                height: '48px',
                borderRadius: '50%',
                border: 'none',
                background: '#ffebee',
                cursor: 'pointer',
                fontSize: '20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
              }}
              title="删除"
            >
              🗑️
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default SandboxPage;