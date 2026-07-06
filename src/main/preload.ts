/**
 * Preload 脚本
 * 为渲染进程提供类型安全的 IPC 接口
 */

import { contextBridge, ipcRenderer } from 'electron';
import type { IPC_CHANNELS } from '../shared/types/IPC';

// 暴露给渲染进程的 API
const electronAPI = {
  // 通用 IPC 调用
  invoke: <K extends keyof typeof IPC_CHANNELS>(
    channel: (typeof IPC_CHANNELS)[K],
    data?: unknown
  ): Promise<unknown> => {
    return ipcRenderer.invoke(channel, data);
  },

  // 事件监听
  on: (channel: string, callback: (...args: unknown[]) => void) => {
    const subscription = (_event: Electron.IpcRendererEvent, ...args: unknown[]) =>
      callback(...args);
    ipcRenderer.on(channel, subscription);

    // 返回取消订阅函数
    return () => {
      ipcRenderer.removeListener(channel, subscription);
    };
  },

  // 单次监听
  once: (channel: string, callback: (...args: unknown[]) => void) => {
    ipcRenderer.once(channel, (_event, ...args) => callback(...args));
  },

  // 平台信息
  platform: process.platform,
};

// 暴露到渲染进程
contextBridge.exposeInMainWorld('electronAPI', electronAPI);

// 类型声明（供渲染进程使用）
export type ElectronAPI = typeof electronAPI;
