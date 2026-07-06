/**
 * 主应用组件
 */

import React from 'react';
import { ConfigProvider } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import MainLayout from './components/MainLayout';
import ProjectList from './modules/projects/ProjectList';
import { useUIStore } from './store';
import './App.css';

const App: React.FC = () => {
  const { currentView } = useUIStore();

  const renderView = () => {
    switch (currentView) {
      case 'projects':
        return <ProjectList />;
      case 'canvas':
        return (
          <div style={{ textAlign: 'center', padding: 100 }}>
            <h2>工作流画布</h2>
            <p>画布功能开发中...</p>
          </div>
        );
      case 'assets':
        return (
          <div style={{ textAlign: 'center', padding: 100 }}>
            <h2>资产库</h2>
            <p>资产管理功能开发中...</p>
          </div>
        );
      default:
        return <ProjectList />;
    }
  };

  return (
    <ConfigProvider locale={zhCN}>
      <MainLayout>{renderView()}</MainLayout>
    </ConfigProvider>
  );
};

export default App;
