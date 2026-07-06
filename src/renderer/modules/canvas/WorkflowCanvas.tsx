/**
 * 工作流画布组件 - 增强版
 * 集成工作流引擎，支持节点交互和状态更新
 */

import React, { useCallback, useMemo, useState, useEffect } from 'react';
import ReactFlow, {
  Node,
  Edge,
  Controls,
  Background,
  MiniMap,
  useNodesState,
  useEdgesState,
  addEdge,
  Connection,
  BackgroundVariant,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { Card, Empty, Button, message, Space, Tag, Modal } from 'antd';
import {
  PlusOutlined,
  PlayCircleOutlined,
  PauseCircleOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import { useProjectStore } from '../../store';
import UserConfirmationDialog from '../../components/UserConfirmationDialog';

const WorkflowCanvas: React.FC = () => {
  const { currentProject, updateProject } = useProjectStore();
  const [workflowRunning, setWorkflowRunning] = useState(false);
  const [confirmationVisible, setConfirmationVisible] = useState(false);
  const [confirmationData, setConfirmationData] = useState<any>(null);

  // 根据项目工作流状态获取节点样式
  const getNodeStyle = useCallback((nodeId: string, status: string) => {
    const baseColors: Record<string, { bg: string; border: string }> = {
      'script-design': { bg: '#1890ff', border: '#096dd9' },
      'character-design': { bg: '#52c41a', border: '#389e0d' },
      'scene-design': { bg: '#faad14', border: '#d48806' },
      'prop-design': { bg: '#722ed1', border: '#531dab' },
      'storyboard-design': { bg: '#eb2f96', border: '#c41d7f' },
      'video-production': { bg: '#f5222d', border: '#cf1322' },
    };

    const colors = baseColors[nodeId] || { bg: '#8c8c8c', border: '#595959' };

    // 根据状态调整样式
    let style: any = {
      background: colors.bg,
      color: 'white',
      border: `2px solid ${colors.border}`,
      borderRadius: 8,
      padding: 10,
      minWidth: 120,
      textAlign: 'center',
    };

    if (status === 'completed') {
      style.opacity = 0.7;
      style.border = `2px solid #52c41a`;
    } else if (status === 'in_progress') {
      style.border = `3px solid #faad14`;
      style.boxShadow = '0 0 10px rgba(250, 173, 20, 0.5)';
    } else if (status === 'pending') {
      style.opacity = 0.5;
    }

    return style;
  }, []);

  // 初始节点配置
  const initialNodes: Node[] = useMemo(() => {
    if (!currentProject) return [];

    const stepStatus = currentProject.workflowState.steps;

    return [
      {
        id: 'script-design',
        type: 'default',
        position: { x: 100, y: 100 },
        data: {
          label: (
            <div>
              <div>📝 剧本设计</div>
              <Tag
                color={stepStatus['script-design']?.status === 'completed' ? 'success' : 'default'}
                style={{ marginTop: 4, fontSize: 10 }}
              >
                {stepStatus['script-design']?.status || 'pending'}
              </Tag>
            </div>
          ),
        },
        style: getNodeStyle('script-design', stepStatus['script-design']?.status || 'pending'),
      },
      {
        id: 'character-design',
        type: 'default',
        position: { x: 300, y: 100 },
        data: {
          label: (
            <div>
              <div>👤 角色设计</div>
              <Tag
                color={
                  stepStatus['character-design']?.status === 'completed' ? 'success' : 'default'
                }
                style={{ marginTop: 4, fontSize: 10 }}
              >
                {stepStatus['character-design']?.status || 'pending'}
              </Tag>
            </div>
          ),
        },
        style: getNodeStyle(
          'character-design',
          stepStatus['character-design']?.status || 'pending'
        ),
      },
      {
        id: 'scene-design',
        type: 'default',
        position: { x: 500, y: 100 },
        data: {
          label: (
            <div>
              <div>🏞️ 场景设计</div>
              <Tag
                color={stepStatus['scene-design']?.status === 'completed' ? 'success' : 'default'}
                style={{ marginTop: 4, fontSize: 10 }}
              >
                {stepStatus['scene-design']?.status || 'pending'}
              </Tag>
            </div>
          ),
        },
        style: getNodeStyle('scene-design', stepStatus['scene-design']?.status || 'pending'),
      },
      {
        id: 'prop-design',
        type: 'default',
        position: { x: 700, y: 100 },
        data: {
          label: (
            <div>
              <div>🎨 道具设计</div>
              <Tag
                color={stepStatus['prop-design']?.status === 'completed' ? 'success' : 'default'}
                style={{ marginTop: 4, fontSize: 10 }}
              >
                {stepStatus['prop-design']?.status || 'pending'}
              </Tag>
            </div>
          ),
        },
        style: getNodeStyle('prop-design', stepStatus['prop-design']?.status || 'pending'),
      },
      {
        id: 'storyboard-design',
        type: 'default',
        position: { x: 400, y: 250 },
        data: {
          label: (
            <div>
              <div>🎞️ 分镜设计</div>
              <Tag
                color={
                  stepStatus['storyboard-design']?.status === 'completed' ? 'success' : 'default'
                }
                style={{ marginTop: 4, fontSize: 10 }}
              >
                {stepStatus['storyboard-design']?.status || 'pending'}
              </Tag>
            </div>
          ),
        },
        style: getNodeStyle(
          'storyboard-design',
          stepStatus['storyboard-design']?.status || 'pending'
        ),
      },
      {
        id: 'video-production',
        type: 'default',
        position: { x: 400, y: 400 },
        data: {
          label: (
            <div>
              <div>🎥 视频制作</div>
              <Tag
                color={
                  stepStatus['video-production']?.status === 'completed' ? 'success' : 'default'
                }
                style={{ marginTop: 4, fontSize: 10 }}
              >
                {stepStatus['video-production']?.status || 'pending'}
              </Tag>
            </div>
          ),
        },
        style: getNodeStyle(
          'video-production',
          stepStatus['video-production']?.status || 'pending'
        ),
      },
    ];
  }, [currentProject, getNodeStyle]);

  // 初始边配置
  const initialEdges: Edge[] = useMemo(() => {
    if (!currentProject) return [];

    return [
      {
        id: 'e1',
        source: 'script-design',
        target: 'character-design',
        type: 'smoothstep',
        animated: true,
      },
      {
        id: 'e2',
        source: 'character-design',
        target: 'scene-design',
        type: 'smoothstep',
        animated: true,
      },
      {
        id: 'e3',
        source: 'scene-design',
        target: 'prop-design',
        type: 'smoothstep',
        animated: true,
      },
      {
        id: 'e4',
        source: 'character-design',
        target: 'storyboard-design',
        type: 'smoothstep',
      },
      {
        id: 'e5',
        source: 'scene-design',
        target: 'storyboard-design',
        type: 'smoothstep',
      },
      {
        id: 'e6',
        source: 'prop-design',
        target: 'storyboard-design',
        type: 'smoothstep',
      },
      {
        id: 'e7',
        source: 'storyboard-design',
        target: 'video-production',
        type: 'smoothstep',
        animated: true,
      },
    ];
  }, [currentProject]);

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  // 当项目变化时更新节点
  useEffect(() => {
    if (currentProject) {
      setNodes(initialNodes);
      setEdges(initialEdges);
    }
  }, [currentProject, initialNodes, initialEdges, setNodes, setEdges]);

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  );

  // 节点点击事件
  const onNodeClick = useCallback(
    (event: React.MouseEvent, node: Node) => {
      if (!currentProject) return;

      const nodeId = node.id;
      const stepStatus = currentProject.workflowState.steps[nodeId as keyof typeof currentProject.workflowState.steps];

      if (!stepStatus) return;

      // 显示模拟的用户确认对话框
      Modal.info({
        title: `${node.data.label} - 节点详情`,
        content: (
          <div>
            <p>
              <strong>状态：</strong>
              <Tag color={stepStatus.status === 'completed' ? 'success' : 'default'}>
                {stepStatus.status}
              </Tag>
            </p>
            <p>
              <strong>可推进：</strong>
              {stepStatus.canProceed ? '是' : '否'}
            </p>
            <p style={{ marginTop: 16, color: '#666' }}>
              点击"启动工作流"按钮可以开始执行工作流。
            </p>
          </div>
        ),
      });
    },
    [currentProject]
  );

  // 启动工作流
  const handleStartWorkflow = async () => {
    if (!currentProject || !window.electronAPI) return;

    try {
      setWorkflowRunning(true);
      message.loading({ content: '正在启动工作流...', key: 'workflow' });

      const response = await window.electronAPI.startWorkflow({
        projectId: currentProject.id,
      });

      if (response.success) {
        message.success({ content: '工作流已启动！', key: 'workflow' });
      }
    } catch (error) {
      message.error({
        content: `启动失败: ${error instanceof Error ? error.message : '未知错误'}`,
        key: 'workflow',
      });
      setWorkflowRunning(false);
    }
  };

  // 暂停工作流
  const handlePauseWorkflow = async () => {
    if (!currentProject || !window.electronAPI) return;

    try {
      await window.electronAPI.pauseWorkflow({ projectId: currentProject.id });
      setWorkflowRunning(false);
      message.success('工作流已暂停');
    } catch (error) {
      message.error(`暂停失败: ${error instanceof Error ? error.message : '未知错误'}`);
    }
  };

  // 重置工作流
  const handleResetWorkflow = () => {
    if (!currentProject) return;

    Modal.confirm({
      title: '确认重置工作流？',
      content: '这将清除所有步骤的状态，重新开始工作流。',
      onOk: () => {
        // 重置所有步骤状态
        const updatedProject = {
          ...currentProject,
          workflowState: {
            ...currentProject.workflowState,
            steps: Object.keys(currentProject.workflowState.steps).reduce((acc, key) => {
              acc[key as keyof typeof currentProject.workflowState.steps] = {
                status: 'pending' as const,
                canProceed: false,
              };
              return acc;
            }, {} as any),
          },
        };

        updateProject(updatedProject);
        message.success('工作流已重置');
      },
    });
  };

  if (!currentProject) {
    return (
      <Card>
        <Empty
          description="请先选择或创建一个项目"
          image={Empty.PRESENTED_IMAGE_SIMPLE}
        >
          <Button type="primary" icon={<PlusOutlined />}>
            创建项目
          </Button>
        </Empty>
      </Card>
    );
  }

  return (
    <Card
      title={`工作流画布 - ${currentProject.name}`}
      extra={
        <Space>
          {!workflowRunning ? (
            <Button
              type="primary"
              icon={<PlayCircleOutlined />}
              onClick={handleStartWorkflow}
            >
              启动工作流
            </Button>
          ) : (
            <Button icon={<PauseCircleOutlined />} onClick={handlePauseWorkflow}>
              暂停工作流
            </Button>
          )}
          <Button icon={<ReloadOutlined />} onClick={handleResetWorkflow}>
            重置
          </Button>
        </Space>
      }
      style={{ height: 'calc(100vh - 112px)' }}
      bodyStyle={{ height: 'calc(100% - 57px)', padding: 0 }}
    >
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={onNodeClick}
        fitView
        attributionPosition="bottom-left"
      >
        <Background variant={BackgroundVariant.Dots} gap={12} size={1} />
        <Controls />
        <MiniMap
          nodeColor={(node) => {
            const style = node.style as any;
            return style?.background || '#1890ff';
          }}
          nodeStrokeWidth={3}
          zoomable
          pannable
        />
      </ReactFlow>

      <UserConfirmationDialog
        visible={confirmationVisible}
        data={confirmationData}
        onConfirm={() => {
          setConfirmationVisible(false);
          message.success('已确认推进到下一步');
        }}
        onCancel={() => {
          setConfirmationVisible(false);
          message.info('已取消推进');
        }}
      />
    </Card>
  );
};

export default WorkflowCanvas;
