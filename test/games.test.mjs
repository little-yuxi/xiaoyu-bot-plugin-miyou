import test from 'node:test';
import assert from 'node:assert/strict';
import plugin from '../index.mjs';

function makeStorage (initial = {}) {
  const data = new Map(Object.entries(initial).map(([k, v]) => [k, structuredClone(v)]));
  return {
    data,
    async get (key) { return data.has(key) ? structuredClone(data.get(key)) : undefined; },
    async set (key, value) { data.set(key, structuredClone(value)); },
    async delete (key) { data.delete(key); },
    async keys () { return [...data.keys()]; },
  };
}

function makeHost ({ stored = {}, installed = [], installCalls = [], installImpl } = {}) {
  const commands = new Map();
  const messages = [];
  const pages = [];
  const routes = [];
  const state = { installed: new Set(installed) };
  const storage = makeStorage(stored);
  const ctx = {
    logger: { warn () {}, error () {}, info () {} },
    config: {},
    storage,
    assetDir: () => '/tmp/xiaoyu-test-assets',
    fetch: async () => { throw new Error('offline'); },
    web: {
      page (def) { pages.push(def); },
      route (method, pathname, handler) { routes.push({ method, pathname, handler }); },
    },
    command (name, def) { commands.set(name, { name, ...def }); },
    on (event, handler) { if (event === 'message') messages.push(handler); },
    async reply (message, text) { state.replies = state.replies || []; state.replies.push(String(text)); },
    async sendImage () {},
    assetPacks: {
      status () {
        const packs = ['common', 'gs', 'sr', 'zzz', 'xbgd'].map((id) => ({ id, name: id, sizeText: '10 MB', uncompressedText: '20 MB' }));
        return {
          installed: [...state.installed],
          packs,
          operation: state.operation || null,
          lastError: null,
          metaError: '',
        };
      },
      install (id) {
        installCalls.push(id);
        if (installImpl) return installImpl(id, state);
        state.operation = { target: id, current: id, queue: [], phase: 'downloading', received: 1, total: 10 };
        return { started: true };
      },
    },
  };
  const route = (method, pathname) => routes.find((r) => r.method === method && r.pathname === pathname);
  return { ctx, commands, messages, pages, routes, storage, state, route, installCalls };
}

test('米游小管家 4 个游戏开关默认关闭，相关指令给出开启提示', async () => {
  const h = makeHost();
  await plugin.setup(h.ctx);
  try {
    const status = await h.route('GET', '/games/status').handler();
    assert.equal(status.ok, true);
    assert.deepEqual(status.games.map((g) => g.id), ['gs', 'sr', 'zzz', 'xbgd']);
    assert.ok(status.games.every((g) => g.enabled === false && g.installed === false && g.pending === false));

    assert.match(await h.commands.get('原神日历').handler({}, ''), /「原神」还没开启/);
    assert.match(await h.commands.get('崩铁光锥').handler({}, '星海巡航'), /「崩坏：星穹铁道」还没开启/);
    assert.match(await h.commands.get('原神攻略').handler({}, '女皇'), /「原神」还没开启/);
    assert.match(await h.commands.get('原神名片').handler({ userId: '1' }, ''), /「原神」还没开启/);
    assert.match(await h.commands.get('日历').handler({}, ''), /游戏开关都关着/);
    h.state.replies = [];
    await h.commands.get('签到').handler({ userId: '1' });
    await h.commands.get('体力').handler({ userId: '1' });
    assert.equal(h.state.replies.filter((t) => /游戏开关都关着/.test(t)).length, 2);

    for (const listener of h.messages) await listener({ text: '原神名片123456789', userId: '1', groupId: 'g1' });
    assert.ok(h.state.replies.some((t) => /「原神」还没开启/.test(t)));

    assert.equal(h.pages.length, 1);
    assert.equal(h.pages[0].slug, 'settings');
    assert.equal(h.pages[0].title, '米游小管家设置');
    assert.match(h.pages[0].html, /data-tab="games"/);
    assert.match(h.pages[0].html, /data-tab="cookies"/);
    assert.match(h.pages[0].html, /Cookie 管理/);
    assert.ok(h.route('POST', '/games/:game/enable'));
    assert.ok(h.route('POST', '/games/:game/disable'));
  } finally {
    await plugin.dispose();
  }
});

