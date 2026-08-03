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

## Session 2 — 2026-08-03

**Strategy:** 使用 video-use 工作流处理可灵 AI 生成的婴儿视频（大脑科普旁白），全片保留，叠加炫酷科技风格动画 + 字幕 + 调色。

**Decisions:**
- 源视频：1280x720 横屏，78.1秒，30fps H.264/AAC，位于桌面
- 转录：faster-whisper small，输出 GBK 乱码 → 重新按编码解码并转为 UTF-8，人工修正错别字（果豆→果冻、宇宙州→宇宙中、8月→约 等）
- 调色：科技冷青调 eq=contrast=1.06:saturation=1.10:brightness=0.01 + colorbalance 蓝偏移
- 动画（PIL + PNG 序列 + MOV/PNG 保留 alpha，11 个叠加层）：
  - hud_full 全程 HUD 框架（四角、顶部时间线、粒子）
  - title 开场标题、weight/neurons/years/watts 数据卡（count-up 计数）、keywords 思考记忆情绪、system 后台系统流程图、sysone 系统一标签、endcard 结尾点题卡、sweep 光扫转场
- 字幕：微软雅黑 28 号 Bold，白色+黑色描边，MarginV=48，20 条人工修正 cue
- 输出：1280x720 30fps H.264，loudnorm -14 LUFS，18.3 MB
- 输出位置：E:\VideoAnim\edit\baby_brain\final.mp4 + 副本 kling_婴儿_炫酷科技_最终版.mp4

**Reasoning log:**
- colorbalance 旧参数名 ms/hs 在当前 ffmpeg 版本不存在 → 改用 bm/bh/bs
- 词级自动拼字幕太碎且无法跨词修正 → 改用人读转录后人工硬编码字幕 cue
- 单段全保留无需 concat，直接 extract → overlay → subtitles LAST 一次合成
- 模型无法看图 → 用像素差异（ImageChops）验证动画叠加与字幕渲染

**Outstanding:**
- 用户需人工预览确认视觉效果（模型无图像输入能力）
- 若需竖屏版本可再缩放合成
- 数据卡动画位置（左上）可微调以避开主体

## Session 3 — 2026-08-03

**Strategy:** 使用 video-use 工作流对桌面可灵婴儿视频（大脑科普旁白）做完整版横屏剪辑：保留全片、不调色，叠加温馨风动画卡 + 自然断句中文字幕。

**Decisions:**
- 源视频：1280x720 横屏，78.1s，30fps H.264/AAC（桌面 kling_20260731_作品_表情平静_自信的婴儿_2732_0.mp4）
- 转录：faster-whisper small（Scribe key 401 无效），中文科普旁白 8 段
- 结构：全片保留 0-78s，单段不裁剪
- 调色：无（用户明确选择不调色）
- 动画（PIL + PNG 序列 + MOV/PNG alpha，5 层，1920x1080@24fps）：标题卡「大脑冷知识」/ count-up「约860亿个神经元」/「每天只耗20瓦」/「系统一」/ 结尾「你是大脑的主人」
- 字幕：微软雅黑 48 Bold 白字黑描边 MarginV=80，24 条自然断句 cue，输出 master_brain.ass（显式 PlayRes 1920x1080）
- 输出：H.264 1920x1080 24fps，loudnorm -14 LUFS → E:\VideoAnim\edit\final_brain.mp4 (30.6 MB)

**Reasoning log:**
- render.py concat 反斜杠路径 Windows 失败 → 改正斜杠；中文 JSON 默认 gbk 解码失败 → 显式 utf-8
- libass 对 SRT 默认 PlayRes 384x288，FontSize/MarginV 放大 3.75x 致字幕跑到画面中部 → 改用显式 PlayRes 的 ASS 文件（render.py 支持 .ass 不加 force_style）
- 模型无图像输入 → 用像素亮带对比验证动画与字幕渲染位置

**Outstanding:**
- 需用户人工预览确认动画卡位置（slot_2/3 数字卡在画面中上部）是否遮挡婴儿主体，可微调
