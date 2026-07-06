/**
 * 技能相关 IPC 处理器
 */

import { ipcMain } from 'electron';
import { skillManager } from '../services/skill-manager';
import { aiServiceManager } from '../services/ai';
import { fileSystemService } from '../services/file-system';
import type {
  ListSkillsRequest,
  ListSkillsResponse,
  ExecuteSkillRequest,
  ExecuteSkillResponse,
} from '../../shared/types';

export function registerSkillHandlers(): void {
  // 列出技能
  ipcMain.handle('skill:list', async (_, request: ListSkillsRequest) => {
    try {
      const registrations = skillManager.listSkills(request.workflowStep);

      const skills = registrations.map((reg) => ({
        id: reg.metadata.id,
        name: reg.metadata.name,
        description: reg.metadata.description,
        workflowStep: reg.metadata.workflowStep,
      }));

      const response: ListSkillsResponse = { skills };
      return response;
    } catch (error) {
      throw new Error(`Failed to list skills: ${error}`);
    }
  });

  // 执行技能
  ipcMain.handle('skill:execute', async (_, request: ExecuteSkillRequest) => {
    try {
      // 构建执行上下文
      const context = {
        projectId: request.projectId,
        skillId: request.skillId,
        input: request.input,
        config: request.config,
        projectData: {},
        services: {
          ai: aiServiceManager.getActiveService(),
          fileSystem: fileSystemService as any,
          logger: console,
        },
      };

      // 执行技能
      const result = await skillManager.executeSkill(request.skillId, context);

      const response: ExecuteSkillResponse = {
        success: result.success,
        data: result.data,
        error: result.error,
      };
      return response;
    } catch (error) {
      throw new Error(`Failed to execute skill: ${error}`);
    }
  });

  // 获取技能元数据
  ipcMain.handle('skill:get-metadata', async (_, request: { skillId: string }) => {
    try {
      const skill = skillManager.getSkill(request.skillId);
      if (!skill) {
        throw new Error(`Skill not found: ${request.skillId}`);
      }

      return { metadata: skill.metadata };
    } catch (error) {
      throw new Error(`Failed to get skill metadata: ${error}`);
    }
  });
}
