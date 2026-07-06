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
import { ProgressEvaluator } from './ProgressEvaluator';
import { fileSystemService } from '../services/file-system';
import { EventEmitter } from 'events';

interface ExecutionLog {
  timestamp: number;
  level: 'info' | 'warn' | 'error';
  message: string;
  nodeId?: string;
  data?: unknown;
}

interface WorkflowSnapshot {
  projectId: string;
  context: WorkflowExecutionContext;
  timestamp: number;
}

export class WorkflowEngine extends EventEmitter {
  private nodeStateManager: NodeStateManager;
  private userConfirmation: UserConfirmation;
  private progressEvaluator: ProgressEvaluator;
  private executionContexts: Map<string, WorkflowExecutionContext> = new Map();
  private executionLogs: Map<string, ExecutionLog[]> = new Map();
  private snapshots: Map<string, WorkflowSnapshot[]> = new Map();

  constructor() {
    super();
    this.nodeStateManager = new NodeStateManager();
    this.userConfirmation = new UserConfirmation();
    this.progressEvaluator = new ProgressEvaluator();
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
    this.executionLogs.set(projectId, []);
    this.snapshots.set(projectId, []);

    this.log(projectId, 'info', `工作流已启动，初始节点: ${context.currentNodeId}`);
    this.createSnapshot(projectId);
    this.emitEvent(WorkflowEventType.WORKFLOW_STARTED, projectId);

    return projectId;
  }

  /**
   * 停止工作流
   */
  async stopWorkflow(projectId: string): Promise<void> {
    const context = this.executionContexts.get(projectId);
    if (context) {
      context.status = 'completed';
      context.completedAt = Date.now();
      this.log(projectId, 'info', '工作流已停止');
      this.emitEvent(WorkflowEventType.WORKFLOW_COMPLETED, projectId);
    }
  }

