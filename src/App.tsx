import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import HomePage from './pages/HomePage';
import RecordPage from './pages/RecordPage';
import InsightPage from './pages/InsightPage';
import HistoryPage from './pages/HistoryPage';
import SettingsPage from './pages/SettingsPage';
import SandboxPage from './pages/SandboxPage';
import SandboxHistoryPage from './pages/SandboxHistoryPage';
import SandboxIntroPage from './pages/SandboxIntroPage';
import StoryListPage from './pages/StoryListPage';
import ProfilePage from './pages/ProfilePage';
import CabinPage from './pages/CabinPage';
import CabinShopPage from './pages/CabinShopPage';
import CabinEditorPage from './pages/CabinEditorPage';
import DreamPage from './pages/DreamPage';
import { HomeIcon, RecordIcon, CabinIcon, StoryIcon, ProfileIcon } from './assets/icons';
import { getSavedBackground } from './utils/backgroundService';


const HIDE_NAV_PATHS = ['/sandbox', '/sandbox-edit', '/cabin-editor'];

const App: React.FC = () => {
  useEffect(() => {
    // 设置应用背景图片
    const appElement = document.querySelector('.app') as HTMLElement | null;
    if (appElement) {
      const backgroundImage = getSavedBackground();
      appElement.style.backgroundImage = `url(${backgroundImage})`;
      appElement.style.backgroundSize = 'cover';
      appElement.style.backgroundPosition = 'center';
      appElement.style.backgroundRepeat = 'no-repeat';
      appElement.style.backgroundAttachment = 'fixed';
    }
  }, []);

  return (
    <Router>
      <div className="app">
        <MainContent />
        <Navigation />
      </div>
    </Router>
  );
};

const MainContent: React.FC = () => {
  return (
    <div className="container bottom-padding">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/record" element={<RecordPage />} />
          <Route path="/insight" element={<InsightPage />} />
          <Route path="/history" element={<HistoryPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/sandbox" element={<SandboxPage />} />
          <Route path="/sandbox-edit/:sessionId?" element={<SandboxPage />} />
          <Route path="/sandbox-history" element={<SandboxHistoryPage />} />
          <Route path="/sandbox-intro" element={<SandboxIntroPage />} />
          <Route path="/stories" element={<StoryListPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/cabin" element={<CabinPage />} />
          <Route path="/cabin-shop" element={<CabinShopPage />} />
          <Route path="/cabin-editor" element={<CabinEditorPage />} />
          <Route path="/dream" element={<DreamPage />} />
        </Routes>
      </div>
  );
};

const Navigation: React.FC = () => {
  const location = useLocation();
  
  if (HIDE_NAV_PATHS.some(path => location.pathname.startsWith(path))) {
    return null;
  }
  
  const navItems = [
    { path: '/', label: '首页', icon: <HomeIcon /> },
    { path: '/record', label: '记录', icon: <RecordIcon /> },
    { path: '/cabin', label: '小屋', icon: <CabinIcon /> },
    { path: '/stories', label: '故事', icon: <StoryIcon /> },
    { path: '/insight', label: '个人', icon: <ProfileIcon /> },
  ];
  
  return (
    <nav className="nav">
      {navItems.map((item) => (
        <Link
          key={item.path}
          to={item.path}
          className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
        >
          <span className="nav-icon">{item.icon}</span>
          <span>{item.label}</span>
        </Link>
      ))}
    </nav>
  );
};

export default App;