# VideoAnim 项目规则

> **AI Agent 必读**：制作或修改视频前，必须先阅读下方"必读文档"中的规则和经验。

## 必读文档（每次操作前阅读）

1. **制作经验文档** `remotion-project/EXPERIENCE.md`
   - 15 章完整制作经验：工具协作、布局规则、场景设计、字幕同步、用户反馈处理、数据去重
   - 重点章节：**第九章**（布局规则）、**第十四章**（字幕同步）、**第十五章**（数据去重与动效优化，最新）
2. **项目规则记忆** `project-memory/project_memory.md`
   - 硬约束、工程规范、经验教训、字幕规则、反模式、质量门禁
3. **用户偏好** `project-memory/user_profile.md`
   - 用户沟通语言（中文）、视频风格、布局要求、制作流程偏好

## 核心规则速查

- 字幕必须用 Whisper 转录生成（`frame = timestamp * 30`），**禁止手动估算时间帧**
- 未经用户要求，禁止剪辑/删减原始口播内容；关键数据（数字、观点）必须保留
- 动画放在红框区域（左 `x:40 w:460`、右 `x:1420 w:460`），字幕放在底部蓝框区域（`top:870 h:120`）
- 原始视频全屏，禁止裁剪或画中画；人像位置切换 ≤2 次（center→corner→center），0.6s easeOutCubic
- 渲染必须确定性：种子 PRNG，禁用 `Math.random()` / `Date.now()` / 渲染期网络请求
- 渲染前必须通过质量门禁检查（布局无重叠、字幕与音频同步、参数校验）
- **场景数据去重**：每个场景展示独有数据，禁止跨场景重复同一组数据卡片
- **数字动画终值校验**：`interpolate` 终值必须与显示文本数字一致（如 860亿→终值 860）
- **动效有效性**：每个动效必须与当前口播内容直接相关，纯装饰性元素视为无效应删除
- **OutroScene 定位**：结尾场景做情感升华，不做数据罗列
- 所有产出写入对应项目的 `edit/` 目录，不写进 video-use 项目目录

## 项目结构与工具分工

```
E:\VideoAnim\
├── remotion-project/          # Remotion 主项目（React + TS，入口 src/index.tsx）
│   ├── src/components/        # 组件（BrainTech/BabyTech/TechVoiceover...）
│   ├── public/                # 静态资源（视频、音频）
│   ├── out/                   # 渲染输出
│   └── EXPERIENCE.md          # 制作经验（必读）
├── video-use/                 # 视频预处理工具（Python，普通文件入库，非 git 仓库）
│   ├── helpers/               # transcribe / render / grade 等脚本
│   └── SKILL.md               # 12 条硬规则 + 工作流（必读）
├── llm-principle-video/       # HyperFrames 项目（npm run dev/check/render）
├── my-video/                  # HyperFrames 项目（npm run dev/check/render）
├── edit/                      # 视频剪辑工作目录（EDL、字幕、动画、输出）
├── hyperframes/               # HyperFrames 框架（gitlink，未注册到 .gitmodules）
├── dotlottie-web/             # Lottie 动画源（gitlink，未注册到 .gitmodules）
├── magicui/                   # 组件库（子模块，见 .gitmodules）
├── react-bits/                # 组件库（子模块，见 .gitmodules）
├── project-memory/            # 项目规则记忆 + 用户偏好（本地副本）
└── AGENTS.md                  # 本文件
```

**工具选择原则**：不要默认用 Remotion。HyperFrames（直接写 HTML）对 AI 最友好；Remotion 适合需要 React 组件/精确帧控制的场景；video-use 负责真人素材预处理；简单叠加卡片用 PIL+FFmpeg。

## Remotion 使用（remotion-project/）

### 关键命令
```bash
# 在 remotion-project/ 目录下执行
npx remotion studio                       # 本地预览
npx remotion render src/index.tsx <CompId> out/<name>.mp4 --codec=h264
```

**渲染前必须设置 Chrome 路径**（否则会尝试下载 headless shell，可能超时）：
```powershell
$env:CHROME_PATH = "C:\Program Files\Google\Chrome\Application\chrome.exe"
```

### Composition（全部 1920×1080 @ 30fps）
| id | 组件 | 时长 |
|----|------|------|
| `TechVoiceover` | TechVoiceoverComposition | 30s |
| `BabyTech` | BabyTechComposition | 30s |
| `BrainTech` | BrainTechComposition | ~77.5s（`Math.ceil(77.485*30)` 帧） |

### Remotion 特有坑（已踩过）
- React 原生 Hooks（`useRef`/`useState`）从 **"react"** 导入，不要从 "remotion" 导入（会运行时崩溃）；`useCurrentFrame`/`useVideoConfig` 等才从 "remotion" 导入
- Lottie 必须用 `animationData={json}`（对象），不能用 `src="/path.json"`；tsconfig 已开 `resolveJsonModule`
- 粒子/随机布局必须用种子 PRNG（项目里已有 LCG `seededRandom(42)` 模式），否则每次渲染结果不同
- 视频组件用 `<Video startFrom endAt>` 明确帧范围，避免 VFR 源卡顿
- 场景内元素 ≤15 个、粒子总数 ≤200，控制单帧渲染耗时

## video-use 使用（helpers/）

```bash
python helpers/transcribe.py <video>                          # 单文件转录（缓存）
python helpers/transcribe_batch.py <videos_dir>               # 并行转录
python helpers/pack_transcripts.py --edit-dir <dir>           # JSON → takes_packed.md
python helpers/timeline_view.py <video> <start> <end>         # 胶片条+波形
python helpers/render.py <edl.json> -o <out> [--preview]      # 合成（字幕最后加）
python helpers/grade.py <in> -o <out> --list-presets          # 调色
```

12 条硬规则要点（详见 `video-use/SKILL.md`）：字幕最后添加、分段提取+`-c copy` 无损拼接、切点 30ms 淡入淡出、叠加层 PTS 偏移、SRT 用输出时间轴偏移、切点对齐词边界并留 30–200ms 余量、只用词级 ASR、转写缓存、多动画并行生成、策略确认后再执行。

## HyperFrames 项目（llm-principle-video / my-video）

```bash
npm run dev       # 预览（长驻进程，放后台）
npm run check     # lint + 运行时 + 布局 + 动效 + 对比度 一站式
npm run render    # 渲染 MP4
```

- 每个定时元素需 `data-start` / `data-duration` / `data-track-index`，且 **必须** `class="clip"`
- GSAP 时间线必须 paused 并注册到 `window.__timelines["<id>"]`
- 视频元素用 `muted` + 独立 `<audio>` 分离音轨
- 改任何 `.html` 后必须跑 `npm run check` 通过再交付
- 完整技能路由与规则见 `hyperframes/CLAUDE.md`（bun 包管理、oxlint/oxfmt、确定性渲染）

## Git 注意事项

- 远端：`origin` → `https://github.com/KangoLin/VideoAnim.git`，分支 `master`
- **`hyperframes/` 和 `dotlottie-web/` 是 gitlink（`160000`）但未注册进 `.gitmodules`**（`git submodule status` 会报错，全新 clone 后 `git submodule update --init` 拉不到它们，需手动 `git clone` 对应仓库）
- `magicui/`、`react-bits/` 是正常子模块（.gitmodules 已注册）
- `video-use/`、`my-video/`、`llm-principle-video/`、`edit/` 是普通文件，直接入库
- 仓库直接提交了 mp4/mov/wav 等大媒体文件（数百 MB），无 Git LFS；推送体积大属正常
- 提交/推送前先 `git status` 确认范围；大型视频改动会显著增加仓库体积
