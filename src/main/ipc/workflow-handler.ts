/**
 * 工作流相关 IPC 处理器
 */

import { ipcMain } from 'electron';
import { workflowEngine } from '../workflow';
import { fileSystemService } from '../services/file-system';
import type {
  StartWorkflowRequest,
  StartWorkflowResponse,
  ExecuteStepRequest,
  ExecuteStepResponse,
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

export function registerWorkflowHandlers(): void {
  // 启动工作流
  ipcMain.handle(
    'workflow:start',
    wrapHandler<StartWorkflowRequest, StartWorkflowResponse>('workflow:start', async (request) => {
      if (!request.projectId) {
        throw new Error('项目 ID 不能为空');
      }

      // 验证项目是否存在
      const project = await fileSystemService.getProject(request.projectId);

      // 创建工作流图（基于项目的当前步骤）
      const graph = {
        id: generateId(),
        projectId: request.projectId,
        nodes: [
          {
            id: 'script-design',
            type: 'script-design' as const,
            label: '剧本设计',
            status: project.workflowState.steps['script-design'].status as any,
            position: { x: 0, y: 0 },
            inputs: [],
            outputs: ['character-design'],
            data: {},
            metadata: { createdAt: Date.now(), updatedAt: Date.now() },
          },
          {
            id: 'character-design',
            type: 'character-design' as const,
            label: '角色设计',
            status: project.workflowState.steps['character-design'].status as any,
            position: { x: 200, y: 0 },
            inputs: ['script-design'],
            outputs: ['scene-design'],
            data: {},
            metadata: { createdAt: Date.now(), updatedAt: Date.now() },
          },
          // 可以继续添加其他节点...
        ],
        edges: [
          {
            id: 'edge-1',
            source: 'script-design',
            target: 'character-design',
            type: 'default' as const,
          },
        ],
        metadata: {
          createdAt: Date.now(),
          updatedAt: Date.now(),
          version: 1,
        },
      };

      const executionId = await workflowEngine.startWorkflow(request.projectId, graph);

      return {
        success: true,
        executionId,
      };
    })
  );

  // 停止工作流
  ipcMain.handle(
    'workflow:stop',
    wrapHandler<{ projectId: string }, { success: boolean }>('workflow:stop', async (request) => {
      if (!request.projectId) {
        throw new Error('项目 ID 不能为空');
      }

      await workflowEngine.stopWorkflow(request.projectId);
      return { success: true };
    })
  );

  // 暂停工作流
  ipcMain.handle(
    'workflow:pause',
    wrapHandler<{ projectId: string }, { success: boolean }>('workflow:pause', async (request) => {
      if (!request.projectId) {
        throw new Error('项目 ID 不能为空');
      }

      workflowEngine.pauseWorkflow(request.projectId);
      return { success: true };
    })
  );

  // 恢复工作流
  ipcMain.handle(
    'workflow:resume',
    wrapHandler<{ projectId: string }, { success: boolean }>(
      'workflow:resume',
      async (request) => {
        if (!request.projectId) {
          throw new Error('项目 ID 不能为空');
        }

        workflowEngine.resumeWorkflow(request.projectId);
        return { success: true };
      }
    )
  );

  // 执行节点
  ipcMain.handle(
    'workflow:step:execute',
    wrapHandler<ExecuteStepRequest, ExecuteStepResponse>(
      'workflow:step:execute',
      async (request) => {
        if (!request.projectId) {
          throw new Error('项目 ID 不能为空');
        }
        if (!request.stepType) {
          throw new Error('步骤类型不能为空');
        }

        const result = await workflowEngine.executeNode(
          request.projectId,
          request.stepType,
          request.config
        );

        return {
          success: result.success,
          result: result.result,
          error: result.error,
        };
      }
    )
  );

  // 推进到下一步
  ipcMain.handle(
    'workflow:proceed',
    wrapHandler<
      { projectId: string; currentNodeId: string; nextNodeId: string; reason?: string },
      { success: boolean }
    >('workflow:proceed', async (request) => {
      if (!request.projectId || !request.currentNodeId || !request.nextNodeId) {
        throw new Error('缺少必要参数');
      }

      const success = await workflowEngine.proceedToNext(
        request.projectId,
        request.currentNodeId,
        request.nextNodeId,
        request.reason
      );

      return { success };
    })
  );

  // 回退
  ipcMain.handle(
    'workflow:rollback',
    wrapHandler<{ projectId: string }, { success: boolean }>(
      'workflow:rollback',
      async (request) => {
        if (!request.projectId) {
          throw new Error('项目 ID 不能为空');
        }

        const success = await workflowEngine.rollback(request.projectId);
        return { success };
      }
    )
  );

  // 获取工作流状态
  ipcMain.handle(
    'workflow:get-state',
    wrapHandler<{ projectId: string }, { state: unknown }>('workflow:get-state', async (request) => {
      if (!request.projectId) {
        throw new Error('项目 ID 不能为空');
      }

      const state = workflowEngine.getWorkflowState(request.projectId);
      return { state };
    })
  );

  // 获取执行日志
  ipcMain.handle(
    'workflow:get-logs',
    wrapHandler<{ projectId: string; limit?: number }, { logs: unknown[] }>(
      'workflow:get-logs',
      async (request) => {
        if (!request.projectId) {
          throw new Error('项目 ID 不能为空');
        }

        const logs = workflowEngine.getExecutionLogs(request.projectId, request.limit);
        return { logs };
      }
    )
  );

  // 获取快照历史
  ipcMain.handle(
    'workflow:get-snapshots',
    wrapHandler<{ projectId: string }, { snapshots: unknown[] }>(
      'workflow:get-snapshots',
      async (request) => {
        if (!request.projectId) {
          throw new Error('项目 ID 不能为空');
        }

        const snapshots = workflowEngine.getSnapshots(request.projectId);
        return { snapshots };
      }
    )
  );
}

// 生成 ID 的辅助函数
function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}
