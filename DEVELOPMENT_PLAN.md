# 短剧制作 Agent 客户端 - 开发计划

## 项目信息

**项目名称**: Manju - 短剧制作 Agent 桌面客户端  
**技术栈**: TypeScript + Electron + AI Agent  
**开发周期**: 预计 12-16 周  
**团队规模建议**: 2-3 名全栈开发者 + 1 名 AI 工程师

---

## 第一阶段：基础架构搭建（第 1-2 周）

### 目标
建立项目基础框架，完成 Electron 应用脚手架和核心类型系统。

### 任务清单

#### 1.1 项目初始化
- [ ] 初始化 npm 项目和 Git 仓库
- [ ] 配置 Electron + TypeScript 开发环境
- [ ] 配置 ESLint、Prettier 代码规范
- [ ] 配置 Webpack/Vite 构建工具
- [ ] 设置 electron-builder 打包配置
- [ ] 编写基础的 package.json 脚本（dev、build、test、package）

#### 1.2 目录结构搭建
按照 CLAUDE.md 中建议的结构创建目录：
```
src/
├── main/           # 主进程
├── renderer/       # 渲染进程
├── shared/         # 共享代码
└── skills/         # 技能插件
```

#### 1.3 核心类型定义（src/shared/types/）
- [ ] `Project.ts` - 项目数据结构
- [ ] `Asset.ts` - 资产类型（角色、道具、场景）
- [ ] `Workflow.ts` - 工作流节点和状态
- [ ] `Skill.ts` - 技能接口定义
- [ ] `IPC.ts` - 主进程与渲染进程通信接口
- [ ] `AIService.ts` - AI 服务抽象接口

#### 1.4 Electron 基础框架
- [ ] 主进程入口（main/index.ts）
- [ ] 窗口管理器（main/window-manager.ts）
- [ ] 基础 IPC 通信框架
- [ ] 渲染进程入口（renderer/index.html + index.tsx）
- [ ] 开发模式热重载配置

**里程碑 1**: ✅ 应用能够启动，主进程和渲染进程可以通过 IPC 通信

---

## 第二阶段：核心服务层开发（第 3-5 周）

### 目标
实现数据持久化、AI 服务集成和工作流引擎核心逻辑。

### 任务清单

#### 2.1 文件系统服务（main/services/file-system.ts）
- [ ] 项目文件的创建、读取、更新、删除（CRUD）
- [ ] 资产文件管理（图片、配置等）
- [ ] 项目数据序列化/反序列化
- [ ] 文件监听和自动保存机制

#### 2.2 AI 服务抽象层（main/services/ai/）
- [ ] `AIServiceBase.ts` - AI 服务基类
- [ ] `OpenAIProvider.ts` - OpenAI 适配器
- [ ] `ClaudeProvider.ts` - Claude 适配器
- [ ] `LocalProvider.ts` - 本地模型适配器（可选）
- [ ] AI 请求队列和重试机制
- [ ] Token 使用统计和成本追踪

#### 2.3 工作流引擎（main/workflow/）
- [ ] `WorkflowEngine.ts` - 核心引擎
- [ ] `NodeStateManager.ts` - 节点状态管理
- [ ] `ProgressEvaluator.ts` - AI 驱动的进度判断
- [ ] `UserConfirmation.ts` - 用户确认机制
- [ ] 工作流执行历史记录
- [ ] 支持流程回退和重做

#### 2.4 技能系统基础（main/services/skill-manager.ts）
- [ ] 技能注册和发现机制
- [ ] 技能生命周期管理（加载、执行、卸载）
- [ ] 技能依赖解析
- [ ] 技能执行上下文传递

#### 2.5 IPC 处理器实现（main/ipc/）
- [ ] `project-handler.ts` - 项目相关操作
- [ ] `asset-handler.ts` - 资产相关操作
- [ ] `workflow-handler.ts` - 工作流控制
- [ ] `skill-handler.ts` - 技能调用
- [ ] 错误处理和日志记录

**里程碑 2**: ✅ 可以通过 IPC 创建项目、保存数据、调用 AI 服务、执行简单工作流

