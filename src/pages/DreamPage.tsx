import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { analyzeDream, addDreamPaintingToRoom } from '../ai/DreamAnalysisService';
import { SandboxSession, addSandboxSession, generateId } from '../sandbox/types';

const DreamPage: React.FC = () => {
  const navigate = useNavigate();
  const [dreamContent, setDreamContent] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!dreamContent.trim()) {
      setError('请输入梦境内容');
      return;
    }

    setIsAnalyzing(true);
    setError('');

    try {
      const result = await analyzeDream({ dreamContent });
      setAnalysisResult(result);
      
      // 添加梦境挂画到房间
      await addDreamPaintingToRoom(result);
    } catch (err) {
      setError('分析梦境时出错，请稍后再试');
      console.error('Error analyzing dream:', err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSave = async () => {
    if (!dreamContent.trim() || !analysisResult) {
      setError('请先分析梦境');
      return;
    }

    try {
      // 保存梦境分析结果到故事中
      const dreamSession: SandboxSession = {
        id: generateId(),
        type: 'dream',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        dreamContent: dreamContent,
        notes: `梦境分析：${analysisResult.interpretation}\n\n提取的颜色：${analysisResult.colors.join(', ')}\n提取的形状：${analysisResult.shapes.join(', ')}`,
        actions: [],
        elements: []
      };
      
      addSandboxSession(dreamSession);
      
      // 显示保存成功消息
      alert('梦境已保存到故事中！');
    } catch (err) {
      setError('保存梦境时出错，请稍后再试');
      console.error('Error saving dream:', err);
    }
  };

  return (
    <div style={{ padding: '1rem' }}>
      <h2 style={{ marginBottom: '2rem', fontSize: '20px', textAlign: 'center' }}>梦境记录</h2>

      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: '1.5rem' }}>
          <h3 style={{ marginBottom: '1rem', fontSize: '16px' }}>分享你的梦境</h3>
          <textarea
            value={dreamContent}
            onChange={(e) => setDreamContent(e.target.value)}
            placeholder="请详细描述你的梦境..."
            rows={8}
            style={{
              width: '100%',
              padding: '1rem',
              border: '2px solid var(--border-color)',
              borderRadius: '20px',
              fontSize: '16px',
              resize: 'vertical',
              background: 'var(--card-color)',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.04)'
            }}
          />
          {error && (
            <div style={{ color: 'var(--danger-color)', fontSize: '14px', marginTop: '0.5rem' }}>
              {error}
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={isAnalyzing}
          style={{
            width: '100%',
            padding: '1rem',
            background: 'var(--primary-color)',
            color: 'white',
            border: 'none',
            borderRadius: '20px',
            fontSize: '16px',
            fontWeight: 600,
            cursor: isAnalyzing ? 'not-allowed' : 'pointer',
            opacity: isAnalyzing ? 0.7 : 1,
            transition: 'all 0.3s ease'
          }}
        >
          {isAnalyzing ? '分析中...' : '分析梦境'}
        </button>
      </form>

      {analysisResult && (
        <div style={{
          marginTop: '2rem',
          padding: '1.5rem',
          background: 'var(--card-color)',
          borderRadius: '24px',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)'
        }}>
          <h3 style={{ marginBottom: '1rem', fontSize: '18px' }}>梦境分析</h3>
          
          <div style={{ marginBottom: '1.5rem' }}>
            <h4 style={{ marginBottom: '0.5rem', fontSize: '14px', color: 'var(--text-secondary)' }}>提取的元素</h4>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.5rem' }}>
              {analysisResult.colors.map((color: string, index: number) => (
                <span
                  key={index}
                  style={{
                    padding: '0.3rem 0.8rem',
                    background: 'rgba(142, 124, 195, 0.1)',
                    borderRadius: '16px',
                    fontSize: '13px',
                    color: 'var(--primary-color)'
                  }}
                >
                  {color}
                </span>
              ))}
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              {analysisResult.shapes.map((shape: string, index: number) => (
                <span
                  key={index}
                  style={{
                    padding: '0.3rem 0.8rem',
                    background: 'rgba(135, 206, 235, 0.1)',
                    borderRadius: '16px',
                    fontSize: '13px',
                    color: 'var(--accent-blue)'
                  }}
                >
                  {shape}
                </span>
              ))}
            </div>
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <h4 style={{ marginBottom: '0.5rem', fontSize: '14px', color: 'var(--text-secondary)' }}>分析结果</h4>
            <p style={{ fontSize: '14px', lineHeight: '1.6' }}>
              {analysisResult.interpretation}
            </p>
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <h4 style={{ marginBottom: '0.5rem', fontSize: '14px', color: 'var(--text-secondary)' }}>梦境挂画</h4>
            <div style={{
              background: 'linear-gradient(135deg, #f5f1e6 0%, #e8dcc8 100%)',
              borderRadius: '16px',
              padding: '1.5rem',
              textAlign: 'center'
            }}>
              {analysisResult.paintingImage ? (
                <div style={{ marginBottom: '1rem' }}>
                  <img 
                    src={analysisResult.paintingImage} 
                    alt={analysisResult.paintingTitle} 
                    style={{
                      maxWidth: '100%',
                      maxHeight: '200px',
                      borderRadius: '8px',
                      objectFit: 'cover'
                    }}
                  />
                </div>
              ) : (
                <div style={{ fontSize: '48px', marginBottom: '1rem' }}>🖼️</div>
              )}
              <h5 style={{ marginBottom: '0.5rem', fontSize: '16px', fontWeight: 600 }}>
                {analysisResult.paintingTitle}
              </h5>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                {analysisResult.paintingDescription}
              </p>
            </div>
          </div>

          <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
              这幅画已经添加到你的小屋中，成为你梦境的永恒纪念。
            </p>
            <button
              onClick={handleSave}
              style={{
                padding: '0.75rem 1.5rem',
                background: 'var(--primary-color)',
                color: 'white',
                border: 'none',
                borderRadius: '20px',
                fontSize: '14px',
                fontWeight: 500,
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                boxShadow: '0 4px 12px rgba(142, 124, 195, 0.3)'
              }}
            >
              保存到故事
            </button>
            <button
              onClick={() => navigate('/cabin')}
              style={{
                padding: '0.75rem 1.5rem',
                background: 'transparent',
                color: 'var(--primary-color)',
                border: '2px solid var(--primary-color)',
                borderRadius: '20px',
                fontSize: '14px',
                fontWeight: 500,
                cursor: 'pointer',
                transition: 'all 0.3s ease'
              }}
            >
              查看我的小屋
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default DreamPage;
