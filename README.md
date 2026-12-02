# dsh-quick-reply

Quick reply chips above the composer in the DeepSeek Harness Web UI. Click a chip to insert its text at the caret; edit the set in place and it is kept in `localStorage`.

[中文说明](README.zh.md)

## What it does

A row of chips appears directly above the message composer. Clicking a chip inserts its text into the current draft at the caret, prefixed with a space when the draft does not already end in whitespace. Each chip carries a `×` that removes that entry. A dashed `+` at the end of the row opens an inline editor.

The editor row holds a text input plus four controls:

| Control | Effect |
|---|---|
| Use current draft | Copies whatever is in the composer into the input |
| Save | Appends the input as a new chip, then clears the input |
| Reset to defaults | Replaces the whole set with the five built-in entries |
| Done | Closes the editor |

`Enter` saves and clears for the next entry; `Escape` closes the editor. The set is persisted under `dsh.quick-reply.items` in `localStorage`, so it survives a reload and is per browser profile, not per session.

Default entries are Chinese: 继续, 展开说明一下, 把上面的内容总结成要点, 检查一下刚才的改动有没有问题, 给这部分补上测试.

## Install

```sh
dsh plugin add @wuxiaomuer/dsh-quick-reply
```

Or point the plugin manager at this repository directly.

## How it works

The plugin registers one entry in the `conversation.input.dock` slot (id `quick-reply`, order `5`), which `@deepseek-ai/dsh-client-ui-conversation` renders above the composer card. Insertion goes through the composer's own `inputActions.captureInsertion()` / `insertText(span, text)` pair, so the write lands in the lexical editor the host owns rather than being pasted into the DOM; `setDraft` is the fallback when that pair is unavailable. Nothing is written outside the plugin's own component.

Styling uses only `--dsw-alias-*` theme tokens, so it follows the host's light and dark themes. All visible text goes through `ctx.locale` with `zh` and `en` dictionaries. No Host-side behaviour, no network calls, no credentials.

## Layout

```
index.js            Host half: export function apply() {}
client.js           Browser half: slot registration, chips, insertion, storage
cordis.patch.yml    Bundle patch inserting the plugin row
locale/{zh,en}.json Plugin-manager title and description
icon.svg            Plugin icon used by the Harness plugin page
assets/             Raster tile and screenshot for storefronts
```

## License

GPL-3.0-or-later. See [LICENSE](LICENSE).
