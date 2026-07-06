/**
 * 工作流引擎相关类型
 */

import type { WorkflowStepType } from './Project';

/**
 * 工作流节点
 */
export interface WorkflowNode {
  id: string;
  type: WorkflowStepType;
  label: string;
  status: WorkflowNodeStatus;

  // 位置信息（用于画布渲染）
  position: {
    x: number;
    y: number;
  };

  // 连接关系
  inputs: string[]; // 前置节点 ID
  outputs: string[]; // 后续节点 ID

  // 节点数据
  data: WorkflowNodeData;

  // 元数据
  metadata: {
    createdAt: number;
    updatedAt: number;
    executionTime?: number; // 执行耗时（毫秒）
  };
}

export enum WorkflowNodeStatus {
  PENDING = 'pending',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  NEEDS_REVISION = 'needs_revision',
  ERROR = 'error',
  SKIPPED = 'skipped',
}

export interface WorkflowNodeData {
  skillId?: string;
  config?: Record<string, unknown>;
  result?: unknown;
  error?: WorkflowError;
}

export interface WorkflowError {
  code: string;
  message: string;
  details?: unknown;
  timestamp: number;
}

/**
 * 工作流图
 */
export interface WorkflowGraph {
  id: string;
  projectId: string;
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  metadata: {
    createdAt: number;
    updatedAt: number;
    version: number;
  };
}

export interface WorkflowEdge {
  id: string;
  source: string; // 源节点 ID
  target: string; // 目标节点 ID
  type: 'default' | 'conditional';
  condition?: WorkflowCondition;
}

export interface WorkflowCondition {
  field: string;
  operator: 'equals' | 'notEquals' | 'contains' | 'greaterThan' | 'lessThan';
  value: unknown;
}

/**
 * 工作流执行上下文
 */
export interface WorkflowExecutionContext {
  projectId: string;
  currentNodeId: string;
  variables: Record<string, unknown>;
  executionHistory: WorkflowExecutionStep[];
  startedAt: number;
  completedAt?: number;
  status: 'running' | 'paused' | 'completed' | 'failed';
}

export interface WorkflowExecutionStep {
  nodeId: string;
  startedAt: number;
  completedAt?: number;
  status: WorkflowNodeStatus;
  result?: unknown;
  error?: WorkflowError;
}

/**
 * 用户确认请求
 */
export interface UserConfirmationRequest {
  id: string;
  projectId: string;
  currentStep: WorkflowStepType;
  nextStep: WorkflowStepType;
  reason: string;
  aiConfidence: number;
  timestamp: number;

  // 相关数据预览
  preview?: {
    currentStepData?: unknown;
    nextStepRequirements?: string[];
  };
}

export interface UserConfirmationResponse {
  requestId: string;
  approved: boolean;
  timestamp: number;
  feedback?: string;
  modifications?: Record<string, unknown>;
}

/**
 * 工作流事件
 */
export enum WorkflowEventType {
  WORKFLOW_STARTED = 'workflow_started',
  WORKFLOW_COMPLETED = 'workflow_completed',
  NODE_STARTED = 'node_started',
  NODE_COMPLETED = 'node_completed',
  NODE_FAILED = 'node_failed',
  WORKFLOW_PAUSED = 'workflow_paused',
  WORKFLOW_RESUMED = 'workflow_resumed',
  CONFIRMATION_REQUESTED = 'confirmation_requested',
  CONFIRMATION_RECEIVED = 'confirmation_received',
}

export interface WorkflowEvent {
  type: WorkflowEventType;
  projectId: string;
  nodeId?: string;
  timestamp: number;
  data?: unknown;
}
