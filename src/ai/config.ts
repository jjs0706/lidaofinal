// AI 服务配置

// Minimax API 配置 - 使用官方接口
export const MINIMAX_CONFIG = {
  API_KEY: 'sk-cp-itCW2gvWESxSkP-ALq0d-FQfSvnrf0MSlg2B2JGe6gm7aJQ2Gu081X3b-DdCU5PxUYcdIQDBDzOI7_NvVPKGImAjyBZ9npN3mIcRc2EURK42Q_COq6eV4TI', // Minimax API 密钥
  MODEL: 'MiniMax-M2.7', // 使用的模型
  BASE_URL: 'https://api.minimax.chat/v1/chat/completions' // 官方 API 端点
};

// 错误消息
export const ERROR_MESSAGES = {
  API_ERROR: '分析时出错，请稍后再试',
  NETWORK_ERROR: '网络连接失败，请检查网络设置',
  EMPTY_RESPONSE: '未收到分析结果，请稍后再试'
};
