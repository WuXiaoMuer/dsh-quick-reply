<div align="center">

**简体中文** | [English](README.md)

<img src="assets/icon-180.png" width="96" height="96" alt="dsh-quick-reply 图标">

# dsh-quick-reply

**给 DeepSeek Harness 输入框加一排一键快捷回复。**

点一下 chip，文字就落进你正在写的那句话里，不用切弹窗、不用换模式。

## 凭什么选这个

Harness 的快捷回复插件不止一个。这个做了一个不同的取舍：

- **常驻可见，没有第二步。** chip 就是输入框上方固定的一行。别的插件是工具栏一个按钮，点开面板再选一条——两次点击加一次弹窗。这里短语本来就在屏幕上，点一下就是全部操作。
- **只插入，不发送。** chip 把文字放进光标处就停手。你可以连着点三条拼成一句话，也可以点一条改完再发。“一键发送某条短语”的按钮做不到这两件事，因为发送是即时的。
- **不打断你已经在写的。** 插入走宿主持有的草稿，所以光标位置、撤销历史和行内 `@`／`/` token 都还在。

如果你想要的是“点一下直接发出去”，那按那个思路做的插件更合适；如果你想要的是一排可以自由拼装的短语，就用这个。

[![DeepSeek Harness](https://img.shields.io/badge/DeepSeek%20Harness-plugin-4f7cff)](https://github.com/deepseek-ai/deepseek-harness)
[![License: GPL-3.0-or-later](https://img.shields.io/badge/License-GPL--3.0--or--later-blue.svg)](LICENSE)
[![Cordis](https://img.shields.io/badge/Cordis-4.x-8b5cf6)](https://github.com/deepseek-ai/cordis)
[![零依赖](https://img.shields.io/badge/runtime%20deps-0-brightgreen)](package.json)

</div>

![输入框上方的快捷回复 chip](assets/screenshot-1.png)

*六个 chip 排到第二行，`+` 跟在最后一个后面。截图只截了输入框区域。*

---

## 功能

输入框正上方会出现一排 chip。点击 chip，文字就插入当前草稿的光标位置；如果草稿末尾不是空白，会自动补一个空格，连续点几条也读得通顺。

每个 chip 带一个 `×` 可删除该条。行尾的虚线 `+` 打开就地编辑行。

| 按钮 | 作用 |
|---|---|
| **用当前草稿** | 把输入框里正在写的内容复制到编辑框 |
| **保存** | 把编辑框内容追加为新 chip，并清空编辑框 |
| **恢复默认** | 用内置五条覆盖整个列表 |
| **完成** | 关闭编辑行 |

`Enter` 保存并清空，接着加下一条；`Escape` 关闭编辑行。

![编辑行](assets/screenshot-2.png)

*编辑行：输入框、用当前草稿、保存、恢复默认、完成。*

chip 排满会换到第二行而不是横向滚出去，条目多了也够得着；`+` 始终跟在最后一个 chip 后面。

| | |
|---|---|
| **存储** | `localStorage` 的 `dsh.quick-reply.items` 键，刷新保留，按浏览器 profile 隔离，不跨设备同步 |
| **默认五条** | 继续 · 展开说明一下 · 把上面的内容总结成要点 · 检查一下刚才的改动有没有问题 · 给这部分补上测试 |
| **主题** | 跟随宿主，明暗两套都继承 |
| **语言** | 中英双语，全部文案走 `ctx.locale` |

## 安装

```sh
dsh plugin add @wuxiaomuer/dsh-quick-reply
```

也可以在 Harness 的插件管理里直接指向本仓库安装。

## 实现

插件在 `conversation.input.dock` 这个 slot 注册一项（id `quick-reply`，order `5`），由 `@deepseek-ai/dsh-client-ui-conversation` 渲染在输入框卡片上方。

插入走输入框自己的 `inputActions.captureInsertion()` / `insertText(span, text)` 组合，写进宿主持有的 lexical editor，而不是往 `contenteditable` 里塞文本。差别在于光标位置、撤销历史和行内 `@`/`/` token 能保持一致——直接改 DOM 做不到。这对不可用时回退到 `inputActions.setDraft()`。

对同一个 chip 的连续点击有 400ms 去重：输入框在点击与提交之间会重渲染，不去重会插两次。

样式只用 `--dsw-alias-*` 主题 token。插件除自己的组件外不写任何 DOM，也不往 `document.body` 追加节点。

没有 Host 侧行为、没有网络请求、不接触任何凭据、没有遥测。

## 目录

```
index.js            Host 半侧：export function apply() {}
client.js           浏览器半侧：slot 注册、chip、插入、持久化
cordis.patch.yml    bundle patch，插入插件行
locale/zh.json      插件管理页的标题与描述（中文）
locale/en.json      插件管理页的标题与描述（英文）
icon.svg            Harness 插件页用的图标
assets/             市场卡片位图与截图
screenshots.json    市场读取的截图清单
```

## 兼容性

| | |
|---|---|
| Harness | Web 界面，需存在 `@deepseek-ai/dsh-client-ui-conversation` |
| 运行时依赖 | 无 |
| Host 半侧 | 空——整个插件都在浏览器侧 |

## 许可证

GPL-3.0-or-later，见 [LICENSE](LICENSE)。
