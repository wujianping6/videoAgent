/**
 * 项目数据结构
 */

export enum ProjectStatus {
  DRAFT = 'draft',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  ARCHIVED = 'archived',
}

export interface Project {
  id: string;
  name: string;
  description?: string;
  status: ProjectStatus;
  createdAt: number;
  updatedAt: number;

  // 工作流相关
  currentStep: WorkflowStepType;
  workflowState: WorkflowState;

  // 资产引用
  assetIds: {
    characters: string[];
    props: string[];
    scenes: string[];
  };

  // 项目数据
  script?: Script;
  storyboard?: Storyboard;
  video?: VideoOutput;

  // 元数据
  metadata: {
    thumbnailUrl?: string;
    duration?: number; // 视频时长（秒）
    tags?: string[];
  };
}

export interface Script {
  id: string;
  content: string;
  scenes: ScriptScene[];
  createdAt: number;
  updatedAt: number;
  version: number;
}

export interface ScriptScene {
  id: string;
  sceneNumber: number;
  location: string;
  timeOfDay: string;
  characters: string[];
  dialogue: ScriptDialogue[];
  action: string;
  notes?: string;
}

export interface ScriptDialogue {
  character: string;
  text: string;
  emotion?: string;
}

export interface Storyboard {
  id: string;
  shots: StoryboardShot[];
  createdAt: number;
  updatedAt: number;
  version: number;
}

export interface StoryboardShot {
  id: string;
  shotNumber: number;
  scriptSceneId: string;

  // 镜头描述
  shotType: 'close-up' | 'medium' | 'wide' | 'extreme-close-up' | 'extreme-wide';
  angle: 'eye-level' | 'high-angle' | 'low-angle' | 'birds-eye' | 'dutch-angle';
  movement?: 'static' | 'pan' | 'tilt' | 'zoom' | 'dolly' | 'tracking';

  // 资产引用
  characterIds: string[];
  propIds: string[];
  sceneAssetId: string;

  // 内容
  description: string;
  dialogue?: string;
  duration: number; // 秒

  // 预览
  thumbnailUrl?: string;
  notes?: string;
}

export interface VideoOutput {
  id: string;
  projectId: string;
  filePath: string;
  duration: number;
  resolution: {
    width: number;
    height: number;
  };
  fps: number;
  format: string;
  fileSize: number;
  createdAt: number;
  thumbnailUrl?: string;
}

export type WorkflowStepType =
  | 'script-design'
  | 'character-design'
  | 'scene-design'
  | 'prop-design'
  | 'storyboard-design'
  | 'video-production';

export interface WorkflowState {
  steps: Record<WorkflowStepType, WorkflowStepState>;
  history: WorkflowHistoryEntry[];
}

export interface WorkflowStepState {
  status: 'pending' | 'in_progress' | 'completed' | 'needs_revision';
  startedAt?: number;
  completedAt?: number;
  error?: string;
  canProceed: boolean;
  aiEvaluation?: {
    reason: string;
    confidence: number;
    suggestedNextStep?: WorkflowStepType;
    timestamp: number;
  };
}

export interface WorkflowHistoryEntry {
  timestamp: number;
  fromStep: WorkflowStepType | null;
  toStep: WorkflowStepType;
  triggeredBy: 'user' | 'ai' | 'system';
  userConfirmed?: boolean;
  reason?: string;
}
