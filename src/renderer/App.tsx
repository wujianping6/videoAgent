/**
 * 主应用组件
 */

import React, { useEffect, useState } from 'react';
import './App.css';

const App: React.FC = () => {
  const [isElectron, setIsElectron] = useState(false);

  useEffect(() => {
    // 检查是否在 Electron 环境中
    setIsElectron(typeof window !== 'undefined' && 'electronAPI' in window);
  }, []);

  return (
    <div className="app">
      <header className="app-header">
        <h1>🎬 Manju</h1>
        <p>短剧制作 AI 助手</p>
      </header>

      <main className="app-main">
        <div className="welcome-card">
          <h2>欢迎使用 Manju</h2>
          <p>您的智能短剧制作工作流助手</p>

          <div className="status">
            <p>运行环境: {isElectron ? '✅ Electron' : '⚠️ 浏览器'}</p>
            <p>开发阶段: 第一阶段 - 基础架构搭建</p>
          </div>

          <div className="features">
            <h3>核心功能</h3>
            <ul>
              <li>📝 智能剧本设计</li>
              <li>👤 AI 角色生成</li>
              <li>🏞️ 场景设计</li>
              <li>🎨 道具制作</li>
              <li>🎞️ 分镜设计</li>
              <li>🎥 视频生成</li>
            </ul>
          </div>

          <div className="next-steps">
            <h3>开发进度</h3>
            <ul>
              <li>✅ 项目初始化</li>
              <li>✅ TypeScript 配置</li>
              <li>✅ 核心类型定义</li>
              <li>✅ Electron 基础框架</li>
              <li>⏳ IPC 通信实现</li>
              <li>⏳ 服务层开发</li>
            </ul>
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
