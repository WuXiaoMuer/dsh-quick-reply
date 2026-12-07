# 维护记录

## 待办：发布到 npm

**目标**：让卡片显示下载量，并让用户能走预构建安装（省掉 `allowBuilds` 授权那一步）。

**当前阻塞**：本机 npm 未登录（`npm whoami` → `ENEEDAUTH`）。

**准备情况**（已核对）：

| 检查项 | 状态 |
|---|---|
| 包名 `@wuxiaomuer/dsh-quick-reply` | ✅ 官方源 404，未占用 |
| 版本 `1.0.0` | ✅ |
| `private` 未阻止发布 | ✅ |
| `repository` 指回本仓库 | ✅ |
| `license` / `engines.dsh` / `dsh.bundle` / `dsh.client` | ✅ |
| `files` 白名单 | ✅ |
| 打包产物 | 14 文件，107.1 kB，146.3 kB 解包 |

**注意**：不带 scope 的 `dsh-quick-reply` 已被 `askyfun` 占用（`github.com/micln/dsh-quick-reply`，月下载 741），所以必须用 scope 名。

**发布步骤**（凭据到位后执行）：

```sh
cd repos/dsh-quick-reply

# 1. 用官方源登录（不能用镜像发布）
npm login --registry https://registry.npmjs.org

# 2. 发布
npm publish --registry https://registry.npmjs.org --access public

# 3. 按 awesome 贡献指南验证产物，而不是看 publish 的成功提示
curl -s https://registry.npmjs.org/@wuxiaomuer/dsh-quick-reply | \
  node -e "let s='';process.stdin.on('data',d=>s+=d).on('end',()=>{const j=JSON.parse(s);console.log('latest:',j['dist-tags'].latest);console.log('tarball:',j.versions[j['dist-tags'].latest].dist.tarball)})"

# 4. 确认 tarball 真能下载
curl -s -o /dev/null -w "%{http_code}\n" <上一步的 tarball 地址>

# 5. 在干净 profile 里实测安装
dsh plugin --profile nptest add @wuxiaomuer/dsh-quick-reply
```

**为什么第 3-4 步不可省**：awesome 贡献指南专门警告过，新包名 `npm publish` 返回成功那一刻往往还装不上——有时只留下 `0.0.0-stage` 占位包，有时版本登记了但 tarball 几分钟内返回 404。判断标准是产物，不是提示。

**镜像提醒**：`registry.npmmirror.com` 可能长期把占位包当作 `latest`。发布后如果国内用户装失败，让它重新抓取：

```sh
curl -X PUT https://registry.npmmirror.com/@wuxiaomuer/dsh-quick-reply/sync
```

---

## 已完成的运营动作

### 2026-12-07 PR #21464 — 描述更新

突出真实差异（常驻可见 / 只插入不发送 / 不打断输入）。CI 双绿，`mergeable: clean`。

第一次开的 #21460 因分支落后主干而 `dirty` 冲突，已关闭并在最新主干上重开。

### 2026-12-06 README 加「为什么选这个」

中英双语各一节，承认有同类插件，讲清取舍，并诚实引导「要一键发送就别用这个」。

### 2026-12-04 `engines` 声明

```json
"engines": { "dsh": ">=0.1.0-rc.6 <0.3.0-0" }
```

**已知局限**：node-semver 对预发布版的匹配很窄，这个范围字面上只匹配 `0.1.0-rc.6` 本身。实测：

```
>=0.1.0-rc.6 <0.3.0-0
   0.1.0-rc.6=Y  0.1.5-rc.1=n  0.2.0-rc.1=n  0.2.2-rc.4=n
```

这是声明性的，不影响安装（`engines` 默认只警告），市场只展示字符串。若要严格匹配，应用 `^0.2.2-rc.4` 那样的写法。

---

## 竞争格局（2026-12-06 核实）

| 包名 | 作者 | 月下载 | 形态 |
|---|---|---|---|
| dsh-question-tree | YearnCy | 2,291 | 问题树，不完全同类 |
| dsh-quick-reply | askyfun | 741 | dock 按钮 + 一键发送 |
| dsh-quick-reply-bar | suyunxing | 620 | 胶囊按钮 + 面板 |
| dsh-fast-reply | danielcy | 603 | 工具栏按钮 + 面板 |
| **@wuxiaomuer/dsh-quick-reply** | WuXiaoMuer | 未发布 | 常驻 chip 行 + 插入 |

**差异定位**：他们都是「按钮 → 面板 → 选一条 → 发送」，本插件是「常驻可见 → 点一下 → 插入光标处」。关键区别是**插入而非发送**，用户可以连续拼几条、也可以改完再发。

## 数据误读更正

一度以为市场卡片显示 `↓541` 是我们的下载量。核对后确认：

- `data/downloads.json` 中无 `WuXiaoMuer` 记录
- `registry.npmjs.org/@wuxiaomuer/dsh-quick-reply` 为 404
- `741` 属于 askyfun 的无 scope 包 `dsh-quick-reply`

截图里那个数字属于相邻的 `dsh-fast-reply` 卡片。**本插件目前下载量为零，因为尚未发布。**
