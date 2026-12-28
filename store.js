// スマホ側の保存・送信待ち・通信。画面（app.js）はここを通してだけデータに触る。
// ブラウザでも Node（試験用）でも同じファイルが動く。受け付け口は「俺の一日」の Apps Script（gas/core.js の handle）。

function createStore(env) {
  var storage = env.storage, P = 'zukan-v1:', flushing = null, syncing = null, api = {}, now = env.now || Date.now;

  function read(k) { try { return JSON.parse(storage.getItem(k)); } catch (e) { return null; } }
  function get(k) { return read(P + k); }
  function put(k, v) { storage.setItem(P + k, JSON.stringify(v)); }
  // 読むだけの控えは、入りきらなくても動きを止めない。
  function keep(k, v) { try { put(k, v); } catch (e) {} }

  // 自分の設定が無ければ、同じ場所で動く「俺の一日」の設定を借りる（読むだけ）。
  function config() {
    var own = get('config'), c = own && own.url && own.key ? own : read('daily-v1:config');
    return c && c.url && c.key ? {url: c.url, key: c.key, from: c === own ? 'own' : 'daily'} : null;
  }
  function setConfig(c) { put('config', {url: String(c.url).trim(), key: String(c.key).trim()}); }

  // 返りは {data} か {error}。
  async function call(action, fields) {
    var c = config(), r;
    if (!c) return {error: 'config'};
    try {
      var res = await env.fetch(c.url, {method: 'POST', headers: {'Content-Type': 'text/plain;charset=utf-8'},
        body: JSON.stringify(Object.assign({}, fields, {key: c.key, action: action}))});
      r = res.ok ? await res.json() : null;
    } catch (e) { r = null; }
    return r && r.ok ? {data: r.data} : {error: (r && r.error) || 'offline'};
  }

  // 送信待ちは、いいねと、技の判定と、技を選んだ日。同じものは最後の1つだけを送る。
  function outbox() { return get('outbox') || []; }
  function mark(m) {
    put('outbox', outbox().filter(function (x) { return x.m.kind !== m.kind || x.m.id !== m.id; }).concat([{n: env.uuid(), m: m}]));
  }
  function like(kind, id, on) { mark({kind: kind, id: id, on: !!on}); }
  function judge(id, verdict, reason) { mark({kind: 'tech', id: id, verdict: verdict, reason: verdict ? String(reason || '').trim() : ''}); }
  // 技を選んだ日と、「まだ」と答えた日。選んでいない時は、空と []。
  function attempt(id, pick, yet) { mark({kind: 'try', id: id, pick: pick, yet: yet}); }
  function apply(d, list) {
    function over(kind, rows) {
      return rows.map(function (x) {
        var o = list.filter(function (y) { return y.m.kind === kind && y.m.id === x.id; })[0];
        return !o ? x : Object.assign({}, x, kind === 'tech' ? {verdict: o.m.verdict, reason: o.m.reason} : kind === 'try' ? {pick: o.m.pick, yet: o.m.yet} : {like: o.m.on});
      });
    }
    return Object.assign({}, d, {news: over('news', d.news), past: over('news', d.past), cards: over('card', d.cards), techs: over('try', over('tech', d.techs))});
  }
  function data() { var d = get('data'); return d && apply(d, outbox()); }

  // 送信待ちを送る。通信できない・合言葉が違う時は、消さずに止める。
  function flush() {
    if (flushing) return flushing;
    var mine = (async function () {
      var refused = null;
      while (outbox().length) {
        var it = outbox()[0], r = await call('zukanMark', it.m);
        if (r.error && ['bad', 'none'].indexOf(r.error) < 0) return {error: r.error, refused: refused};
        if (r.error) refused = r.error;
        else { var d = get('data'); if (d) keep('data', apply(d, [it])); }
        put('outbox', outbox().filter(function (x) { return x.n !== it.n; }));
      }
      return {error: null, refused: refused};
    })();
    flushing = mine;
    var clear = function () { if (flushing === mine) flushing = null; };
    mine.then(clear, clear);
    return mine;
  }

  // 最新を取りに行く。取れなければ控えを見せる。
  async function load() {
    if (!config()) return {error: 'config'};
    var f = await flush();
    if (f.error) return f;
    var r = await call('zukan', {});
    if (r.error) return {error: r.error, refused: f.refused};
    keep('data', r.data);
    return {error: null, refused: f.refused};
  }

  // ---- 端末どうしの同期：読んだ話と、試験の問題・結果 ----
  // 「名前 → 中身」に開く。l:話 q:問題 r:結果。受け付け口（core.js の zukanSyncOk_）と形をそろえる。
  // まだ1問もつけていない測定、測っている場所（cur・at）、書きかけ（ed）は、その端末だけのもの。
  function flat(learned, e) {
    var out = {}, num = function (x, i) { return typeof x.c === 'number' ? x.c : i; };
    (learned || []).forEach(function (id) { out['l:' + id] = 1; });
    ((e && e.q) || []).forEach(function (x, i) { out['q:' + x.id] = {t: x.t, p: x.p, ok: x.ok, c: num(x, i)}; });
    ((e && e.runs) || []).forEach(function (x, i) { if (Object.keys(x.r).length) out['r:' + x.id] = {m: x.m, day: x.day, r: x.r, c: num(x, i)}; });
    Object.keys(out).forEach(function (k) { if (!/^[lqr]:[A-Za-z0-9-]{1,40}$/.test(k)) delete out[k]; });
    return out;
  }
  function same(a, b) { return JSON.stringify(a) === JSON.stringify(b); }
  // 保存し、変わった項目に時刻を付ける。消えた項目は時刻だけが残り、「消した」として伝わる。
  function save(k, v) {
    var old = flat(get('learned'), get('exam'));
    put(k, v);
    var cur = flat(get('learned'), get('exam')), at = get('at') || {}, hit = false;
    Object.keys(Object.assign({}, old, cur)).forEach(function (x) { if (!same(old[x], cur[x])) { at[x] = now(); hit = true; } });
    if (hit) { put('at', at); if (api.onMark) api.onMark(); }
  }
  // 届いたもののうち、この端末より新しい項目だけを入れる。通信の間に書いた分は、こちらが新しいので残る。
  function take(items) {
    var at = get('at') || {}, cur = flat(get('learned'), get('exam')), hit = false;
    var learned = get('learned') || [], e = Object.assign({q: [], runs: [], cur: '', at: 0, ed: null}, get('exam'));
    ['q', 'runs'].forEach(function (k) { e[k] = e[k].map(function (x, i) { return typeof x.c === 'number' ? x : Object.assign({}, x, {c: i}); }); });
    Object.keys(items).forEach(function (k) {
      var t = items[k][0], v = items[k][1], mine = k in at ? at[k] : k in cur ? 0 : -1;
      if (t <= mine) return;
      at[k] = t;
      if (same(v, cur[k] === undefined ? null : cur[k])) return;
      var id = k.slice(2), kind = k.charAt(0), not = function (x) { return x.id !== id; };
      hit = true;
      if (kind === 'l') learned = learned.filter(function (x) { return x !== id; }).concat(v ? [id] : []);
      else { var f = kind === 'q' ? 'q' : 'runs'; e[f] = e[f].filter(not).concat(v ? [Object.assign({id: id}, v)] : []); }
    });
    if (hit) {
      var order = function (a, b) { return a.c - b.c || (a.id < b.id ? -1 : 1); };
      e.q.sort(order); e.runs.sort(order);
      put('learned', learned); put('exam', e);
    }
    put('at', at);
    return hit;
  }
  // 返りは {error, changed}。changed は、ほかの端末から何か届いた時だけ true。
  function sync() {
    if (syncing) return syncing;
    var mine = (async function () {
      var cur = flat(get('learned'), get('exam')), at = get('at') || {}, items = {};
      Object.keys(Object.assign({}, at, cur)).forEach(function (k) { items[k] = [at[k] || 0, k in cur ? cur[k] : null]; });
      var r = await call('zukanSync', {items: items});
      if (r.error) return {error: r.error, changed: false};
      var hit = take(r.data.items);
      keep('synced', now());
      return {error: null, changed: hit};
    })();
    syncing = mine;
    var clear = function () { if (syncing === mine) syncing = null; };
    mine.then(clear, clear);
    return mine;
  }

  return Object.assign(api, {config: config, setConfig: setConfig, data: data, load: load, flush: flush, like: like, judge: judge,
    theme: function (t) { if (t) keep('theme', t); return get('theme') || 'dark'; },
    // 読み終えた「しくみ」の話。
    learned: function (id) { var l = get('learned') || []; if (id && l.indexOf(id) < 0) { l = l.concat([id]); try { save('learned', l); } catch (e) {} } return l; },
    // 「効く・効かない」で当てた答え。この端末だけのもので、同期しない。
    guess: function (v) { if (v) keep('guess', v); return get('guess'); },
    attempt: attempt,
    // 技のことを聞いて答えた日。聞くのは1日1つまで。この端末だけのもの。
    asked: function (d) { if (d !== undefined) put('asked', d); return get('asked') || ''; },
    // 「自分の地図」。この端末だけのもので、同期しない。
    map: function (v) { if (v) keep('map', v); return get('map'); },
    // 「試験」の問題と結果。
    exam: function (v) { if (v) save('exam', v); return get('exam'); },
    // 読んだ話か試験が変わるたびに onMark（画面が入れる）を呼ぶ。
    sync: sync, synced: function () { return get('synced'); },
    pending: function () { return outbox().length; }});
}

if (typeof module !== 'undefined') module.exports = createStore;