---

## 第三阶段：前端 UI 框架（第 6-8 周）

### 目标
构建用户界面框架、画布系统和基础交互。

### 任务清单

#### 3.1 UI 框架选型和配置
选择 React/Vue/Svelte 之一，推荐 React + Ant Design 或 Material-UI
- [ ] 安装和配置 UI 框架
- [ ] 配置状态管理（Redux/Zustand/Pinia）
- [ ] 配置路由系统
- [ ] 主题系统和暗色模式支持

#### 3.2 基础布局和导航（renderer/components/）
- [ ] `MainLayout.tsx` - 主布局框架
- [ ] `Sidebar.tsx` - 侧边栏导航
- [ ] `TopBar.tsx` - 顶部工具栏
- [ ] `StatusBar.tsx` - 底部状态栏
- [ ] 响应式布局适配

#### 3.3 项目管理界面（renderer/modules/projects/）
- [ ] `ProjectList.tsx` - 项目列表
- [ ] `ProjectCard.tsx` - 项目卡片
- [ ] `CreateProjectDialog.tsx` - 创建项目对话框
- [ ] `ProjectSettings.tsx` - 项目设置
- [ ] 项目搜索和过滤

#### 3.4 画布系统（renderer/canvas/）
**这是核心和最复杂的部分**

选择技术方案：
- 方案A: React Flow（推荐，成熟的节点编辑器）
- 方案B: 自研 Canvas/SVG 方案
- 方案C: 使用 Konva.js 或 Fabric.js

画布功能实现：
- [ ] `Canvas.tsx` - 画布容器组件
- [ ] `WorkflowNode.tsx` - 工作流节点组件
- [ ] `NodeEdge.tsx` - 节点连接线
- [ ] `NodeToolbar.tsx` - 节点操作工具栏
- [ ] 节点拖拽和布局
- [ ] 节点连接和验证
- [ ] 画布缩放、平移、适应窗口
- [ ] 节点状态可视化（颜色、图标、进度）
- [ ] 小地图导航

#### 3.5 资产管理界面（renderer/modules/assets/）
- [ ] `AssetLibrary.tsx` - 资产库
- [ ] `CharacterCard.tsx` - 角色卡片
- [ ] `PropCard.tsx` - 道具卡片
- [ ] `SceneCard.tsx` - 场景卡片
- [ ] `AssetDetail.tsx` - 资产详情面板
- [ ] 资产预览和编辑
- [ ] 资产版本历史

#### 3.6 用户确认对话框（renderer/components/）
- [ ] `ConfirmationDialog.tsx` - 流程确认对话框
- [ ] 显示当前步骤、下一步骤、AI 判断理由
- [ ] 同意/拒绝/查看详情操作
- [ ] 确认历史记录

**里程碑 3**: ✅ UI 完整可用，可以在画布上可视化查看和操作工作流

---

## 第四阶段：技能插件开发（第 9-11 周）

### 目标
实现六个核心制作流程对应的技能插件。

### 任务清单

#### 4.1 技能基类（skills/base/SkillBase.ts）
- [ ] 实现标准技能接口
- [ ] 通用错误处理
- [ ] 执行日志记录
- [ ] 进度报告机制

#### 4.2 文案设计剧本技能（skills/script-design/）
- [ ] `ScriptDesignSkill.ts` - 技能主逻辑
- [ ] AI Prompt 工程（根据文案生成结构化剧本）
- [ ] 剧本格式定义（场景、对白、动作、镜头）
- [ ] 剧本编辑器集成
- [ ] `canProceed()` 实现：检查剧本完整性

#### 4.3 角色设计技能（skills/character-gen/）
- [ ] `CharacterGenSkill.ts` - 角色生成逻辑
- [ ] 从剧本提取角色列表
- [ ] AI 生成角色描述、性格、外观
- [ ] 调用 AI 绘图服务生成角色图像
- [ ] 角色一致性检查
- [ ] `canProceed()` 实现：检查所有角色已创建

