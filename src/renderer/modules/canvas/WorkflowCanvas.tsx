/**
 * 工作流画布组件
 * 使用 React Flow 实现工作流可视化
 */

import React, { useCallback, useMemo } from 'react';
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
import { Card, Empty, Button } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { useProjectStore } from '../../store';

const WorkflowCanvas: React.FC = () => {
  const { currentProject } = useProjectStore();

  // 初始节点配置
  const initialNodes: Node[] = useMemo(() => {
    if (!currentProject) return [];

    return [
      {
        id: 'script-design',
        type: 'default',
        position: { x: 100, y: 100 },
        data: {
          label: '📝 剧本设计',
        },
        style: {
          background: '#1890ff',
          color: 'white',
          border: '1px solid #096dd9',
          borderRadius: 8,
          padding: 10,
        },
      },
      {
        id: 'character-design',
        type: 'default',
        position: { x: 300, y: 100 },
        data: {
          label: '👤 角色设计',
        },
        style: {
          background: '#52c41a',
          color: 'white',
          border: '1px solid #389e0d',
          borderRadius: 8,
          padding: 10,
        },
      },
      {
        id: 'scene-design',
        type: 'default',
        position: { x: 500, y: 100 },
        data: {
          label: '🏞️ 场景设计',
        },
        style: {
          background: '#faad14',
          color: 'white',
          border: '1px solid #d48806',
          borderRadius: 8,
          padding: 10,
        },
      },
      {
        id: 'prop-design',
        type: 'default',
        position: { x: 700, y: 100 },
        data: {
          label: '🎨 道具设计',
        },
        style: {
          background: '#722ed1',
          color: 'white',
          border: '1px solid #531dab',
          borderRadius: 8,
          padding: 10,
        },
      },
      {
        id: 'storyboard-design',
        type: 'default',
        position: { x: 400, y: 250 },
        data: {
          label: '🎞️ 分镜设计',
        },
        style: {
          background: '#eb2f96',
          color: 'white',
          border: '1px solid #c41d7f',
          borderRadius: 8,
          padding: 10,
        },
      },
      {
        id: 'video-production',
        type: 'default',
        position: { x: 400, y: 400 },
        data: {
          label: '🎥 视频制作',
        },
        style: {
          background: '#f5222d',
          color: 'white',
          border: '1px solid #cf1322',
          borderRadius: 8,
          padding: 10,
        },
      },
    ];
  }, [currentProject]);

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

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  );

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
      style={{ height: 'calc(100vh - 112px)' }}
      bodyStyle={{ height: 'calc(100% - 57px)', padding: 0 }}
    >
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        fitView
        attributionPosition="bottom-left"
      >
        <Background variant={BackgroundVariant.Dots} gap={12} size={1} />
        <Controls />
        <MiniMap
          nodeColor={(node) => {
            return node.style?.background?.toString() || '#1890ff';
          }}
          nodeStrokeWidth={3}
          zoomable
          pannable
        />
      </ReactFlow>
    </Card>
  );
};

export default WorkflowCanvas;
