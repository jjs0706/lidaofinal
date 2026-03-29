// 梦境分析服务，提取梦境中的色彩和形状，转化为房间里的挂画
import { callMinimaxAPI } from './MinimaxService';

interface DreamAnalysisRequest {
  dreamContent: string;
}

interface DreamAnalysisResponse {
  colors: string[];
  shapes: string[];
  interpretation: string;
  paintingTitle: string;
  paintingDescription: string;
  paintingImage?: string; // 生成的图片URL
}

// 颜色提取函数
const extractColors = (dreamContent: string): string[] => {
  const colorKeywords = [
    '红色', '蓝色', '绿色', '黄色', '紫色', '橙色', '粉色', '黑色', '白色', '灰色',
    'red', 'blue', 'green', 'yellow', 'purple', 'orange', 'pink', 'black', 'white', 'gray'
  ];
  
  const colors: string[] = [];
  colorKeywords.forEach(color => {
    if (dreamContent.toLowerCase().includes(color.toLowerCase())) {
      colors.push(color);
    }
  });
  
  // 如果没有提取到颜色，返回默认颜色
  if (colors.length === 0) {
    return ['蓝色', '紫色', '粉色'];
  }
  
  return colors.slice(0, 3);
};

// 形状提取函数
const extractShapes = (dreamContent: string): string[] => {
  const shapeKeywords = [
    '圆形', '方形', '三角形', '曲线', '直线', '波浪', '螺旋', '星形', '心形', '环形',
    'circle', 'square', 'triangle', 'curve', 'line', 'wave', 'spiral', 'star', 'heart', 'ring'
  ];
  
  const shapes: string[] = [];
  shapeKeywords.forEach(shape => {
    if (dreamContent.toLowerCase().includes(shape.toLowerCase())) {
      shapes.push(shape);
    }
  });
  
  // 如果没有提取到形状，返回默认形状
  if (shapes.length === 0) {
    return ['圆形', '曲线', '波浪'];
  }
  
  return shapes.slice(0, 3);
};

// 生成梦境图片提示词
const generateImagePrompt = (dreamContent: string, colors: string[], shapes: string[]): string => {
  return `基于梦境内容生成一幅艺术画：${dreamContent}。使用以下色彩：${colors.join('、')}，包含以下形状：${shapes.join('、')}。风格要梦幻、抽象，体现潜意识的情感和想象。`;
};

// 使用 Minimax API 生成梦境图片
const generateDreamImage = async (prompt: string): Promise<string> => {
  try {
    console.log('开始生成梦境图片...');
    console.log('图片提示词:', prompt);
    
    // 构建系统提示
    const systemPrompt = `你是一位专业的艺术指导，擅长根据文字描述生成详细的图像提示词。请将用户的描述转化为适合AI图像生成的详细提示词，包含色彩、构图、风格等要素。`;
    
    // 构建用户提示
    const userPrompt = `请将以下梦境描述转化为详细的AI图像生成提示词：${prompt}。提示词要具体、详细，适合用于生成高质量的艺术图像。`;
    
    // 调用 Minimax API
    const response = await callMinimaxAPI(userPrompt, systemPrompt);
    console.log('图像提示词生成响应:', response);
    
    // 使用生成的提示词调用图像生成API（这里使用模拟的图像URL）
    // 实际项目中，这里应该调用真实的图像生成API
    const imageUrl = `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=${encodeURIComponent(response)}&image_size=landscape_16_9`;
    console.log('生成的图片URL:', imageUrl);
    
    return imageUrl;
  } catch (error) {
    console.error('生成梦境图片出错:', error);
    // 出错时返回默认图片
    return `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=dream%20landscape%20with%20abstract%20shapes%20and%20colors&image_size=landscape_16_9`;
  }
};

