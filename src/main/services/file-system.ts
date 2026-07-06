/**
 * 文件系统服务
 * 负责项目和资产数据的持久化
 */

import * as fs from 'fs/promises';
import * as fssync from 'fs';
import * as path from 'path';
import { app } from 'electron';
import type { Project, Asset } from '../../shared/types';

interface WatchCallback {
  (projectId: string, project: Project): void;
}

export class FileSystemService {
  private projectsDir: string;
  private assetsDir: string;
  private backupsDir: string;
  private watchers: Map<string, fssync.FSWatcher> = new Map();
  private autoSaveTimers: Map<string, NodeJS.Timeout> = new Map();
  private watchCallbacks: Map<string, WatchCallback[]> = new Map();

  constructor() {
    const userDataPath = app.getPath('userData');
    this.projectsDir = path.join(userDataPath, 'projects');
    this.assetsDir = path.join(userDataPath, 'assets');
    this.backupsDir = path.join(userDataPath, 'backups');
  }

  /**
   * 初始化文件系统，创建必要的目录
   */
  async initialize(): Promise<void> {
    try {
      await fs.mkdir(this.projectsDir, { recursive: true });
      await fs.mkdir(this.assetsDir, { recursive: true });
      await fs.mkdir(this.backupsDir, { recursive: true });
    } catch (error) {
      throw new Error(`Failed to initialize file system: ${error}`);
    }
  }

  /**
   * 清理资源，停止所有监听
   */
  async cleanup(): Promise<void> {
    // 清理所有文件监听器
    for (const [projectId, watcher] of this.watchers.entries()) {
      watcher.close();
      this.watchers.delete(projectId);
    }

    // 清理所有自动保存定时器
    for (const [projectId, timer] of this.autoSaveTimers.entries()) {
      clearTimeout(timer);
      this.autoSaveTimers.delete(projectId);
    }
  }

  // ==================== 项目操作 ====================

  /**
   * 创建新项目
   */
  async createProject(project: Project): Promise<void> {
    try {
      const projectDir = this.getProjectPath(project.id);
      await fs.mkdir(projectDir, { recursive: true });

      // 保存项目元数据
      await this.saveProjectMetadata(project);

      // 创建项目子目录
      await fs.mkdir(path.join(projectDir, 'scripts'), { recursive: true });
      await fs.mkdir(path.join(projectDir, 'storyboards'), { recursive: true });
      await fs.mkdir(path.join(projectDir, 'videos'), { recursive: true });

      // 创建初始备份
      await this.backupProject(project.id);
    } catch (error) {
      // 创建失败时清理
      await this.deleteProject(project.id).catch(() => {});
      throw new Error(`Failed to create project: ${error}`);
    }
  }

