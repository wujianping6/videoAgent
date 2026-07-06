/**
 * 工作流相关 IPC 处理器
 */

import { ipcMain } from 'electron';
import { workflowEngine } from '../workflow';
import type {
  StartWorkflowRequest,
  StartWorkflowResponse,
  ExecuteStepRequest,
  ExecuteStepResponse,
} from '../../shared/types';

export function registerWorkflowHandlers(): void {
  // 启动工作流
  ipcMain.handle('workflow:start', async (_, request: StartWorkflowRequest) => {
    try {
      // 这里应该从项目中加载工作流图
      // 暂时创建一个简单的工作流图
      const graph = {
        id: generateId(),
        projectId: request.projectId,
        nodes: [],
        edges: [],
        metadata: {
          createdAt: Date.now(),
          updatedAt: Date.now(),
          version: 1,
        },
      };

      const executionId = await workflowEngine.startWorkflow(request.projectId, graph);

      const response: StartWorkflowResponse = {
        success: true,
        executionId,
      };
      return response;
    } catch (error) {
      throw new Error(`Failed to start workflow: ${error}`);
    }
  });

  // 暂停工作流
  ipcMain.handle('workflow:pause', async (_, request: { projectId: string }) => {
    try {
      workflowEngine.pauseWorkflow(request.projectId);
      return { success: true };
    } catch (error) {
      throw new Error(`Failed to pause workflow: ${error}`);
    }
  });

  // 恢复工作流
  ipcMain.handle('workflow:resume', async (_, request: { projectId: string }) => {
    try {
      workflowEngine.resumeWorkflow(request.projectId);
      return { success: true };
    } catch (error) {
      throw new Error(`Failed to resume workflow: ${error}`);
    }
  });

  // 执行步骤
  ipcMain.handle('workflow:step:execute', async (_, request: ExecuteStepRequest) => {
    try {
      const result = await workflowEngine.executeNode(
        request.projectId,
        request.stepType,
        request.config
      );

      const response: ExecuteStepResponse = {
        success: result.success,
        result: result.result,
        error: result.error,
      };
      return response;
    } catch (error) {
      throw new Error(`Failed to execute step: ${error}`);
    }
  });

  // 获取工作流状态
  ipcMain.handle('workflow:get-state', async (_, request: { projectId: string }) => {
    try {
      const state = workflowEngine.getWorkflowState(request.projectId);
      return { state };
    } catch (error) {
      throw new Error(`Failed to get workflow state: ${error}`);
    }
  });
}

// 生成 ID 的辅助函数
function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}
