/// <reference types="vite/client" />

import type { ElectronAPI } from '../main/preload';

// 扩展 Window 接口
declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}

export {};
