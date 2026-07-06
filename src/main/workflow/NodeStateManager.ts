/**
 * 节点状态管理器
 * 负责管理工作流节点的状态
 */

import type { WorkflowNode, WorkflowNodeStatus } from '../../shared/types';

export class NodeStateManager {
  private nodeStates: Map<string, Map<string, WorkflowNodeStatus>> = new Map();

  /**
   * 更新节点状态
   */
  async updateNodeStatus(
    projectId: string,
    nodeId: string,
    status: WorkflowNodeStatus
  ): Promise<void> {
    let projectStates = this.nodeStates.get(projectId);
    if (!projectStates) {
      projectStates = new Map();
      this.nodeStates.set(projectId, projectStates);
    }

    projectStates.set(nodeId, status);
  }

  /**
   * 获取节点状态
   */
  getNodeStatus(projectId: string, nodeId: string): WorkflowNodeStatus | undefined {
    return this.nodeStates.get(projectId)?.get(nodeId);
  }

  /**
   * 获取项目所有节点状态
   */
  getProjectNodeStates(projectId: string): Map<string, WorkflowNodeStatus> {
    return this.nodeStates.get(projectId) || new Map();
  }

  /**
   * 清除项目状态
   */
  clearProjectStates(projectId: string): void {
    this.nodeStates.delete(projectId);
  }

  /**
   * 检查节点是否可以执行
   */
  canExecuteNode(projectId: string, _nodeId: string, node: WorkflowNode): boolean {
    // 检查所有前置节点是否已完成
    for (const inputId of node.inputs) {
      const status = this.getNodeStatus(projectId, inputId);
      if (status !== 'completed') {
        return false;
      }
    }

    return true;
  }

  /**
   * 获取可执行的节点列表
   */
  getExecutableNodes(projectId: string, nodes: WorkflowNode[]): WorkflowNode[] {
    return nodes.filter(
      (node) =>
        this.getNodeStatus(projectId, node.id) === 'pending' &&
        this.canExecuteNode(projectId, node.id, node)
    );
  }
}
