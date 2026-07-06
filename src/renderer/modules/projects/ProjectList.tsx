/**
 * 项目列表组件
 */

import React, { useEffect, useState } from 'react';
import { Card, Button, List, Tag, Space, Empty, Spin, message } from 'antd';
import { PlusOutlined, FolderOpenOutlined } from '@ant-design/icons';
import { useProjectStore } from '../../store';
import CreateProjectModal from './CreateProjectModal';
import type { Project } from '../../../shared/types';

const ProjectList: React.FC = () => {
  const { projects, loading, error, setProjects, setCurrentProject, setLoading, setError } =
    useProjectStore();
  const [modalVisible, setModalVisible] = useState(false);

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    setLoading(true);
    setError(null);

    try {
      // 调用 IPC 获取项目列表
      if (window.electronAPI) {
        const response = await window.electronAPI.listProjects({});
        setProjects(response.projects);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '加载项目失败';
      setError(errorMessage);
      message.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateProject = () => {
    setModalVisible(true);
  };

  const handleOpenProject = (project: Project) => {
    setCurrentProject(project);
    message.success(`已打开项目: ${project.name}`);
  };

  const getStatusTag = (status: string) => {
    const statusConfig = {
      draft: { color: 'default', text: '草稿' },
      in_progress: { color: 'processing', text: '进行中' },
      completed: { color: 'success', text: '已完成' },
      archived: { color: 'default', text: '已归档' },
    };

    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.draft;
    return <Tag color={config.color}>{config.text}</Tag>;
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleString('zh-CN');
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: 100 }}>
        <Spin size="large" tip="加载项目中..." />
      </div>
    );
  }

  if (error) {
    return (
      <Card>
        <Empty
          description={
            <div>
              <p>加载失败: {error}</p>
              <Button onClick={loadProjects}>重试</Button>
            </div>
          }
        />
      </Card>
    );
  }

  return (
    <div>
      <Card
        title="我的项目"
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={handleCreateProject}>
            新建项目
          </Button>
        }
      >
        {projects.length === 0 ? (
          <Empty
            description="还没有项目，创建一个开始吧！"
            image={Empty.PRESENTED_IMAGE_SIMPLE}
          >
            <Button type="primary" icon={<PlusOutlined />} onClick={handleCreateProject}>
              创建项目
            </Button>
          </Empty>
        ) : (
          <List
            grid={{ gutter: 16, xs: 1, sm: 2, md: 2, lg: 3, xl: 3, xxl: 4 }}
            dataSource={projects}
            renderItem={(project) => (
              <List.Item>
                <Card
                  hoverable
                  actions={[
                    <Button
                      type="text"
                      icon={<FolderOpenOutlined />}
                      onClick={() => handleOpenProject(project)}
                    >
                      打开
                    </Button>,
                  ]}
                >
                  <Card.Meta
                    title={
                      <Space>
                        {project.name}
                        {getStatusTag(project.status)}
                      </Space>
                    }
                    description={
                      <div>
                        <p style={{ marginBottom: 8, minHeight: 40 }}>
                          {project.description || '暂无描述'}
                        </p>
                        <div style={{ fontSize: 12, color: '#999' }}>
                          <div>创建: {formatDate(project.createdAt)}</div>
                          <div>更新: {formatDate(project.updatedAt)}</div>
                        </div>
                      </div>
                    }
                  />
                </Card>
              </List.Item>
            )}
          />
        )}
      </Card>

      <CreateProjectModal visible={modalVisible} onClose={() => setModalVisible(false)} />
    </div>
  );
};

export default ProjectList;
