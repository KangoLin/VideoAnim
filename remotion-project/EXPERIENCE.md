# 视频制作经验总结

> 生成日期：2026-07-30
> 项目：VideoAnim - Remotion + Lottie + HyperFrames 混合制作

---

## 一、工具混合使用策略

### 1.1 工具定位

| 工具 | 版本 | 用途 | 说明 |
|------|------|------|------|
| **Remotion** | 4.x | 主框架 | React 组件化视频合成，Programmatic Video |
| **Lottie Web** | latest | 动画引擎 | After Effects 动画 JSON 渲染 |
| **HyperFrames** | - | 设计参考 | HTML/CSS/JS 生成视频，提供 HUD 设计理念 |
| **FFmpeg** | - | 视频处理 | 修复关键帧、格式转换 |

### 1.2 混合使用原则

```
Remotion (骨架)
├── Lottie 动画 (视觉装饰)
├── HyperFrames 设计理念 (UI 风格)
└── FFmpeg (素材预处理)
```

**核心思路**：
- Remotion 负责视频时间线和场景管理
- Lottie 作为 `<Lottie>` 组件嵌入，提供循环动画背景
- HyperFrames 的 HUD、网格、科技风配色融入 UI 设计
- FFmpeg 在渲染前处理源视频素材

---

## 二、技术实现要点

### 2.1 Lottie 动画集成

#### ✅ 正确方式：使用 animationData

```tsx
// 1. 导入 JSON 文件（需 tsconfig.json 开启 resolveJsonModule）
import geometricData from "../assets/lottie/geometric.json";

// 2. 使用 animationData 属性
<Lottie
  animationData={geometricData}  // ← 对象，不是路径
  loop
  style={{ width: "100%", height: "100%" }}
/>
```

#### ❌ 错误方式：使用 src 属性

```tsx
// 错误：src 需要对象，不是文件路径
<Lottie src="/lottie/geometric.json" loop />
// TypeError: cjs.fadeIn is not a function
```

#### 配置要求

```json
// tsconfig.json
{
  "compilerOptions": {
    "resolveJsonModule": true  // 必须开启
  }
}
```

### 2.2 Remotion Hooks 使用

#### useFadeIn 自定义 Hook

Remotion 没有 `fadeIn()` 函数（文档里的是 `spring()` 和 `interpolate()`），需要自定义：

```tsx
const useFadeIn = (startFrame: number, duration: number) => {
  const frame = useCurrentFrame();
  return interpolate(
    frame,
    [startFrame, startFrame + duration],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
};

// 使用
const opacity = useFadeIn(30, 60);  // 从第30帧开始，60帧完成淡入
```

#### 常用 Hooks

```tsx
const frame = useCurrentFrame();           // 当前帧号
const { fps, durationInFrames, width, height } = useVideoConfig();  // 视频配置
const scale = spring({ frame, fps, config: { damping: 200 } });   // 弹性动画
```

### 2.3 画中画（PiP）布局

#### 布局规范

```typescript
const PIP_CONFIG = {
  width: 360,      // 画中画宽度
  height: 640,     // 画中画高度 (9:16 竖屏比例)
  bottom: 120,     // 距底部距离
  right: 60,       // 距右侧距离
  radius: 16,      // 圆角
  borderWidth: 2,  // 边框宽度
};
```

#### 实现代码

```tsx
<div
  style={{
    position: "absolute",
    bottom: PIP_CONFIG.bottom,
    right: PIP_CONFIG.right,
    width: PIP_CONFIG.width,
    height: PIP_CONFIG.height,
    borderRadius: PIP_CONFIG.radius,
    overflow: "hidden",
    border: `2px solid ${THEME.primary}`,
    boxShadow: `0 0 30px ${THEME.primary}40`,
    zIndex: 50,
  }}
>
  <Video
    src={staticFile("source_video_fixed.mp4")}
    style={{
      width: "100%",
      height: "100%",
      objectFit: "cover",
      objectPosition: "center top",
    }}
  />
</div>
```

### 2.4 场景管理

#### 场景定义

```typescript
const SCENES = [
  { id: 1, from: 0, duration: 5, type: "intro", title: "AI 革命浪潮" },
  { id: 2, from: 5, duration: 7, type: "points" },
  { id: 3, from: 12, duration: 6, type: "data" },
  { id: 4, from: 18, duration: 6, type: "outro" },
];
```

#### 渲染结构

```tsx
<MainContent>
  <AbsoluteFill>
    {SCENES.map((scene) => (
      <Sequence
        key={scene.id}
        from={scene.from * 30}          // 秒转帧
        durationInFrames={scene.duration * 30}
      >
        <SceneContent scene={scene} />
      </Sequence>
    ))}
  </AbsoluteFill>
</MainContent>
```

---

## 三、科技风格设计规范

### 3.1 配色方案

```typescript
const THEME = {
  primary: "#00F5FF",      // 霓虹青 - 主色调
  secondary: "#BD00FF",    // 霓虹紫 - 辅助色
  accent: "#00FF88",       // 霓虹绿 - 强调色
  warning: "#FFB800",      // 警告橙
  dark: "#0a0a0f",         // 背景深色
  card: "#111118",         // 卡片背景
  border: "#1a1a2e",       // 边框色
  text: "#FFFFFF",         // 主文字
  textSecondary: "rgba(255,255,255,0.7)",  // 次要文字
  textMuted: "rgba(255,255,255,0.5)",      // 弱化文字
};
```

