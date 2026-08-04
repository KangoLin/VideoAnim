## Hard Constraints
- Video rendering must use deterministic random (seed PRNG) to ensure consistent output
- Chinese fonts (PingFang SC / Microsoft YaHei) require local system installation for HyperFrames
- Video layout must prioritize portrait visibility; animation demos should not遮挡人像
- Video portrait must be completely visible in the frame without any遮挡
- Video aspect ratio: 16:9 landscape (1920×1080)
- Subtitles placed in independent bottom area (bottom: 60px) without overlaying on video
- Subtitles, animations, and portraits must not overlap with each other
- No additional background; all animations must be directly overlaid on the original narration video
- Portrait position can dynamically switch between center, topLeft, and bottomLeft based on content
- Portrait position transitions require 0.6s easeOutCubic animation
- Portrait size: 640×360px when centered, 520×292px when in corner positions (increased from 280×158px)
- Animations and effects must be placed within specific red box regions (left: x:40, width:460; right: x:1420, width:460)
- Subtitles must be placed within the bottom blue box region (top:870, height:120) and accurately matched with audio
- Original video material must not be cropped or converted to picture-in-picture format
- 'video-use' material cropping logic must be removed
- All animation elements must be scaled by 1.7-2x (including title text, numbers, data bars, icons, and card padding)
- Critical content (e.g., '20W energy consumption only enough to light a 20W bulb') must be preserved in the final video
- Video audio duration must be precisely set (use Math.ceil(audioDuration * FPS) based on ffprobe) to ensure subtitle synchronization
- **Subtitle rules (mandatory)**: Subtitles MUST be generated from Whisper transcription, NOT manually estimated
- **Content integrity**: No unauthorized editing/clipping of original audio content; all original narration must be preserved
- **Time frame precision**: Subtitle start/end frames must exactly match Whisper transcription timestamps (converted via frame = timestamp * 30)

## Engineering Conventions
- HyperFrames project structure: main composition in index.html, sub-components in compositions/, reusable components in components/, Lottie assets in assets/lottie/
- Remotion project structure: entry in src/index.tsx, compositions in src/components/
- Right panel width: 480px to avoid遮挡 video
- Animation timeline: video area enters first, panel area delays 0.4s and slides in from right (x: 30px)
- Portrait uses object-fit: cover + object-position: center top to focus on facial area
- Layout conflict check required for each scene: ensure no overlap between portrait, subtitles, and animations
- AI Agent must read AGENTS.md in project root (VideoAnim directory) before video production, which guides reading EXPERIENCE.md, project_memory.md, and user_profile.md for detailed rules and experience

## Lessons Learned
- Chrome headless shell version 152 causes crashes; stable version 131 is used instead
- Dynamic scaling (video忽大忽小) leads to poor visual experience and position instability
- z-index adjustments alone cannot resolve mutual遮挡 between portrait and animations
- Portrait position switching should be minimized (recommended: center→corner→center with 2 transitions max)
- **Subtitle sync**: Never manually estimate subtitle timestamps; always use Whisper transcription for accuracy
- **Content integrity**: Always verify critical content (numbers, data, key points) is preserved after editing
- **React Hooks**: Import useRef/useState from 'react', NOT from 'remotion' (causes runtime errors)
- **Deterministic random**: Use LCG seed random instead of Math.random() for all particle/animation positions
- **User feedback SOP**: When user reports issues, verify with tools (Whisper/ffprobe) before making changes
- **Over-editing risk**: Do not clip/trim original content unless user explicitly requests it; preserve all original narration
- **Layout first**: Verify layout (no overlaps) before optimizing visual effects
- **Validation checklist**: Before each render, verify: audio duration matches video duration, subtitles match transcription, key content preserved

## Subtitle Production Rules
1. **Mandatory transcription**: ALL subtitles MUST be generated using Whisper or equivalent ASR tool; manual estimation is PROHIBITED
2. **Time frame calculation**: Convert Whisper timestamps to frames via: `frame = timestamp * 30` (for 30fps videos)
3. **Text accuracy**: Subtitle text must EXACTLY match audio content; no additions, deletions, or paraphrasing
4. **Key content verification**: After subtitle creation, verify all critical information (numbers, data, key points) is present
5. **Sync validation**: Always cross-check subtitles against audio transcription before final render

## User Feedback Processing SOP
1. **Listen first**: Understand the user's complaint clearly before making any changes
2. **Verify with tools**: Use Whisper, ffprobe, etc. to validate if the reported issue actually exists
3. **Root cause analysis**: Identify the fundamental cause, not just the symptom
4. **Fix minimally**: Only fix the reported issue; do not make unrelated changes
5. **Document everything**: Record the issue, verification process, fix, and result in EXPERIENCE.md

## Anti-Patterns (Avoid These)
- ❌ Estimating subtitle timestamps manually instead of using audio transcription
- ❌ Clipping/removing original content without user request
- ❌ Over-engineering: making "improvements" beyond user's feedback scope
- ❌ Ignoring user feedback because "previous version was correct"
- ❌ Using Math.random() or Date.now() in render paths (non-deterministic)
- ❌ Importing React Hooks (useRef, useState) from 'remotion' instead of 'react'
- ❌ Adding emojis as UI icons (cross-platform incompatibility); use SVG instead
- ❌ Multiple portrait position switches (>2 times) causing visual disruption

## Quality Gates (Must Pass Before Render)
- [ ] Audio duration verified via ffprobe
- [ ] Video total frames = Math.ceil(audioDuration * 30)
- [ ] Subtitles generated from Whisper transcription
- [ ] Subtitle start/end frames match transcription timestamps
- [ ] Subtitle text matches audio content exactly
- [ ] Critical content preserved (numbers, data, key points)
- [ ] Layout conflict check passed (no overlaps between portrait, subtitles, animations)
- [ ] Deterministic random used for all particle/animation positions
- [ ] No unauthorized content clipping/editing