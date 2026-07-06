/**
 * 资产列表组件
 */

import React, { useEffect, useState } from 'react';
import { Card, Tabs, List, Tag, Empty, Button, Space, Avatar } from 'antd';
import { PlusOutlined, UserOutlined, EnvironmentOutlined, AppstoreOutlined } from '@ant-design/icons';
import { useAssetStore, useProjectStore } from '../../store';
import type { Asset } from '../../../shared/types';

const { TabPane } = Tabs;

const AssetList: React.FC = () => {
  const { assets, setAssets } = useAssetStore();
  const { currentProject } = useProjectStore();
  const [activeTab, setActiveTab] = useState('character');

  useEffect(() => {
    // TODO: 加载资产列表
    // 暂时使用空数据
    setAssets([]);
  }, [currentProject]);

  const getAssetsByType = (type: string) => {
    return assets.filter((asset) => asset.type === type);
  };

  const getAssetIcon = (type: string) => {
    const icons: Record<string, React.ReactNode> = {
      character: <UserOutlined />,
      scene: <EnvironmentOutlined />,
      prop: <AppstoreOutlined />,
    };
    return icons[type] || <AppstoreOutlined />;
  };

  const getAssetColor = (type: string) => {
    const colors: Record<string, string> = {
      character: '#52c41a',
      scene: '#1890ff',
      prop: '#722ed1',
    };
    return colors[type] || '#8c8c8c';
  };

  const handleCreateAsset = (type: string) => {
    // TODO: 打开创建资产对话框
    console.log('Create asset:', type);
  };

  const renderAssetList = (type: string, title: string) => {
    const typeAssets = getAssetsByType(type);

    return (
      <TabPane
        tab={
          <span>
            {getAssetIcon(type)} {title} ({typeAssets.length})
          </span>
        }
        key={type}
      >
        {typeAssets.length === 0 ? (
          <Empty
            description={`还没有${title}，创建一个开始吧！`}
            image={Empty.PRESENTED_IMAGE_SIMPLE}
          >
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => handleCreateAsset(type)}
            >
              创建{title}
            </Button>
          </Empty>
        ) : (
          <List
            grid={{ gutter: 16, xs: 1, sm: 2, md: 3, lg: 4, xl: 4, xxl: 6 }}
            dataSource={typeAssets}
            renderItem={(asset) => (
              <List.Item>
                <Card
                  hoverable
                  cover={
                    asset.thumbnailUrl ? (
                      <img
                        alt={asset.name}
                        src={asset.thumbnailUrl}
                        style={{ height: 200, objectFit: 'cover' }}
                      />
                    ) : (
                      <div
                        style={{
                          height: 200,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          background: '#f0f0f0',
                          fontSize: 48,
                        }}
                      >
                        {getAssetIcon(asset.type)}
                      </div>
                    )
                  }
                >
                  <Card.Meta
                    avatar={
                      <Avatar
                        style={{ backgroundColor: getAssetColor(asset.type) }}
                        icon={getAssetIcon(asset.type)}
                      />
                    }
                    title={asset.name}
                    description={
                      <Space direction="vertical" size="small" style={{ width: '100%' }}>
                        <div style={{
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}>
                          {asset.description || '暂无描述'}
                        </div>
                        <div>
                          <Tag color={getAssetColor(asset.type)}>
                            {asset.type === 'character' && '角色'}
                            {asset.type === 'scene' && '场景'}
                            {asset.type === 'prop' && '道具'}
                          </Tag>
                        </div>
                      </Space>
                    }
                  />
                </Card>
              </List.Item>
            )}
          />
        )}
      </TabPane>
    );
  };

  if (!currentProject) {
    return (
      <Card>
        <Empty
          description="请先选择或创建一个项目"
          image={Empty.PRESENTED_IMAGE_SIMPLE}
        />
      </Card>
    );
  }

  return (
    <Card
      title={`资产库 - ${currentProject.name}`}
      extra={
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => handleCreateAsset(activeTab)}
        >
          创建资产
        </Button>
      }
    >
      <Tabs activeKey={activeTab} onChange={setActiveTab}>
        {renderAssetList('character', '角色')}
        {renderAssetList('scene', '场景')}
        {renderAssetList('prop', '道具')}
      </Tabs>
    </Card>
  );
};

export default AssetList;
