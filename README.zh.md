# dsh-quick-reply

在 DeepSeek Harness Web 界面输入框上方显示一排快捷回复 chip，点击即插入到草稿光标处；条目可就地编辑，保存在 `localStorage`。

[English](README.md)

## 功能

输入框正上方会出现一排 chip。点击 chip 文本，会把该条内容插入当前草稿的光标位置；如果草稿末尾不是空白，会自动在前面补一个空格。每个 chip 带一个 `×` 可删除该条。行尾虚线 `+` 打开就地编辑行。

编辑行是一个文本输入框加四个按钮：

| 按钮 | 作用 |
|---|---|
| 用当前草稿 | 把输入框里正在写的内容复制到编辑框 |
| 保存 | 把编辑框内容追加为新 chip，并清空编辑框 |
| 恢复默认 | 用内置五条覆盖整个列表 |
| 完成 | 关闭编辑行 |

`Enter` 保存并清空以便继续添加；`Escape` 关闭编辑行。列表持久化在 `localStorage` 的 `dsh.quick-reply.items` 键下，刷新保留，按浏览器 profile 隔离，不跨设备同步。

默认五条：继续 / 展开说明一下 / 把上面的内容总结成要点 / 检查一下刚才的改动有没有问题 / 给这部分补上测试。

## 安装

```sh
dsh plugin add @wuxiaomuer/dsh-quick-reply
```

也可以在插件管理里直接指向本仓库安装。

## 实现

插件在 `conversation.input.dock` 这个 slot 注册一项（id `quick-reply`，order `5`），由 `@deepseek-ai/dsh-client-ui-conversation` 渲染在输入框卡片上方。插入走输入框自己的 `inputActions.captureInsertion()` / `insertText(span, text)` 组合，写进宿主持有的 lexical editor，而不是往 DOM 里塞文本；这对不可用时回退到 `setDraft`。除插件自己的组件外不写任何 DOM。

样式只用 `--dsw-alias-*` 主题 token，跟随宿主明暗主题。所有可见文案走 `ctx.locale`，带 `zh` 和 `en` 两套字典。没有 Host 侧行为、没有网络请求、不接触任何凭据。

## 目录

```
index.js            Host 半侧：export function apply() {}
client.js           浏览器半侧：slot 注册、chip、插入、持久化
cordis.patch.yml    bundle patch，插入插件行
locale/{zh,en}.json 插件管理页的标题与描述
icon.svg            Harness 插件页用的图标
assets/             市场卡片位图与截图
```

## 许可证

GPL-3.0-or-later，见 [LICENSE](LICENSE)。
