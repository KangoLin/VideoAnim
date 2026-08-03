# VideoAnim 项目规则

> **AI Agent 必读**：每次制作或修改视频前，必须先阅读以下文档中的规则和经验。

## 必读文档（每次操作前阅读）

### 1. 制作经验文档
- **路径**：`remotion-project/EXPERIENCE.md`
- **内容**：14 章完整制作经验，涵盖工具协作、布局规则、场景设计、字幕同步、用户反馈处理等
- **重点阅读章节**：
  - 第九章：口播视频布局规则与检查清单
  - 第十四章：字幕与音频同步经验（最新）

### 2. 项目规则记忆
- **路径**：`c:\Users\xgame\.trae-cn\memory\projects\-e-VideoAnim--p2-71096f464b8fba31ef9c\project_memory.md`
- **内容**：硬约束、工程规范、经验教训、字幕制作规则、反模式、质量门禁

### 3. 用户偏好
- **路径**：`c:\Users\xgame\.trae-cn\memory\user_profile.md`
- **内容**：用户沟通语言、视频风格偏好、布局要求、制作流程偏好

## 核心规则速查（详细内容见上述文档）

- 字幕必须用 Whisper 转录生成，禁止手动估算
- 未经用户要求，禁止剪辑/删减原始口播内容
- 动画放在红框区域，字幕放在蓝框区域
- 原始视频全屏，禁止裁剪或画中画
- 渲染必须确定性（种子随机，禁用 Math.random）
- 渲染前必须通过质量门禁检查

## 项目结构

```
E:\VideoAnim\
├── remotion-project/          # Remotion 视频项目（主工作目录）
│   ├── src/components/        # 视频组件
│   ├── public/                # 静态资源（视频、音频、Lottie）
│   ├── out/                   # 渲染输出
│   └── EXPERIENCE.md          # 完整制作经验文档
├── hyperframes/               # HyperFrames 框架 + Skills
├── video-use/                 # 视频预处理工具
└── AGENTS.md                  # 本文件
```