// 使用 Minimax API 进行梦境分析
export const analyzeDream = async (request: DreamAnalysisRequest): Promise<DreamAnalysisResponse> => {
  try {
    console.log('开始梦境分析...');
    console.log('梦境内容:', request.dreamContent);
    
    // 提取色彩和形状
    const colors = extractColors(request.dreamContent);
    const shapes = extractShapes(request.dreamContent);
    console.log('提取的颜色:', colors);
    console.log('提取的形状:', shapes);
    
    // 构建系统提示
    const systemPrompt = `你是一位温和的心理医生，擅长梦境分析。请基于用户的梦境内容，生成一个详细的分析解释，以及一个适合作为挂画的标题和描述。分析要专业且温和，帮助用户探索自己的内心世界。`;
    
    // 构建用户提示
    const userPrompt = `用户的梦境内容：${request.dreamContent}。
已提取的颜色：${colors.join('、')}
已提取的形状：${shapes.join('、')}

请：
1. 生成一个详细的梦境分析解释，说明这些元素可能反映的内心状态和潜意识
2. 生成一个适合作为挂画的标题
3. 生成一个挂画的描述，融合提取的颜色和形状

请直接返回内容，不要使用任何Markdown格式（如#、**等）。`;
    
    // 调用 Minimax API
    console.log('调用 Minimax API...');
    const response = await callMinimaxAPI(userPrompt, systemPrompt);
    console.log('API 响应:', response);
    
    // 解析 API 响应
    const lines = response.split('\n').filter(line => line.trim());
    console.log('解析后的行数:', lines.length);
    
    // 提取解释、标题和描述
    let interpretation = '';
    let paintingTitle = '';
    let paintingDescription = '';
    
    let currentSection = '';
    
    for (const line of lines) {
      console.log('处理行:', line);
      
      // 检查是否是分析部分
      if (line.includes('分析') || line.includes('解释') || line.includes('反映') || line.includes('潜意识') || !currentSection) {
        currentSection = 'interpretation';
        interpretation += ' ' + line.trim();
      }
      // 检查是否是标题部分
      else if (line.includes('标题') || line.includes('挂画标题')) {
        currentSection = 'title';
        paintingTitle = line.replace(/^(标题|挂画标题)[：:]/, '').trim();
      }
      // 检查是否是描述部分
      else if (line.includes('描述') || line.includes('挂画描述')) {
        currentSection = 'description';
        paintingDescription = line.replace(/^(描述|挂画描述)[：:]/, '').trim();
      }
      // 继续处理当前部分
      else if (currentSection === 'interpretation') {
        interpretation += ' ' + line.trim();
      } else if (currentSection === 'title') {
        paintingTitle += ' ' + line.trim();
      } else if (currentSection === 'description') {
        paintingDescription += ' ' + line.trim();
      }
    }
    
    // 如果解析失败，使用默认内容
    if (!interpretation) {
      console.log('未找到解释，使用默认内容');
      interpretation = '你的梦境中包含了丰富的元素，这些元素共同构成了一个独特的内心世界，反映了你潜意识中的某些情感和想法。';
    }
    
    if (!paintingTitle) {
      console.log('未找到标题，使用默认标题');
      paintingTitle = '梦境印象';
    }
    
    if (!paintingDescription) {
      console.log('未找到描述，使用默认描述');
      paintingDescription = `这幅画灵感来源于你的梦境，融合了${colors.join('、')}的色彩和${shapes.join('、')}的形状，象征着你内心深处的情感和想象。`;
    }
    
    // 清理内容，确保没有Markdown格式
    interpretation = interpretation.replace(/[#*]/g, '').trim();
    paintingTitle = paintingTitle.replace(/[#*]/g, '').trim();
    paintingDescription = paintingDescription.replace(/[#*]/g, '').trim();
    
    // 生成梦境图片
    const imagePrompt = generateImagePrompt(request.dreamContent, colors, shapes);
    const paintingImage = await generateDreamImage(imagePrompt);
    
    console.log('最终解释:', interpretation);
    console.log('最终标题:', paintingTitle);
    console.log('最终描述:', paintingDescription);
    console.log('最终图片:', paintingImage);
    
    return {
      colors,
      shapes,
      interpretation,
      paintingTitle,
      paintingDescription,
      paintingImage
    };
  } catch (error) {
    console.error('梦境分析出错:', error);
    
    // 出错时返回默认内容
    const colors = extractColors(request.dreamContent);
    const shapes = extractShapes(request.dreamContent);
    
    return {
      colors,
      shapes,
      interpretation: '你的梦境中包含了丰富的元素，这些元素共同构成了一个独特的内心世界，反映了你潜意识中的某些情感和想法。',
      paintingTitle: '梦境印象',
      paintingDescription: `这幅画灵感来源于你的梦境，融合了${colors.join('、')}的色彩和${shapes.join('、')}的形状，象征着你内心深处的情感和想象。`,
      paintingImage: `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=dream%20landscape%20with%20abstract%20shapes%20and%20colors&image_size=landscape_16_9`
    };
  }
};

// 添加梦境挂画到房间
export const addDreamPaintingToRoom = async (analysis: DreamAnalysisResponse): Promise<void> => {
  const { getRoomState, saveRoomState } = await import('../cabin/types');
  const room = getRoomState();
  
  // 创建挂画家具
  const paintingFurniture = {
    id: Date.now().toString(36) + Math.random().toString(36).substr(2),
    furnitureId: `dream_painting_${Date.now()}`,
    x: 100 + Math.random() * 300,
    y: 50 + Math.random() * 150,
    rotation: 0,
    scale: 1,
    zIndex: room.furniture.length
  };
  
  // 添加到房间
  room.furniture.push(paintingFurniture);
  room.lastUpdated = new Date().toISOString();
  saveRoomState(room);
  
  // 这里可以添加更多逻辑，比如保存挂画的详细信息到本地存储
  const dreamPaintings = JSON.parse(localStorage.getItem('lidao_dream_paintings') || '[]');
  dreamPaintings.push({
    id: paintingFurniture.id,
    ...analysis,
    createdAt: new Date().toISOString()
  });
  localStorage.setItem('lidao_dream_paintings', JSON.stringify(dreamPaintings));
};

// 示例调用
/*
const exampleRequest: DreamAnalysisRequest = {
  dreamContent: '我梦见自己在一个蓝色的森林里，周围有很多圆形的发光物体，还有波浪形的河流。'
};

analyzeDream(exampleRequest).then(response => {
  console.log('提取的颜色:', response.colors);
  console.log('提取的形状:', response.shapes);
  console.log('解释:', response.interpretation);
  console.log('挂画标题:', response.paintingTitle);
  console.log('挂画描述:', response.paintingDescription);
  
  // 添加到房间
  addDreamPaintingToRoom(response);
});
*/