test('游戏开关打开时下载素材，下载完成自动开启；关闭不删素材；已下载的直接开启', async () => {
  const h = makeHost();
  await plugin.setup(h.ctx);
  try {
    const enable = h.route('POST', '/games/:game/enable').handler;
    const disable = h.route('POST', '/games/:game/disable').handler;
    const status = h.route('GET', '/games/status').handler;

    // 打开未下载的游戏：进入 pending 并开始下载
    const first = await enable({ params: { game: 'sr' } });
    assert.equal(first.ok, true);
    assert.equal(first.pending, true);
    assert.equal(first.enabled, false);
    assert.deepEqual(h.installCalls, ['sr']);
    let st = await status();
    assert.equal(st.games.find((g) => g.id === 'sr').pending, true);
    assert.equal(st.games.find((g) => g.id === 'sr').installing, true);

    // 下载完成（宿主重载后/下次轮询）自动开启
    h.state.installed.add('sr');
    h.state.operation = null;
    st = await status();
    assert.equal(st.games.find((g) => g.id === 'sr').enabled, true);
    assert.equal(st.games.find((g) => g.id === 'sr').pending, false);
    assert.equal(h.installCalls.length, 1);

    // 关闭只停用功能，不卸载素材
    const off = await disable({ params: { game: 'sr' } });
    assert.equal(off.enabled, false);
    st = await status();
    assert.equal(st.games.find((g) => g.id === 'sr').enabled, false);
    assert.equal(st.games.find((g) => g.id === 'sr').installed, true);

    // 已下载素材，再打开直接启用，不弹下载
    h.ctx.assetPacks.install = (...args) => { h.installCalls.push(...args); throw new Error('不应该再下载'); };
    const again = await enable({ params: { game: 'sr' } });
    assert.equal(again.ok, true);
    assert.equal(again.enabled, true);
    assert.equal(again.pending, false);
    assert.equal(h.installCalls.length, 1);

    // 未知游戏
    assert.equal((await enable({ params: { game: 'nope' } })).ok, false);
  } finally {
    await plugin.dispose();
  }
});

test('老用户已装素材包时自动打开对应游戏开关，且只迁移一次', async () => {
  const h = makeHost({ installed: ['gs', 'zzz'] });
  await plugin.setup(h.ctx);
  try {
    const st = await h.route('GET', '/games/status').handler();
    assert.deepEqual(st.games.filter((g) => g.enabled).map((g) => g.id), ['gs', 'zzz']);
    const saved = await h.storage.get('games');
    assert.equal(saved.migrated, true);
    assert.deepEqual(saved.enabled, { gs: true, sr: false, zzz: true, xbgd: false });

    // 已开启的游戏指令不再提示未开启
    assert.doesNotMatch(await h.commands.get('原神日历').handler({}, ''), /还没开启/);

    // 迁移只做一次：之后关掉开关，再加载插件不会再次自动打开
    await h.route('POST', '/games/:game/disable').handler({ params: { game: 'gs' } });
    const reopened = makeHost({ stored: Object.fromEntries(h.storage.data), installed: ['gs', 'zzz'] });
    await plugin.setup(reopened.ctx);
    try {
      const st2 = await reopened.route('GET', '/games/status').handler();
      assert.deepEqual(st2.games.filter((g) => g.enabled).map((g) => g.id), ['zzz']);
    } finally {
      await plugin.dispose();
    }
  } finally {
    await plugin.dispose();
  }
});
