/**
 * IPC 通信类型定义
 * 主进程和渲染进程之间的类型安全通信接口
 */

import type { Project, ProjectStatus } from './Project';
import type { Asset, AssetFilter, AssetType } from './Asset';
import type { UserConfirmationResponse, WorkflowEvent } from './Workflow';

/**
 * IPC 通道名称
 */
export const IPC_CHANNELS = {
  // 项目相关
  PROJECT_CREATE: 'project:create',
  PROJECT_GET: 'project:get',
  PROJECT_UPDATE: 'project:update',
  PROJECT_DELETE: 'project:delete',
  PROJECT_LIST: 'project:list',
  PROJECT_EXPORT: 'project:export',
  PROJECT_IMPORT: 'project:import',

  // 资产相关
  ASSET_CREATE: 'asset:create',
  ASSET_GET: 'asset:get',
  ASSET_UPDATE: 'asset:update',
  ASSET_DELETE: 'asset:delete',
  ASSET_LIST: 'asset:list',
  ASSET_SEARCH: 'asset:search',

  // 工作流相关
  WORKFLOW_START: 'workflow:start',
  WORKFLOW_PAUSE: 'workflow:pause',
  WORKFLOW_RESUME: 'workflow:resume',
  WORKFLOW_STEP_EXECUTE: 'workflow:step:execute',
  WORKFLOW_GET_STATE: 'workflow:get-state',

  // 用户确认
  CONFIRMATION_REQUEST: 'confirmation:request',
  CONFIRMATION_RESPONSE: 'confirmation:response',

  // 技能相关
  SKILL_LIST: 'skill:list',
  SKILL_EXECUTE: 'skill:execute',
  SKILL_GET_METADATA: 'skill:get-metadata',

  // 事件通知（主进程 -> 渲染进程）
  EVENT_WORKFLOW: 'event:workflow',
  EVENT_PROGRESS: 'event:progress',
  EVENT_ERROR: 'event:error',
} as const;

/**
 * IPC 请求和响应类型
 */

// 项目相关
export interface CreateProjectRequest {
  name: string;
  description?: string;
}

export interface CreateProjectResponse {
  project: Project;
}

export interface GetProjectRequest {
  id: string;
}

export interface GetProjectResponse {
  project: Project;
}

export interface UpdateProjectRequest {
  id: string;
  updates: Partial<Project>;
}

export interface UpdateProjectResponse {
  project: Project;
}

export interface DeleteProjectRequest {
  id: string;
}

export interface DeleteProjectResponse {
  success: boolean;
}

export interface ListProjectsRequest {
  status?: ProjectStatus;
  limit?: number;
  offset?: number;
}

export interface ListProjectsResponse {
  projects: Project[];
  total: number;
}

// 资产相关
export interface CreateAssetRequest {
  type: AssetType;
  name: string;
  description: string;
  projectId: string;
  data: Record<string, unknown>;
}

export interface CreateAssetResponse {
  asset: Asset;
}

export interface GetAssetRequest {
  id: string;
}

export interface GetAssetResponse {
  asset: Asset;
}

export interface UpdateAssetRequest {
  id: string;
  updates: Partial<Asset>;
}

export interface UpdateAssetResponse {
  asset: Asset;
}

export interface DeleteAssetRequest {
  id: string;
}

export interface DeleteAssetResponse {
  success: boolean;
}

export interface ListAssetsRequest {
  filter?: AssetFilter;
  limit?: number;
  offset?: number;
}

export interface ListAssetsResponse {
  assets: Asset[];
  total: number;
}

// 工作流相关
export interface StartWorkflowRequest {
  projectId: string;
  fromStep?: string;
}

export interface StartWorkflowResponse {
  success: boolean;
  executionId: string;
}

export interface ExecuteStepRequest {
  projectId: string;
  stepType: string;
  config?: Record<string, unknown>;
}

export interface ExecuteStepResponse {
  success: boolean;
  result?: unknown;
  error?: string;
}

// 技能相关
export interface ListSkillsRequest {
  workflowStep?: string;
}

export interface ListSkillsResponse {
  skills: Array<{
    id: string;
    name: string;
    description: string;
    workflowStep: string;
  }>;
}

export interface ExecuteSkillRequest {
  skillId: string;
  projectId: string;
  input: unknown;
  config?: Record<string, unknown>;
}

export interface ExecuteSkillResponse {
  success: boolean;
  data?: unknown;
  error?: {
    code: string;
    message: string;
  };
}

/**
 * IPC 错误响应
 */
export interface IPCErrorResponse {
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

/**
 * IPC 事件数据
 */
export interface WorkflowEventData {
  event: WorkflowEvent;
}

export interface ProgressEventData {
  projectId: string;
  skillId: string;
  percentage: number;
  message: string;
}

export interface ErrorEventData {
  projectId?: string;
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

/**
 * 类型安全的 IPC 调用
 */
export type IPCRequestMap = {
  [IPC_CHANNELS.PROJECT_CREATE]: [CreateProjectRequest, CreateProjectResponse];
  [IPC_CHANNELS.PROJECT_GET]: [GetProjectRequest, GetProjectResponse];
  [IPC_CHANNELS.PROJECT_UPDATE]: [UpdateProjectRequest, UpdateProjectResponse];
  [IPC_CHANNELS.PROJECT_DELETE]: [DeleteProjectRequest, DeleteProjectResponse];
  [IPC_CHANNELS.PROJECT_LIST]: [ListProjectsRequest, ListProjectsResponse];

  [IPC_CHANNELS.ASSET_CREATE]: [CreateAssetRequest, CreateAssetResponse];
  [IPC_CHANNELS.ASSET_GET]: [GetAssetRequest, GetAssetResponse];
  [IPC_CHANNELS.ASSET_UPDATE]: [UpdateAssetRequest, UpdateAssetResponse];
  [IPC_CHANNELS.ASSET_DELETE]: [DeleteAssetRequest, DeleteAssetResponse];
  [IPC_CHANNELS.ASSET_LIST]: [ListAssetsRequest, ListAssetsResponse];

  [IPC_CHANNELS.WORKFLOW_START]: [StartWorkflowRequest, StartWorkflowResponse];
  [IPC_CHANNELS.WORKFLOW_STEP_EXECUTE]: [ExecuteStepRequest, ExecuteStepResponse];

  [IPC_CHANNELS.SKILL_LIST]: [ListSkillsRequest, ListSkillsResponse];
  [IPC_CHANNELS.SKILL_EXECUTE]: [ExecuteSkillRequest, ExecuteSkillResponse];

  [IPC_CHANNELS.CONFIRMATION_RESPONSE]: [UserConfirmationResponse, { success: boolean }];
};
