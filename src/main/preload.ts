/**
 * Preload 脚本
 * 为渲染进程提供类型安全的 IPC 接口
 */

import { contextBridge, ipcRenderer } from 'electron';
import type {
  CreateProjectRequest,
  CreateProjectResponse,
  GetProjectRequest,
  GetProjectResponse,
  UpdateProjectRequest,
  UpdateProjectResponse,
  DeleteProjectRequest,
  DeleteProjectResponse,
  ListProjectsRequest,
  ListProjectsResponse,
} from '../shared/types';

// 暴露给渲染进程的 API
const electronAPI = {
  // 项目相关 API
  createProject: (request: CreateProjectRequest): Promise<CreateProjectResponse> => {
    return ipcRenderer.invoke('project:create', request);
  },

  getProject: (request: GetProjectRequest): Promise<GetProjectResponse> => {
    return ipcRenderer.invoke('project:get', request);
  },

  updateProject: (request: UpdateProjectRequest): Promise<UpdateProjectResponse> => {
    return ipcRenderer.invoke('project:update', request);
  },

  deleteProject: (request: DeleteProjectRequest): Promise<DeleteProjectResponse> => {
    return ipcRenderer.invoke('project:delete', request);
  },

  listProjects: (request: ListProjectsRequest): Promise<ListProjectsResponse> => {
    return ipcRenderer.invoke('project:list', request);
  },

  // 工作流相关 API
  startWorkflow: (request: { projectId: string }): Promise<{ success: boolean; executionId: string }> => {
    return ipcRenderer.invoke('workflow:start', request);
  },

  stopWorkflow: (request: { projectId: string }): Promise<{ success: boolean }> => {
    return ipcRenderer.invoke('workflow:stop', request);
  },

  pauseWorkflow: (request: { projectId: string }): Promise<{ success: boolean }> => {
    return ipcRenderer.invoke('workflow:pause', request);
  },

  resumeWorkflow: (request: { projectId: string }): Promise<{ success: boolean }> => {
    return ipcRenderer.invoke('workflow:resume', request);
  },

  getWorkflowState: (request: { projectId: string }): Promise<{ state: unknown }> => {
    return ipcRenderer.invoke('workflow:get-state', request);
  },

  // 事件监听
  on: (channel: string, callback: (...args: unknown[]) => void) => {
    const subscription = (_event: Electron.IpcRendererEvent, ...args: unknown[]) =>
      callback(...args);
    ipcRenderer.on(channel, subscription);

    // 返回取消订阅函数
    return () => {
      ipcRenderer.removeListener(channel, subscription);
    };
  },

  // 单次监听
  once: (channel: string, callback: (...args: unknown[]) => void) => {
    ipcRenderer.once(channel, (_event, ...args) => callback(...args));
  },

  // 平台信息
  platform: process.platform,
};

// 暴露到渲染进程
contextBridge.exposeInMainWorld('electronAPI', electronAPI);

// 类型声明（供渲染进程使用）
export type ElectronAPI = typeof electronAPI;
