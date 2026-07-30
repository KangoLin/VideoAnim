# Project Memory

## Session 1 — 2026-07-30

**Strategy:** 使用 video-use AI 剪辑 Agent 工作流处理数字人口播视频，包括转录、调色、动画叠加和字幕生成。

**Decisions:**
- 源视频：1072x1920 竖屏，29.6秒，H.264/AAC
- 转录：使用 faster-whisper (small 模型) 替代 ElevenLabs Scribe（无 API Key），手动转换繁体→简体
- 调色：极简主义风格，轻微对比度+饱和度+S曲线
- 动画：4个叠加动画（标题、少即是多、剥离繁复、克制即力量），使用 PIL + PNG 序列 + ffmpeg MOV/PNG 编码保留 alpha 通道
- 字幕：Microsoft YaHei 字体，24号字，白色+黑色描边，MarginV=120
- 输出：H.264 1072x1920 24fps，AAC 48kHz 立体声，响度归一化 -14 LUFS

**Reasoning log:**
- VP9 编码丢失 alpha 通道 → 改用 MOV/PNG 容器
- 字幕使用 Helvetica 无法渲染中文 → 改用 Microsoft YaHei
- Whisper 输出繁体中文 → 使用 opencc-python-reimplemented 转换为简体
- Windows 路径反斜杠导致 subtitles 滤镜失败 → 添加 .replace("\\", "/") 修复

**Outstanding:**
- 可考虑添加更多动画插槽
- 可考虑多段剪辑而非全段保留
- 如需更多语言支持，需要配置 ElevenLabs API Key
