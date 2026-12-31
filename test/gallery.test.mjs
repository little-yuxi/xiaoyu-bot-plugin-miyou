import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import plugin from '../lib/gallery.mjs';

test('素材图鉴已并入米游小管家：命令、接口和页面均已注册', async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'yc-gallery-'));
  try {
    const commands = new Map();
    const routes = new Map();
    const pages = new Map();
    const ctx = {
      command(name, def) { commands.set(name, { name, ...def }); },
      web: {
        route(method, p, handler) { routes.set(`${method} ${p}`, handler); },
        page(def) { pages.set(def.slug, def); },
      },
      assetDir(sub = '') { return path.join(tmp, sub); },
    };
    await plugin.setup(ctx);
    const gallery = commands.get('gallery');
    assert.ok(gallery);
    assert.deepEqual(gallery.aliases, ['素材', '图鉴', '随机素材']);
    const result = await gallery.handler();
    assert.match(result.text, /抽到一张素材/);
    assert.ok(result.image.buffer.length > 0);
    assert.equal(fs.readdirSync(path.join(tmp, 'gallery')).length, 6);
    const list = await routes.get('GET /gallery/list')();
    assert.equal(list.count, 6);
    assert.match(list.items[0].url, /^\/api\/plugins\/xiaoyubot\.miyou\/gallery\/file\//);
    const file = await routes.get('GET /gallery/file/:name')({ params: { name: list.items[0].name } });
    assert.equal(file.status, 200);
    assert.equal(file.headers['Content-Type'], 'image/svg+xml');
    const page = pages.get('gallery');
    assert.equal(page.title, '素材图鉴');
    assert.match(page.html, /xiaoyubot\.miyou\/gallery\/list/);
    const manifest = JSON.parse(fs.readFileSync(new URL('../plugin.json', import.meta.url), 'utf8'));
    assert.ok(manifest.contributes.commands.includes('gallery'));
    assert.ok(manifest.contributes.pages.includes('gallery'));
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
