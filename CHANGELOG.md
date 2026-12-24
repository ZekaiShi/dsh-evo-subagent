# Changelog / 更新日志

## 1.3.1 — 2026-12-24

### English

- Added support for DSH 0.4 multi-directory workspaces. Manage roles and main agents in the main and attached directories.
- Use the conversation's DSH workspace for workspace-scoped personas and preferences.

### 简体中文

- 适配 DSH 0.4 多目录工作区，主目录和附加目录都可以管理角色和主代理。
- 工作区人格和偏好跟随对话在 DSH 中的工作区归属。

## 1.3.0 — 2026-12-14

### English

- Added DSH 0.3 support for foreground and background subagents. Open **Plugins → dsh-evo-subagent** to manage roles and personas. Existing 0.2.1 configurations still work.
- Choose a reasoning effort for each role in **Subagent management** or set `reasoning_effort` in the role file. Switching models resets the choice to **Automatic**.

### 简体中文

- 适配 DSH 0.3 的前台和后台子代理。可在**插件 → dsh-evo-subagent** 管理角色与人格，原有 0.2.1 配置继续可用。
- 可在**子代理管理**中为每个角色选择推理强度，也可在角色文件中设置 `reasoning_effort`。更换模型后恢复为**自动**。

## 1.2.0 — 2026-10-24

### English

- Renamed the package and repository to **dsh-evo-subagent**, retaining existing local profiles, tool names and role bindings.
- Replaced overlapping persona scope controls with one workspace-independence checkbox and collapsible workspace settings.
- Simplified the conversation menu to follow the workspace or maintain its own persona.
- Aligned preference updates with the shared foldout layout and animations.
- Deferred the Bilibili integration pending upstream feedback; removed its settings and automatic synchronization. Existing content notes remain stored but are not included in normal persona prompts.
- Combined download history across the old and new npm package names.

### 中文

- 包名与仓库更名为 **dsh-evo-subagent**，继续复用本地档案、工具名称和角色绑定。
- 人格设置改为一个“每个工作区独立”勾选项，按工作区折叠管理。
- 对话菜单简化为跟随工作区或仅此对话独立。
- 通用偏好更新采用一致的折叠布局与动画。
- B 站联动等待上游反馈，本版暂缓设置入口与自动同步；已有内容笔记保留，但不进入正常人格提示词。
- 下载趋势合并统计新旧 npm 包名。

## 1.1.0 — 2026-10-24

### English

- Give individual workspaces their own persona name, preset and style guidance while keeping shared defaults elsewhere.
- Choose workspace or conversation independence directly beside the conversation input, including before the first message.
- Saved persona settings apply to subsequent responses immediately. Independent learning stays in its selected profile and does not update the global persona.
- Optionally link dsh-bili-scroll to retain video notes in one workspace and include its persona and content memory in later runs. Existing comment and messaging choices are preserved.
- Refocused the user guide on workspace styles and persona assignments; Bilibili companions are an optional integration.

### 中文

- 为指定工作区单独设置人格名称、预设和风格要求，其余工作区仍可沿用共享默认设置。
- 对话输入框旁新增人格入口，新建或已有对话均可选择工作区独立或仅当前对话独立。
- 保存后后续回复即时采用新设置，独立学习只更新当前档案，不回写全局人格。
- 可选关联刷 B 站插件，将视频笔记保存在一个工作区，并在后续任务中使用该人格与内容记忆；保留已有评论和私信设置。
- 使用说明重新以工作区风格与人格分配为主线，大肥鱼作为附加联动功能。

## 1.0.0 — 2026-10-24

### English

**Give your assistant a personality and a style that grows with you.**

- Added companion persona and adaptive style modes: choose from five presets, or explore a style that gradually adapts to your feedback.
- Added background style learning to refine tone, detail and interaction using your explicit conversation feedback.
- Added user habits: keep communication preferences in one editable summary and approve new suggestions before they take effect.
- Added independent scopes for persona and habits: share everywhere, within a workspace, or keep each conversation separate.
- Refreshed settings with consistent animations, readable dark/light menus and complete Chinese/English interfaces.
- Existing role-based model routing and project experience remain available. New persona and habits profiles are optional and off by default.

### 中文

**给你的助手一点性格，让每次对话更合拍。**

- 新增陪伴人格与自适应风格模式：五种预设可选，也可以自主探索，逐渐找到适合你的相处方式。
- 支持后台自主风格学习，根据你的明确对话反馈调整语气、详略与互动方式。
- 新增用户习惯：用一段可编辑摘要管理交流偏好，新的建议经你确认后生效。
- 人格与习惯分别支持全局共享、工作区独立、对话独立。
- 更新设置界面：统一动效，改善深浅主题菜单可读性，补齐中英文体验。
- 保留原有角色模型路由与项目经验；新的人格和习惯档案默认关闭，按需开启。

## Earlier updates / 历史更新

| Version / 版本 | Date / 日期 | Changes / 更新 |
| --- | --- | --- |
| Documentation / 文档 | 2026-10-23 | Refreshed the settings GIF and video. / 更新设置操作动图与视频。 |
| 0.8.0 | 2026-10-21 | Updated DSH compatibility and plugin settings integration. / 适配新版 DSH 与插件设置入口。 |
| 0.7.0 | 2026-09-27 | Added three Agent Skills for routing, delegation and memory review. / 增加路由诊断、委派与记忆整理三个技能。 |
| 0.6.1 | 2026-09-19 | DSH compatibility maintenance. / 维护 DSH 兼容性。 |
| 0.6.0 | 2026-09-12 | Updated DSH compatibility and runtime requirements. / 更新 DSH 兼容性与运行环境要求。 |

[English guide](README.md) · [中文使用说明](README.zh-CN.md)
