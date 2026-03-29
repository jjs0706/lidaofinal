// 沙盘分析服务，基于叙事疗法生成引导问题
import { callMinimaxAPI } from './MinimaxService';

interface SandboxAnalysisRequest {
  elements: {
    category: string;
    name: string;
  }[];
}

interface SandboxAnalysisResponse {
  questions: string[];
  interpretation: string;
}

// 使用 Minimax API 进行沙盘分析
export const analyzeSandbox = async (request: SandboxAnalysisRequest): Promise<SandboxAnalysisResponse> => {
  try {
    console.log('开始沙盘分析...');
    console.log('元素数量:', request.elements.length);
    
    // 构建元素描述
    const elementDescription = request.elements.map(el => `${el.name}（${el.category}）`).join('、');
    console.log('元素描述:', elementDescription);
    
    // 构建系统提示
    const systemPrompt = `你是一位温和的心理医生，擅长使用叙事疗法。请基于用户的沙盘元素，生成一个分析解释和三个引导用户思考的问题。分析要专业且温和，问题要开放且有深度，帮助用户探索自己的内心世界。`;
    
    // 构建用户提示
    const userPrompt = `用户的沙盘中包含以下元素：${elementDescription}。请：
1. 生成一个简洁的分析解释，说明这些元素可能反映的内心状态
2. 生成三个引导用户思考的问题，帮助用户进一步探索
3. 请将分析和问题分开，使用明确的格式
4. 请直接返回内容，不要使用任何Markdown格式（如#、**等）。`;
    
    // 调用 Minimax API
    console.log('调用 Minimax API...');
    const response = await callMinimaxAPI(userPrompt, systemPrompt);
    console.log('API 响应:', response);
    
    // 解析 API 响应
    const lines = response.split('\n').filter(line => line.trim());
    console.log('解析后的行数:', lines.length);
    
    // 提取解释和问题
    let interpretation = '';
    const questions: string[] = [];
    
    let inQuestions = false;
    let currentSection = '';
    
    // 改进的解析逻辑，处理不同格式的响应
    for (const line of lines) {
      console.log('处理行:', line);
      
      // 检查是否是分析/解释部分
      if (line.includes('分析') || line.includes('解释') || line.includes('反映') || line.includes('内心')) {
        currentSection = 'interpretation';
        if (!interpretation) {
          interpretation = line.replace(/^(分析|解释)[：:]/, '').trim();
          console.log('找到解释:', interpretation);
        } else {
          interpretation += ' ' + line.trim();
        }
      }
      // 检查是否是问题部分
      else if (line.includes('问题') || line.includes('思考') || line.includes('1.')) {
        currentSection = 'questions';
        inQuestions = true;
        console.log('开始处理问题部分');
        // 如果行本身是问题，直接添加
        if (line.match(/^\d+\./)) {
          const question = line.replace(/^\d+\.\s*/, '').trim();
          questions.push(question);
          console.log('找到问题:', question);
        }
      }
      // 继续处理当前部分
      else if (currentSection === 'interpretation') {
        interpretation += ' ' + line.trim();
      }
      else if (currentSection === 'questions' && inQuestions) {
        if (line.match(/^\d+\./)) {
          const question = line.replace(/^\d+\.\s*/, '').trim();
          questions.push(question);
          console.log('找到问题:', question);
        } else if (questions.length < 3) {
          // 尝试将非编号行作为问题
          const trimmedLine = line.trim();
          if (trimmedLine && trimmedLine.endsWith('?')) {
            questions.push(trimmedLine);
            console.log('找到问题（非编号）:', trimmedLine);
          }
        }
      }
    }
    
    // 如果解析失败，使用默认内容
    if (!interpretation) {
      console.log('未找到解释，使用默认内容');
      interpretation = '从你的沙盘布局中，我注意到这些元素共同构成了一个独特的故事，反映了你内心的某些想法和感受。';
    }
    
    if (questions.length < 3) {
      console.log('问题数量不足，使用默认问题');
      // 添加更多默认问题，确保有足够的问题
      const defaultQuestions = [
        '在这个沙盘中，你最关注的是哪个元素？为什么它对你来说特别重要？',
        '如果你要为这个沙盘故事取一个标题，你会怎么命名它？',
        '在这个沙盘中，你觉得哪个元素最能代表你当前的状态或感受？',
        '这些元素之间有什么联系或故事吗？',
        '如果这个沙盘是一个故事的开始，接下来会发生什么？',
        '你觉得这个沙盘中缺少什么元素吗？为什么？'
      ];
      
      // 随机选择不同的默认问题
      const shuffledQuestions = defaultQuestions.sort(() => 0.5 - Math.random());
      for (let i = 0; i < 3 - questions.length; i++) {
        if (shuffledQuestions[i]) {
          questions.push(shuffledQuestions[i]);
        }
      }
    }
    
    console.log('最终解释:', interpretation);
    console.log('最终问题:', questions);
    
    return {
      questions: questions.slice(0, 3),
      interpretation
    };
  } catch (error) {
    console.error('沙盘分析出错:', error);
    // 出错时返回默认内容
    return {
      questions: [
        '在这个沙盘中，你最关注的是哪个元素？为什么它对你来说特别重要？',
        '如果你要为这个沙盘故事取一个标题，你会怎么命名它？',
        '在这个沙盘中，你觉得哪个元素最能代表你当前的状态或感受？'
      ],
      interpretation: '从你的沙盘布局中，我注意到这些元素共同构成了一个独特的故事，反映了你内心的某些想法和感受。'
    };
  }
};

// 示例调用
/*
const exampleRequest: SandboxAnalysisRequest = {
  elements: [
    { category: 'animal', name: '狗' },
    { category: 'plant', name: '树' },
    { category: 'wall', name: '围墙' }
  ]
};

analyzeSandbox(exampleRequest).then(response => {
  console.log('引导问题:', response.questions);
  console.log('解释:', response.interpretation);
});
*/
