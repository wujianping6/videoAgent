/**
 * 工作流引擎
 * 负责管理和执行工作流
 */

import {
  WorkflowEventType,
  WorkflowNodeStatus,
} from '../../shared/types';
import type {
  WorkflowGraph,
  WorkflowExecutionContext,
  WorkflowEvent,
} from '../../shared/types';
import { NodeStateManager } from './NodeStateManager';
import { UserConfirmation } from './UserConfirmation';
import { EventEmitter } from 'events';

export class WorkflowEngine extends EventEmitter {
  private nodeStateManager: NodeStateManager;
  private userConfirmation: UserConfirmation;
  private executionContexts: Map<string, WorkflowExecutionContext> = new Map();

  constructor() {
    super();
    this.nodeStateManager = new NodeStateManager();
    this.userConfirmation = new UserConfirmation();
  }

  /**
   * 启动工作流
   */
  async startWorkflow(projectId: string, graph: WorkflowGraph): Promise<string> {
    const context: WorkflowExecutionContext = {
      projectId,
      currentNodeId: graph.nodes[0]?.id || '',
      variables: {},
      executionHistory: [],
      startedAt: Date.now(),
      status: 'running',
    };

    this.executionContexts.set(projectId, context);
    this.emitEvent(WorkflowEventType.WORKFLOW_PAUSED, projectId);

    return projectId;
  }

  /**
   * 暂停工作流
   */
  pauseWorkflow(projectId: string): void {
    const context = this.executionContexts.get(projectId);
    if (context && context.status === 'running') {
      context.status = 'paused';
      this.emitEvent(WorkflowEventType.WORKFLOW_PAUSED, projectId);
    }
  }

  /**
   * 恢复工作流
   */
  resumeWorkflow(projectId: string): void {
    const context = this.executionContexts.get(projectId);
    if (context && context.status === 'paused') {
      context.status = 'running';
      this.emitEvent(WorkflowEventType.WORKFLOW_RESUMED, projectId);
    }
  }

  /**
   * 执行节点
   */
  async executeNode(
    projectId: string,
    nodeId: string,
    input: unknown
  ): Promise<{ success: boolean; result?: unknown; error?: string }> {
    const context = this.executionContexts.get(projectId);
    if (!context) {
      return { success: false, error: 'Workflow not started' };
    }

    // 更新节点状态为进行中
    await this.nodeStateManager.updateNodeStatus(projectId, nodeId, WorkflowNodeStatus.IN_PROGRESS);

    this.emitEvent(WorkflowEventType.NODE_STARTED, projectId, nodeId);

    try {
      // 这里应该调用对应的技能执行
      // 暂时返回模拟结果
      const result = { nodeId, input, timestamp: Date.now() };

      // 记录执行历史
      context.executionHistory.push({
        nodeId,
        startedAt: Date.now(),
        completedAt: Date.now(),
        status: WorkflowNodeStatus.COMPLETED,
        result,
      });

      // 更新节点状态为已完成
      await this.nodeStateManager.updateNodeStatus(projectId, nodeId, WorkflowNodeStatus.COMPLETED);

      this.emitEvent(WorkflowEventType.NODE_COMPLETED, projectId, nodeId);

      return { success: true, result };
    } catch (error) {
      // 更新节点状态为错误
      await this.nodeStateManager.updateNodeStatus(projectId, nodeId, WorkflowNodeStatus.ERROR);

      this.emitEvent(WorkflowEventType.NODE_FAILED, projectId, nodeId);

      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * 推进到下一个节点（需要用户确认）
   */
  async proceedToNext(
    projectId: string,
    currentNodeId: string,
    nextNodeId: string,
    reason: string
  ): Promise<boolean> {
    // ⚠️ 关键：必须先获得用户确认
    const approved = await this.userConfirmation.request({
      projectId,
      currentNodeId,
      nextNodeId,
      reason,
      aiConfidence: 0.85, // 这应该由 AI 评估
    });

    if (!approved) {
      return false;
    }

    // 用户确认后，更新当前节点
    const context = this.executionContexts.get(projectId);
    if (context) {
      context.currentNodeId = nextNodeId;
    }

    return true;
  }

  /**
   * 获取工作流状态
   */
  getWorkflowState(projectId: string): WorkflowExecutionContext | undefined {
    return this.executionContexts.get(projectId);
  }

  /**
   * 发送工作流事件
   */
  private emitEvent(type: WorkflowEventType, projectId: string, nodeId?: string): void {
    const event: WorkflowEvent = {
      type,
      projectId,
      nodeId,
      timestamp: Date.now(),
    };

    this.emit('workflow-event', event);
  }
}

// 导出单例实例
export const workflowEngine = new WorkflowEngine();
