// 米游小管家「设置」页面：一个页面两个标签，游戏开关 + Cookie 管理
// 纯静态 HTML + 原生 JS，数据走插件自己的 /games/* 与 /cookies/* 路由。
export function settingsPageHtml () {
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>米游小管家设置 · 小鱼机器人</title>
<style>
body{margin:0;background:var(--yc-bg,#f4f7fb);color:var(--yc-text,#1f2a3a);font-family:var(--yc-font,system-ui,-apple-system,"Segoe UI","PingFang SC","Microsoft YaHei",sans-serif);}
header{padding:20px 24px;display:flex;align-items:center;justify-content:space-between;gap:12px;border-bottom:1px solid color-mix(in srgb,var(--yc-text,#1f2a3a) 10%,transparent);background:var(--yc-surface,#fff);position:sticky;top:0;z-index:2;}
h1{margin:0;font-size:20px}.sub{color:var(--yc-muted,#7b8aa0);font-size:13px;margin-top:4px}
a{color:var(--yc-accent,#3b82f6);text-decoration:none;font-weight:600}
main{padding:18px;max-width:980px;margin:0 auto}
.tabs{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 16px;padding:4px;border-radius:999px;background:var(--yc-surface,#fff);border:1px solid color-mix(in srgb,var(--yc-text,#1f2a3a) 8%,transparent);width:max-content;max-width:100%}
.tabbtn{font:inherit;font-size:13px;font-weight:600;padding:8px 18px;border:0;border-radius:999px;background:transparent;color:var(--yc-muted,#7b8aa0);cursor:pointer}
.tabbtn.active{background:var(--yc-accent,#3b82f6);color:#fff}
.tabpanel[hidden]{display:none}
.hint{color:var(--yc-muted,#7b8aa0);font-size:13px;line-height:1.7;margin:0 0 14px}
.notice{padding:10px 14px;border-radius:12px;font-size:13px;margin:0 0 14px;background:var(--yc-accent-soft,#e8f1ff);color:var(--yc-accent,#3b82f6);word-break:break-word}
.notice.error{background:#fff0f0;color:#c0392b}
.progress{padding:12px 14px;border-radius:12px;margin:0 0 14px;background:var(--yc-surface,#fff);border:1px solid color-mix(in srgb,var(--yc-text,#1f2a3a) 8%,transparent)}
.progress-text{font-size:13px;margin-bottom:8px}
.bar{height:8px;border-radius:999px;background:color-mix(in srgb,var(--yc-text,#1f2a3a) 8%,transparent);overflow:hidden}
.bar i{display:block;height:100%;width:0;border-radius:999px;background:var(--yc-accent,#3b82f6);transition:width .3s}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:14px}
.card{background:var(--yc-surface,#fff);border-radius:var(--yc-radius,14px);padding:16px;border:1px solid color-mix(in srgb,var(--yc-text,#1f2a3a) 8%,transparent);box-shadow:0 8px 24px rgba(15,35,70,.06);display:flex;flex-direction:column;gap:10px}
.card.active{border-color:color-mix(in srgb,var(--yc-accent,#3b82f6) 40%,transparent)}
.card-head{display:flex;justify-content:space-between;align-items:flex-start;gap:12px}
h2{margin:0;font-size:16px;display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.desc{margin:6px 0 0;color:var(--yc-muted,#7b8aa0);font-size:13px;line-height:1.6}
.tag{font-size:11px;font-weight:600;padding:2px 8px;border-radius:999px;white-space:nowrap}
.tag.on{background:#e6f7ee;color:#0f8a4b}.tag.off{background:color-mix(in srgb,var(--yc-text,#1f2a3a) 8%,transparent);color:var(--yc-muted,#7b8aa0)}.tag.busy{background:#fff3e0;color:#b26a00}
.meta{font-size:12px;color:var(--yc-muted,#7b8aa0)}
.switch{position:relative;display:inline-block;width:46px;height:26px;flex:none}
.switch input{opacity:0;width:0;height:0}
.slider{position:absolute;inset:0;border-radius:999px;background:color-mix(in srgb,var(--yc-text,#1f2a3a) 18%,transparent);transition:.2s;cursor:pointer}
.slider:before{content:"";position:absolute;width:20px;height:20px;left:3px;top:3px;border-radius:50%;background:#fff;transition:.2s;box-shadow:0 1px 3px rgba(0,0,0,.25)}
.switch input:checked + .slider{background:var(--yc-accent,#3b82f6)}
.switch input:checked + .slider:before{transform:translateX(20px)}
.switch input:disabled + .slider{opacity:.55;cursor:default}
.modal{position:fixed;inset:0;background:rgba(10,20,35,.45);display:flex;align-items:center;justify-content:center;padding:18px;z-index:10}
.modal[hidden]{display:none}
.modal-box{background:var(--yc-surface,#fff);border-radius:16px;padding:20px;max-width:420px;width:100%;box-shadow:0 24px 60px rgba(10,20,35,.3)}
.modal-box h2{margin:0 0 10px;font-size:17px}
.modal-box p{margin:0 0 18px;font-size:13px;line-height:1.7;color:var(--yc-muted,#7b8aa0);white-space:pre-line}
.modal-actions{display:flex;justify-content:flex-end;gap:10px}
button{font:inherit;font-size:13px;padding:8px 16px;border-radius:10px;border:1px solid color-mix(in srgb,var(--yc-text,#1f2a3a) 15%,transparent);background:var(--yc-surface,#fff);color:var(--yc-text,#1f2a3a);cursor:pointer}
button.primary{background:var(--yc-accent,#3b82f6);border-color:var(--yc-accent,#3b82f6);color:#fff;font-weight:600}
button.danger{color:#a34137;border-color:#f1b3aa}
button:disabled{opacity:.6;cursor:default}
.list{display:grid;gap:12px}
.item{background:var(--yc-surface,#fff);border-radius:var(--yc-radius,14px);padding:14px 16px;border:1px solid color-mix(in srgb,var(--yc-text,#1f2a3a) 8%,transparent);box-shadow:0 8px 24px rgba(15,35,70,.06);display:flex;gap:14px;flex-wrap:wrap;align-items:flex-start}
.who{flex:1;min-width:220px}
.name{font-size:16px;font-weight:700;display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.qq{font-size:13px;color:var(--yc-muted,#7b8aa0)}
.item .meta{font-size:13px;margin-top:6px;line-height:1.7}
.pill{display:inline-block;font-size:12px;border-radius:999px;padding:1px 9px;border:1px solid color-mix(in srgb,var(--yc-text,#1f2a3a) 18%,transparent);color:var(--yc-muted,#7b8aa0);margin-left:6px;white-space:nowrap}
.pill.ok{color:#2c7a57;border-color:#9ed8ba;background:#e5f7ed}
.pill.bad{color:#a34137;border-color:#f1b3aa;background:#ffe9e5}
.pill.off{color:var(--yc-muted,#7b8aa0)}
.actions{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.empty{padding:40px;text-align:center;color:var(--yc-muted,#7b8aa0)}
</style>
</head>
<body>
<header>
  <div><h1>米游小管家设置</h1><div class="sub">游戏开关 · Cookie 管理 <span id="conn"></span></div></div>
  <a href="/console/">返回控制台</a>
</header>
<main>
  <nav class="tabs" role="tablist" aria-label="米游小管家设置">
    <button type="button" class="tabbtn active" data-tab="games" role="tab" aria-selected="true">游戏开关</button>
    <button type="button" class="tabbtn" data-tab="cookies" role="tab" aria-selected="false">Cookie 管理</button>
  </nav>

  <section class="tabpanel" id="tab-games" role="tabpanel">
    <p class="hint">打开开关时会先确认下载对应素材，下载完成后自动开启；关闭开关只停用功能，不会删除已下载的素材。</p>
    <div class="notice" id="notice" hidden></div>
    <div class="progress" id="progress" hidden>
      <div class="progress-text" id="progressText"></div>
      <div class="bar"><i id="progressBar"></i></div>
    </div>
    <div class="grid" id="grid"></div>
  </section>

  <section class="tabpanel" id="tab-cookies" role="tabpanel" hidden>
    <p class="hint" id="hint">正在加载…</p>
    <div class="list" id="list"></div>
  </section>
</main>
<div class="modal" id="modal" hidden>
  <div class="modal-box" role="dialog" aria-modal="true" aria-labelledby="modalTitle">
    <h2 id="modalTitle">开启游戏</h2>
    <p id="modalText"></p>
    <div class="modal-actions">
      <button type="button" id="modalCancel">先不开</button>
      <button type="button" id="modalOk" class="primary">下载并开启</button>
    </div>
  </div>
</div>
<script>
(function () {
  var buttons = Array.prototype.slice.call(document.querySelectorAll('.tabbtn[data-tab]'));
  var panels = { games: document.getElementById('tab-games'), cookies: document.getElementById('tab-cookies') };
  function show (name) {
    if (!panels[name]) name = 'games';
    Object.keys(panels).forEach(function (k) { panels[k].hidden = k !== name; });
    buttons.forEach(function (b) {
      var on = b.getAttribute('data-tab') === name;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    try { history.replaceState(null, '', '#' + name); } catch (e) { location.hash = name; }
  }
  buttons.forEach(function (b) { b.addEventListener('click', function () { show(b.getAttribute('data-tab')); }); });
  show((location.hash || '').replace(/^#/, ''));
})();
</script>
<script>
(function () {
  var API = '/api/plugins/xiaoyubot.miyou';
  var state = { data: null, modalGame: null, submitting: false, timer: null, noticeTimer: null, connected: true, errorKey: '' };
  function $ (id) { return document.getElementById(id); }

  function esc (v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  function showNotice (text, isError) {
    var el = $('notice');
    if (!text) { el.hidden = true; return; }
    el.textContent = text;
    el.className = 'notice' + (isError ? ' error' : '');
    el.hidden = false;
    clearTimeout(state.noticeTimer);
    if (!isError) state.noticeTimer = setTimeout(function () { el.hidden = true; }, 5000);
  }

  function api (path, opts) {
    var init = { method: (opts && opts.method) || 'GET', headers: { 'Accept': 'application/json' } };
    return fetch(API + path, init).then(function (res) {
      return res.json().catch(function () { return null; }).then(function (data) {
        if (!res.ok || !data || data.ok === false) throw new Error((data && data.error) || ('请求失败（HTTP ' + res.status + '）'));
        return data;
      });
    });
  }

  function phaseText (op) {
    if (op.phase === 'extracting') return '正在解压素材…';
    if (op.phase === 'starting') return '正在准备下载…';
    if (op.phase === 'downloading') {
      var pct = op.total > 0 ? Math.min(100, Math.round(op.received * 100 / op.total)) : 0;
      return '正在下载' + (op.currentName ? '「' + op.currentName + '」' : '') + ' ' + pct + '%';
    }
    return '正在处理…';
  }

  function render () {
    var data = state.data;
    if (!data || !data.games) return;
    $('grid').innerHTML = data.games.map(function (g) {
      var busy = g.installing || g.pending;
      var checked = g.enabled || busy;
      var tag = busy ? '下载中' : (g.enabled ? '已开启' : (g.installed ? '已下载 · 未开启' : '未下载'));
      var tagClass = busy ? 'busy' : (g.enabled ? 'on' : 'off');
      var size = g.sizeText ? ('素材约 ' + g.sizeText + (g.uncompressedText ? '（解压后 ' + g.uncompressedText + '）' : '')) : '';
      return '<article class="card' + (g.enabled ? ' active' : '') + '">'
        + '<div class="card-head"><div><h2>' + esc(g.label) + '<span class="tag ' + tagClass + '">' + tag + '</span></h2>'
        + '<p class="desc">' + esc(g.description || '') + '</p></div>'
        + '<label class="switch"><input type="checkbox" data-game="' + esc(g.id) + '"' + (checked ? ' checked' : '')
        + (busy ? ' disabled' : '') + '><span class="slider"></span></label></div>'
        + (size ? '<div class="meta">' + esc(size) + '</div>' : '')
        + '</article>';
    }).join('');
  }

  function renderProgress () {
    var data = state.data;
    if (!data) return;
    var el = $('progress');
    var op = data.operation;
    if (!op) { el.hidden = true; return; }
    var pct = 0;
    if (op.phase === 'downloading' && op.total > 0) pct = Math.min(100, Math.round(op.received * 100 / op.total));
    else if (op.phase === 'extracting') pct = 100;
    $('progressText').textContent = phaseText(op);
    $('progressBar').style.width = pct + '%';
    el.hidden = false;
  }

  function handleNotices (data) {
    var key = data.metaError ? 'meta:' + data.metaError : (data.lastError ? 'err:' + data.lastError.packId + ':' + data.lastError.at : '');
    if (key && key !== state.errorKey) {
      state.errorKey = key;
      showNotice(data.metaError ? ('素材清单读取失败：' + data.metaError) : ('上次下载没成功：' + data.lastError.error), true);
    } else if (!key) {
      state.errorKey = '';
    }
  }

  function load (quiet) {
    return api('/games/status').then(function (data) {
      state.data = data;
      state.connected = true;
      $('conn').textContent = '';
      render();
      renderProgress();
      handleNotices(data);
      return true;
    }).catch(function (err) {
      state.connected = false;
      $('conn').textContent = '· 正在重连…';
      if (!quiet) showNotice('读取失败：' + err.message, true);
      return false;
    });
  }

  function schedule () {
    clearTimeout(state.timer);
    var busy = !state.connected || (state.data && (state.data.operation || state.data.games.some(function (g) { return g.pending || g.installing; })));
    state.timer = setTimeout(function () { load(true).then(schedule); }, busy ? 1200 : 5000);
  }

  function openModal (game) {
    state.modalGame = game.id;
    $('modalTitle').textContent = '开启「' + game.label + '」';
    var size = game.sizeText
      ? ('需要下载 ' + game.sizeText + ' 的素材' + (game.uncompressedText ? '（解压后约 ' + game.uncompressedText + '）' : '') + '。')
      : '需要下载这个游戏的素材。';
    $('modalText').textContent = size + '确认后开始下载，完成后会自动开启；关闭开关不会删除已下载的素材。';
    $('modal').hidden = false;
    $('modalOk').disabled = false;
    $('modalOk').focus();
  }

  function closeModal () { state.modalGame = null; $('modal').hidden = true; $('modalOk').disabled = false; }

  function refresh () { return load(true).then(schedule); }

  function submitEnable (gameId) {
    if (state.submitting) return;
    state.submitting = true;
    $('modalOk').disabled = true;
    api('/games/' + encodeURIComponent(gameId) + '/enable', { method: 'POST' }).then(function (data) {
      state.submitting = false;
      closeModal();
      if (data.pending) showNotice('开始下载素材啦，下载完成后会自动开启～', false);
      return refresh();
    }).catch(function (err) {
      state.submitting = false;
      closeModal();
      showNotice('开启失败：' + err.message, true);
      return refresh();
    });
  }

  function submitDisable (gameId) {
    return api('/games/' + encodeURIComponent(gameId) + '/disable', { method: 'POST' }).then(function () {
      return refresh();
    }).catch(function (err) {
      showNotice('关闭失败：' + err.message, true);
      return refresh();
    });
  }

  $('grid').addEventListener('change', function (e) {
    var input = e.target;
    if (!input || input.type !== 'checkbox' || !input.dataset.game) return;
    var game = null;
    if (state.data && state.data.games) {
      state.data.games.forEach(function (g) { if (g.id === input.dataset.game) game = g; });
    }
    if (!game) return;
    if (input.checked) {
      if (game.installed) {
        api('/games/' + encodeURIComponent(game.id) + '/enable', { method: 'POST' }).then(function () {
          return refresh();
        }).catch(function (err) {
          showNotice('开启失败：' + err.message, true);
          return refresh();
        });
      } else {
        input.checked = false;
        openModal(game);
      }
    } else {
      submitDisable(game.id);
    }
  });
  $('modalCancel').addEventListener('click', function () { if (!state.submitting) closeModal(); });
  $('modalOk').addEventListener('click', function () { if (state.modalGame && !state.submitting) submitEnable(state.modalGame); });
  $('modal').addEventListener('click', function (e) { if (e.target === $('modal') && !state.submitting) closeModal(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && state.modalGame && !state.submitting) closeModal(); });

  load(false).then(schedule);
})();
</script>
<script>
(function () {
  function esc (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function fmtTime (iso) { if (!iso) return '—'; try { return new Date(iso).toLocaleString('zh-CN', { hour12: false }); } catch (e) { return String(iso); } }
  function pill (text, cls) { return '<span class="pill ' + (cls || '') + '">' + esc(text) + '</span>'; }
  function itemHtml (it) {
    var qq = (it.qqName ? esc(it.qqName) + ' ' : '') + '（QQ ' + esc(it.userId) + '）';
    var ms = (it.nickname || '米游社玩家') + ' · UID ' + esc(it.uid || '?') + ' · ' + esc(it.region || '');
    var bound = '绑定于 ' + fmtTime(it.boundAt) + (it.days != null ? '（第 ' + it.days + ' 天）' : '');
    var check;
    if (!it.check) check = '还没检测过';
    else check = (it.check.ok ? '有效' : '失效') + ' · ' + fmtTime(it.check.at) + (it.check.message ? ' · ' + it.check.message : '');
    var checkCls = it.check ? (it.check.ok ? 'ok' : 'bad') : 'off';
    var feats = pill('自动签到 ' + (it.autoSign ? '开' : '关'), it.autoSign ? 'ok' : 'off') + pill('体力提醒 ' + (it.stamina ? '开' : '关'), it.stamina ? 'ok' : 'off');
    if (it.autoSign && it.autoSignGroup) feats += ' <span class="qq">签到群 ' + esc(it.autoSignGroup) + '</span>';
    if (it.stamina && it.staminaGroup) feats += ' <span class="qq">提醒群 ' + esc(it.staminaGroup) + '</span>';
    return '<div class="item"><div class="who"><div class="name">' + esc(it.qqName || '未记录昵称') + '<span class="qq">' + qq + '</span></div>'
      + '<div class="meta">' + esc(ms) + '<br>' + esc(bound) + '</div>'
      + '<div class="meta">Cookie 状态：' + pill(check, checkCls) + '</div>'
      + '<div class="meta">' + feats + '</div></div>'
      + '<div class="actions"><button data-act="check" data-uid="' + esc(it.userId) + '">检测</button><button class="danger" data-act="del" data-uid="' + esc(it.userId) + '">删除</button></div></div>';
  }
  async function load () {
    var hint = document.getElementById('hint'), list = document.getElementById('list');
    try {
      var res = await fetch('/api/plugins/xiaoyubot.miyou/cookies');
      if (!res.ok) throw new Error('HTTP ' + res.status);
      var data = await res.json();
      hint.textContent = '共 ' + data.total + ' 人绑定了米游社（按 QQ 统计；列表只在本控制台可见）';
      list.innerHTML = (data.items || []).map(itemHtml).join('') || '<div class="empty">还没有人绑定米游社哦～</div>';
    } catch (e) { hint.textContent = '加载失败：' + e.message; }
  }
  document.getElementById('list').addEventListener('click', async function (ev) {
    var btn = ev.target.closest('button[data-act]');
    if (!btn) return;
    var uid = btn.getAttribute('data-uid'), act = btn.getAttribute('data-act');
    if (act === 'del') {
      if (!confirm('确定删除 QQ ' + uid + ' 的米游社绑定吗？删掉后该用户需要重新扫码绑定。')) return;
      btn.disabled = true;
      try {
        var res = await fetch('/api/plugins/xiaoyubot.miyou/cookies/' + encodeURIComponent(uid), { method: 'DELETE' });
        if (!res.ok) throw new Error('HTTP ' + res.status);
        await load();
      } catch (e) { btn.disabled = false; alert('删除失败：' + e.message); }
    } else if (act === 'check') {
      btn.disabled = true; btn.textContent = '检测中…';
      try {
        var res2 = await fetch('/api/plugins/xiaoyubot.miyou/cookies/' + encodeURIComponent(uid) + '/check', { method: 'POST' });
        if (!res2.ok) throw new Error('HTTP ' + res2.status);
        await load();
      } catch (e2) { btn.disabled = false; btn.textContent = '检测'; alert('检测失败：' + e2.message); }
    }
  });
  load();
})();
</script>
</body>
</html>`;
}
