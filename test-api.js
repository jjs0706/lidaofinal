// 测试 Minimax API 连接 - 使用官方 Minimax API 格式
const MINIMAX_CONFIG = {
  API_KEY: 'sk-cp-itCW2gvWESxSkP-ALq0d-FQfSvnrf0MSlg2B2JGe6gm7aJQ2Gu081X3b-DdCU5PxUYcdIQDBDzOI7_NvVPKGImAjyBZ9npN3mIcRc2EURK42Q_COq6eV4TI',
  MODEL: 'MiniMax-M2.7',
  BASE_URL: 'https://api.minimax.chat/v1/chat/completions'
};

async function testMinimaxAPI() {
  console.log('测试 Minimax API 连接...');
  
  try {
    const request = {
      model: MINIMAX_CONFIG.MODEL,
      messages: [
        {
          role: 'user',
          content: 'Hello, how are you?'
        }
      ],
      max_tokens: 100,
      temperature: 0.7
    };

    console.log('API URL:', MINIMAX_CONFIG.BASE_URL);
    console.log('Model:', MINIMAX_CONFIG.MODEL);
    console.log('API Key length:', MINIMAX_CONFIG.API_KEY.length);

    const response = await fetch(MINIMAX_CONFIG.BASE_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${MINIMAX_CONFIG.API_KEY}`
      },
      body: JSON.stringify(request)
    });

    console.log('Response status:', response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('API Error:', errorText);
      return;
    }

    const data = await response.json();
    console.log('Response data:', JSON.stringify(data, null, 2));

    if (data.choices && data.choices.length > 0) {
      console.log('API 调用成功!');
      console.log('回复:', data.choices[0].message?.content);
    } else {
      console.error('未知响应格式:', data);
    }
  } catch (error) {
    console.error('Minimax API 调用失败:', error);
  }
}

testMinimaxAPI();