import React, { useState, useEffect } from 'react';
import { addShells } from '../cabin/types';

interface AIResponse {
  text: string;
  type: 'question' | 'statement' | 'reward';
  reward?: {
    type: 'shell' | 'furniture';
    amount?: number;
    furnitureId?: string;
  };
}

interface AIChatMessage {
  id: string;
  text: string;
  sender: 'user' | 'ai';
  timestamp: string;
  isReward?: boolean;
  rewardData?: {
    type: 'shell' | 'furniture';
    amount?: number;
    furnitureId?: string;
    name?: string;
  };
}

const AIInteraction: React.FC = () => {
  const [messages, setMessages] = useState<AIChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [sessionId, setSessionId] = useState<string>(Date.now().toString(36));

  const generateResponse = (userInput: string, emotion: number): AIResponse => {
    // 情绪识别和外化
    if (userInput.includes('挫败') || userInput.includes('失败') || userInput.includes('做不好')) {
      return {
        text: '听起来‘挫败怪兽’今天又来敲门了。如果这个怪兽有颜色和形状，它现在长什么样？它是在试图保护你免受某种压力吗？',
        type: 'question'
      };
    }

    if (userInput.includes('不想社交') || userInput.includes('社交焦虑')) {
      return {
        text: '感觉到你现在想把自己关在‘离岛’的小屋里。这没关系，我们需要休息。如果你的好朋友现在有这种感觉，你会对他说什么？',
        type: 'question'
      };
    }

    if (userInput.includes('焦虑') || userInput.includes('紧张')) {
      return {
        text: '‘焦虑小虫子’又在你心里爬了吗？它现在是什么颜色的？它在告诉你什么？',
        type: 'question'
      };
    }

    // 情绪重构识别
    if (userInput.includes('安慰') || userInput.includes('理解') || userInput.includes('温柔')) {
      return {
        text: '你为自己点亮了一盏灯。',
        type: 'reward',
        reward: {
          type: 'shell',
          amount: 5
        }
      };
    }

    if (userInput.includes('面对') || userInput.includes('挑战') || userInput.includes('克服')) {
      return {
        text: '你正在勇敢地面对这一切，这很不容易。',
        type: 'reward',
        reward: {
          type: 'shell',
          amount: 3
        }
      };
    }

    // 默认响应
    return {
      text: '谢谢你的分享。我在这里倾听你。你想多告诉我一些吗？',
      type: 'statement'
    };
  };

  const handleSend = () => {
    if (!input.trim()) return;

    const userMessage: AIChatMessage = {
      id: Date.now().toString(36) + Math.random().toString(36).substr(2),
      text: input,
      sender: 'user',
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsThinking(true);

    // 模拟AI思考时间
    setTimeout(() => {
      const response = generateResponse(input, 5);
      const aiMessage: AIChatMessage = {
        id: Date.now().toString(36) + Math.random().toString(36).substr(2),
        text: response.text,
        sender: 'ai',
        timestamp: new Date().toISOString(),
        isReward: response.type === 'reward',
        rewardData: response.reward
      };

      setMessages(prev => [...prev, aiMessage]);
      setIsThinking(false);

      // 处理奖励
      if (response.type === 'reward' && response.reward) {
        if (response.reward.type === 'shell' && response.reward.amount) {
          addShells(response.reward.amount, 'gift', 'AI互动奖励');
        }
      }
    }, 1000);
  };

  return (
    <div style={{
      background: 'white',
      borderRadius: '12px',
      padding: '1rem',
      margin: '1rem 0',
      boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
    }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        marginBottom: '1rem',
        gap: '0.5rem'
      }}>
        <div style={{
          width: '32px',
          height: '32px',
          borderRadius: '50%',
          background: 'var(--primary-color)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'white',
          fontSize: '16px'
        }}>
          🏮
        </div>
        <h3 style={{ margin: 0, fontSize: '16px' }}>灯塔守护者</h3>
      </div>

      <div style={{
        maxHeight: '300px',
        overflowY: 'auto',
        marginBottom: '1rem',
        padding: '0.5rem',
        background: '#f9f9f9',
        borderRadius: '8px'
      }}>
        {messages.map(message => (
          <div 
            key={message.id} 
            style={{
              display: 'flex',
              marginBottom: '0.75rem',
              flexDirection: message.sender === 'user' ? 'row-reverse' : 'row',
              gap: '0.5rem'
            }}
          >
            <div style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              background: message.sender === 'user' ? '#e3f2fd' : 'var(--primary-color)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: message.sender === 'user' ? 'var(--primary-color)' : 'white',
              fontSize: '14px',
              flexShrink: 0
            }}>
              {message.sender === 'user' ? '👤' : '🏮'}
            </div>
            <div style={{
              maxWidth: '70%',
              padding: '0.75rem',
              borderRadius: '12px',
              background: message.sender === 'user' ? '#e3f2fd' : 'white',
              border: message.sender === 'ai' ? '1px solid #eee' : 'none',
              position: 'relative'
            }}>
              <p style={{ margin: 0, fontSize: '14px' }}>{message.text}</p>
              {message.isReward && message.rewardData && (
                <div style={{
                  marginTop: '0.5rem',
                  padding: '0.5rem',
                  background: '#fff3cd',
                  borderRadius: '6px',
                  fontSize: '12px',
                  color: '#856404'
                }}>
                  {message.rewardData.type === 'shell' && message.rewardData.amount && (
                    <span>获得 {message.rewardData.amount} 贝壳</span>
                  )}
                  {message.rewardData.type === 'furniture' && message.rewardData.name && (
                    <span>获得 {message.rewardData.name}</span>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}
        {isThinking && (
          <div style={{
            display: 'flex',
            marginBottom: '0.75rem',
            gap: '0.5rem'
          }}>
            <div style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              background: 'var(--primary-color)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              fontSize: '14px',
              flexShrink: 0
            }}>
              🏮
            </div>
            <div style={{
              padding: '0.75rem',
              borderRadius: '12px',
              background: 'white',
              border: '1px solid #eee'
            }}>
              <div style={{ display: 'flex', gap: '0.25rem' }}>
                <div style={{
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  background: 'var(--primary-color)',
                  animation: 'pulse 1.5s infinite'
                }} />
                <div style={{
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  background: 'var(--primary-color)',
                  animation: 'pulse 1.5s infinite 0.2s'
                }} />
                <div style={{
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  background: 'var(--primary-color)',
                  animation: 'pulse 1.5s infinite 0.4s'
                }} />
              </div>
            </div>
          </div>
        )}
      </div>

      <div style={{
        display: 'flex',
        gap: '0.5rem'
      }}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSend()}
          placeholder="和灯塔守护者聊聊..."
          style={{
            flex: 1,
            padding: '0.75rem',
            borderRadius: '20px',
            border: '1px solid #ddd',
            fontSize: '14px'
          }}
        />
        <button
          onClick={handleSend}
          style={{
            width: '40px',
            height: '40px',
            borderRadius: '50%',
            background: 'var(--primary-color)',
            color: 'white',
            border: 'none',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          📤
        </button>
      </div>
    </div>
  );
};

export default AIInteraction;