#### 4.4 场景设计技能（skills/scene-design/）
- [ ] `SceneDesignSkill.ts` - 场景设计逻辑
- [ ] 从剧本提取场景需求
- [ ] AI 生成场景描述和氛围
- [ ] 场景图像生成
- [ ] `canProceed()` 实现：检查场景覆盖完整

#### 4.5 道具设计技能（skills/prop-design/）
- [ ] `PropDesignSkill.ts` - 道具设计逻辑
- [ ] 识别剧本中的关键道具
- [ ] 道具描述和外观生成
- [ ] 道具图像生成
- [ ] `canProceed()` 实现：检查必要道具已准备

#### 4.6 分镜设计技能（skills/storyboard-gen/）
- [ ] `StoryboardGenSkill.ts` - 分镜生成逻辑
- [ ] 将剧本拆解为分镜
- [ ] 为每个分镜分配角色、场景、道具
- [ ] 生成镜头描述（景别、角度、运动）
- [ ] 分镜可视化预览
- [ ] `canProceed()` 实现：检查分镜完整性

#### 4.7 视频制作技能（skills/video-production/）
- [ ] `VideoProductionSkill.ts` - 视频合成逻辑
- [ ] 根据分镜调用视频生成服务
- [ ] 视频片段合成
- [ ] 配音和音效添加
- [ ] 字幕生成和嵌入
- [ ] 视频导出和预览
- [ ] `canProceed()` 实现：检查视频生成成功

#### 4.8 技能 UI 集成（renderer/modules/skills/）
- [ ] `SkillExecutionPanel.tsx` - 技能执行面板
- [ ] `SkillProgressBar.tsx` - 执行进度
- [ ] `SkillResultViewer.tsx` - 结果查看器
- [ ] 技能参数配置界面
- [ ] 技能错误处理和重试

**里程碑 4**: ✅ 六个核心技能全部实现，可以完整走完一个短剧制作流程

---

## 第五阶段：集成测试与优化（第 12-14 周）

### 目标
端到端测试、性能优化、用户体验改进。

### 任务清单

#### 5.1 完整流程测试
- [ ] 创建测试短剧项目
- [ ] 从文案到视频的完整流程执行
- [ ] 测试流程中断和恢复
- [ ] 测试节点修改和替换
- [ ] 测试非线性操作（跳回修改）
- [ ] 测试用户确认机制的各种场景

#### 5.2 性能优化
- [ ] 大型项目加载性能优化
- [ ] 画布渲染性能优化（节点超过50个时）
- [ ] AI 请求并发控制和缓存
- [ ] 资产文件的懒加载
- [ ] 内存泄漏检测和修复

#### 5.3 错误处理增强
- [ ] AI 服务调用失败的优雅降级
- [ ] 网络异常处理
- [ ] 文件系统错误处理
- [ ] 用户友好的错误提示
- [ ] 错误日志收集和上报

#### 5.4 用户体验优化
- [ ] 操作引导和新手教程
- [ ] 快捷键支持
- [ ] 撤销/重做功能
- [ ] 拖拽优化
- [ ] 加载状态和骨架屏
- [ ] 流畅的动画过渡

#### 5.5 数据管理优化
- [ ] 自动保存和版本控制
- [ ] 项目导出和导入
- [ ] 项目模板系统
- [ ] 数据备份机制

**里程碑 5**: ✅ 应用稳定可用，核心流程流畅完整

---

## 第六阶段：高级功能与发布准备（第 15-16 周）

### 目标
添加高级功能、完善文档、准备发布。

### 任务清单

#### 6.1 高级功能
- [ ] 多人协作（可选）
- [ ] 云端同步（可选）
- [ ] 资产市场/模板库
- [ ] 自定义技能插件系统
- [ ] 工作流模板保存和复用
- [ ] 数据统计和分析面板

#### 6.2 应用打包和分发
- [ ] macOS 应用签名和公证
- [ ] Windows 应用签名
- [ ] Linux AppImage/deb/rpm 打包
- [ ] 自动更新机制（electron-updater）
- [ ] 安装包测试（全平台）

