/**
 * 顶部工具栏组件
 */

import React from 'react';
import { Layout, Button, Space, Typography } from 'antd';
import { BulbOutlined, BulbFilled } from '@ant-design/icons';
import { useUIStore, useProjectStore } from '../store';

const { Header } = Layout;
const { Text } = Typography;

const TopBar: React.FC = () => {
  const { theme, setTheme, currentView } = useUIStore();
  const { currentProject } = useProjectStore();

  const viewTitles = {
    projects: '项目管理',
    canvas: '工作流画布',
    assets: '资产库',
  };

  return (
    <Header
      style={{
        background: '#fff',
        padding: '0 24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderBottom: '1px solid #f0f0f0',
      }}
    >
      <div>
        <Text strong style={{ fontSize: 16 }}>
          {viewTitles[currentView]}
        </Text>
        {currentProject && (
          <Text type="secondary" style={{ marginLeft: 16 }}>
            当前项目: {currentProject.name}
          </Text>
        )}
      </div>

      <Space>
        <Button
          type="text"
          icon={theme === 'light' ? <BulbOutlined /> : <BulbFilled />}
          onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
        >
          {theme === 'light' ? '暗色模式' : '亮色模式'}
        </Button>
      </Space>
    </Header>
  );
};

export default TopBar;
