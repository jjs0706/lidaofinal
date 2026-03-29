// Minimax API 服务 - 使用官方接口
import { MINIMAX_CONFIG, ERROR_MESSAGES } from './config';

interface MinimaxMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

interface MinimaxRequest {
  model: string;
  messages: MinimaxMessage[];
  max_tokens?: number;
  temperature?: number;
}

interface MinimaxChoice {
  message: {
    role: string;
    content: string;
    name?: string;
    audio_content?: string;
  };
  finish_reason: string;
  index: number;
}

interface MinimaxResponse {
  id: string;
  choices: MinimaxChoice[];
  created: number;
  model: string;
  object: string;
  usage: {
    total_tokens: number;
    prompt_tokens: number;
    completion_tokens: number;
    completion_tokens_details?: {
      reasoning_tokens: number;
    };
  };
  base_resp: {
    status_code: number;
    status_msg: string;
  };
}

export const callMinimaxAPI = async (prompt: string, systemPrompt: string = ''): Promise<string> => {
  try {
    console.log('调用 Minimax API...');
    console.log('API URL:', MINIMAX_CONFIG.BASE_URL);
    console.log('Model:', MINIMAX_CONFIG.MODEL);
    console.log('API Key length:', MINIMAX_CONFIG.API_KEY.length);
    console.log('API Key first 10 chars:', MINIMAX_CONFIG.API_KEY.substring(0, 10));
    
    const messages: MinimaxMessage[] = [];
    
    if (systemPrompt) {
      messages.push({ role: 'system', content: systemPrompt });
    }
    
    messages.push({ role: 'user', content: prompt });
    
    const request: MinimaxRequest = {
      model: MINIMAX_CONFIG.MODEL,
      messages: messages,
      max_tokens: 1000,
      temperature: 0.7
    };

    console.log('Request body:', JSON.stringify(request, null, 2));
    
    const authHeader = `Bearer ${MINIMAX_CONFIG.API_KEY}`;
    console.log('Authorization header:', authHeader.substring(0, 20) + '...');

    const response = await fetch(MINIMAX_CONFIG.BASE_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': authHeader
      },
      body: JSON.stringify(request)
    });

    console.log('Response status:', response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('API Error:', errorText);
      throw new Error(`API 请求失败: ${response.status} - ${errorText}`);
    }

    const data: MinimaxResponse = await response.json();
    console.log('Response data:', JSON.stringify(data, null, 2));
    
    // 检查是否是错误响应
    if (data.base_resp && data.base_resp.status_code !== 0) {
      console.error('API Error Response:', data.base_resp);
      throw new Error(`API 错误: ${data.base_resp.status_msg || '未知错误'}`);
    }
    
    // 处理响应
    if (data.choices && data.choices.length > 0) {
      console.log('Found Minimax format response');
      const content = data.choices[0].message?.content || '未收到有效回复';
      // 移除思考过程标签
      return content.replace(/<think>[\s\S]*?<\/think>/g, '').trim() || '未收到有效回复';
    }
    
    console.error('Unknown response format:', data);
    throw new Error(ERROR_MESSAGES.EMPTY_RESPONSE);
  } catch (error) {
    console.error('Minimax API 调用失败:', error);
    throw error;
  }
};
