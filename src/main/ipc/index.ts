/**
 * IPC 处理器注册入口
 */

import { registerProjectHandlers } from './project-handler';
import { registerAssetHandlers } from './asset-handler';
import { registerWorkflowHandlers } from './workflow-handler';
import { registerSkillHandlers } from './skill-handler';

/**
 * 注册所有 IPC 处理器
 */
export function registerAllHandlers(): void {
  registerProjectHandlers();
  registerAssetHandlers();
  registerWorkflowHandlers();
  registerSkillHandlers();
}
