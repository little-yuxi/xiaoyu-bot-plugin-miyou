/**
 * 米游小管家的 4 个游戏开关（默认关闭）。
 *
 * - 开关状态存在插件自己的存储里（key: 'games'）。
 * - 打开开关：对应素材已经下载就直接启用；没下载就调用宿主 assetPacks 下载，
 *   下载期间 pending，其它功能用 gameNotice()/gameEnabled() 门控。
 * - 下载完成后（宿主资产变化事件会重载插件）自动启用对应游戏。
 * - 关闭开关只停用功能，不删除已下载素材；再打开时直接启用，不再下载。
 * - 首次升级迁移：已经下载过对应素材包的老用户，对应游戏自动打开。
 * - 老宿主没有 assetPacks 接口时不门控，保持原有行为。
 */
import { GAMES_PAGE_HTML } from './games-page.mjs'

const STATE_KEY = 'games'

export const GAMES = [
  { id: 'gs', label: '原神', description: '原神图鉴、角色攻略、米游社名片/抽卡与日历素材' },
  { id: 'sr', label: '崩坏：星穹铁道', description: '崩铁图鉴、角色攻略、米游社名片/战绩与日历素材' },
  { id: 'zzz', label: '绝区零', description: '绝区零角色攻略、米游社名片/战绩与日历素材' },
  { id: 'xbgd', label: '星布谷地', description: '星布谷地图鉴、米游社名片/签到与日历素材' },
]
export const GAME_IDS = GAMES.map((g) => g.id)
const GAME_BY_ID = new Map(GAMES.map((g) => [g.id, g]))
const gates = new WeakMap()
const GATE_KEY = Symbol('miyouGameGate')

/** 指令名 → 游戏。没列出的指令（签到/体力/绑定等）不在这里门控。 */
export const COMMAND_GAMES = {
  // 米游社
  原神名片: 'gs', 原神: 'gs', 原神深渊: 'gs', 原神剧诗: 'gs', 原神幽境: 'gs', 原神抽卡记录: 'gs',
  崩铁混沌: 'sr', 崩铁虚构: 'sr', 崩铁末日: 'sr', 崩铁异相: 'sr',
  崩铁抽卡记录: 'sr', 星铁抽卡记录: 'sr', 崩铁名片: 'sr', 星铁名片: 'sr',
  绝区零抽卡记录: 'zzz', 绳匠: 'zzz', 绝区零深渊: 'zzz', 绝区零危局: 'zzz', 绝区零拟境: 'zzz',
  绝区零爬塔: 'zzz', 绝区零临界推演: 'zzz', 绝区零启幕编演: 'zzz', 绝区零枯萎苗圃: 'zzz',
  绝区零迷失之地: 'zzz', 绝区零迷宫诡域: 'zzz',
  杏鲍菇名片: 'xbgd', 星布谷地名片: 'xbgd',
  // 日历
  原神日历: 'gs', 崩铁日历: 'sr', 星铁日历: 'sr', 绝区零日历: 'zzz', 星布谷地日历: 'xbgd',
  // 攻略
  原神攻略: 'gs', 崩铁攻略: 'sr', 绝区零攻略: 'zzz',
  // 图鉴
  武器: 'gs', 原神武器: 'gs', 圣遗物: 'gs', 原神圣遗物: 'gs', 料理: 'gs', 原神料理: 'gs',
  怪物: 'gs', 原神怪物: 'gs',
  光锥: 'sr', 崩铁光锥: 'sr', 遗器: 'sr', 崩铁遗器: 'sr', 崩铁怪物: 'sr',
  植物: 'xbgd', 生物: 'xbgd', 菜肴: 'xbgd', 家具: 'xbgd', 服饰: 'xbgd', 友邻: 'xbgd',
  星布谷地: 'xbgd',
}

export const AGGREGATE_OFF_NOTICE = '游戏开关都关着呢～去控制台「插件」页的米游小管家卡片，点「游戏开关」打开并下载素材吧。'

const NOTICE_TAIL = '去控制台「插件」页的米游小管家卡片，点「游戏开关」把「{label}」打开并下载素材吧。'

