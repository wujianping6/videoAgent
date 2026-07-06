/**
 * 项目相关 IPC 处理器
 */

import { ipcMain } from 'electron';
import { fileSystemService } from '../services/file-system';
import { ProjectStatus } from '../../shared/types';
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
} from '../../shared/types';

// 日志工具
function logIPC(channel: string, action: string, data?: unknown): void {
  const timestamp = new Date().toISOString();
  console.log(`[IPC] [${timestamp}] ${channel} - ${action}`, data || '');
}

// 错误处理包装器
function wrapHandler<T, R>(
  channel: string,
  handler: (request: T) => Promise<R>
): (event: Electron.IpcMainInvokeEvent, request: T) => Promise<R> {
  return async (_, request: T) => {
    logIPC(channel, 'received', request);
    try {
      const result = await handler(request);
      logIPC(channel, 'success');
      return result;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      logIPC(channel, 'error', errorMessage);
      throw new Error(`[${channel}] ${errorMessage}`);
    }
  };
}

// 验证请求
function validateCreateProjectRequest(request: CreateProjectRequest): void {
  if (!request.name || request.name.trim().length === 0) {
    throw new Error('项目名称不能为空');
  }
  if (request.name.length > 100) {
    throw new Error('项目名称不能超过 100 个字符');
  }
}

export function registerProjectHandlers(): void {
  // 创建项目
  ipcMain.handle(
    'project:create',
    wrapHandler<CreateProjectRequest, CreateProjectResponse>('project:create', async (request) => {
      validateCreateProjectRequest(request);

      const project = {
        id: generateId(),
        name: request.name.trim(),
        description: request.description?.trim() || '',
        status: ProjectStatus.DRAFT,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        currentStep: 'script-design' as const,
        workflowState: {
          steps: {
            'script-design': { status: 'pending' as const, canProceed: false },
            'character-design': { status: 'pending' as const, canProceed: false },
            'scene-design': { status: 'pending' as const, canProceed: false },
            'prop-design': { status: 'pending' as const, canProceed: false },
            'storyboard-design': { status: 'pending' as const, canProceed: false },
            'video-production': { status: 'pending' as const, canProceed: false },
          },
          history: [],
        },
        assetIds: {
          characters: [],
          props: [],
          scenes: [],
        },
        metadata: {},
      };

      await fileSystemService.createProject(project);

      return { project };
    })
  );

  // 获取项目
  ipcMain.handle(
    'project:get',
    wrapHandler<GetProjectRequest, GetProjectResponse>('project:get', async (request) => {
      if (!request.id) {
        throw new Error('项目 ID 不能为空');
      }

      const project = await fileSystemService.getProject(request.id);
      return { project };
    })
  );

  // 更新项目
  ipcMain.handle(
    'project:update',
    wrapHandler<UpdateProjectRequest, UpdateProjectResponse>('project:update', async (request) => {
      if (!request.id) {
        throw new Error('项目 ID 不能为空');
      }

      const existingProject = await fileSystemService.getProject(request.id);
      const updatedProject = {
        ...existingProject,
        ...request.updates,
        id: existingProject.id, // 确保 ID 不会被修改
        createdAt: existingProject.createdAt, // 确保创建时间不会被修改
        updatedAt: Date.now(),
      };

      await fileSystemService.updateProject(updatedProject);

      return { project: updatedProject };
    })
  );

  // 删除项目
  ipcMain.handle(
    'project:delete',
    wrapHandler<DeleteProjectRequest, DeleteProjectResponse>('project:delete', async (request) => {
      if (!request.id) {
        throw new Error('项目 ID 不能为空');
      }

      // 检查项目是否存在
      const exists = await fileSystemService.projectExists(request.id);
      if (!exists) {
        throw new Error(`项目不存在: ${request.id}`);
      }

      await fileSystemService.deleteProject(request.id);
      return { success: true };
    })
  );

  // 列出项目
  ipcMain.handle(
    'project:list',
    wrapHandler<ListProjectsRequest, ListProjectsResponse>('project:list', async (request) => {
      let projects = await fileSystemService.listProjects();

      // 按状态过滤
      if (request.status) {
        projects = projects.filter((p) => p.status === request.status);
      }

      // 排序（默认按更新时间降序）
      projects.sort((a, b) => b.updatedAt - a.updatedAt);

      // 分页
      const offset = request.offset || 0;
      const limit = Math.min(request.limit || 50, 100); // 最多返回 100 个
      const paginatedProjects = projects.slice(offset, offset + limit);

      return {
        projects: paginatedProjects,
        total: projects.length,
      };
    })
  );
}

// 生成 ID 的辅助函数
function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}
