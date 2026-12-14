# dsh-evo-subagent

[English](README.md) | [简体中文](README.zh-CN.md)

![dsh-evo-subagent — Route. Remember. Evolve.](assets/Evo-subagent-preview.png)

[![npm](https://img.shields.io/npm/v/dsh-evo-subagent.svg)](https://www.npmjs.com/package/dsh-evo-subagent)
[![License](https://img.shields.io/npm/l/dsh-evo-subagent.svg)](LICENSE)

**Different workspaces, different personalities. A familiar assistant that adapts to you.**

**Independent workspace personas · Adaptive styles · Preferences you control**

Give development projects an efficient partner, discussions an independent perspective, and everyday conversations a warmer companion. Share one persona or keep each workspace separate, with an optional independent persona for an individual conversation.

## What it does

| Feature | What you get |
| --- | --- |
| Workspace personas | Set a name, preset and style guidance for each project. |
| Conversation personas | Follow the workspace or give this conversation its own persona. |
| Adaptive styles | Refine tone, detail and interaction through your explicit feedback. |
| Companion presets | Choose warm, calm, playful, direct or patient styles. |
| Approved preferences | Keep general communication habits in one editable summary. |
| Role-based collaboration | Route subagents to any registered model and retain useful project experience. |

Independent profiles learn within their own scope without updating the shared persona. New long-term preferences require your approval.

## Install

For the DSH Web profile, run

```sh
dsh plugin --profile web add dsh-evo-subagent
```

Supports DSH 0.3.x from `0.3.0-rc.1` and retains support for `^0.2.1-rc.2`. Use the Node.js version required by your host. DSH `0.3.0-rc.2` requires `^24.22.3 || >=26.13.1`.

Previously installed as `evo-subagent`? Remove the old package, then install the new name:

```sh
dsh plugin --profile web remove evo-subagent
dsh plugin --profile web add dsh-evo-subagent
```

Existing local personas, preferences, role bindings and project experience are reused.

## Get started

In DSH 0.3, open **Plugins → dsh-evo-subagent**. In DSH 0.2, open **Settings → Plugins → dsh-evo-subagent**.

- **Companion persona:** check **Separate persona for each workspace** to list your workspaces. Expand a project to enable its persona and choose a name, preset and style guidance. Uncheck it to use one shared persona; saved workspace profiles remain available.
- **Inside a conversation:** open **Persona** beside the input. Choose **Follow workspace settings** or **This conversation only**. New independent conversation profiles start with background learning paused.
- **Adaptive style:** choose **Autonomous exploration** and enable **Get to know me**. Give explicit direction, such as “Be concise when coding, and listen before offering advice when I talk about worries.”
- **User habits:** maintain one short summary of general preferences. New suggestions appear in a matching collapsible panel for you to edit and approve.
- **Subagent management:** choose a workspace, add built-in roles or your own agent files, and select registered models. Supports models registered by provider plugins, including Codex and Claude Code.

Persona changes apply to subsequent replies. General habits have their own sharing controls, so you can share communication preferences while keeping project personas separate.

### Per-role reasoning effort

In **Subagent management**, choose the reasoning effort alongside a role's model. Only efforts advertised by that model are offered. **Automatic** keeps DSH's default/inheritance behavior. Changing the provider or model clears the previous effort override.

In an `agents/` role file, you can also add the optional field before the closing fence:

```yaml
---
provider: your-registered-provider
model: your-registered-model
reasoning_effort: high
---
```

Use an effort supported by your model. Existing files without this field continue to work; unsupported efforts are rejected before starting a child. Execution uses DSH's native subagent service.

## Your data and control

Profiles stay in the local DSH user directory. Background persona learning sends small conversation excerpts to the selected model and incurs additional usage. You can pause learning, forget preferences or restore a previous style.

## What's new in 1.3

- Choose a reasoning effort for each role. Give code reviews more time to think and leave routine tasks on **Automatic**.
- Manage roles and personas from **Plugins → dsh-evo-subagent** in DSH 0.3. Your existing 0.2.1 settings still work.

[Full changelog](CHANGELOG.md) · [Release notes](https://github.com/ZekaiShi/dsh-evo-subagent/releases)

## Walkthrough

![Subagent management walkthrough](assets/evo-subagent-tutorial.gif)

[Watch the subagent-management video](assets/evo-subagent-tutorial.mp4). This recording covers role configuration; persona settings are described above.

## Download history

![Cumulative npm downloads](assets/npm-downloads.svg)

The chart combines cumulative npm downloads for `evo-subagent` and `dsh-evo-subagent`, updated daily. Downloads do not represent unique users.

[Report an issue](https://github.com/ZekaiShi/dsh-evo-subagent/issues) · [MIT License](LICENSE)
