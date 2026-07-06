/**
 * 侧边栏导航组件
 */

import React from 'react';
import { Layout, Menu } from 'antd';
import {
  ProjectOutlined,
  AppstoreOutlined,
  PictureOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
} from '@ant-design/icons';
import { useUIStore } from '../store';

const { Sider } = Layout;

const Sidebar: React.FC = () => {
  const { sidebarCollapsed, currentView, toggleSidebar, setCurrentView } = useUIStore();

  const menuItems = [
    {
      key: 'projects',
      icon: <ProjectOutlined />,
      label: '项目管理',
    },
    {
      key: 'canvas',
      icon: <AppstoreOutlined />,
      label: '工作流画布',
    },
    {
      key: 'assets',
      icon: <PictureOutlined />,
      label: '资产库',
    },
  ];

  return (
    <Sider
      collapsible
      collapsed={sidebarCollapsed}
      onCollapse={toggleSidebar}
      trigger={null}
      style={{
        overflow: 'auto',
        height: '100vh',
        position: 'fixed',
        left: 0,
        top: 0,
        bottom: 0,
      }}
    >
      <div
        style={{
          height: 64,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#fff',
          fontSize: sidebarCollapsed ? 18 : 20,
          fontWeight: 'bold',
          borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
        }}
      >
        {sidebarCollapsed ? '🎬' : '🎬 Manju'}
      </div>

      <Menu
        theme="dark"
        mode="inline"
        selectedKeys={[currentView]}
        items={menuItems}
        onClick={({ key }) => setCurrentView(key as 'projects' | 'canvas' | 'assets')}
      />

      <div
        style={{
          position: 'absolute',
          bottom: 20,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          cursor: 'pointer',
          color: '#fff',
          fontSize: 18,
        }}
        onClick={toggleSidebar}
      >
        {sidebarCollapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
      </div>
    </Sider>
  );
};

export default Sidebar;
