/**
 * 用户确认机制
 * 处理工作流推进的用户确认
 */

import { BrowserWindow } from 'electron';
import type { UserConfirmationRequest, UserConfirmationResponse } from '../../shared/types';
import { IPC_CHANNELS } from '../../shared/types';

export class UserConfirmation {
  private pendingRequests: Map<string, UserConfirmationRequest> = new Map();

  /**
   * 请求用户确认
   */
  async request(params: {
    projectId: string;
    currentNodeId: string;
    nextNodeId: string;
    reason: string;
    aiConfidence: number;
  }): Promise<boolean> {
    const requestId = `${params.projectId}-${Date.now()}`;

    const request: UserConfirmationRequest = {
      id: requestId,
      projectId: params.projectId,
      currentStep: params.currentNodeId as any, // TODO: 类型转换
      nextStep: params.nextNodeId as any,
      reason: params.reason,
      aiConfidence: params.aiConfidence,
      timestamp: Date.now(),
    };

    this.pendingRequests.set(requestId, request);

    // 发送确认请求到渲染进程
    const mainWindow = BrowserWindow.getAllWindows()[0];
    if (mainWindow) {
      mainWindow.webContents.send(IPC_CHANNELS.CONFIRMATION_REQUEST, request);
    }

    // 等待用户响应（实际应该使用 Promise + event listener）
    return new Promise((resolve) => {
      // 这里暂时返回 true，实际应该等待用户通过 IPC 返回响应
      // TODO: 实现完整的异步确认机制
      setTimeout(() => {
        resolve(true);
      }, 1000);
    });
  }

  /**
   * 处理用户响应
   */
  handleResponse(response: UserConfirmationResponse): void {
    const request = this.pendingRequests.get(response.requestId);
    if (request) {
      // 清理已处理的请求
      this.pendingRequests.delete(response.requestId);
    }
  }

  /**
   * 获取待处理的请求
   */
  getPendingRequests(): UserConfirmationRequest[] {
    return Array.from(this.pendingRequests.values());
  }
}
