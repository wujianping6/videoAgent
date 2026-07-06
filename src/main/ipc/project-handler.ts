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

export function registerProjectHandlers(): void {
  // 创建项目
  ipcMain.handle('project:create', async (_, request: CreateProjectRequest) => {
    try {
      const project = {
        id: generateId(),
        name: request.name,
        description: request.description,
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

      const response: CreateProjectResponse = { project };
      return response;
    } catch (error) {
      throw new Error(`Failed to create project: ${error}`);
    }
  });

  // 获取项目
  ipcMain.handle('project:get', async (_, request: GetProjectRequest) => {
    try {
      const project = await fileSystemService.getProject(request.id);
      const response: GetProjectResponse = { project };
      return response;
    } catch (error) {
      throw new Error(`Failed to get project: ${error}`);
    }
  });

  // 更新项目
  ipcMain.handle('project:update', async (_, request: UpdateProjectRequest) => {
    try {
      const existingProject = await fileSystemService.getProject(request.id);
      const updatedProject = {
        ...existingProject,
        ...request.updates,
        updatedAt: Date.now(),
      };

      await fileSystemService.updateProject(updatedProject);

      const response: UpdateProjectResponse = { project: updatedProject };
      return response;
    } catch (error) {
      throw new Error(`Failed to update project: ${error}`);
    }
  });

  // 删除项目
  ipcMain.handle('project:delete', async (_, request: DeleteProjectRequest) => {
    try {
      await fileSystemService.deleteProject(request.id);
      const response: DeleteProjectResponse = { success: true };
      return response;
    } catch (error) {
      throw new Error(`Failed to delete project: ${error}`);
    }
  });

  // 列出项目
  ipcMain.handle('project:list', async (_, request: ListProjectsRequest) => {
    try {
      let projects = await fileSystemService.listProjects();

      // 按状态过滤
      if (request.status) {
        projects = projects.filter((p) => p.status === request.status);
      }

      // 分页
      const offset = request.offset || 0;
      const limit = request.limit || 50;
      const paginatedProjects = projects.slice(offset, offset + limit);

      const response: ListProjectsResponse = {
        projects: paginatedProjects,
        total: projects.length,
      };
      return response;
    } catch (error) {
      throw new Error(`Failed to list projects: ${error}`);
    }
  });
}

// 生成 ID 的辅助函数
function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}