export function gameNoticeText (game) {
  const label = GAME_BY_ID.get(game)?.label || game || '这个游戏'
  return `「${label}」还没开启呢～${NOTICE_TAIL.replace('{label}', label)}`
}

export function getGameGate (ctx) {
  if (!ctx) return null
  return ctx[GATE_KEY] || gates.get(ctx) || null
}

/** 游戏没开时返回提示文案，开了/没有门控返回 null。 */
export function gameNotice (ctx, game) {
  const gate = getGameGate(ctx)
  if (!gate || gate.enabled(game)) return null
  return gameNoticeText(game)
}

/** 同步判断某个游戏开关是否开着（没有门控/老宿主时视为开着）。 */
export function gameEnabled (ctx, game) {
  const gate = getGameGate(ctx)
  return gate ? gate.enabled(game) : true
}

/** 当前开启了哪些游戏（没有门控时返回全部）。 */
export function enabledGameIds (ctx) {
  const gate = getGameGate(ctx)
  return gate ? GAME_IDS.filter((id) => gate.enabled(id)) : [...GAME_IDS]
}

/**
 * 包一层 ctx.command：命中 COMMAND_GAMES 的指令在对应游戏没开时直接回提示，
 * 不再执行原 handler。原 handler 和返回值的处理方式都不变。
 */
export function createGatedContext (ctx) {
  const gate = getGameGate(ctx)
  if (!gate || typeof ctx.command !== 'function') return ctx
  const command = ctx.command.bind(ctx)
  return {
    ...ctx,
    [GATE_KEY]: gate,
    command (name, def) {
      const game = COMMAND_GAMES[String(name ?? '').trim().toLowerCase()]
      if (!game || !def || typeof def.handler !== 'function') return command(name, def)
      const handler = def.handler
      return command(name, {
        ...def,
        handler (message, args, helpers) {
          const notice = gameNotice(ctx, game)
          if (notice) return notice
          return handler(message, args, helpers)
        },
      })
    },
  }
}

function normalize (raw) {
  const src = raw && typeof raw === 'object' ? raw : {}
  const enabled = {}
  const pending = {}
  for (const id of GAME_IDS) {
    enabled[id] = src.enabled?.[id] === true
    pending[id] = src.pending?.[id] === true
  }
  return { enabled, pending, migrated: src.migrated === true }
}

function opCovers (operation, id) {
  if (!operation) return false
  if (operation.target === id || operation.current === id) return true
  return Array.isArray(operation.queue) && operation.queue.includes(id)
}

