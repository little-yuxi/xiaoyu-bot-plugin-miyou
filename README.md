# 米游小管家（xiaoyubot.miyou）

小鱼机器人官方插件。把米游社、游戏日历、游戏图鉴、角色攻略和素材图鉴合并成一个插件，控制台只保留一个「米游小管家」开关。

## 包含的功能

- **米游社**：扫码绑定 / 解除绑定、每日签到、自动签到、体力查询与体力溢出提醒、原神 / 崩铁 / 绝区零 / 星布谷地角色名片、深渊与终局战绩、角色面板、抽卡记录，以及控制台 Cookie 管理页。
- **游戏日历**：原神、崩坏：星穹铁道、绝区零、星布谷地的活动、卡池与深渊日历。
- **游戏图鉴**：原神武器 / 圣遗物 / 料理 / 怪物，崩铁光锥 / 遗器 / 怪物，星布谷地植物 / 生物 / 菜肴 / 家具 / 服饰 / 友邻。
- **角色攻略**：原神、崩坏：星穹铁道、绝区零角色攻略卡片。
- **素材图鉴**：`~gallery` / `~素材` / `~图鉴` 从内置素材包随机抽一张图，并在控制台提供 `/p/xiaoyubot.miyou/gallery` 素材图鉴页。
- **游戏开关**：原神 / 崩坏：星穹铁道 / 绝区零 / 星布谷地 4 个独立开关，默认全部关闭。打开开关时弹窗确认并下载对应游戏素材，下载完成后自动开启；关闭开关只停用功能，不会删除已下载的素材（再打开直接启用、不重复下载）。老用户升级后，已经下载过素材的游戏会自动打开开关。

## 指令

共 64 个指令（不含插件框架自动提供的设置页）。常用：

- 米游社：`~扫码绑定`、`~解除绑定`、`~签到`、`~自动签到 开/关`、`~体力提醒 开/关`、`~体力`、`~原神名片`、`~原神深渊`、`~绝区零深渊`、`~原神抽卡记录`、`~绳匠` 等
- 日历：`~日历 原神`、`~原神日历`、`~崩铁日历`、`~绝区零日历`、`~星布谷地日历`
- 图鉴：`~雾切`、`~武器 雾切`、`~绝缘`、`~圣遗物 绝缘`、`~仙跳墙`、`~星海巡航`、`~过客`、`~植物 胡萝卜`、`~星布谷地 云果` 等
- 攻略：`~女皇攻略`、`~原神女皇攻略`、`~崩铁艾莲攻略`、`~绝区零艾莲攻略`、`~攻略 角色名`
- 素材图鉴：`~gallery`（别名 `~素材`、`~图鉴`、`~随机素材`）

## 控制台页面

- **Cookie 管理**：`/p/xiaoyubot.miyou/cookies`（原 `/p/official.miyoushe/cookies`），查看绑定账号、Cookie 状态、签到 / 体力提醒开关，并可手动检测或删除。
- 素材图鉴：`/p/xiaoyubot.miyou/gallery`，随机显示内置素材包里的素材图。
- 游戏开关：`/p/xiaoyubot.miyou/games`，按游戏打开 / 关闭功能并下载对应素材。
- 插件配置：插件框架会根据 `configDefaults` 自动提供设置页。

## 权限与配置

- 权限：`messages:read`、`messages:send`、`network:http`、`storage:own`、`scheduler:job`、`web:page`、`assets:read`
- 默认配置（`plugin.json` 的 `configDefaults`）：`pollIntervalMs: 3000`、`pollMax: 102`、`qrTtlMs: 300000`、`qrPixelSize: 720`
- 从插件市场安装后默认启用；可在控制台插件页启用 / 停用，或主人私聊发 `~插件 启用 xiaoyubot.miyou`。
- 旧数据迁移：从 0.4.19 升上来的 `data/plugins/official.miyoushe.json` 会在第一次加载时复制到 `data/plugins/xiaoyubot.miyou.json`，原文件保留为 `official.miyoushe.json.legacy`。配置文件中 `official.miyoushe` 的插件配置会迁移到 `xiaoyubot.miyou`，旧四个插件 id 的启用/禁用状态合并为 `xiaoyubot.miyou` 一个开关。

## 素材

`assets/` 下按来源分为 `miyoushe/`、`calendar/`、`catalog/`、`guide/`、`gallery/`；其中 `assets/calendar`、`assets/gallery` 随 npm 包发布，其余大素材在仓库里由 `scripts/fetch-assets.mjs` 拉到本地开发目录（默认 gitignore）。按游戏划分的素材包（原神 / 崩铁 / 绝区零 / 星布谷地）通过控制台「游戏开关」页下载后写入 `data/game-assets/`，运行时优先读素材包，本地开发时回退 `assets/`。

## 许可证

代码整体按 **AGPL-3.0-only** 发布，许可全文见 `LICENSE-AGPL-3.0.txt`；第三方源码、字库、游戏素材声明见 `NOTICE.md`、`assets/catalog/NOTICE.md` 与 `assets/guide/NOTICE.md`。

## 测试

```bash
npm test
```
