// 背景图片服务，根据用户心情变化背景图片

// 背景图片配置
const BACKGROUND_IMAGES = {
  happy: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=bright%20blue%20sky%20with%20soft%20yellow%20clouds%20peaceful%20scenery&image_size=landscape_16_9',
  calm: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=soft%20pastel%20gradient%20background%20peaceful%20serene&image_size=landscape_16_9',
  neutral: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=warm%20yellow%20and%20green%20gradient%20background%20natural&image_size=landscape_16_9',
  anxious: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=light%20blue%20and%20green%20gradient%20background%20calming&image_size=landscape_16_9',
  sad: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=soft%20pink%20and%20yellow%20gradient%20background%20gentle&image_size=landscape_16_9'
};

// 根据心情获取背景图片
export const getBackgroundImageByMood = (mood: number): string => {
  if (mood >= 8) {
    return BACKGROUND_IMAGES.happy;
  } else if (mood >= 6) {
    return BACKGROUND_IMAGES.calm;
  } else if (mood >= 4) {
    return BACKGROUND_IMAGES.neutral;
  } else if (mood >= 2) {
    return BACKGROUND_IMAGES.anxious;
  } else {
    return BACKGROUND_IMAGES.sad;
  }
};

// 设置背景图片到指定元素
export const setBackgroundImage = (element: HTMLElement, mood: number): void => {
  const imageUrl = getBackgroundImageByMood(mood);
  element.style.backgroundImage = `url(${imageUrl})`;
  element.style.backgroundSize = 'cover';
  element.style.backgroundPosition = 'center';
  element.style.backgroundRepeat = 'no-repeat';
};

// 保存当前心情背景设置
export const saveMoodBackground = (mood: number): void => {
  localStorage.setItem('lidao_current_mood', mood.toString());
  localStorage.setItem('lidao_current_background', getBackgroundImageByMood(mood));
};

// 获取保存的背景设置
export const getSavedBackground = (): string => {
  const savedBackground = localStorage.getItem('lidao_current_background');
  return savedBackground || BACKGROUND_IMAGES.neutral;
};

// 获取保存的心情
export const getSavedMood = (): number => {
  const savedMood = localStorage.getItem('lidao_current_mood');
  return savedMood ? parseInt(savedMood) : 5;
};
