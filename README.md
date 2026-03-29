# 离岛 (Lidao) - 私人情绪记录工具

A personal emotion recording application focused on emotion quantification and personalized narrative, including emotion diary and sandbox simulation (psychological projection) functions.

## 功能特性 / Features

### 情绪记录 / Emotion Recording
- 📊 情绪量化：1-10级情绪评分 / Emotion quantification: 1-10 level emotion scoring
- 🏷️ 标签系统：快速标记情绪情境 / Tag system: quickly mark emotional situations
- 📝 文字记录：支持详细描述 / Text recording: support detailed descriptions
- 📅 历史查看：日历视图和列表视图 / History viewing: calendar view and list view

### 沙盘模拟（心理投射模块） / Sandbox Simulation (Psychological Projection Module)
- 🏖️ 200+ 沙盘元素，覆盖10大类别 / 200+ sandbox elements, covering 10 major categories
- 🎨 美图秀秀式编辑器布局 / Meitu Xiuxiu-style editor layout
- 🖱️ 拖拽、旋转、缩放元素 / Drag, rotate, scale elements
- 📊 沙盘分析与洞察 / Sandbox analysis and insights

### 梦境分析 / Dream Analysis
- 💭 梦境记录与分析 / Dream recording and analysis
- 🖼️ AI 生成梦境挂画 / AI-generated dream paintings
- 🔮 潜意识探索 / Subconscious exploration

### 智能分析 / Intelligent Analysis
- 🤖 基于 Minimax API 的 AI 分析 / AI analysis based on Minimax API
- 🧠 叙事疗法引导问题 / Narrative therapy guided questions
- 🌟 个性化洞察 / Personalized insights

## 技术栈 / Technology Stack

- **前端框架 / Frontend Framework**: React 18 + TypeScript
- **构建工具 / Build Tool**: Vite 5
- **路由 / Routing**: React Router 6
- **样式 / Styling**: CSS Variables + Inline Styles
- **数据存储 / Data Storage**: LocalStorage (local persistence)
- **AI 服务 / AI Service**: Minimax API

## 快速开始 / Quick Start

### 环境要求 / Environment Requirements
- Node.js 18+
- npm or yarn

### 安装步骤 / Installation Steps

1. **克隆或解压项目 / Clone or unzip the project**
```bash
cd lidao-app
```

2. **安装依赖 / Install dependencies**
```bash
npm install
```

3. **启动开发服务器 / Start development server**
```bash
npm run dev
```

4. **打开浏览器访问 / Open browser to access**
```
http://localhost:5173
```

### 构建生产版本 / Build Production Version

```bash
npm run build
```

构建后的文件位于 `dist/` 目录。
Built files are located in the `dist/` directory.

## 项目结构 / Project Structure

