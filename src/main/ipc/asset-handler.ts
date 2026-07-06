/**
 * 资产相关 IPC 处理器
 */

import { ipcMain } from 'electron';
import { fileSystemService } from '../services/file-system';
import type {
  CreateAssetRequest,
  CreateAssetResponse,
  GetAssetRequest,
  GetAssetResponse,
  UpdateAssetRequest,
  UpdateAssetResponse,
  DeleteAssetRequest,
  DeleteAssetResponse,
  ListAssetsRequest,
  ListAssetsResponse,
  AssetType,
} from '../../shared/types';

export function registerAssetHandlers(): void {
  // 创建资产
  ipcMain.handle('asset:create', async (_, request: CreateAssetRequest) => {
    try {
      const asset = {
        id: generateId(),
        type: request.type,
        name: request.name,
        description: request.description,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        version: 1,
        projectIds: [request.projectId],
        files: [],
        tags: [],
        metadata: request.data || {},
        ...createAssetTypeSpecificData(request.type),
      };

      await fileSystemService.createAsset(asset as any);

      const response: CreateAssetResponse = { asset: asset as any };
      return response;
    } catch (error) {
      throw new Error(`Failed to create asset: ${error}`);
    }
  });

  // 获取资产
  ipcMain.handle('asset:get', async (_, request: GetAssetRequest) => {
    try {
      const asset = await fileSystemService.getAsset(request.id);
      const response: GetAssetResponse = { asset };
      return response;
    } catch (error) {
      throw new Error(`Failed to get asset: ${error}`);
    }
  });

  // 更新资产
  ipcMain.handle('asset:update', async (_, request: UpdateAssetRequest) => {
    try {
      const existingAsset = await fileSystemService.getAsset(request.id);
      const updatedAsset = {
        ...existingAsset,
        ...request.updates,
        updatedAt: Date.now(),
        version: existingAsset.version + 1,
      };

      await fileSystemService.updateAsset(updatedAsset as any);

      const response: UpdateAssetResponse = { asset: updatedAsset as any };
      return response;
    } catch (error) {
      throw new Error(`Failed to update asset: ${error}`);
    }
  });

  // 删除资产
  ipcMain.handle('asset:delete', async (_, request: DeleteAssetRequest) => {
    try {
      await fileSystemService.deleteAsset(request.id);
      const response: DeleteAssetResponse = { success: true };
      return response;
    } catch (error) {
      throw new Error(`Failed to delete asset: ${error}`);
    }
  });

  // 列出资产
  ipcMain.handle('asset:list', async (_, request: ListAssetsRequest) => {
    try {
      let assets = await fileSystemService.listAssets();

      // 按类型过滤
      if (request.filter?.type) {
        assets = assets.filter((a) => a.type === request.filter!.type);
      }

      // 按项目过滤
      if (request.filter?.projectId) {
        assets = assets.filter((a) => a.projectIds.includes(request.filter!.projectId!));
      }

      // 分页
      const offset = request.offset || 0;
      const limit = request.limit || 50;
      const paginatedAssets = assets.slice(offset, offset + limit);

      const response: ListAssetsResponse = {
        assets: paginatedAssets,
        total: assets.length,
      };
      return response;
    } catch (error) {
      throw new Error(`Failed to list assets: ${error}`);
    }
  });
}

// 生成 ID 的辅助函数
function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

// 创建资产类型特定数据
function createAssetTypeSpecificData(type: AssetType) {
  switch (type) {
    case 'character':
      return {
        attributes: {
          personality: [],
          appearance: '',
        },
      };
    case 'prop':
      return {
        attributes: {},
      };
    case 'scene':
      return {
        attributes: {
          location: '',
          timeOfDay: 'morning',
          mood: '',
          environment: 'indoor',
        },
      };
    default:
      return {};
  }
}