  /**
   * 读取项目
   */
  async getProject(projectId: string): Promise<Project> {
    const projectFile = path.join(this.getProjectPath(projectId), 'project.json');

    try {
      const data = await fs.readFile(projectFile, 'utf-8');
      return JSON.parse(data) as Project;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        throw new Error(`Project not found: ${projectId}`);
      }
      throw error;
    }
  }

  /**
   * 更新项目
   */
  async updateProject(project: Project): Promise<void> {
    try {
      // 更新时间戳
      project.updatedAt = Date.now();

      await this.saveProjectMetadata(project);

      // 触发自动保存
      this.scheduleAutoSave(project.id, project);
    } catch (error) {
      throw new Error(`Failed to update project: ${error}`);
    }
  }

  /**
   * 删除项目
   */
  async deleteProject(projectId: string): Promise<void> {
    try {
      // 停止文件监听
      this.unwatchProject(projectId);

      // 删除项目目录
      const projectDir = this.getProjectPath(projectId);
      await fs.rm(projectDir, { recursive: true, force: true });
    } catch (error) {
      throw new Error(`Failed to delete project: ${error}`);
    }
  }

  /**
   * 列出所有项目
   */
  async listProjects(): Promise<Project[]> {
    try {
      const entries = await fs.readdir(this.projectsDir, { withFileTypes: true });
      const projects: Project[] = [];

      for (const entry of entries) {
        if (entry.isDirectory()) {
          try {
            const project = await this.getProject(entry.name);
            projects.push(project);
          } catch (error) {
            console.error(`Failed to load project ${entry.name}:`, error);
          }
        }
      }

      return projects;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        return [];
      }
      throw error;
    }
  }

  /**
   * 检查项目是否存在
   */
  async projectExists(projectId: string): Promise<boolean> {
    try {
      await fs.access(this.getProjectPath(projectId));
      return true;
    } catch {
      return false;
    }
  }

  // ==================== 资产操作 ====================

  /**
   * 创建资产
   */
  async createAsset(asset: Asset): Promise<void> {
    const assetDir = this.getAssetPath(asset.id);
    await fs.mkdir(assetDir, { recursive: true });
    await this.saveAssetMetadata(asset);
  }

  /**
   * 读取资产
   */
  async getAsset(assetId: string): Promise<Asset> {
    const assetFile = path.join(this.getAssetPath(assetId), 'asset.json');

    try {
      const data = await fs.readFile(assetFile, 'utf-8');
      return JSON.parse(data) as Asset;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        throw new Error(`Asset not found: ${assetId}`);
      }
      throw error;
    }
  }

  /**
   * 更新资产
   */
  async updateAsset(asset: Asset): Promise<void> {
    await this.saveAssetMetadata(asset);
  }

  /**
   * 删除资产
   */
  async deleteAsset(assetId: string): Promise<void> {
    const assetDir = this.getAssetPath(assetId);
    await fs.rm(assetDir, { recursive: true, force: true });
  }

  /**
   * 列出所有资产
   */
  async listAssets(): Promise<Asset[]> {
    try {
      const entries = await fs.readdir(this.assetsDir, { withFileTypes: true });
      const assets: Asset[] = [];

      for (const entry of entries) {
        if (entry.isDirectory()) {
          try {
            const asset = await this.getAsset(entry.name);
            assets.push(asset);
          } catch (error) {
            console.error(`Failed to load asset ${entry.name}:`, error);
          }
        }
      }

      return assets;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        return [];
      }
      throw error;
    }
  }

  // ==================== 文件操作 ====================

  /**
   * 保存文件
   */
  async saveFile(filePath: string, data: Buffer | string): Promise<void> {
    const dir = path.dirname(filePath);
    await fs.mkdir(dir, { recursive: true });

    // 原子写入：先写临时文件，再重命名
    const tempPath = `${filePath}.tmp`;
    await fs.writeFile(tempPath, data, 'utf-8');
    await fs.rename(tempPath, filePath);
  }

  /**
   * 读取文件
   */
  async readFile(filePath: string): Promise<Buffer> {
    return await fs.readFile(filePath);
  }

  /**
   * 删除文件
   */
  async deleteFile(filePath: string): Promise<void> {
    await fs.unlink(filePath);
  }

  /**
   * 检查文件是否存在
   */
  async fileExists(filePath: string): Promise<boolean> {
    try {
      await fs.access(filePath);
      return true;
    } catch {
      return false;
    }
  }

  // ==================== 路径辅助方法 ====================

  /**
   * 获取项目路径
   */
  getProjectPath(projectId: string): string {
    return path.join(this.projectsDir, projectId);
  }

  /**
   * 获取资产路径
   */
  getAssetPath(assetId: string): string {
    return path.join(this.assetsDir, assetId);
  }

  /**
   * 获取备份路径
   */
  getBackupPath(projectId: string): string {
    return path.join(this.backupsDir, projectId);
  }

  // ==================== 文件监听和自动保存 ====================

  /**
   * 开始监听项目文件变化
   */
  watchProject(projectId: string, callback: WatchCallback): void {
    const projectFile = path.join(this.getProjectPath(projectId), 'project.json');

    // 如果已经在监听，先停止
    if (this.watchers.has(projectId)) {
      this.unwatchProject(projectId);
    }

    // 注册回调
    if (!this.watchCallbacks.has(projectId)) {
      this.watchCallbacks.set(projectId, []);
    }
    this.watchCallbacks.get(projectId)!.push(callback);

    // 创建文件监听器
    const watcher = fssync.watch(projectFile, async (eventType) => {
      if (eventType === 'change') {
        try {
          const project = await this.getProject(projectId);
          const callbacks = this.watchCallbacks.get(projectId) || [];
          callbacks.forEach((cb) => cb(projectId, project));
        } catch (error) {
          console.error(`Failed to read project after file change: ${error}`);
        }
      }
    });

    this.watchers.set(projectId, watcher);
  }

  /**
   * 停止监听项目
   */
  unwatchProject(projectId: string): void {
    const watcher = this.watchers.get(projectId);
    if (watcher) {
      watcher.close();
      this.watchers.delete(projectId);
    }

    // 清理定时器
    const timer = this.autoSaveTimers.get(projectId);
    if (timer) {
      clearTimeout(timer);
      this.autoSaveTimers.delete(projectId);
    }

    // 清理回调
    this.watchCallbacks.delete(projectId);
  }

  /**
   * 调度自动保存（防抖）
   */
  private scheduleAutoSave(projectId: string, _project: Project): void {
    // 清除之前的定时器
    const existingTimer = this.autoSaveTimers.get(projectId);
    if (existingTimer) {
      clearTimeout(existingTimer);
    }

    // 设置新的定时器（5秒后备份）
    const timer = setTimeout(async () => {
      try {
        await this.backupProject(projectId);
        this.autoSaveTimers.delete(projectId);
      } catch (error) {
        console.error(`Auto-save failed for project ${projectId}:`, error);
      }
    }, 5000);

    this.autoSaveTimers.set(projectId, timer);
  }

  // ==================== 备份和恢复 ====================

  /**
   * 备份项目
   */
  async backupProject(projectId: string): Promise<void> {
    try {
      const project = await this.getProject(projectId);
      const backupDir = this.getBackupPath(projectId);
      await fs.mkdir(backupDir, { recursive: true });

      // 使用时间戳作为备份文件名
      const timestamp = Date.now();
      const backupFile = path.join(backupDir, `backup-${timestamp}.json`);

      await fs.writeFile(backupFile, JSON.stringify(project, null, 2), 'utf-8');

      // 清理旧备份（保留最近10个）
      await this.cleanupOldBackups(projectId, 10);
    } catch (error) {
      console.error(`Failed to backup project ${projectId}:`, error);
      // 备份失败不应该阻止主流程
    }
  }

  /**
   * 恢复项目到指定备份
   */
  async restoreProject(projectId: string, backupTimestamp?: number): Promise<Project> {
    try {
      const backupDir = this.getBackupPath(projectId);
      const backups = await fs.readdir(backupDir);

      if (backups.length === 0) {
        throw new Error(`No backups found for project ${projectId}`);
      }

      let backupFile: string;

      if (backupTimestamp) {
        // 恢复到指定备份
        backupFile = path.join(backupDir, `backup-${backupTimestamp}.json`);
      } else {
        // 恢复到最新备份
        backups.sort().reverse();
        backupFile = path.join(backupDir, backups[0]);
      }

      const data = await fs.readFile(backupFile, 'utf-8');
      const project = JSON.parse(data) as Project;

      // 恢复到项目文件
      await this.updateProject(project);

      return project;
    } catch (error) {
      throw new Error(`Failed to restore project: ${error}`);
    }
  }

  /**
   * 列出项目的所有备份
   */
  async listBackups(projectId: string): Promise<Array<{ timestamp: number; file: string }>> {
    try {
      const backupDir = this.getBackupPath(projectId);
      const backups = await fs.readdir(backupDir);

      return backups
        .filter((file) => file.startsWith('backup-') && file.endsWith('.json'))
        .map((file) => {
          const timestamp = parseInt(file.replace('backup-', '').replace('.json', ''));
          return { timestamp, file };
        })
        .sort((a, b) => b.timestamp - a.timestamp);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        return [];
      }
      throw error;
    }
  }

  /**
   * 清理旧备份
   */
  private async cleanupOldBackups(projectId: string, keepCount: number): Promise<void> {
    try {
      const backups = await this.listBackups(projectId);

      if (backups.length > keepCount) {
        const toDelete = backups.slice(keepCount);
        const backupDir = this.getBackupPath(projectId);

        for (const backup of toDelete) {
          await fs.unlink(path.join(backupDir, backup.file));
        }
      }
    } catch (error) {
      console.error(`Failed to cleanup old backups:`, error);
    }
  }

  // ==================== 私有方法 ====================

  /**
   * 保存项目元数据
   */
  private async saveProjectMetadata(project: Project): Promise<void> {
    const projectFile = path.join(this.getProjectPath(project.id), 'project.json');
    const data = JSON.stringify(project, null, 2);
    await this.saveFile(projectFile, data);
  }

  /**
   * 保存资产元数据
   */
  private async saveAssetMetadata(asset: Asset): Promise<void> {
    const assetFile = path.join(this.getAssetPath(asset.id), 'asset.json');
    const data = JSON.stringify(asset, null, 2);
    await this.saveFile(assetFile, data);
  }
}

// 导出单例实例
export const fileSystemService = new FileSystemService();
