/**
 * 技能系统类型定义
 */

import type { WorkflowStepType } from './Project';

/**
 * 技能接口
 */
export interface ISkill {
  // 元信息
  readonly metadata: SkillMetadata;

  // 生命周期方法
  initialize(): Promise<void>;
  execute(context: SkillExecutionContext): Promise<SkillExecutionResult>;
  validate(input: unknown): Promise<ValidationResult>;
  canProceed(result: SkillExecutionResult): Promise<boolean>;
  cleanup(): Promise<void>;
}

/**
 * 技能元信息
 */
export interface SkillMetadata {
  id: string;
  name: string;
  description: string;
  version: string;
  author?: string;

  // 关联的工作流步骤
  workflowStep: WorkflowStepType;

  // 依赖
  dependencies?: SkillDependency[];

  // 配置模式
  configSchema?: Record<string, unknown>; // JSON Schema

  // 能力标签
  capabilities: string[];

  // AI 提供商要求
  requiredAICapabilities?: ('text-generation' | 'image-generation' | 'video-generation')[];
}

export interface SkillDependency {
  skillId: string;
  version: string;
  optional?: boolean;
}

/**
 * 技能执行上下文
 */
export interface SkillExecutionContext {
  projectId: string;
  skillId: string;

  // 输入数据
  input: unknown;
  config?: Record<string, unknown>;

  // 项目数据访问
  projectData: {
    script?: unknown;
    characters?: unknown[];
    scenes?: unknown[];
    props?: unknown[];
    storyboard?: unknown;
  };

  // 服务访问
  services: {
    ai: IAIService;
    fileSystem: IFileSystemService;
    logger: ILogger;
  };

  // 进度回调
  onProgress?: (progress: SkillProgress) => void;
}

export interface SkillProgress {
  percentage: number;
  message: string;
  currentStep?: string;
  totalSteps?: number;
}

/**
 * 技能执行结果
 */
export interface SkillExecutionResult {
  success: boolean;
  data?: unknown;
  error?: {
    code: string;
    message: string;
    details?: unknown;
  };

  // 执行统计
  stats?: {
    executionTime: number;
    aiTokensUsed?: number;
    cost?: number;
  };

  // 生成的资产
  generatedAssets?: {
    type: 'character' | 'prop' | 'scene' | 'file';
    id: string;
    data: unknown;
  }[];

  // AI 评估
  aiEvaluation?: {
    quality: number; // 0-1
    completeness: number; // 0-1
    suggestions?: string[];
  };
}

/**
 * 验证结果
 */
export interface ValidationResult {
  valid: boolean;
  errors?: ValidationError[];
  warnings?: ValidationWarning[];
}

export interface ValidationError {
  field?: string;
  message: string;
  code: string;
}

export interface ValidationWarning {
  field?: string;
  message: string;
}

/**
 * AI 服务接口
 */
export interface IAIService {
  generateText(prompt: string, options?: AITextOptions): Promise<string>;
  generateImage(prompt: string, options?: AIImageOptions): Promise<string>;
  generateVideo(prompt: string, options?: AIVideoOptions): Promise<string>;
  analyze(content: unknown, task: string): Promise<unknown>;
  validateApiKey(): Promise<boolean>;
}

export interface AITextOptions {
  model?: string;
  maxTokens?: number;
  temperature?: number;
  systemPrompt?: string;
}

export interface AIImageOptions {
  model?: string;
  size?: string;
  style?: string;
  negativePrompt?: string;
}

export interface AIVideoOptions {
  model?: string;
  duration?: number;
  fps?: number;
  resolution?: string;
}

/**
 * 文件系统服务接口
 */
export interface IFileSystemService {
  readFile(path: string): Promise<Buffer>;
  writeFile(path: string, data: Buffer | string): Promise<void>;
  deleteFile(path: string): Promise<void>;
  exists(path: string): Promise<boolean>;
  getProjectPath(projectId: string): string;
  getAssetPath(assetId: string): string;
}

/**
 * 日志接口
 */
export interface ILogger {
  debug(message: string, ...args: unknown[]): void;
  info(message: string, ...args: unknown[]): void;
  warn(message: string, ...args: unknown[]): void;
  error(message: string, error?: Error, ...args: unknown[]): void;
}

/**
 * 技能注册信息
 */
export interface SkillRegistration {
  metadata: SkillMetadata;
  skillClass: new () => ISkill;
  enabled: boolean;
  loadedAt: number;
}
