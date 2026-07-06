/**
 * 进度评估器
 * 使用 AI 判断工作流是否可以推进到下一步
 */

import { aiServiceManager } from '../services/ai/AIServiceManager';
import type { Project, Asset } from '../../shared/types';

export interface ProgressEvaluation {
  canProceed: boolean;
  confidence: number; // 0-1 之间
  reason: string;
  suggestions?: string[];
  missingItems?: string[];
}

export class ProgressEvaluator {
  /**
   * 评估是否可以从当前步骤推进到下一步
   */
  async evaluate(
    currentStep: string,
    nextStep: string,
    project: Project,
    assets: Asset[]
  ): Promise<ProgressEvaluation> {
    try {
      const aiService = aiServiceManager.getActiveService();

      // 构建评估 prompt
      const prompt = this.buildEvaluationPrompt(currentStep, nextStep, project, assets);

      // 调用 AI 服务进行分析
      const result = await aiService.analyze(
        { currentStep, nextStep, project, assets },
        prompt
      );

      // 解析 AI 返回的结果
      return this.parseEvaluationResult(result);
    } catch (error) {
      console.error('Progress evaluation failed:', error);

      // 降级：返回保守的评估结果
      return {
        canProceed: false,
        confidence: 0,
        reason: '无法进行 AI 评估，请手动检查',
        suggestions: ['检查 AI 服务是否正常', '手动验证当前步骤是否完成'],
      };
    }
  }

  /**
   * 构建评估 prompt
   */
  private buildEvaluationPrompt(
    currentStep: string,
    nextStep: string,
    project: Project,
    assets: Asset[]
  ): string {
    const stepDescriptions: Record<string, string> = {
      'script-design': '剧本设计 - 包含场景、对白、动作描述',
      'character-design': '角色设计 - 包含角色外观、性格、关系',
      'scene-design': '场景设计 - 包含场景描述、氛围、视觉元素',
      'prop-design': '道具设计 - 包含关键道具的外观和用途',
      'storyboard-design': '分镜设计 - 包含镜头安排、构图、运镜',
      'video-production': '视频制作 - 合成最终视频',
    };

    const currentDesc = stepDescriptions[currentStep] || currentStep;
    const nextDesc = stepDescriptions[nextStep] || nextStep;

    return `
你是一个短剧制作流程的专家评估员。请判断当前项目是否可以从「${currentDesc}」推进到「${nextDesc}」。

项目信息：
- 项目名称：${project.name}
- 项目描述：${project.description}
- 当前状态：${project.status}

已完成的资产数量：
- 角色：${assets.filter((a) => a.type === 'character').length} 个
- 场景：${assets.filter((a) => a.type === 'scene').length} 个
- 道具：${assets.filter((a) => a.type === 'prop').length} 个

评估标准：
1. 当前步骤的必要产出是否齐全？
2. 资产的质量是否符合推进标准？
3. 是否满足下一步骤的前置条件？

请以 JSON 格式返回评估结果：
{
  "canProceed": true/false,
  "confidence": 0.0-1.0,
  "reason": "详细说明原因",
  "suggestions": ["如果不能推进，给出改进建议"],
  "missingItems": ["缺少的必要项目"]
}
`;
  }

  /**
   * 解析 AI 评估结果
   */
  private parseEvaluationResult(result: unknown): ProgressEvaluation {
    try {
      if (typeof result === 'string') {
        result = JSON.parse(result);
      }

      const evaluation = result as ProgressEvaluation;

      // 验证必要字段
      if (
        typeof evaluation.canProceed !== 'boolean' ||
        typeof evaluation.confidence !== 'number' ||
        typeof evaluation.reason !== 'string'
      ) {
        throw new Error('Invalid evaluation result format');
      }

      // 确保 confidence 在 0-1 之间
      evaluation.confidence = Math.max(0, Math.min(1, evaluation.confidence));

      return evaluation;
    } catch (error) {
      console.error('Failed to parse evaluation result:', error);

      // 返回保守的结果
      return {
        canProceed: false,
        confidence: 0,
        reason: 'AI 返回结果格式错误',
        suggestions: ['请重新评估或手动检查'],
      };
    }
  }

  /**
   * 评估特定步骤的完成度（0-100）
   */
  async evaluateCompleteness(
    step: string,
    project: Project,
    assets: Asset[]
  ): Promise<number> {
    try {
      const aiService = aiServiceManager.getActiveService();

      const prompt = `
评估「${step}」步骤的完成度（0-100）。

项目信息：
- 项目名称：${project.name}
- 相关资产数量：${assets.length}

请返回一个 0-100 的数字，表示完成百分比。
`;

      const result = await aiService.generateText(prompt);
      const percentage = parseInt(result.match(/\d+/)?.[0] || '0');

      return Math.max(0, Math.min(100, percentage));
    } catch (error) {
      console.error('Completeness evaluation failed:', error);
      return 0;
    }
  }

  /**
   * 批量评估所有步骤的状态
   */
  async evaluateAllSteps(
    project: Project,
    assets: Asset[]
  ): Promise<Map<string, ProgressEvaluation>> {
    const steps = [
      'script-design',
      'character-design',
      'scene-design',
      'prop-design',
      'storyboard-design',
      'video-production',
    ];

    const evaluations = new Map<string, ProgressEvaluation>();

    for (let i = 0; i < steps.length - 1; i++) {
      const currentStep = steps[i];
      const nextStep = steps[i + 1];

      const evaluation = await this.evaluate(currentStep, nextStep, project, assets);
      evaluations.set(currentStep, evaluation);
    }

    return evaluations;
  }
}

// 导出单例实例
export const progressEvaluator = new ProgressEvaluator();
