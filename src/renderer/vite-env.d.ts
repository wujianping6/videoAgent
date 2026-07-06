/// <reference types="vite/client" />

// 扩展 Window 接口
declare global {
  interface Window {
    electronAPI: {
      invoke: (channel: string, data?: unknown) => Promise<unknown>;
      on: (channel: string, callback: (...args: unknown[]) => void) => () => void;
      once: (channel: string, callback: (...args: unknown[]) => void) => void;
      platform: NodeJS.Platform;
    };
  }
}

export {};
