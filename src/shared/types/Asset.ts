/**
 * 资产类型定义（角色、道具、场景）
 */

export enum AssetType {
  CHARACTER = 'character',
  PROP = 'prop',
  SCENE = 'scene',
}

export interface BaseAsset {
  id: string;
  type: AssetType;
  name: string;
  description: string;
  createdAt: number;
  updatedAt: number;
  version: number;

  // 关联的项目
  projectIds: string[];

  // 资产文件
  files: AssetFile[];

  // 标签和分类
  tags: string[];
  metadata: Record<string, unknown>;
}

export interface AssetFile {
  id: string;
  type: 'image' | 'model' | 'audio' | 'config';
  url: string;
  filePath: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  createdAt: number;
}

/**
 * 角色资产
 */
export interface Character extends BaseAsset {
  type: AssetType.CHARACTER;

  // 角色属性
  attributes: {
    age?: number;
    gender?: string;
    occupation?: string;
    personality: string[];
    appearance: string;
    voiceDescription?: string;
  };

  // 角色关系
  relationships?: {
    characterId: string;
    relationship: string;
  }[];

  // 角色状态
  expressions?: CharacterExpression[];
  poses?: CharacterPose[];
}

export interface CharacterExpression {
  id: string;
  name: string;
  description: string;
  imageUrl?: string;
}

export interface CharacterPose {
  id: string;
  name: string;
  description: string;
  imageUrl?: string;
}

/**
 * 道具资产
 */
export interface Prop extends BaseAsset {
  type: AssetType.PROP;

  // 道具属性
  attributes: {
    size?: 'small' | 'medium' | 'large';
    material?: string;
    color?: string;
    function?: string;
  };

  // 道具状态
  variants?: PropVariant[];
}

export interface PropVariant {
  id: string;
  name: string;
  description: string;
  imageUrl?: string;
}

/**
 * 场景资产
 */
export interface Scene extends BaseAsset {
  type: AssetType.SCENE;

  // 场景属性
  attributes: {
    location: string;
    timeOfDay: 'morning' | 'afternoon' | 'evening' | 'night';
    weather?: string;
    lighting?: string;
    mood: string;
    environment: 'indoor' | 'outdoor';
  };

  // 场景元素
  elements?: SceneElement[];
}

export interface SceneElement {
  id: string;
  type: 'prop' | 'furniture' | 'decoration' | 'background';
  name: string;
  position?: {
    x: number;
    y: number;
    z?: number;
  };
  propId?: string; // 关联到道具资产
}

/**
 * 资产联合类型
 */
export type Asset = Character | Prop | Scene;

/**
 * 资产版本历史
 */
export interface AssetVersion {
  id: string;
  assetId: string;
  version: number;
  changes: string;
  createdBy: 'user' | 'ai';
  createdAt: number;
  snapshot: Partial<Asset>;
}

/**
 * 资产库过滤器
 */
export interface AssetFilter {
  type?: AssetType;
  projectId?: string;
  tags?: string[];
  searchQuery?: string;
  sortBy?: 'name' | 'createdAt' | 'updatedAt';
  sortOrder?: 'asc' | 'desc';
}
