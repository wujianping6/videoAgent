/**
 * 主布局组件
 */

import React from 'react';
import { Layout } from 'antd';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import { useUIStore } from '../store';

const { Content } = Layout;

interface MainLayoutProps {
  children: React.ReactNode;
}

const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
  const { sidebarCollapsed } = useUIStore();

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sidebar />
      <Layout style={{ marginLeft: sidebarCollapsed ? 80 : 200, transition: 'margin-left 0.2s' }}>
        <TopBar />
        <Content
          style={{
            padding: 24,
            background: '#f0f2f5',
            minHeight: 280,
          }}
        >
          {children}
        </Content>
      </Layout>
    </Layout>
  );
};

export default MainLayout;
