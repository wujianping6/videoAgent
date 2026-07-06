---
name: build-configuration
description: 项目构建配置的重要细节
metadata: 
  node_type: memory
  type: reference
  originSessionId: 744a4ad3-07ae-4597-8564-bf78a1eea26e
---

**TypeScript 编译配置**:
- tsconfig.main.json: 主进程编译，输出到 dist/，rootDir 设为 src/
- tsconfig.renderer.json: 渲染进程类型检查，由 Vite 处理编译
- 主进程使用 CommonJS，渲染进程使用 ESNext

**Vite 配置**:
- 渲染进程构建输出到 dist/renderer/
- 路径别名: @/ @main/ @renderer/ @shared/ @skills/
- 开发服务器端口: 5173

**package.json main 字段**:
必须指向 `dist/main/index.js`（注意：不是 dist/main/main/index.js）

**Why**: TypeScript rootDir 设置确保编译输出结构正确，避免多层嵌套目录。

**How to apply**: 修改 tsconfig 时注意 outDir 和 rootDir 的配合，确保输出路径正确。

相关记忆: [[development-phases]]