export async function setupGameSwitches (ctx) {
  if (!ctx || typeof ctx.storage?.get !== 'function' || !ctx.assetPacks || typeof ctx.assetPacks.status !== 'function') return null

  let state = normalize(await ctx.storage.get(STATE_KEY))

  const save = async () => {
    await ctx.storage.set(STATE_KEY, {
      enabled: { ...state.enabled },
      pending: { ...state.pending },
      migrated: state.migrated,
    })
  }

  const safeStatus = () => {
    try { return ctx.assetPacks.status() } catch (err) { ctx.logger?.warn?.('读取素材包状态失败：' + (err?.message || err)); return null }
  }

  const reconcile = async () => {
    const st = safeStatus()
    if (!st) return false
    const installed = new Set(st.installed || [])
    const op = st.operation
    let changed = false
    for (const id of GAME_IDS) {
      if (installed.has(id) && state.pending[id]) {
        state.enabled[id] = true
        state.pending[id] = false
        changed = true
      } else if (state.pending[id] && !opCovers(op, id)) {
        // 没在下、也没装成功：下载失败或中断了，开关保持关闭
        state.pending[id] = false
        changed = true
      }
    }
    if (changed) await save()
    return changed
  }

  // 老用户迁移：已装素材包的游戏自动打开（只迁移一次）
  if (!state.migrated) {
    const st = safeStatus()
    const installed = new Set(st?.installed || [])
    for (const id of GAME_IDS) {
      if (installed.has(id)) state.enabled[id] = true
    }
    state.migrated = true
    await save()
  } else {
    await reconcile()
  }

  const packInfo = (id) => {
    const st = safeStatus()
    return (st?.packs || []).find((p) => p.id === id) || null
  }

  const statusData = async () => {
    await reconcile()
    let st = null
    try { st = ctx.assetPacks.status() } catch (err) {
      return { ok: false, error: err?.message || String(err) }
    }
    const installed = new Set(st.installed || [])
    const op = st.operation || null
    const games = GAMES.map((g) => {
      const pack = (st.packs || []).find((p) => p.id === g.id) || null
      const installing = Boolean(op && opCovers(op, g.id) && !installed.has(g.id))
      return {
        id: g.id,
        label: g.label,
        description: pack?.description || g.description,
        sizeText: pack?.sizeText || '',
        uncompressedSize: pack?.uncompressedSize || 0,
        uncompressedText: pack?.uncompressedText || '',
        enabled: state.enabled[g.id] === true,
        pending: state.pending[g.id] === true,
        installed: installed.has(g.id),
        installing,
      }
    })
    const currentPack = op?.current ? (st.packs || []).find((p) => p.id === op.current) : null
    const lastError = st.lastError && (GAME_IDS.includes(st.lastError.packId) || st.lastError.packId === 'common') ? st.lastError : null
    return {
      ok: true,
      games,
      operation: op ? {
        target: op.target || '',
        queue: Array.isArray(op.queue) ? [...op.queue] : [],
        current: op.current || '',
        currentName: currentPack?.name || op.current || '',
        phase: op.phase || '',
        received: Number(op.received) || 0,
        total: Number(op.total) || 0,
      } : null,
      lastError,
      metaError: st.metaError || '',
    }
  }

  const enableGame = async (id) => {
    if (!GAME_BY_ID.has(id)) return { ok: false, error: '没有这个游戏开关' }
    await reconcile()
    const st = safeStatus()
    if (!st) return { ok: false, error: '暂时读不到素材包状态' }
    const installed = new Set(st.installed || [])
    if (installed.has(id)) {
      if (!state.enabled[id] || state.pending[id]) {
        state.enabled[id] = true
        state.pending[id] = false
        await save()
      }
      return { ok: true, enabled: true, pending: false }
    }
    if (state.pending[id]) return { ok: true, enabled: false, pending: true }
    state.pending[id] = true
    await save()
    try {
      const result = ctx.assetPacks.install(id)
      if (result?.alreadyInstalled) {
        state.enabled[id] = true
        state.pending[id] = false
        await save()
        return { ok: true, enabled: true, pending: false }
      }
      return { ok: true, enabled: false, pending: true }
    } catch (err) {
      state.pending[id] = false
      await save()
      return { ok: false, error: err?.message || String(err) }
    }
  }

  const disableGame = async (id) => {
    if (!GAME_BY_ID.has(id)) return { ok: false, error: '没有这个游戏开关' }
    if (state.enabled[id] || state.pending[id]) {
      state.enabled[id] = false
      state.pending[id] = false
      await save()
    }
    return { ok: true, enabled: false }
  }

  if (ctx.web && typeof ctx.web.page === 'function' && typeof ctx.web.route === 'function') {
    try {
      ctx.web.page({ slug: 'games', title: '游戏开关', nav: 'more', html: GAMES_PAGE_HTML })
      ctx.web.route('GET', '/games/status', async () => statusData())
      ctx.web.route('POST', '/games/:game/enable', async ({ params }) => enableGame(String(params?.game || '')))
      ctx.web.route('POST', '/games/:game/disable', async ({ params }) => disableGame(String(params?.game || '')))
    } catch (err) {
      ctx.logger?.warn?.('游戏开关页面注册失败：' + (err?.message || err))
    }
  }

  const gate = {
    enabled: (id) => state.enabled[id] === true,
    notice: (id) => gameNoticeText(id),
    status: statusData,
    enable: enableGame,
    disable: disableGame,
    packInfo,
  }
  gates.set(ctx, gate)
  return gate
}

export function disposeGameSwitches (ctx) {
  if (ctx) gates.delete(ctx)
}