```
lidao-app/
├── src/
│   ├── pages/           # 页面组件 / Page components
│   │   ├── HomePage.tsx         # 首页 / Home page
│   │   ├── RecordPage.tsx       # 记录页 / Record page
│   │   ├── HistoryPage.tsx      # 历史记录 / History page
│   │   ├── InsightPage.tsx      # 洞察分析 / Insight analysis
│   │   ├── SettingsPage.tsx     # 设置 / Settings
│   │   ├── ProfilePage.tsx      # 个人中心 / Profile
│   │   ├── StoryListPage.tsx    # 故事列表 / Story list
│   │   ├── SandboxPage.tsx      # 沙盘编辑器 / Sandbox editor
│   │   ├── SandboxIntroPage.tsx # 沙盘介绍 / Sandbox introduction
│   │   ├── SandboxHistoryPage.tsx # 沙盘历史 / Sandbox history
│   │   ├── DreamPage.tsx        # 梦境分析 / Dream analysis
│   │   ├── CabinPage.tsx        # 小屋 / Cabin
│   │   ├── CabinEditorPage.tsx  # 小屋编辑 / Cabin editor
│   │   └── CabinShopPage.tsx    # 小屋商店 / Cabin shop
│   ├── sandbox/         # 沙盘模块 / Sandbox module
│   │   ├── types.ts     # 类型定义和数据操作 / Type definitions and data operations
│   │   └── elements.ts  # 沙盘元素库 / Sandbox element library
│   ├── ai/              # AI 服务 / AI services
│   │   ├── config.ts            # 配置 / Configuration
│   │   ├── MinimaxService.ts    # Minimax API 服务 / Minimax API service
│   │   ├── SandboxAnalysisService.ts # 沙盘分析服务 / Sandbox analysis service
│   │   └── DreamAnalysisService.ts # 梦境分析服务 / Dream analysis service
│   ├── cabin/           # 小屋模块 / Cabin module
│   │   └── types.ts     # 类型定义和数据操作 / Type definitions and data operations
│   ├── utils/           # 工具函数 / Utility functions
│   │   ├── backgroundService.ts   # 背景服务 / Background service
│   │   ├── mockData.ts            # 模拟数据 / Mock data
│   │   └── useEmotionDetection.ts # 情绪检测钩子 / Emotion detection hook
│   ├── types.ts         # 全局类型定义 / Global type definitions
│   ├── App.tsx          # 主应用组件 / Main application component
│   ├── main.tsx         # 入口文件 / Entry file
│   └── index.css        # 全局样式 / Global styles
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## 导航结构 / Navigation Structure

应用采用底部5项导航：
The application uses a bottom 5-item navigation:

1. 🏠 **首页 / Home** - 情绪快照、最近记录 / Emotion snapshot, recent records
2. 📝 **记录 / Record** - 快速情绪记录 / Quick emotion recording
3. 📖 **故事 / Story** - 沙盘故事列表与创作 / Sandbox story list and creation
4. 📊 **个人 / Personal** - 情绪分析与沙盘分析 / Emotion analysis and sandbox analysis
5. 👤 **我的 / Me** - 设置与个人中心 / Settings and personal center

## 沙盘编辑器使用说明 / Sandbox Editor Usage Instructions

### 基本操作 / Basic Operations
- **添加元素 / Add element**: 点击底部分类图标 → 选择元素 → 自动添加到画布中心 / Click bottom category icon → select element → automatically added to canvas center
- **移动元素 / Move element**: 按住元素拖拽 / Hold and drag element
- **选中元素 / Select element**: 点击元素，会显示高亮边框 / Click element, highlight border will appear
- **编辑元素 / Edit element**: 右键点击元素打开菜单（旋转、缩放、删除） / Right-click element to open menu (rotate, scale, delete)

### 底部工具栏 / Bottom Toolbar
- 一级：6个常用分类图标 / Level 1: 6 common category icons
- 二级：点击分类后展开该分类下的所有元素 / Level 2: click category to expand all elements under that category
- 更多：查看剩余4个分类 / More: view remaining 4 categories

### 画布控制 / Canvas Control
- 右侧 +/- 按钮：缩放画布 / Right side +/- buttons: zoom canvas
- 顶部保存按钮：手动保存 / Top save button: manual save
- 自动保存：每30秒自动保存 / Auto-save: auto-save every 30 seconds

## 数据说明 / Data Description

所有数据存储在浏览器 LocalStorage 中：
All data is stored in browser LocalStorage:
- `lidao_records` - 情绪记录 / Emotion records
- `lidao_sandbox_sessions` - 沙盘会话 / Sandbox sessions
- `lidao_dream_paintings` - 梦境挂画 / Dream paintings

**注意 / Note**: 清除浏览器数据会导致记录丢失，建议定期导出备份。
Clearing browser data will cause records to be lost, it is recommended to export and back up regularly.

## 导出数据 / Export Data

在沙盘编辑器中，点击右上角 "⋯" 菜单 → "导出数据"，可将当前沙盘保存为 JSON 文件。
In the sandbox editor, click the top right "⋯" menu → "Export data" to save the current sandbox as a JSON file.

## 开发计划 / Development Plan

- [x] 情绪记录基础功能 / Basic emotion recording functions
- [x] 沙盘模拟模块 / Sandbox simulation module
- [x] 美图秀秀式布局 / Meitu Xiuxiu-style layout
- [x] 沙盘分析洞察 / Sandbox analysis and insights
- [x] 梦境分析功能 / Dream analysis function
- [x] AI 智能分析 / AI intelligent analysis
- [x] 小屋系统 / Cabin system
- [ ] 连环画叙事工具 / Comic strip narrative tool
- [ ] 卡片排序工具 / Card sorting tool
- [ ] 数据云同步 / Data cloud synchronization
- [ ] 咨询师共享功能 / Counselor sharing function

## 贡献 / Contribution

欢迎提交 Issue 和 Pull Request。
Welcome to submit Issues and Pull Requests.

## 许可证 / License

MIT License
