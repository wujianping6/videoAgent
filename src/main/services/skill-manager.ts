/**
 * 技能管理器
 * 负责技能的注册、加载和执行
 */

import type {
  ISkill,
  SkillRegistration,
  SkillExecutionContext,
  SkillExecutionResult,
} from '../../shared/types';

export class SkillManager {
  private skills: Map<string, SkillRegistration> = new Map();

  /**
   * 注册技能
   */
  registerSkill(skillClass: new () => ISkill): void {
    const skill = new skillClass();
    const metadata = skill.metadata;

    const registration: SkillRegistration = {
      metadata,
      skillClass,
      enabled: true,
      loadedAt: Date.now(),
    };

    this.skills.set(metadata.id, registration);
  }

  /**
   * 获取技能
   */
  getSkill(skillId: string): ISkill | undefined {
    const registration = this.skills.get(skillId);
    if (!registration || !registration.enabled) {
      return undefined;
    }

    return new registration.skillClass();
  }

  /**
   * 列出所有技能
   */
  listSkills(workflowStep?: string): SkillRegistration[] {
    const allSkills = Array.from(this.skills.values());

    if (workflowStep) {
      return allSkills.filter(
        (reg) => reg.enabled && reg.metadata.workflowStep === workflowStep
      );
    }

    return allSkills.filter((reg) => reg.enabled);
  }

  /**
   * 执行技能
   */
  async executeSkill(
    skillId: string,
    context: SkillExecutionContext
  ): Promise<SkillExecutionResult> {
    const skill = this.getSkill(skillId);
    if (!skill) {
      return {
        success: false,
        error: {
          code: 'SKILL_NOT_FOUND',
          message: `Skill not found: ${skillId}`,
        },
      };
    }

    try {
      // 初始化技能
      await skill.initialize();

      // 验证输入
      const validation = await skill.validate(context.input);
      if (!validation.valid) {
        return {
          success: false,
          error: {
            code: 'VALIDATION_FAILED',
            message: 'Input validation failed',
            details: validation.errors,
          },
        };
      }

      // 执行技能
      const result = await skill.execute(context);

      // 清理
      await skill.cleanup();

      return result;
    } catch (error) {
      return {
        success: false,
        error: {
          code: 'EXECUTION_ERROR',
          message: error instanceof Error ? error.message : 'Unknown error',
        },
      };
    }
  }

  /**
   * 启用/禁用技能
   */
  setSkillEnabled(skillId: string, enabled: boolean): void {
    const registration = this.skills.get(skillId);
    if (registration) {
      registration.enabled = enabled;
    }
  }

  /**
   * 卸载技能
   */
  unregisterSkill(skillId: string): void {
    this.skills.delete(skillId);
  }
}

// 导出单例实例
export const skillManager = new SkillManager();
