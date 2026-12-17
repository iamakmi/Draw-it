/* =====================================================================
 * DRAW IT — 실시간 중계 (서버 없는 정적 웹앱용)
 *
 *  똑똑똑.com(Hostinger PHP)의 전용 중계 서버 draw/relay/relay.php 를 씁니다.
 *  (예전 ntfy.sh 공개 서버는 같은 와이파이에서 많이 보내면 횟수 제한으로 막혀서 바꿈)
 *    · 보내기 : POST relay.php?t=<topic>              (본문 = 작은 JSON)
 *    · 받기    : GET  relay.php?t=<topic>&after=<커서> 를 짧은 간격으로 반복(폴링)
 *
 *  메시지 하나를 4KB 안쪽으로 맞추려고,
 *   · 그림의 좌표를 3자리(0.001) 정수 + 36진수 문자로 압축하고
 *   · 그래도 길면 여러 메시지로 나눠 보내고 받는 쪽에서 이어 붙입니다.
 * ===================================================================== */
(function (root) {
  'use strict';

  // 홈페이지(/draw/)에서 열면 같은 서버의 relay.php, 깃허브 등 다른 곳에서 열어도 똑똑똑.com 중계를 씀
  var HOST = (/(^|\.)xn--b71baa\.com$/.test(location.hostname) ? location.origin : 'https://www.xn--b71baa.com') + '/draw/relay/relay.php';
  var POLL_MS = 1200;         // 받기 간격 (화면이 보일 때)
  var MAX_BODY = 3800;        // 메시지 하나의 안전 한도 (바이트)
  var CHUNK_BYTES = 3300;     // 본문에 넣을 데이터 조각 크기

  var INK = ['#2B2A33', '#2F6FED', '#F0455E', '#1FA36B', '#7B4DFF', '#FF8A00', '#FF4FA3', '#00A6C4'];
  var WIDTHS = [3, 5.5, 9];

  var enc = new TextEncoder();

  function bytes(s) { return enc.encode(s).length; }
  function escBytes(s) { return bytes(JSON.stringify(s)) - 2; }

  function topicFor(room) {
    return 'drawit-' + String(room || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  }

  /* ================================================================ 코덱 */

  function b36(n, pad) {
    var s = Math.max(0, Math.min(1295, Math.round(n))).toString(36);
    while (s.length < pad) s = '0' + s;
    return s;
  }

  function inkIndex(color) {
    var i = INK.indexOf(String(color || '').toUpperCase());
    if (i >= 0) return i;
    i = INK.indexOf(String(color || ''));
    if (i >= 0) return i;
    // 팔레트 밖 색은 가장 가까운 색으로
    var best = 0, bestD = Infinity;
    var n = parseInt(String(color || '#2B2A33').replace('#', ''), 16);
    var r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    for (var k = 0; k < INK.length; k++) {
      var m = parseInt(INK[k].slice(1), 16);
      var d = Math.pow(r - ((m >> 16) & 255), 2) + Math.pow(g - ((m >> 8) & 255), 2) + Math.pow(b - (m & 255), 2);
      if (d < bestD) { bestD = d; best = k; }
    }
    return best;
  }

  function widthIndex(w) {
    var best = 0, bestD = Infinity;
    for (var i = 0; i < WIDTHS.length; i++) {
      var d = Math.abs(WIDTHS[i] - w);
      if (d < bestD) { bestD = d; best = i; }
    }
    return best;
  }

  /* 그림 → 짧은 문자열 */
  function packStrokes(strokes) {
    var out = [];
    (strokes || []).forEach(function (st) {
      var p = st.p || [];
      if (p.length < 2) return;
      var n = Math.floor(p.length / 2);
      var head = (st.e ? 'e' : String(inkIndex(st.c))) + String(widthIndex(st.w || 5.5));
      var buf = head;
      for (var i = 0; i < n; i++) {
        var x = Math.max(0, Math.min(1, p[i * 2]));
        var y = Math.max(0, Math.min(1, p[i * 2 + 1]));
        buf += b36(x * 1000, 2) + b36(y * 1000, 2);
      }
      out.push(buf);
    });
    return out.join('|');
  }

  /* 짧은 문자열 → 그림의 획 배열 */
  function unpackStrokes(str) {
    var out = [];
    if (!str) return out;
    String(str).split('|').forEach(function (chunk) {
      if (chunk.length < 3) return;
      var head = chunk.slice(0, 2);
      var eraser = head[0] === 'e';
      var ink = eraser ? 0 : parseInt(head[0], 36);
      var wi = parseInt(head[1], 36);
      var w = WIDTHS[wi] || 5.5;
      if (eraser) w = w * 2.4;
      var p = [];
      for (var i = 2; i + 3 < chunk.length; i += 4) {
        p.push(parseInt(chunk.substr(i, 2), 36) / 1000, parseInt(chunk.substr(i + 2, 2), 36) / 1000);
      }
      if (p.length < 2) return;
      var st = { c: INK[ink] || INK[0], w: w, p: p };
      if (eraser) st.e = true;
      out.push(st);
    });
    return out;
  }

  function packDrawing(d) {
    return JSON.stringify({
      t: d.template,
      b: d.bg,
      c: d.caption || '',
      s: packStrokes(d.strokes)
    });
  }

  function unpackDrawing(id, str, room) {
    var o = JSON.parse(str);
    return {
      id: id,
      room: room || '',
      template: o.t || 'bubble',
      bg: o.b || 'rose',
      caption: o.c || '',
      strokes: unpackStrokes(o.s)
    };
  }

  /* ============================================================ 보내기 */

  function post(topic, body) {
    return fetch(HOST + '?t=' + encodeURIComponent(topic), {
      method: 'POST',
      body: body,
      headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
      cache: 'no-store'
    }).then(function (r) {
      if (!r.ok) {
        var err = new Error('relay ' + r.status);
        err.status = r.status;
        throw err;
      }
      return r.json().catch(function () { return {}; });
    });
  }

  /* 긴 문자열을 JSON 이스케이프 후에도 CHUNK_BYTES 를 넘지 않게 자릅니다 */
  function split(str) {
    var out = [];
    var i = 0;
    while (i < str.length) {
      var lo = 1, hi = str.length - i, best = 1;
      while (lo <= hi) {
        var mid = (lo + hi) >> 1;
        if (escBytes(str.substr(i, mid)) <= CHUNK_BYTES) { best = mid; lo = mid + 1; }
        else hi = mid - 1;
      }
      out.push(str.substr(i, best));
      i += best;
    }
    return out.length ? out : [''];
  }

  function publishEnvelope(topic, env) {
    var body = JSON.stringify(env);
    if (bytes(body) > MAX_BODY) throw new Error('message too large');
    return post(topic, body);
  }

  /* 그림 하나를 (보통 1개, 길면 여러 개) 메시지로 나눠 순서대로 보냅니다 */
  function publishDrawing(topic, drawing) {
    var payload = packDrawing(drawing);
    var parts = split(payload);
    var seq = Promise.resolve();
    parts.forEach(function (part, idx) {
      seq = seq.then(function () {
        return publishEnvelope(topic, { k: 'd', id: drawing.id, i: idx, n: parts.length, p: part });
      });
    });
    return seq.then(function () { return { parts: parts.length }; });
  }

  /* 설정·초기화 같은 작은 신호 (4KB 를 넘지 않습니다) */
  function publishEvent(topic, kind, extra) {
    var env = { k: kind };
    if (extra) for (var key in extra) if (Object.prototype.hasOwnProperty.call(extra, key)) env[key] = extra[key];
    return publishEnvelope(topic, env).then(function () { return { parts: 1 }; });
  }

  /* ============================================================== 받기 */

  function makeReceiver(onEvent, room) {
    var pending = {};   // id -> {n, got:{}}

    return function (text) {
      var env = null;
      try { env = JSON.parse(text); } catch (e) { return; }
      if (!env || typeof env !== 'object' || !env.k) return;

      if (env.k === 'd') {
        var total = env.n || 1;
        var whole = null;

        if (total === 1) {
          whole = env.p;
        } else {
          var buf = pending[env.id] || (pending[env.id] = { n: total, got: {}, at: Date.now() });
          buf.n = total;
          buf.got[env.i] = env.p;
          if (Object.keys(buf.got).length >= buf.n) {
            whole = '';
            for (var i = 0; i < buf.n; i++) whole += buf.got[i] || '';
            delete pending[env.id];
          } else {
            setTimeout(function () { delete pending[env.id]; }, 60000);
          }
        }

        if (whole != null) {
          var d = null;
          try { d = unpackDrawing(env.id, whole, room); } catch (err) { return; }
          if (d) onEvent('drawing', d, env);
        }
        return;
      }

      if (env.k === 's') { onEvent('settings', env.v || {}, env); return; }
      if (env.k === 'x') { onEvent('reset', {}, env); return; }
      if (env.k === 'r') { onEvent('reseed', {}, env); return; }
      if (env.k === 'dd') { onEvent('delete', { id: env.id }, env); return; }
      if (env.k === 'hello') { onEvent('hello', {}, env); return; }
      if (env.k === 'm') { onEvent('music', { a: env.a, id: env.id, t: env.t }, env); return; }
    };
  }

  /* ============================================================ 구독 */

  function connect(room, onEvent, onStatus) {
    var topic = topicFor(room);
    var stopped = false;
    var feed = makeReceiver(onEvent, room);
    var cursor = '';          // 마지막으로 받은 메시지 번호
    var timer = null;
    var fails = 0;
    var lastStatus = '';

    function status(s) { if (s !== lastStatus) { lastStatus = s; if (onStatus) onStatus(s); } }

    function next(ms) {
      if (stopped) return;
      clearTimeout(timer);
      timer = setTimeout(poll, ms);
    }

    function poll() {
      if (stopped) return;
      // 처음엔 최근 2시간 메시지, 그 뒤로는 받은 것 다음부터
      var q = cursor ? '&after=' + cursor : '&since=7200';
      fetch(HOST + '?t=' + encodeURIComponent(topic) + q + '&_=' + Date.now(), { cache: 'no-store' })
        .then(function (r) { if (!r.ok) throw new Error('relay ' + r.status); return r.json(); })
        .then(function (data) {
          fails = 0;
          status('open');
          if (data && data.c) cursor = String(data.c);
          (data && data.msgs || []).forEach(function (m) { try { feed(m); } catch (e) { /* ignore */ } });
          next(document.hidden ? POLL_MS * 4 : POLL_MS);
        })
        .catch(function () {
          fails++;
          status('closed');
          next(Math.min(10000, 1000 + fails * 1500));
        });
    }

    poll();

    return {
      topic: topic,
      close: function () {
        stopped = true;
        clearTimeout(timer);
      }
    };
  }

  root.DrawItRelay = {
    HOST: HOST,
    topicFor: topicFor,
    post: post,
    publishDrawing: publishDrawing,
    publishEvent: publishEvent,
    connect: connect,
    INK: INK,
    codec: {
      packStrokes: packStrokes,
      unpackStrokes: unpackStrokes,
      packDrawing: packDrawing,
      unpackDrawing: unpackDrawing
    },
    _split: split
  };
}(typeof self !== 'undefined' ? self : this));
