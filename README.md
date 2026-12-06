<div align="center">

[简体中文](README.zh.md) | **English**

<img src="assets/icon-180.png" width="96" height="96" alt="dsh-quick-reply icon">

# dsh-quick-reply

**One-click quick replies above the composer for DeepSeek Harness.**

Click a chip and its text lands at your caret. No popup, no mode switch.

## Why this one

There are a few quick-reply plugins for the Harness. This one makes a different trade:

- **Always visible, no second step.** The chips are a permanent row above the composer. Other plugins put a button in the toolbar that opens a panel you then pick from — two clicks and a popup. Here the phrases are already on screen, and one click is the whole interaction.
- **It inserts, it does not send.** A chip drops its text in at the caret and leaves it there. You can pick three chips and send one combined message, or pick one and edit it before submitting. A "send this phrase" button cannot do either, because sending is immediate.
- **It respects what you already typed.** Insertion goes into the draft the host owns, so your cursor position, undo history and inline `@` / `/` tokens survive.

If you want a one-click *send* button, a plugin built around that is a better fit. If you want a palette of phrases you compose with, this is the one.

[![DeepSeek Harness](https://img.shields.io/badge/DeepSeek%20Harness-plugin-4f7cff)](https://github.com/deepseek-ai/deepseek-harness)
[![License: GPL-3.0-or-later](https://img.shields.io/badge/License-GPL--3.0--or--later-blue.svg)](LICENSE)
[![Cordis](https://img.shields.io/badge/Cordis-4.x-8b5cf6)](https://github.com/deepseek-ai/cordis)
[![no dependencies](https://img.shields.io/badge/runtime%20deps-0-brightgreen)](package.json)

</div>

![Quick reply chips above the composer](assets/screenshot-1.png)

*Six chips, wrapped onto a second row, with the `+` after the last one. Only the composer area is shown.*

---

## What it does

A row of chips appears directly above the message composer. Clicking a chip inserts its text into the current draft at the caret — prefixed with a space when the draft does not already end in whitespace, so consecutive picks read as separate sentences.

Each chip carries a `×` that removes that entry. A dashed `+` at the end of the row opens an inline editor.

| Control | Effect |
|---|---|
| **Use current draft** | Copies whatever is in the composer into the input |
| **Save** | Appends the input as a new chip, then clears the input |
| **Reset to defaults** | Replaces the whole set with the five built-in entries |
| **Done** | Closes the editor |

`Enter` saves and clears for the next entry; `Escape` closes the editor.

![The inline editor](assets/screenshot-2.png)

*The editor row: text input, Use current draft, Save, Reset to defaults, Done.*

Chips wrap onto a second row instead of scrolling out of view, so a long set stays reachable, and the `+` always sits right after the last chip.

| | |
|---|---|
| **Storage** | `localStorage`, key `dsh.quick-reply.items` — survives reload, per browser profile, not per session |
| **Default entries** | 继续 · 展开说明一下 · 把上面的内容总结成要点 · 检查一下刚才的改动有没有问题 · 给这部分补上测试 |
| **Theme** | Follows the host; light and dark both inherit |
| **Languages** | zh + en, all text through `ctx.locale` |

## Install

```sh
dsh plugin add @wuxiaomuer/dsh-quick-reply
```

Or point the Harness plugin manager at this repository directly.

## How it works

The plugin registers one entry in the `conversation.input.dock` slot (id `quick-reply`, order `5`), which `@deepseek-ai/dsh-client-ui-conversation` renders above the composer card.

Insertion goes through the composer's own `inputActions.captureInsertion()` / `insertText(span, text)` pair, so the write lands in the lexical editor the host owns rather than being pasted into the DOM. That is what keeps the caret, undo history and inline `@`/`/` tokens coherent — a `contenteditable` write would not. `inputActions.setDraft()` is the fallback for hosts where that pair is unavailable.

A 400 ms guard drops a repeated click on the same chip, because the composer re-renders between the click and the commit and would otherwise insert twice.

Styling uses only `--dsw-alias-*` theme tokens. Nothing is written outside the plugin's own component, and nothing is appended to `document.body`.

No Host-side behaviour, no network calls, no credentials, no telemetry.

## Layout

```
index.js            Host half: export function apply() {}
client.js           Browser half: slot registration, chips, insertion, storage
cordis.patch.yml    Bundle patch inserting the plugin row
locale/zh.json      Plugin-manager title and description (Chinese)
locale/en.json      Plugin-manager title and description (English)
icon.svg            Plugin icon used by the Harness plugin page
assets/             Raster tile and screenshots for storefronts
screenshots.json    Screenshot manifest read by dsh-market
```

## Compatibility

| | |
|---|---|
| Harness | Web UI, `@deepseek-ai/dsh-client-ui-conversation` present |
| Runtime deps | none |
| Host half | empty — the whole plugin is browser-side |

## License

GPL-3.0-or-later. See [LICENSE](LICENSE).