### 3.2 HUD 元素

| 元素 | 位置 | 样式 |
|------|------|------|
| 角标装饰 | 四角 | 80×80px 边框L型 |
| 时间码 | 右上角 | REC · 00:30 |
| LIVE 指示器 | 视频左上角 | 红点 + "LIVE" 文字 |
| ONLINE 标签 | 视频右上角 | 绿色边框标签 |
| 进度条 | 底部 | 渐变青紫色条 |

### 3.3 视觉层次

```
背景层 (z-index: 1)
├── 径向渐变背景
├── 网格覆盖层 (opacity: 0.1)
└── Lottie 背景动画 (opacity: 0.08)

内容层 (z-index: 10-50)
├── 主标题/副标题
├── 数据卡片
└── 画中画视频 (z-index: 50)

HUD 层 (z-index: 90-100)
├── 字幕栏
├── 进度条
└── 角标装饰
```

---

## 四、常见问题与解决方案

### 4.1 视频关键帧稀疏

#### 问题
源视频的关键帧间隔过大，导致 Remotion 渲染时视频卡顿。

#### 解决方案
```bash
# 使用 FFmpeg 重新编码，固定关键帧间隔
ffmpeg -i input.mp4 -c:v libx264 -r 30 -g 30 -keyint_min 30 output.mp4

# 参数说明：
# -c:v libx264   使用 H.264 编码
# -r 30          固定帧率 30fps
# -g 30          每 30 帧一个关键帧
# -keyint_min 30 最小关键帧间隔
```

### 4.2 Lottie 动画数据导入失败

#### 问题
```
TypeError: cjs.fadeIn is not a function
```

#### 原因
Lottie 组件的 `src` 属性期望接收对象而非字符串路径。

#### 解决方案
1. 开启 `resolveJsonModule`
2. 使用 `animationData` 属性传入导入的 JSON 对象

### 4.3 Chrome Headless Shell 下载失败

#### 问题
Remotion 渲染时自动下载 Chrome Headless Shell 超时。

#### 解决方案
```bash
# 设置环境变量使用本地 Chrome
$env:CHROME_PATH = "C:\Program Files\Google\Chrome\Application\chrome.exe"
npx remotion render ...
```

### 4.4 渲染时间过长

#### 优化建议
1. 减少 Lottie 动画复杂度
2. 使用 `loop` 属性而非手动重置
3. 合理设置 `from` 和 `durationInFrames`
4. 避免嵌套过深的 Sequence

---

## 五、项目文件结构

```
remotion-project/
├── src/
│   ├── assets/
│   │   └── lottie/          # Lottie JSON 动画文件
│   │       ├── geometric.json
│   │       ├── radar.json
│   │       ├── dodecahedron.json
│   │       ├── starburst.json
│   │       └── bar_loading.json
│   ├── components/
│   │   └── TechVoiceoverComposition.tsx  # 主组件
│   ├── index.tsx            # Remotion Root 入口
│   └── RemotionRoot.tsx     # 根组件
├── public/
│   ├── source_video_fixed.mp4  # 修复后的源视频
│   └── lottie/              # 公共 Lottie 文件
├── out/
│   └── tech-video.mp4       # 渲染输出
└── package.json
```

---

## 六、Lottie 动画资源

### 可用动画（来自 dotlottie-web）

| 文件名 | 用途 | 尺寸 | 效果 |
|--------|------|------|------|
| geometric.json | 背景纹理 | 全屏 | 几何形状流动 |
| radar.json | PiP 装饰 | 60×60 | 雷达扫描 |
| dodecahedron.json | 场景装饰 | 150×150 | 多面体旋转 |
| starburst.json | 结尾特效 | 200×200 | 星爆扩散 |
| bar_loading.json | 数据加载 | 400×80 | 进度条动画 |

### 选择原则
1. **文件大小**：优先 < 50KB 的动画
2. **循环适配**：适合 `loop` 属性的无缝循环
3. **风格匹配**：几何、科技、抽象风格
4. **透明度友好**：适合低透明度叠加

---

## 七、渲染命令参考

### 基本渲染
```bash
npx remotion render src/index.tsx TechVoiceover out/tech-video.mp4
```

### 指定参数
```bash
npx remotion render src/index.tsx TechVoiceover out/output.mp4 \
  --codec=h264 \
  --crf=18 \
  --quality=best
```

### 使用本地 Chrome
```bash
$env:CHROME_PATH="C:\Program Files\Google\Chrome\Application\chrome.exe"
npx remotion render src/index.tsx TechVoiceover out/output.mp4
```

---

## 八、检查清单

制作科技风视频前检查：

- [ ] FFmpeg 已安装并可执行
- [ ] 源视频帧率为 30fps
- [ ] 源视频关键帧已修复（-g 30）
- [ ] Lottie JSON 文件已复制到 src/assets/lottie/
- [ ] tsconfig.json 已开启 resolveJsonModule
- [ ] staticFile() 指向的文件在 public/ 目录
- [ ] 颜色方案符合科技风规范
- [ ] PiP 尺寸为 360×640 (9:16)
- [ ] 总时长为 30 秒 (30fps × 30s = 900 帧)
- [ ] 输出分辨率为 1920×1080 (16:9)

---

*文档由 AI 辅助生成，记录了本次项目的核心经验和踩坑点*