#### 6.3 文档编写
- [ ] 用户使用手册
- [ ] 技能开发指南
- [ ] API 文档
- [ ] 故障排除指南
- [ ] 更新日志

#### 6.4 测试和验收
- [ ] 单元测试覆盖率 > 70%
- [ ] E2E 测试核心流程
- [ ] 跨平台兼容性测试
- [ ] 性能基准测试
- [ ] 安全审计

**里程碑 6**: ✅ 应用可以正式发布 v1.0

---

## 技术风险与应对

### 风险 1: AI 服务稳定性和成本
**影响**: 高  
**应对**:
- 实现请求重试和降级策略
- 多 AI 服务商支持，可切换
- 实施请求缓存减少重复调用
- Token 使用监控和预算控制

### 风险 2: 画布性能问题
**影响**: 中  
**应对**:
- 采用成熟的画布库（React Flow）
- 虚拟化渲染大量节点
- 节点渲染优化和防抖
- 提供简化视图选项

### 风险 3: 视频生成技术复杂度
**影响**: 高  
**应对**:
- MVP 阶段使用第三方视频生成 API
- 后续迭代再考虑自研
- 提供视频片段手动编辑功能作为备选

### 风险 4: 用户确认流程体验不佳
**影响**: 中  
**应对**:
- 提供"信任模式"（批量确认）
- 确认对话框设计简洁明了
- 允许用户设置自动确认规则
- A/B 测试不同的确认 UI

---

## 资源和依赖

### 关键依赖库
- **Electron**: ^28.0.0
- **TypeScript**: ^5.3.0
- **React**: ^18.2.0（或其他 UI 框架）
- **React Flow**: ^11.10.0（画布系统）
- **Ant Design** / **Material-UI**: 最新版本
- **Zustand** / **Redux Toolkit**: 状态管理
- **OpenAI SDK**: AI 服务
- **Anthropic SDK**: Claude 服务
- **electron-builder**: 应用打包

### 外部服务
- OpenAI API（GPT-4）或 Claude API
- 图像生成服务（DALL-E、Midjourney API、Stable Diffusion）
- 视频生成服务（Runway、Synthesia 或自建）

### 开发工具
- VS Code + ESLint + Prettier
- Git + GitHub/GitLab
- Figma（UI 设计）
- Postman（API 测试）

---

## 迭代计划

### MVP (最小可行产品) - 第 1-8 周
**目标**: 基础框架 + 简单的线性工作流  
**范围**: 
- 项目管理
- 基础画布（静态节点展示）
- 一个完整技能（文案设计剧本）
- 手动流程推进

### V1.0 (完整版) - 第 9-16 周
**目标**: 完整的六步工作流 + AI 自动判断  
**范围**: 
- 六个核心技能全部实现
- AI 驱动的流程自动推进
- 用户确认机制
- 完整的资产管理

### V2.0 (增强版) - 后续迭代
**目标**: 高级功能和生态系统  
**范围**: 
- 自定义技能插件市场
- 多人协作
- 云端同步
- 模板商店

---

## 成功指标

### 技术指标
- [ ] 应用启动时间 < 3 秒
- [ ] 画布渲染帧率 > 30 FPS
- [ ] AI 服务响应时间 < 10 秒（P95）
- [ ] 单元测试覆盖率 > 70%
- [ ] 内存占用 < 500MB（空闲状态）

### 业务指标
- [ ] 用户可以在 30 分钟内完成一个简单短剧制作
- [ ] 工作流自动推进准确率 > 85%
- [ ] 用户确认对话框平均响应时间 < 5 秒
- [ ] 应用崩溃率 < 0.1%

---

## 下一步行动

1. **确认技术选型**: UI 框架、画布库、AI 服务商
2. **创建项目仓库**: 初始化 Git 并配置 CI/CD
3. **开始第一阶段开发**: 搭建 Electron + TypeScript 基础框架
4. **设计数据模型**: 详细设计 Project、Asset、Workflow 数据结构
5. **UI/UX 设计**: 使用 Figma 设计主要界面原型

---

**文档版本**: v1.0  
**最后更新**: 2026-07-06  
**维护者**: 开发团队