  /**
   * 暂停工作流
   */
  pauseWorkflow(projectId: string): void {
    const context = this.executionContexts.get(projectId);
    if (context && context.status === 'running') {
      context.status = 'paused';
      this.log(projectId, 'info', '工作流已暂停');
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
      this.log(projectId, 'info', '工作流已恢复');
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

    this.log(projectId, 'info', `开始执行节点: ${nodeId}`, nodeId);

    // 创建快照（用于回退）
    this.createSnapshot(projectId);

    // 更新节点状态为进行中
    await this.nodeStateManager.updateNodeStatus(projectId, nodeId, WorkflowNodeStatus.IN_PROGRESS);

    this.emitEvent(WorkflowEventType.NODE_STARTED, projectId, nodeId);

    const startTime = Date.now();

    try {
      // 这里应该调用对应的技能执行
      // 暂时返回模拟结果
      const result = { nodeId, input, timestamp: Date.now() };

      const endTime = Date.now();
      const duration = endTime - startTime;

      // 记录执行历史
      context.executionHistory.push({
        nodeId,
        startedAt: startTime,
        completedAt: endTime,
        status: WorkflowNodeStatus.COMPLETED,
        result,
      });

      // 更新节点状态为已完成
      await this.nodeStateManager.updateNodeStatus(projectId, nodeId, WorkflowNodeStatus.COMPLETED);

      this.log(projectId, 'info', `节点执行完成: ${nodeId}, 耗时: ${duration}ms`, nodeId, result);
      this.emitEvent(WorkflowEventType.NODE_COMPLETED, projectId, nodeId);

      return { success: true, result };
    } catch (error) {
      // 更新节点状态为错误
      await this.nodeStateManager.updateNodeStatus(projectId, nodeId, WorkflowNodeStatus.ERROR);

      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      this.log(projectId, 'error', `节点执行失败: ${nodeId}, 错误: ${errorMessage}`, nodeId);
      this.emitEvent(WorkflowEventType.NODE_FAILED, projectId, nodeId);

      return {
        success: false,
        error: errorMessage,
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
    reason?: string
  ): Promise<boolean> {
    this.log(projectId, 'info', `请求推进: ${currentNodeId} -> ${nextNodeId}`);

    // 如果没有提供原因，使用 AI 评估
    let evaluationReason = reason || '';
    let aiConfidence = 0.85;

    if (!reason) {
      try {
        const project = await fileSystemService.getProject(projectId);
        const assets = await fileSystemService.listAssets();

        const evaluation = await this.progressEvaluator.evaluate(
          currentNodeId,
          nextNodeId,
          project,
          assets
        );

        evaluationReason = evaluation.reason;
        aiConfidence = evaluation.confidence;

        if (!evaluation.canProceed) {
          this.log(
            projectId,
            'warn',
            `AI 评估不建议推进: ${evaluation.reason}`,
            currentNodeId
          );
        }
      } catch (error) {
        this.log(projectId, 'warn', 'AI 评估失败，使用默认值', currentNodeId);
      }
    }

    // ⚠️ 关键：必须先获得用户确认
    const approved = await this.userConfirmation.request({
      projectId,
      currentNodeId,
      nextNodeId,
      reason: evaluationReason,
      aiConfidence,
    });

    if (!approved) {
      this.log(projectId, 'info', '用户拒绝推进', currentNodeId);
      return false;
    }

    // 用户确认后，更新当前节点
    const context = this.executionContexts.get(projectId);
    if (context) {
      context.currentNodeId = nextNodeId;
      this.createSnapshot(projectId);
      this.log(projectId, 'info', `已推进到节点: ${nextNodeId}`);
    }

    return true;
  }

  /**
   * 回退到上一个节点
   */
  async rollback(projectId: string): Promise<boolean> {
    const snapshots = this.snapshots.get(projectId);
    if (!snapshots || snapshots.length < 2) {
      this.log(projectId, 'warn', '没有可回退的快照');
      return false;
    }

    // 移除当前快照
    snapshots.pop();

    // 恢复到上一个快照
    const previousSnapshot = snapshots[snapshots.length - 1];
    this.executionContexts.set(projectId, { ...previousSnapshot.context });

    this.log(
      projectId,
      'info',
      `已回退到节点: ${previousSnapshot.context.currentNodeId}`
    );
    this.emitEvent(WorkflowEventType.WORKFLOW_PAUSED, projectId);

    return true;
  }

  /**
   * 重做（前进到下一个快照）
   */
  async redo(projectId: string): Promise<boolean> {
    // 这个功能需要更复杂的快照管理
    // 目前简化实现
    this.log(projectId, 'info', '重做功能暂未实现');
    return false;
  }

  /**
   * 获取工作流状态
   */
  getWorkflowState(projectId: string): WorkflowExecutionContext | undefined {
    return this.executionContexts.get(projectId);
  }

  /**
   * 获取执行日志
   */
  getExecutionLogs(projectId: string, limit?: number): ExecutionLog[] {
    const logs = this.executionLogs.get(projectId) || [];
    if (limit) {
      return logs.slice(-limit);
    }
    return logs;
  }

  /**
   * 清除日志
   */
  clearLogs(projectId: string): void {
    this.executionLogs.set(projectId, []);
  }

  /**
   * 获取快照历史
   */
  getSnapshots(projectId: string): WorkflowSnapshot[] {
    return this.snapshots.get(projectId) || [];
  }

  /**
   * 记录日志
   */
  private log(
    projectId: string,
    level: 'info' | 'warn' | 'error',
    message: string,
    nodeId?: string,
    data?: unknown
  ): void {
    const logs = this.executionLogs.get(projectId) || [];
    logs.push({
      timestamp: Date.now(),
      level,
      message,
      nodeId,
      data,
    });

    // 限制日志数量（最多保留1000条）
    if (logs.length > 1000) {
      logs.shift();
    }

    this.executionLogs.set(projectId, logs);

    // 同时输出到控制台
    console.log(`[${level.toUpperCase()}] [${projectId}${nodeId ? `:${nodeId}` : ''}] ${message}`);
  }

  /**
   * 创建快照
   */
  private createSnapshot(projectId: string): void {
    const context = this.executionContexts.get(projectId);
    if (!context) return;

    const snapshots = this.snapshots.get(projectId) || [];
    snapshots.push({
      projectId,
      context: { ...context },
      timestamp: Date.now(),
    });

    // 限制快照数量（最多保留20个）
    if (snapshots.length > 20) {
      snapshots.shift();
    }

    this.snapshots.set(projectId, snapshots);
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

  /**
   * 清理工作流资源
   */
  cleanup(projectId: string): void {
    this.executionContexts.delete(projectId);
    this.executionLogs.delete(projectId);
    this.snapshots.delete(projectId);
    this.log(projectId, 'info', '工作流资源已清理');
  }
}

// 导出单例实例
export const workflowEngine = new WorkflowEngine();
