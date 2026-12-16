(() => {
  'use strict';

  const SHARE = /[?&]share=1(&|$)/.test(location.search);
  const RELAY = 'https://jayden-ai-macstudio.tailb8375a.ts.net/';
  const KEY = 'vx-screens-v1';
  const demoEl = document.getElementById('demo');
  const appEl = document.getElementById('app');
  const liveEl = document.getElementById('live');
  const dlg = document.getElementById('dlg');

  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = (n) => Number(n).toLocaleString('ko-KR');
  const won = (n) => num(n) + '원';

  /* ---------- data: all virtual ---------- */
  const PRODUCTS = [
    { id: 'P01', code: 'P0000101', name: '접이식 장바구니', price: 12900, sale: '판매함', display: '진열함', kind: 'cart' },
    { id: 'P02', code: 'P0000102', name: '칸막이 파우치', price: 9900, sale: '판매함', display: '진열함', kind: 'pouch' },
    { id: 'P03', code: 'P0000103', name: '접이식 정리함', price: 18900, sale: '판매함', display: '진열함', kind: 'box' },
    { id: 'P04', code: 'P0000104', name: '다용도 주머니', price: 7900, sale: '판매함', display: '진열안함', kind: 'sack' },
    { id: 'P05', code: 'P0000105', name: '미니 보관함', price: 11900, sale: '판매함', display: '진열함', kind: 'case' },
    { id: 'P06', code: 'P0000106', name: '접이식 바구니', price: 16900, sale: '판매함', display: '진열함', kind: 'basket' },
  ];
  const prod = (id) => PRODUCTS.find((p) => p.id === id) || PRODUCTS[0];

  const KINDS = {
    cart: {
      fold: { label: '접은 크기부터', order: ['접은 모습', '펼치는 장면', '펼친 모습'], states: [0, 1, 2], line: '접으면 어떤 크기일까요?' },
      open: { label: '펼친 모습부터', order: ['펼친 모습', '접는 장면', '접은 모습'], states: [2, 1, 0], line: '펼치면 이렇게 달라집니다.' },
    },
    pouch: {
      fold: { label: '닫은 모습부터', order: ['닫은 모습', '여는 장면', '칸 나눈 모습'], states: [0, 1, 2], line: '안쪽을 보여 드릴게요.' },
      open: { label: '칸 나눈 모습부터', order: ['칸 나눈 모습', '닫는 장면', '닫은 모습'], states: [2, 1, 0], line: '칸마다 이렇게 나뉩니다.' },
    },
    box: {
      fold: { label: '접은 크기부터', order: ['접은 모습', '세우는 장면', '채운 모습'], states: [0, 1, 2], line: '접어 두면 이만큼 얇아요.' },
      open: { label: '채운 모습부터', order: ['채운 모습', '접는 장면', '접은 모습'], states: [2, 1, 0], line: '다 쓰면 이렇게 접힙니다.' },
    },
    sack: {
      fold: { label: '접은 모습부터', order: ['접은 모습', '넣는 장면', '묶은 모습'], states: [0, 1, 2], line: '작게 접어 다닐 수 있어요.' },
      open: { label: '묶은 모습부터', order: ['묶은 모습', '푸는 장면', '접은 모습'], states: [2, 1, 0], line: '넣고 묶으면 끝입니다.' },
    },
    case: {
      fold: { label: '닫은 모습부터', order: ['닫은 모습', '여는 장면', '채운 모습'], states: [0, 1, 2], line: '작은 물건을 한곳에 모아요.' },
      open: { label: '채운 모습부터', order: ['채운 모습', '닫는 장면', '닫은 모습'], states: [2, 1, 0], line: '열면 이렇게 나뉩니다.' },
    },
    basket: {
      fold: { label: '접은 크기부터', order: ['접은 모습', '펼치는 장면', '펼친 모습'], states: [0, 1, 2], line: '접으면 얇게 보관할 수 있어요.' },
      open: { label: '펼친 모습부터', order: ['펼친 모습', '접는 장면', '접은 모습'], states: [2, 1, 0], line: '펼치면 이렇게 달라집니다.' },
    },
  };

  const CH = {
    A: { name: '살림 채널 A', topic: '생활용품', avg: 1240, res: [1420, 32, 4], kind: 'cart', reason: '생활용품을 직접 써 보는 영상이 많습니다.' },
    B: { name: '정리 채널 B', topic: '살림 정리', avg: 960, res: [980, 18, 2], kind: 'box', reason: '정리 전후를 비교하는 영상이 많습니다.' },
    C: { name: '쇼핑 정보 채널 C', topic: '쇼핑 정보', avg: 830, res: [760, 12, 1], kind: 'pouch', reason: '새로 나온 생활 상품을 소개합니다.' },
    E: { name: '주방 채널 E', topic: '주방', avg: 710, res: [640, 9, 1], kind: 'basket', reason: '장보기와 주방 정리 영상이 많습니다.' },
    F: { name: '보관 채널 F', topic: '수납', avg: 880, res: [820, 14, 2], kind: 'case', reason: '접고 펴는 장면을 자주 씁니다.' },
    G: { name: '가방 채널 G', topic: '가방', avg: 650, res: [520, 7, 0], kind: 'pouch', reason: '가방 속 정리를 보여 줍니다.' },
    H: { name: '외출 채널 H', topic: '외출', avg: 590, res: [480, 6, 1], kind: 'sack', reason: '외출 준비물을 소개합니다.' },
    I: { name: '여행 준비 채널 I', topic: '여행 준비', avg: 540, res: [450, 5, 0], kind: 'sack', reason: '짐 싸기 영상이 많습니다.' },
    J: { name: '살림 도구 채널 J', topic: '살림 도구', avg: 760, res: [700, 11, 1], kind: 'basket', reason: '살림 도구 사용법을 짧게 보여 줍니다.' },
    L: { name: '공간 활용 채널 L', topic: '공간 활용', avg: 690, res: [610, 8, 1], kind: 'box', reason: '좁은 공간을 넓게 쓰는 방법을 다룹니다.' },
    K: { name: '수납 채널 K', topic: '작은 집 수납', avg: 1120, res: [1090, 24, 3], kind: 'box', reason: '수납 전후를 비교하는 채널입니다.' },
    M: { name: '장보기 채널 M', topic: '장보기', avg: 820, res: [730, 10, 1], kind: 'cart', reason: '장보기 준비물을 소개합니다.' },
    N: { name: '소품 정리 채널 N', topic: '소품 정리', avg: 600, res: [560, 7, 0], kind: 'case', reason: '작은 소품 정리 영상이 많습니다.' },
    P: { name: '생활 정보 채널 P', topic: '생활 정보', avg: 610, res: [580, 7, 1], kind: 'sack', reason: '생활 정보를 짧게 정리합니다.', closed: true },
  };
  const BASE = ['A', 'B', 'C', 'E', 'F', 'G', 'H', 'I', 'J', 'L'];
  const ALT = ['K', 'M', 'N', 'P'];
  const PAST = BASE.map((x) => (x === 'L' ? 'P' : x));
  const FACTOR = { P05: 1.06, P06: 0.91 };

  const SF = {
    none: { label: '없음', c: 'none' },
    'event-draft': { label: '행사 초안', c: 'draft' },
    'restock-draft': { label: '재입고 초안', c: 'draft' },
    ready: { label: '준비한 초안', c: 'draft' },
    later: { label: '나중에 볼 초안', c: 'draft' },
    confirm: { label: '확인 필요', c: 'confirm' },
    posting: { label: '게시 중', c: 'posting' },
    results: { label: '반응 집계', c: 'results' },
  };

  const B_PROPS = {
    direct: {
      ch: 'B', name: '정리 채널 B', op: '메타버즈 직영', avg: 960, res: [980, 18, 2], ai: true,
      idea: { compare: '접은 모습과 펼친 모습을 첫 장면에 함께 보여 줍니다.', bag: '가방 속에서 꺼내 펼치는 순서로 보여 줍니다.' },
      sub: { compare: '접었을 때와 펼쳤을 때', bag: '가방에서 꺼내 볼게요' },
    },
    indie: {
      ch: 'D', name: '생활 채널 D', op: '독립 크리에이터', avg: 1050, res: [1150, 27, 5], ai: false,
      idea: { compare: '펼친 상태에서 하나씩 접는 순서를 보여 줍니다.', bag: '가방에 넣어 장 보러 가는 길에 꺼내 쓰는 장면으로 보여 줍니다.' },
      sub: { compare: '하나씩 접어 볼게요', bag: '장 보러 가는 길' },
    },
  };
  const DIRECTIONS = { compare: '접은 모습과 펼친 모습 비교', bag: '가방에 넣는 과정' };
  const B_CUTS = {
    direct: {
      compare: [['pair', '접은 모습과 펼친 모습'], [1, '펼치는 장면'], [2, '펼친 모습']],
      bag: [['bag-in', '가방 속 모습'], ['bag-out', '꺼내는 장면'], [2, '펼친 모습']],
    },
    indie: {
      compare: [[2, '펼친 모습'], [1, '접는 장면'], [0, '접은 모습']],
      bag: [['bag-put', '가방에 넣는 장면'], ['bag-in', '장 보러 가는 길'], ['bag-out', '꺼내 쓰는 장면']],
    },
  };
  const B_CHECK = { compare: '접은 모습과 펼친 모습이 모두 보이나요?', bag: '가방에 넣고 꺼내는 모습이 보이나요?' };

  /* ---------- state ---------- */
  function initial() {
    return {
      v: 2,
      products: Object.fromEntries(PRODUCTS.map((p) => [p.id, { alert: { restock: p.id === 'P03', event: p.id === 'P02' } }])),
      drafts: {
        P02: { scene: 'fold', roster: BASE.slice(), swaps: {} },
        P03: { scene: 'fold', roster: BASE.slice(), swaps: {} },
      },
      orders: { P04: { scene: 'fold', roster: BASE.slice(), swaps: {}, paid: true, approved: false, revision: null, revCount: 0, long: false } },
      campaigns: {
        P05: { scene: 'fold', roster: BASE.slice(), swaps: {}, done: false, viewed: true },
        P06: { scene: 'open', roster: PAST.slice(), swaps: { P: 'L' }, done: true, viewed: false },
      },
      library: [{ id: 'L1', productId: 'P06', scene: 'open', roster: PAST.slice(), swaps: { P: 'L' }, exclude: [], note: '지난 홍보' }],
      inbox: { week: 'this', done: false, items: [{ productId: 'P03', why: 'restock', decision: null }, { productId: 'P02', why: 'event', decision: null }] },
      a: { productId: 'P01', rights: false, showAll: false, tab: 'all', excludeSwapped: true, rowMsg: null },
      view: { a4: null, a5: null, a5All: false },
      b: { direction: 'compare', makeVideo: true, chosen: null, selected: false, paid: false, revision: null, published: false, invite: null, inviteNext: true },
      c: { picked: [], draft: null, saved: false },
      list: { q: '', sale: 'all', display: 'all', sf: 'all', applied: { q: '', sale: 'all', display: 'all', sf: 'all' }, checked: [], open: false },
      flash: null,
      libSeq: 1,
    };
  }
  function load() {
    try { const raw = sessionStorage.getItem(KEY); if (!raw) return null; const s = JSON.parse(raw); return s && s.v === 2 ? s : null; } catch (e) { return null; }
  }
  function save() { try { sessionStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* private mode */ } }
  let S = load() || initial();

  /* ---------- derived ---------- */
  function sfOf(pid) {
    const c = S.campaigns[pid];
    if (c) return c.done ? 'results' : 'posting';
    const o = S.orders[pid];
    if (o && o.paid && !o.approved) return 'confirm';
    const it = S.inbox.items.find((i) => i.productId === pid);
    if (it) {
      if (!it.decision) return it.why === 'event' ? 'event-draft' : 'restock-draft';
      if (it.decision === 'now') return 'ready';
      if (it.decision === 'later') return 'later';
    }
    return 'none';
  }
  function counts() {
    const unsorted = S.inbox.items.filter((i) => !i.decision).length;
    const ready = S.inbox.items.filter((i) => i.decision === 'now').length;
    const later = S.inbox.items.filter((i) => i.decision === 'later').length;
    const confirm = Object.values(S.orders).filter((o) => o.paid && !o.approved).length;
    const results = Object.values(S.campaigns).filter((c) => c.done && !c.viewed).length;
    const posting = Object.values(S.campaigns).filter((c) => !c.done).length;
    const alerts = PRODUCTS.filter((p) => S.products[p.id].alert.restock || S.products[p.id].alert.event).length;
    return { unsorted, ready, later, confirm, results, posting, alerts, bell: unsorted + confirm + results };
  }
  function firstPending(kind) {
    if (kind === 'confirm') return Object.keys(S.orders).find((k) => S.orders[k].paid && !S.orders[k].approved) || null;
    if (kind === 'results') return Object.keys(S.campaigns).find((k) => S.campaigns[k].done && !S.campaigns[k].viewed) || null;
    if (kind === 'posting') return Object.keys(S.campaigns).find((k) => !S.campaigns[k].done) || null;
    return null;
  }
  function excluded() { return new Set(S.library.flatMap((l) => l.exclude || [])); }
  function recommended() {
    const ex = excluded();
    const r = BASE.filter((x) => !ex.has(x));
    for (const alt of ['K', 'M', 'N']) if (r.length < 10 && !r.includes(alt) && !ex.has(alt)) r.push(alt);
    return r.slice(0, 10);
  }
  function draftFor(pid) {
    if (!S.drafts[pid]) S.drafts[pid] = { scene: 'fold', roster: recommended(), swaps: {}, added: [] };
    return S.drafts[pid];
  }
  function result(pid, ch) {
    const f = FACTOR[pid] || 1;
    const r = CH[ch].res;
    return [Math.round(r[0] * f), Math.round(r[1] * f), Math.round(r[2] * f)];
  }

  function uniq(list) { return list.filter((x, i, a) => a.indexOf(x) === i); }
  function rosterCheck(list) {
    const u = uniq(list);
    const closed = u.filter((x) => CH[x] && CH[x].closed);
    const dup = u.length !== list.length;
    return { n: u.length, dup, closed, ok: !dup && !closed.length && u.length === 10 };
  }
  function rosterWarn(rc) {
    if (rc.closed.length) return `${rc.closed.map((x) => `‘${CH[x].name}’`).join(', ')} 일정이 마감됐습니다. 이 채널만 다시 고르세요.`;
    if (rc.dup) return '같은 채널이 두 번 들어 있습니다. 한 곳을 다른 채널로 바꾸세요.';
    if (rc.n < 10) return `${rc.n === 9 ? '한 곳이' : `${10 - rc.n}곳이`} 더 필요합니다. 제외한 채널 중 다시 쓸 곳을 골라 주세요.`;
    if (rc.n > 10) return `채널이 ${rc.n}곳입니다. 10곳만 고르세요.`;
    return '';
  }
  function titleOf(r) {
    if (S.inbox.week === 'next' && r === 'c3') return '다음 주에는 무엇을 알릴까요?';
    if (S.inbox.week === 'next' && r === 'c1') return '다음 주 숏폼 할 일';
    return TITLES[r];
  }
  function actbar(sum, btns, warn, extra) {
    return `<div class="actbar"><p class="actbar__sum">${sum}</p><div class="actbar__btns">${btns}</div>${warn ? `<p class="msg msg--lock actbar__warn" role="status"><span>${esc(warn)}</span>${extra || ''}</p>` : ''}</div>`;
  }

  /* ---------- drawing ---------- */
  function art(kind, st, cls) {
    const P = (d, c = 'pb') => `<path class="${c}" d="${d}"/>`;
    const R = (x, y, w, h, rx = 3, c = 'pb') => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}"/>`;
    const C = (cx, cy, r, c = 'pi') => `<circle class="${c}" cx="${cx}" cy="${cy}" r="${r}"/>`;
    let g = '';
    if (kind === 'bag-in' || kind === 'bag-put' || kind === 'bag-out') {
      const bag = (x1, x2, y1, y2) => P(`M${x1} ${y1} L${x2} ${y1} L${x2 + 4} ${y2} L${x1 - 4} ${y2} Z`, 'ps') + P(`M${x1 + (x2 - x1) * 0.28} ${y1} C${x1 + (x2 - x1) * 0.28} ${y1 - 14} ${x1 + (x2 - x1) * 0.72} ${y1 - 14} ${x1 + (x2 - x1) * 0.72} ${y1}`, 'pl');
      const stick = (x, y, h) => R(x, y, 12, h, 2) + P(`M${x + 6} ${y + 5} L${x + 6} ${y + h - 5}`, 'pl');
      if (kind === 'bag-in') g += stick(54, 40, 36) + bag(30, 90, 60, 104);
      else if (kind === 'bag-put') g += stick(54, 12, 40) + P('M86 18 L86 44', 'pl') + P('M80 38 L86 45 L92 38', 'pl') + bag(30, 90, 60, 104);
      else g += bag(12, 50, 66, 102) + P('M64 74 L108 74 L104 102 L68 102 Z') + P('M67 84 L105 84 M66 93 L106 93', 'pl') + P('M78 74 C78 63 94 63 94 74', 'pl') + P('M34 52 C42 36 62 38 70 54', 'pl') + P('M62 50 L70 55 L71 46', 'pl');
      return `<svg class="art art--cart${cls ? ' ' + cls : ''}" viewBox="0 0 120 120" aria-hidden="true" focusable="false">${g}</svg>`;
    }
    if (kind === 'cart') {
      const h = [10, 26, 44][st]; const top = 100 - h; const ins = [1, 4, 7][st];
      g += P(`M20 ${top} L100 ${top} L${100 - ins} 100 L${20 + ins} 100 Z`);
      for (let y = top + 9; y < 98; y += 9) g += P(`M${22 + ins} ${y} L${98 - ins} ${y}`, 'pl');
      if (st === 0) g += P(`M42 ${top - 4} L78 ${top - 4}`, 'pl');
      else { const hh = st === 1 ? 14 : 26; g += P(`M42 ${top} C42 ${top - hh} 78 ${top - hh} 78 ${top}`, 'pl'); }
    } else if (kind === 'pouch') {
      if (st === 0) { g += R(22, 50, 76, 46, 10); g += P('M30 60 L90 60', 'pl'); g += R(84, 55, 8, 10, 2, 'ps'); }
      else if (st === 1) { g += R(22, 56, 76, 40, 10); g += P('M24 62 Q60 32 96 62', 'pl'); g += P('M30 68 L90 68', 'pl'); }
      else { g += R(22, 56, 76, 40, 10); g += P('M47 62 L47 92 M73 62 L73 92', 'pl'); g += R(28, 64, 13, 24, 2, 'pi'); g += R(53, 70, 14, 18, 2, 'pi'); g += R(79, 62, 13, 26, 2, 'pi'); }
    } else if (kind === 'box') {
      if (st === 0) { g += R(18, 88, 84, 10, 2); g += P('M46 88 L46 98 M74 88 L74 98', 'pl'); }
      else if (st === 1) { g += P('M18 98 L102 98 L94 70 L26 70 Z'); g += P('M26 70 L18 98 M94 70 L102 98 M60 70 L60 98', 'pl'); }
      else { g += R(30, 44, 14, 18, 2, 'pi'); g += R(50, 40, 18, 22, 2, 'pi'); g += R(74, 48, 14, 14, 2, 'pi'); g += R(22, 58, 76, 40, 3); g += P('M22 66 L98 66', 'pl'); }
    } else if (kind === 'sack') {
      if (st === 0) { g += R(42, 70, 36, 28, 4); g += P('M42 70 L78 98', 'pl'); }
      else if (st === 1) { g += P('M32 58 Q26 100 60 100 Q94 100 88 58 Z'); g += C(60, 44, 9); g += P('M60 54 L60 64', 'pl'); }
      else { g += P('M36 66 Q28 100 60 100 Q92 100 84 66 Q72 58 60 62 Q48 58 36 66 Z'); g += P('M52 60 C42 44 78 44 68 60', 'pl'); }
    } else if (kind === 'case') {
      if (st === 0) { g += R(26, 58, 68, 40, 4); g += P('M26 70 L94 70', 'pl'); g += R(54, 66, 12, 6, 2, 'ps'); }
      else if (st === 1) { g += R(26, 70, 68, 28, 4); g += P('M26 70 L36 44 L104 44 L94 70 Z'); }
      else { g += R(26, 62, 68, 36, 4); g += P('M49 62 L49 98 M72 62 L72 98', 'pl'); g += C(37, 78, 6); g += R(55, 70, 12, 18, 2, 'pi'); g += C(83, 80, 6); }
    } else {
      if (st === 0) { g += `<ellipse class="pb" cx="60" cy="92" rx="40" ry="7"/>`; g += P('M24 92 L96 92', 'pl'); }
      else if (st === 1) { g += P('M24 80 L96 80 L90 98 L30 98 Z'); g += P('M18 80 Q14 70 24 72 M102 80 Q106 70 96 72', 'pl'); }
      else { g += P('M22 58 L98 58 L88 98 L32 98 Z'); g += P('M30 70 L90 70 M34 82 L86 82', 'pl'); g += P('M40 58 L46 98 M60 58 L60 98 M80 58 L74 98', 'pl'); g += P('M14 58 Q10 46 22 48 M106 58 Q110 46 98 48', 'pl'); }
    }
    return `<svg class="art art--${kind}${cls ? ' ' + cls : ''}" viewBox="0 0 120 120" aria-hidden="true" focusable="false">${g}</svg>`;
  }
  const thumb = (kind, st = 2) => `<span class="thumb">${art(kind, st)}</span>`;
  function frame(kind, st, idx, label, o = {}) {
    return `<figure class="scene"><div class="scene__frame">${o.svg || art(kind, st)}<span class="scene__n">${String(idx).padStart(2, '0')}</span>${o.sub ? `<p class="scene__sub">${esc(o.sub)}</p>` : ''}${o.badges ? `<p class="scene__badges"><span>유료광고 포함</span>${o.ai === false ? '' : '<span>AI로 만든 영상</span>'}</p>` : ''}${o.flag ? `<span class="scene__flag">${esc(o.flag)}</span>` : ''}</div><figcaption>${esc(label)}</figcaption></figure>`;
  }
  function sceneSet(pid, key, o = {}) {
    const p = prod(pid); const k = KINDS[p.kind][key];
    return `<div class="scenes${o.sm ? ' scenes--sm' : ''}">${k.order.map((lab, i) => frame(p.kind, k.states[i], i + 1, lab, { sub: i === 0 ? k.line : '', badges: o.badges, ai: o.ai, flag: i === 0 ? o.flag : '' })).join('')}</div>`;
  }

  const I = {
    home: '<path d="M3 10.5 12 4l9 6.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    order: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
    product: '<path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z"/><path d="M3 7.5 12 12l9-4.5M12 12v9"/>',
    customer: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
    board: '<path d="M4 5h16v14H4z"/><path d="M8 9h8M8 13h8M8 17h5"/>',
    design: '<path d="M14 4l6 6-9 9H5v-6z"/><path d="M12 6l6 6"/>',
    promo: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.5"/>',
    app: '<rect x="4" y="4" width="7" height="7" rx="1"/><rect x="13" y="4" width="7" height="7" rx="1"/><rect x="4" y="13" width="7" height="7" rx="1"/><rect x="13" y="13" width="7" height="7" rx="1"/>',
    stats: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    creator: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M10 9l5 3-5 3z"/>',
    bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  };
  const icon = (n) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${I[n]}</svg>`;

  /* ---------- copy for the explanation drawer ---------- */
  const WHY = {
    a1: { d: '숏폼으로 알릴 상품을 고릅니다.', l: '상품 목록에 숏폼 상태와 바로가기가 붙습니다.', r: '상품마다 다음 할 일이 목록에 남습니다.', lite: '일부 소개형은 상품 주소와 상품 정보로 시작합니다.', cafe: '상품 목록, 검색 조건, 판매·진열 상태.', dev: '숏폼 열, 미리보기 버튼, 내 구성 모음.', talk: '앱 입점과 상품 읽기 권한, 관리자 화면 연결.' },
    a2: { d: '첫 장면과 올릴 채널을 정합니다.', l: '관리자에서 고른 상품 정보와 사진을 불러옵니다.', r: '저장한 구성과 뺀 채널이 다음 추천에 남습니다.', lite: '스타일 선택, 상품 자료로 제작, 직영 채널 매칭.', dev: '결제 전 장면 미리보기, 채널 바꾸기와 되돌리기, 구성 저장.', talk: '상품 이미지 사용 범위, 채널 정보 공개 범위.' },
    a3: { d: '제작 범위와 비용을 확인합니다.', l: '결제는 카페24가 승인한 방식으로 연결합니다.', r: '이전 주문과 이번 조건을 비교합니다.', lite: '한 스타일, 숏폼 10건 제작과 게시 50만원(부가세 별도), 2주간 순차 게시.', dev: '바꾼 명단 확인과 주문 요약.', talk: '제휴 판매가, 결제와 취소 방식.' },
    a4: { d: '첫 영상을 보고 승인하거나 고쳐 달라고 합니다.', l: '확인할 영상은 관리자 홈과 상품 목록에 남습니다.', r: '다음에는 바뀐 부분만 비교합니다.', lite: '첫 영상 1편을 확인한 뒤 나머지를 만듭니다.', dev: '수정 요청 이력, 관리자 알림.', talk: '관리자 알림 연결.' },
    a5: { d: '다시 쓸 구성과 파일을 고릅니다.', l: '쇼핑몰 유입과 주문은 카페24가 제공하는 범위에서 봅니다.', r: '다음 상품은 빈 화면에서 시작하지 않습니다.', lite: '게시 링크와 조회·좋아요·댓글 집계(게시 완료 후 14일), 업로드 대신 파일로 받는 선택지.', dev: '다른 상품으로 구성 복사, 상세페이지 붙이기 미리보기.', talk: '쇼핑몰 지표 연동 범위, 상세페이지 쓰기 권한.' },
    b1: { d: '소개 방향을 정하고 모집을 엽니다.', l: '카페24 슈퍼딜 등록 화면을 그대로 씁니다.', r: '쓴 가이드를 다음 모집에 다시 씁니다.', cafe: '브랜디드/PPL 등록과 제작가이드.', dev: '‘영상 제작까지 맡기기’ 선택.', talk: '직영 채널 참여 자격과 표시 방식.' },
    b2: { d: '두 제안 중 하나를 고릅니다.', l: '슈퍼딜 신청자 목록에서 봅니다.', r: '맞는 채널을 다음 후보로 남깁니다.', cafe: '지원과 선정.', dev: '첫 장면 제안 비교, 직영 운영사 표시.', talk: '제안 시안 노출 방식.' },
    b3: { d: '선정과 결제를 따로 확인합니다.', l: '결제는 슈퍼딜 기준을 따릅니다.', r: '어떤 조건으로 진행했는지 남습니다.', cafe: '선정, 제작비 결제.', dev: '선정 조건 요약.', talk: '직영 채널의 제작비 기준.' },
    b4: { d: '제안한 장면대로 만들었는지 확인합니다.', l: '슈퍼딜 콘텐츠 검토 절차를 씁니다.', r: '쓴 가이드와 맞았던 채널로 다시 모집합니다.', cafe: '콘텐츠 검토와 수정 요청, 성과 리포트.', dev: '제안과 초안 나란히 비교.', talk: '제출물 사용 범위.' },
    c1: { d: '이번 주에 할 일을 고릅니다.', l: '관리자 홈에 숏폼 할 일이 모입니다.', r: '매번 상품을 찾지 않아도 됩니다.', cafe: '관리자 홈 요약.', dev: '이번 주 숏폼 할 일, 알림 숫자.', talk: '관리자 홈 연결.' },
    c2: { d: '상품마다 알림 받을 때를 정합니다.', l: '재입고와 행사 정보에 맞춰 초안을 준비합니다.', r: '설정은 다음 입고와 행사에도 남습니다.', dev: '상품별 알림 조건.', talk: '재고와 프로모션 정보 연결.' },
    c3: { d: '이번 주에 할 일만 남깁니다.', l: '정리한 결과가 홈과 상품 목록에 반영됩니다.', r: '나중에 볼 건은 다음 주에 다시 보입니다.', dev: '주간 확인함.', talk: '알림 전달 방식.' },
  };
  const TITLES = {
    ov: '세 안 비교', a1: '상품 목록', a2: '첫 장면과 채널을 고르세요', a3: '제작 범위와 비용을 확인하세요', a4: '이 영상으로 진행할까요?', a5: '게시한 영상을 다시 쓰세요',
    b1: '어떻게 소개해 달라고 할까요?', b2: '어느 채널의 제안이 좋으세요?', b3: '선정할 채널과 제작 조건을 확인하세요', b4: '제안한 장면대로 만들었나요?',
    c1: '이번 주 숏폼 할 일', c2: '어떤 상품을 언제 알려드릴까요?', c3: '이번 주에는 무엇을 알릴까요?',
  };
  const SECTION = { a1: 'product', a2: 'app', a3: 'app', a4: 'app', a5: 'app', c2: 'app', c3: 'app', b1: 'creator', b2: 'creator', b3: 'creator', b4: 'creator', c1: 'home' };

  /* ---------- chrome ---------- */
  function demoStrip(route) {
    const q = SHARE ? '?share=1' : '';
    const on = (x) => (route !== 'ov' && route[0] === x ? ' aria-current="page"' : '');
    return `<div class="demo__in">
      <button type="button" class="skip" data-act="skip">본문으로 건너뛰기</button>
      <p class="demo__title"><span class="demo__name">뷰엑스 카페24 연동 화면</span><span class="demo__tag">시연용 조작</span></p>
      <nav class="demo__nav" aria-label="시연 이동">
        <span class="demo__tag demo__tag--nav">시연용</span>
        <a href="./${q}"${route === 'ov' ? ' aria-current="page"' : ''}>세 안 비교</a>${route === 'ov' ? '' : `
        <a href="#a1"${on('a')}><span class="long">A 상품에서 바로 시작</span><span class="short">A 바로 시작</span><span class="rec">추천</span></a>
        <a href="#b1"${on('b')}><span class="long">B 채널 제안 비교</span><span class="short">B 제안 비교</span></a>
        <a href="#c1"${on('c')}><span class="long">C 이번 주 홍보 관리</span><span class="short">C 홍보 관리</span></a>`}
        <button type="button" data-act="reset">처음부터</button>
        ${SHARE ? '' : `<a href="?share=1${route === 'ov' ? '' : '#' + route}">공유용 보기</a>`}
      </nav>
      ${SHARE ? '' : `<div class="demo__home"><a class="relay" href="${RELAY}">Relay 프롬프트로 돌아가기</a><a href="../">제안서 목록</a></div>`}
    </div>`;
  }

  const NAV = [
    { k: 'home', label: '홈', href: '#c1', icon: 'home' },
    { k: 'order', label: '주문', icon: 'order' },
    { k: 'product', label: '상품', href: '#a1', icon: 'product', sub: [{ label: '상품 목록', href: '#a1', r: ['a1'] }, { label: '상품 등록' }] },
    { k: 'customer', label: '고객', icon: 'customer' },
    { k: 'board', label: '게시판', icon: 'board' },
    { k: 'design', label: '디자인', icon: 'design' },
    { k: 'promo', label: '프로모션', icon: 'promo' },
    { k: 'app', label: '앱', href: '#a2', icon: 'app', sub: [{ label: '마이 앱' }, { label: '뷰엑스 (입점 제안)', href: '#a2', r: ['a2', 'a3', 'a4', 'a5', 'c2', 'c3'] }] },
    { k: 'stats', label: '통계', icon: 'stats' },
    { k: 'creator', label: '크리에이터 마케팅', href: '#b1', icon: 'creator', sub: [{ label: '슈퍼딜', href: '#b1', r: ['b1', 'b2', 'b3', 'b4'] }, { label: '슈퍼링크' }, { label: '성과 리포트' }] },
  ];
  function navList(route) {
    const sec = SECTION[route];
    return `<ul>${NAV.map((n) => {
      const cur = n.k === sec;
      const top = n.href ? `<a href="${n.href}"${cur ? ' aria-current="page"' : ''}>${icon(n.icon)}${esc(n.label)}</a>` : `<span>${icon(n.icon)}${esc(n.label)}</span>`;
      const sub = cur && n.sub ? `<ul class="sub">${n.sub.map((s) => (s.href ? `<li><a href="${s.href}"${s.r && s.r.includes(route) ? ' aria-current="page"' : ''}>${esc(s.label)}</a></li>` : `<li><span>${esc(s.label)}</span></li>`)).join('')}</ul>` : '';
      return `<li>${top}${sub}</li>`;
    }).join('')}</ul>`;
  }
  function shell(route, crumb, content) {
    const n = counts().bell;
    return `<div class="adm">
      <div class="adm__top">
        <button type="button" class="btn btn--ghost btn--sm adm__menu-btn" data-act="open-nav" aria-haspopup="dialog">${icon('menu')}메뉴</button>
        <p class="adm__shop"><span class="adm__shop-mark" aria-hidden="true">예</span>예시 쇼핑몰</p>
        <p class="adm__crumb">${esc(crumb)}</p>
        <div class="adm__flags">
          <span class="tag">카페24 관리자 연동 예시</span>
          <span class="tag tag--virtual">예시 화면 · 데이터는 가상</span>
          <button type="button" class="adm__bell" data-act="open-bell" aria-haspopup="dialog" aria-label="알림 ${n}건 보기">${icon('bell')}${n ? `<b>${n}</b>` : ''}</button>
        </div>
      </div>
      <nav class="adm__nav" aria-label="관리자 메뉴">${navList(route)}</nav>
      <div class="adm__main">${content}</div>
    </div>`;
  }
  function head(route, tags) {
    const wk = S.inbox.week === 'next' ? '다음 주' : '이번 주';
    const lines = { a1: '숏폼으로 알릴 상품을 고르세요.', a2: '올릴 채널을 바꿀 수 있습니다.', a3: '범위와 비용을 확인하고 사용권에 동의하세요.', a4: '첫 영상을 보고 승인하거나 고쳐 달라고 하세요.', a5: '다시 쓸 구성과 파일을 고르세요.', b1: '어떤 방향으로 소개할지 정하세요.', b2: '두 제안 중 한 가지를 고르세요.', b3: '선정과 결제를 따로 확인하세요.', b4: '제안한 장면대로 만들었는지 보세요.', c1: `${wk}에 할 일을 고르세요.`, c2: '알림 받을 상품과 때를 고르세요.', c3: `${wk}에 할 일만 남기세요.` };
    return `<div class="page-head"><h1 tabindex="-1" data-title>${esc(titleOf(route))}</h1><div class="page-head__tags">${tags || ''}</div><div class="page-head__right"><button type="button" class="btn btn--sm" data-act="open-why" aria-haspopup="dialog">화면 설명</button></div></div>
      <p class="decide"><b>셀러가 정할 일</b><span>${esc(lines[route])}</span></p>`;
  }
  function vxHead(active) {
    const cur = (x) => (x === active ? ' aria-current="page"' : '');
    return `<div class="vxapp"><p class="vxapp__name"><span class="vxapp__mark" aria-hidden="true">VX</span>뷰엑스<span class="tag tag--vx">입점 제안</span></p>
      <nav class="vxapp__tabs" aria-label="뷰엑스 앱 메뉴"><a href="#a2"${cur('promo')}>상품별 홍보</a><a href="#c3"${cur('inbox')}>확인함</a><a href="#a5"${cur('result')}>결과</a><button type="button" data-act="open-lib" aria-haspopup="dialog">구성 모음</button></nav></div>`;
  }
  function flash(route) {
    if (!S.flash || S.flash.route !== route) return '';
    const t = S.flash.text; const warn = S.flash.tone === 'warn'; S.flash = null; save();
    return `<p class="msg${warn ? ' msg--lock' : ''}" role="status">${esc(t)}</p>`;
  }

  /* ---------- shared pieces ---------- */
  function actionsFor(pid, sf) {
    const id = ` data-id="${pid}"`;
    if (sf === 'none') return `<button type="button" class="btn btn--sm btn--vx" data-act="preview"${id}>미리보기</button>`;
    if (sf === 'confirm') return `<button type="button" class="btn btn--sm btn--line" data-act="open-a4"${id}>첫 영상 확인</button>`;
    if (sf === 'posting') return `<button type="button" class="btn btn--sm" data-act="open-a5"${id}>진행 보기</button>`;
    if (sf === 'results') return `<button type="button" class="btn btn--sm" data-act="open-a5"${id}>결과 보기</button><button type="button" class="btn btn--sm btn--line" data-act="again"${id}>같은 구성으로 다시 홍보</button>`;
    return `<button type="button" class="btn btn--sm btn--line" data-act="preview"${id}>구성 보기</button>`;
  }
  function libLabel(l) {
    const p = prod(l.productId);
    return `${p.name}, ${KINDS[p.kind][l.scene].label}`;
  }
  function libBar(where) {
    const items = S.library;
    const act = where === 'a2' ? 'apply-lib' : 'use-lib';
    return `<section class="libstrip" aria-labelledby="lib-${where}">
      <h2 id="lib-${where}">내 구성 모음</h2><span class="tag tag--vx">제휴 시 추가</span>
      <div class="lib">${items.length ? items.map((l) => { const sw = Object.keys(l.swaps || {}).length; return `<button type="button" class="lib__item${l.fresh ? ' is-new' : ''}" data-act="${act}" data-id="${l.id}">${esc(libLabel(l))}${sw ? `<span class="tag">바꾼 채널 ${sw}곳</span>` : ''}${l.fresh ? '<span class="tag tag--vx">새로 저장</span>' : ''}</button>`; }).join('') : '<p class="lib__empty">저장한 구성이 없습니다.</p>'}</div>
      <p class="note">${where === 'a2' ? '누르면 저장한 첫 장면과 채널을 이 상품에 씁니다.' : '누르면 이 구성으로 만들 상품을 고릅니다.'}</p>
    </section>`;
  }
  function todoList() {
    const c = counts();
    const firstC = firstPending('confirm'); const firstR = firstPending('results'); const firstP = firstPending('posting');
    const draftsRow = S.inbox.done
      ? `<li><a href="#c3"><span>초안 정리 결과</span><b>준비 ${c.ready}건 · 나중 ${c.later}건</b><span class="go">확인함 보기</span></a></li>`
      : `<li><a href="#c3"><span>도착한 초안${S.inbox.week === 'next' ? ' <span class="tag">다음 주 예시</span>' : ''}</span><b>${c.unsorted}건</b><span class="go">정리하기</span></a></li>`;
    return `<ul class="todo">
      ${draftsRow}
      <li>${firstC ? `<a href="#a4" data-act="open-a4" data-id="${firstC}"><span>첫 영상 확인</span><b>${c.confirm}건</b><span class="go">확인하기</span></a>` : `<div class="row"><span>첫 영상 확인</span><b>0건</b><span class="go note">없음</span></div>`}</li>
      <li>${firstR ? `<a href="#a5" data-act="open-a5" data-id="${firstR}"><span>새 결과</span><b>${c.results}건</b><span class="go">보기</span></a>` : `<div class="row"><span>새 결과</span><b>0건</b><span class="go note">확인함</span></div>`}</li>
      <li>${firstP ? `<a href="#a5" data-act="open-a5" data-id="${firstP}"><span>게시 중</span><b>${c.posting}건</b><span class="go">진행 보기</span></a>` : `<div class="row"><span>게시 중</span><b>0건</b><span class="go note">없음</span></div>`}</li>
      <li><a href="#c2"><span>알림 켠 상품</span><b>${c.alerts}개</b><span class="go">조건 보기</span></a></li>
    </ul>`;
  }

  /* ---------- overview ---------- */
  const FLOWS = [
    { key: 'A', name: '상품에서 바로 시작', rec: true, line: '상품을 고르고 채널을 바꿉니다.', steps: [['a1', '상품 목록'], ['a2', '첫 장면·채널 고르기'], ['a3', '비용 확인'], ['a4', '첫 영상 확인'], ['a5', '결과·다시 쓰기']], when: '알릴 상품이 이미 정해졌을 때', again: '저장한 구성으로 다른 상품도 만듭니다.' },
    { key: 'B', name: '채널 제안 비교', line: '채널이 제안한 첫 장면을 비교합니다.', steps: [['b1', '방향 정하고 모집'], ['b2', '제안 비교'], ['b3', '선정·결제'], ['b4', '초안 확인·게시']], when: '어떻게 소개할지 아이디어가 필요할 때', again: '마음에 든 채널을 다시 부릅니다.' },
    { key: 'C', name: '이번 주 홍보 관리', line: '이번 주에 알릴 상품만 고릅니다.', steps: [['c1', '이번 주 할 일'], ['c2', '알림 조건'], ['c3', '초안 정리']], when: '재입고나 행사처럼 알릴 때가 정해졌을 때', again: '홈에서 이번 주 할 일을 모아 봅니다.' },
  ];
  const GUARDS = [
    ['채널 이름·운영사·추천 이유를 보고 셀러가 바꿉니다.', 'a2', '채널 고르기'],
    ['비용과 범위를 결제 전에 봅니다.', 'a3', '비용 확인'],
    ['셀러가 첫 영상을 보고 승인해야 올라갑니다.', 'a4', '첫 영상 확인'],
    ['고른 구성과 결과가 셀러 관리자에 남습니다.', 'a5', '결과·다시 쓰기'],
  ];
  function OV() {
    const p = PRODUCTS[0]; const sf = sfOf(p.id); const c = counts(); const ib = S.inbox;
    const wk = ib.week === 'next' ? '다음 주' : '이번 주';
    let drafts;
    if (ib.done) drafts = `<div class="quick__row"><span class="quick__what"><b>${wk} 초안 정리 결과</b><span>준비 ${c.ready}건 · 나중 ${c.later}건</span></span><a class="btn btn--line" href="#c3">확인함 보기</a></div>`;
    else if (c.unsorted) drafts = `<div class="quick__row"><span class="quick__what"><b>${wk} 초안 ${c.unsorted}건</b><span>지금 준비, 나중에 보기, 넘기기로 나눕니다.</span></span><a class="btn btn--vx" href="#c3">정리하기</a></div>`;
    else drafts = `<div class="quick__row"><span class="quick__what"><b>${wk} 초안 0건</b><span>알림을 켠 상품에 초안이 오면 여기에 모입니다.</span></span><a class="btn" href="#c2">알림 조건 보기</a></div>`;
    const flows = FLOWS.map((f) => `<article class="flow${f.rec ? ' flow--rec' : ''}" aria-labelledby="flow-${f.key}">
          <div class="flow__head"><b class="flow__key" aria-hidden="true">${f.key}</b><h3 id="flow-${f.key}">${f.name}</h3>${f.rec ? '<span class="tag tag--vx">추천</span>' : ''}<p>${f.line}</p></div>
          <ol class="flow__steps" aria-label="${f.name} 단계">${f.steps.map(([r, label]) => `<li><a class="step" href="#${r}">${label}</a></li>`).join('')}</ol>
          <dl class="flow__why"><div><dt>언제 쓰나</dt><dd>${f.when}</dd></div><div><dt>다시 쓰게 되는 이유</dt><dd>${f.again}</dd></div></dl>
        </article>`).join('');
    const guards = GUARDS.map(([txt, r, label]) => `<li><span>${txt}</span><a class="linkish" href="#${r}">${label}</a></li>`).join('');
    return `<section class="ov" aria-labelledby="ov-t">
      <div><h1 id="ov-t" tabindex="-1" data-title>내 상품을 어떤 채널에 올릴까요?</h1><p class="ov__ans">뷰엑스가 추천하고, 상품·첫 장면·채널은 셀러가 직접 고릅니다. 셀러가 첫 영상을 확인해야 올라갑니다.</p><p class="ov__flags"><span class="tag">카페24 관리자 연동 예시</span><span class="tag tag--virtual">예시 화면 · 데이터는 가상</span></p></div>
      <section class="panel panel--vx" aria-labelledby="ov-q"><div class="panel__head"><h2 id="ov-q">바로 해 보기</h2><span class="tag tag--vx">제휴 시 추가</span><span class="right"><a class="linkish" href="#a1">상품 목록</a><a class="linkish" href="#c1">관리자 홈</a></span></div>
        <div class="quick">
          <div class="quick__row">${thumb(p.kind)}<span class="quick__what"><b>${esc(p.name)}</b><span>숏폼 ${SF[sf].label} · 가상 판매가 ${won(p.price)}</span></span><span class="actions">${actionsFor(p.id, sf)}</span></div>
          ${drafts}
        </div></section>
      <section class="flows" aria-labelledby="ov-f"><div class="flows__head"><h2 id="ov-f">세 안의 흐름</h2><p class="note">단계를 누르면 그 화면으로 갑니다.</p></div>
        ${flows}
      </section>
      <section class="guards" aria-labelledby="ov-g"><h2 id="ov-g">${SHARE ? '셀러가 직접 정하는 장치' : '대행처럼 보이지 않게 한 장치'}</h2><ul>${guards}</ul></section>
      <p class="note">결제, 게시, 알림은 실제로 일어나지 않습니다.</p>
    </section>`;
  }

  /* ---------- A1 ---------- */
  function matchList(p, f) {
    if (f.q && !(p.name.includes(f.q) || p.code.toLowerCase().includes(f.q.toLowerCase()))) return false;
    if (f.sale !== 'all' && p.sale !== f.sale) return false;
    if (f.display !== 'all' && p.display !== f.display) return false;
    if (f.sf !== 'all') { const sf = sfOf(p.id); const grp = SF[sf].c; if (f.sf === 'draft' ? grp !== 'draft' : sf !== f.sf) return false; }
    return true;
  }
  function opt(v, label, cur) { return `<option value="${v}"${v === cur ? ' selected' : ''}>${label}</option>`; }
  function A1() {
    const L = S.list;
    const rows = PRODUCTS.filter((p) => matchList(p, L.applied));
    const body = rows.map((p) => {
      const sf = sfOf(p.id); const al = S.products[p.id].alert;
      const alerts = [al.restock ? '재입고' : '', al.event ? '행사' : ''].filter(Boolean);
      return `<tr>
        <td class="c-check" data-label="선택"><label class="check"><input type="checkbox" data-act="check" data-id="${p.id}"${L.checked.includes(p.id) ? ' checked' : ''}><span class="visually-hidden">${esc(p.name)} 선택</span></label></td>
        <td class="c-code" data-label="상품코드">${p.code}</td>
        <td class="c-prod" data-label="상품"><div class="prod-cell">${thumb(p.kind)}<b>${esc(p.name)}</b></div></td>
        <td class="c-num" data-label="판매가">${won(p.price)}</td>
        <td data-label="판매 상태">${p.sale}</td>
        <td data-label="진열 상태">${p.display}</td>
        <td class="c-sf" data-label="숏폼"><div class="sf-cell"><span class="chip chip--${SF[sf].c}">${SF[sf].label}</span>${actionsFor(p.id, sf)}${alerts.length ? `<button type="button" class="linkish" data-act="go-c2" data-id="${p.id}">알림 ${alerts.join('·')}</button>` : ''}</div></td>
      </tr>`;
    }).join('');
    return shell('a1', '상품 > 상품 목록', `${head('a1', '<span class="tag tag--native">기존 메뉴를 바탕으로 만든 예시</span><span class="tag tag--vx">숏폼 열 · 제휴 시 추가</span>')}
      ${flash('a1')}
      ${libBar('a1')}
      <div class="search-bar"><button type="button" class="btn" data-act="toggle-search" aria-expanded="${L.open ? 'true' : 'false'}" aria-controls="a1-search">검색 조건 ${L.open ? '접기' : '열기'}</button></div>
      <form class="search${L.open ? '' : ' is-collapsed'}" id="a1-search" data-form="search" aria-label="상품 검색">
        <label class="field"><span>상품명 또는 상품코드</span><input class="input" name="q" value="${esc(L.q)}" placeholder="예: 장바구니…" autocomplete="off"></label>
        <label class="field"><span>판매 상태</span><select class="select" name="sale">${opt('all', '전체', L.sale)}${opt('판매함', '판매함', L.sale)}${opt('판매안함', '판매안함', L.sale)}</select></label>
        <label class="field"><span>진열 상태</span><select class="select" name="display">${opt('all', '전체', L.display)}${opt('진열함', '진열함', L.display)}${opt('진열안함', '진열안함', L.display)}</select></label>
        <label class="field"><span>숏폼 상태</span><select class="select" name="sf">${opt('all', '전체', L.sf)}${opt('none', '없음', L.sf)}${opt('draft', '초안', L.sf)}${opt('confirm', '확인 필요', L.sf)}${opt('posting', '게시 중', L.sf)}${opt('results', '반응 집계', L.sf)}</select></label>
        <div class="search__btns"><button type="submit" class="btn btn--native">검색</button><button type="button" class="btn" data-act="search-reset">초기화</button></div>
      </form>
      <section class="panel" aria-labelledby="a1-list">
        <div class="panel__head"><h2 id="a1-list">상품 목록</h2><span class="note">검색 결과 <b class="num">${rows.length}</b>건</span>
          <div class="right"><span class="note">선택 ${L.checked.length}개</span><button type="button" class="btn btn--sm btn--line" data-act="alert-selected"${L.checked.length ? '' : ' disabled'}>선택 상품 알림 설정</button></div></div>
        <div class="tbl-wrap"><table class="tbl tbl--a1">
          <thead><tr><th class="c-check"><span class="visually-hidden">선택</span></th><th>상품코드</th><th>상품</th><th class="c-num">판매가</th><th>판매 상태</th><th>진열 상태</th><th>숏폼 <span class="tag tag--vx">제휴 시 추가</span></th></tr></thead>
          <tbody>${body || `<tr><td class="c-full" colspan="7">검색 조건에 맞는 상품이 없습니다. <button type="button" class="linkish" data-act="search-reset">조건 초기화</button></td></tr>`}</tbody>
        </table></div>
        <div class="tbl-foot"><span>판매가는 가상 상품 가격입니다. 홍보비가 아닙니다.</span><span class="right">1 / 1</span></div>
      </section>`);
  }

  /* ---------- A2 ---------- */
  function chRow(cid, d, msg) {
    const c = CH[cid];
    const swappedIn = Object.prototype.hasOwnProperty.call(d.swaps, cid);
    const addedIn = (d.added || []).includes(cid);
    let act;
    if (c.closed) act = `<button type="button" class="btn btn--sm btn--vx" data-act="swap" data-id="${cid}" aria-haspopup="dialog" aria-label="${esc(c.name)} 대신 다시 고르기">다시 고르기</button>`;
    else if (addedIn) act = `<button type="button" class="btn btn--sm" data-act="remove-added" data-id="${cid}" aria-label="${esc(c.name)} 빼기">빼기</button>`;
    else if (swappedIn) act = `<button type="button" class="btn btn--sm" data-act="unswap" data-id="${cid}">되돌리기</button>`;
    else act = `<button type="button" class="btn btn--sm btn--line" data-act="swap" data-id="${cid}" aria-haspopup="dialog" aria-label="${esc(c.name)} 바꾸기">바꾸기</button>`;
    const flag = c.closed ? '<span class="tag tag--off">이번 일정 마감</span>' : (addedIn ? '<span class="tag tag--vx">다시 넣은 채널</span>' : (swappedIn ? '<span class="tag tag--vx">바꾼 채널</span>' : ''));
    return `<li class="chrow${swappedIn || addedIn ? ' is-swapped' : ''}${c.closed ? ' is-closed' : ''}">
      <figure class="chrow__scene">${thumb(c.kind, 2)}<figcaption>대표 장면</figcaption></figure>
      <div class="chrow__body">
        <p class="ch-name"><b>${esc(c.name)}</b><span class="tag tag--direct">메타버즈 직영</span><span class="tag tag--virtual">가상</span>${flag}</p>
        <p class="reason"><span class="tag">${esc(c.topic)}</span> ${esc(c.reason)}</p>
        ${c.closed ? '<p class="avg">이번 일정이 마감됐습니다. 이 채널만 다시 고르세요.</p>' : `<p class="avg">최근 5편 평균 조회수 <b class="num">${num(c.avg)}회</b> · 가상</p>`}
        ${msg ? `<p class="msg msg--lock" role="status">${esc(msg)}</p>` : ''}
      </div>
      <div class="chrow__act">${act}</div>
    </li>`;
  }
  function A2() {
    const pid = S.a.productId; const p = prod(pid); const d = draftFor(pid); const k = KINDS[p.kind];
    const rc = rosterCheck(d.roster); const warn = rosterWarn(rc);
    const rowMsg = S.a.rowMsg || null; if (rowMsg) { S.a.rowMsg = null; save(); }
    const extra = d.roster.slice(3).filter((x) => CH[x].closed || (d.added || []).includes(x) || (rowMsg && rowMsg.id === x));
    const addBtn = rc.n < 10 && !rc.dup && !rc.closed.length ? '<button type="button" class="btn btn--sm btn--vx" data-act="add-open" aria-haspopup="dialog">채널 한 곳 추가</button>' : '';
    const shown = S.a.showAll ? d.roster : d.roster.slice(0, 3).concat(extra);
    const more = d.roster.length - shown.length;
    const swapped = Object.keys(d.swaps).length;
    const tab = S.a.tab;
    const tabBtn = (id, label) => `<button type="button" role="tab" id="tab-${id}" aria-selected="${tab === id}" aria-controls="tabpanel" data-act="tab" data-id="${id}">${label}</button>`;
    const toggle = S.a.showAll || more ? `<button type="button" class="btn btn--sm" data-act="toggle-all" aria-expanded="${S.a.showAll}">${S.a.showAll ? '처음 3곳만 보기' : `전체 명단 열기, ${more}곳 더`}</button>` : '';
    const listHtml = tab === 'partner'
      ? `<div class="empty" id="tabpanel" role="tabpanel" aria-labelledby="tab-partner"><b>파트너 채널</b><span class="tag tag--off">현재 미운영</span><p>현재는 직영 채널만 이용할 수 있습니다.</p><p class="note">고른 명단은 그대로입니다.</p></div>`
      : `<div id="tabpanel" role="tabpanel" aria-labelledby="tab-${tab}"><ul class="chlist">${shown.map((cid) => chRow(cid, d, rowMsg && rowMsg.id === cid ? rowMsg.text : '')).join('')}</ul>
         <div class="tbl-foot">${toggle}${addBtn}<span class="right">10곳에 한 편씩은 예시 배분입니다.</span></div></div>`;
    const sum = `<span>올릴 채널 <b>${rc.n}곳</b></span><span>바꾼 채널 <b>${swapped}곳</b></span><span>채널을 바꿔도 비용은 같습니다.</span>`;
    const dis = rc.ok ? '' : ' disabled';
    return shell('a2', `앱 > 마이 앱 > 뷰엑스 > 상품별 홍보`, `${vxHead('promo')}
      ${head('a2', '<span class="tag tag--vx">제휴 시 추가</span>')}
      ${actbar(sum, `<button type="button" class="btn btn--vx" data-act="to-a3"${dis}>${rc.n}곳 선택 · 비용 보기</button>`, warn, addBtn)}
      ${flash('a2')}
      ${libBar('a2')}
      <div class="a2">
        <section class="panel" aria-labelledby="a2-prod">
          <div class="panel__head"><h2 id="a2-prod">상품과 첫 장면</h2><span class="note right">상품 정보는 관리자에서 불러옵니다.</span></div>
          <div class="panel__body">
            <div class="prod-info">${thumb(p.kind)}<div><h2>${esc(p.name)}</h2><p class="note">${p.code}, 가상 판매가 ${won(p.price)}</p><div class="photos" aria-label="쓸 수 있는 사진">${[0, 1, 2].map((s) => thumb(p.kind, s)).join('')}</div><p class="note">쓸 수 있는 사진 3장, 가상</p></div></div>
            <fieldset class="radio-cards"><legend>첫 장면</legend>
              ${['fold', 'open'].map((key) => `<label class="radio-card"><input type="radio" name="scene" value="${key}" data-act="scene"${d.scene === key ? ' checked' : ''}><b>${esc(k[key].label)}</b><small>${esc(k[key].line)}</small></label>`).join('')}
            </fieldset>
            ${sceneSet(pid, d.scene)}
            <p class="note--md">결제 전에는 구성만 봅니다. 첫 영상은 결제 후 만듭니다.</p>
          </div>
        </section>
        <section class="panel panel--vx" aria-labelledby="a2-ch">
          <div class="panel__head"><h2 id="a2-ch">추천 채널 ${d.roster.length}곳</h2><span class="tag">유튜브 쇼츠</span><span class="tag">국내</span></div>
          <div class="panel__body">
            <div class="tabs" role="tablist" aria-label="채널 보기">${tabBtn('all', '전체')}${tabBtn('direct', '뷰엑스 직영')}${tabBtn('partner', '파트너 채널')}</div>
            ${listHtml}
            <div class="sum-line">${sum}</div>
            <div class="actions">
              <label class="check"><input type="checkbox" data-act="exclude-swapped"${S.a.excludeSwapped ? ' checked' : ''}>바꾼 채널은 다음 추천에서 빼기</label>
              <button type="button" class="btn" data-act="save-comp">구성 저장</button>
            </div>
            <div class="actions actions--end"><button type="button" class="btn btn--vx" data-act="to-a3"${dis}>이 구성으로 비용 보기</button></div>
          </div>
        </section>
      </div>`);
  }

  /* ---------- A3 ---------- */
  function rosterChips(list, swaps) {
    return `<div class="roster">${list.map((cid) => `<span class="${Object.prototype.hasOwnProperty.call(swaps || {}, cid) ? 'is-swapped' : ''}">${esc(CH[cid].name)}</span>`).join('')}</div>`;
  }
  function liteRows() {
    return `<dl class="kv">
      <div><dt>기준</dt><dd>현재 Lite</dd></div>
      <div><dt>범위</dt><dd>한 스타일, 숏폼 10건 제작과 게시</dd></div>
      <div><dt>가격</dt><dd>50만원, 부가세 별도</dd></div>
      <div><dt>채널</dt><dd>유튜브 쇼츠 마이크로 채널</dd></div>
      <div><dt>게시</dt><dd>시작일부터 2주간 순차 게시</dd></div>
      <div><dt>보장</dt><dd>조회수와 구매는 보장하지 않습니다</dd></div>
    </dl>`;
  }
  function A3() {
    const pid = S.a.productId; const p = prod(pid); const d = draftFor(pid); const k = KINDS[p.kind][d.scene];
    const rc = rosterCheck(d.roster); const warn = rosterWarn(rc);
    return shell('a3', '앱 > 마이 앱 > 뷰엑스 > 상품별 홍보', `${vxHead('promo')}
      ${head('a3', '<span class="tag">현재 Lite 기준</span>')}
      ${warn ? `<p class="msg msg--lock" role="status">${esc(warn)} <a class="linkish" href="#a2">채널 수정</a></p>` : ''}
      <div class="cost">
        <section class="panel" aria-labelledby="a3-sum">
          <div class="panel__head"><h2 id="a3-sum">이번에 만들 구성</h2><span class="right"><a class="linkish" href="#a2">채널 수정</a></span></div>
          <div class="panel__body">
            <div class="prod-info">${thumb(p.kind)}<div><h2>${esc(p.name)}</h2><p class="note">첫 장면: ${esc(k.label)}</p></div></div>
            ${sceneSet(pid, d.scene, { sm: true })}
            <p class="note--md">올릴 채널 ${rc.n}곳${Object.keys(d.swaps).length ? `, 바꾼 채널 ${Object.keys(d.swaps).length}곳 포함` : ''}</p>
            ${rosterChips(d.roster, d.swaps)}
            <p class="note">10곳에 한 편씩은 예시 배분입니다.</p>
          </div>
        </section>
        <section class="panel panel--vx" aria-labelledby="a3-cost">
          <div class="panel__head"><h2 id="a3-cost">제작 범위와 비용</h2></div>
          <div class="panel__body">
            ${liteRows()}
            <p class="note">제휴 판매가는 정해지지 않았습니다.</p>
            <p class="note--md">AI로 영상을 만듭니다. 게시물에는 유료광고 표시가 들어갑니다.</p>
            <label class="check"><input type="checkbox" data-act="rights"${S.a.rights ? ' checked' : ''}>사진과 문구를 광고에 쓸 수 있습니다.</label>
            <button type="button" class="btn btn--vx" data-act="pay"${S.a.rights && rc.ok ? '' : ' disabled'}>예시 결제 후 첫 영상 보기</button>
            <p class="pay-note">실제 결제되지 않습니다. 아직 게시되지 않습니다.</p>
          </div>
        </section>
      </div>`);
  }

  /* ---------- A4 ---------- */
  function a4Product() {
    const want = S.view.a4;
    if (want && S.orders[want] && !S.orders[want].approved) return want;
    const any = firstPending('confirm');
    return any || null;
  }
  function A4() {
    const pid = a4Product();
    if (!pid) {
      return shell('a4', '앱 > 마이 앱 > 뷰엑스 > 상품별 홍보', `${vxHead('promo')}${head('a4', '<span class="tag tag--vx">제휴 시 추가</span>')}
        <div class="empty"><b>확인할 첫 영상이 없습니다.</b><p>상품 목록에서 미리보기를 열고 예시 결제를 하면 첫 영상이 여기에 도착합니다.</p><a class="btn" href="#a1">상품 목록으로</a></div>`);
    }
    const example = false;
    const p = prod(pid); const o = S.orders[pid]; const k = KINDS[p.kind];
    const locked = o.revision && o.revision.status === 'requested';
    const other = o.scene === 'fold' ? 'open' : 'fold';
    const hist = [];
    if (o.revCount) hist.push(`수정 ${o.revCount}회 반영: ${o.lastReason}`);
    return shell('a4', '앱 > 마이 앱 > 뷰엑스 > 상품별 홍보', `${vxHead('promo')}
      ${head('a4', '<span class="tag tag--vx">제휴 시 추가</span>')}
      ${example ? '<p class="msg msg--info" role="status">예시 상태입니다. 다른 상품의 첫 영상을 보여 줍니다.</p>' : ''}
      ${flash('a4')}
      <div class="review">
        <section class="panel" aria-labelledby="a4-v">
          <div class="panel__head"><h2 id="a4-v">${esc(p.name)} 첫 영상</h2><span class="tag">장면별 미리보기</span></div>
          <div class="panel__body">
            ${sceneSet(pid, o.scene, { badges: true, flag: o.long ? '첫 장면 길게' : '' })}
            ${locked ? `<p class="msg msg--lock" role="status">수정 중입니다. 고친 장면을 확인하기 전에는 게시하지 않습니다.</p>` : ''}
            ${hist.length ? `<p class="history">${esc(hist.join(' '))}</p>` : ''}
          </div>
        </section>
        <section class="panel panel--vx" aria-labelledby="a4-ok">
          <div class="panel__head"><h2 id="a4-ok">게시 범위</h2></div>
          <div class="panel__body">
            <p class="note--md">첫 영상을 기준으로 나머지를 만듭니다.</p>
            <div class="scope"><div><b>그대로 둡니다</b>상품 정보와 핵심 문구</div><div><b>채널에 맞춰 바뀔 수 있습니다</b>자막 표현, 장면 길이와 순서</div></div>
            <p class="note--md">올릴 채널 ${o.roster.length}곳</p>
            ${rosterChips(o.roster, o.swaps)}
            <div class="actions">
              <button type="button" class="btn btn--vx" data-act="approve" data-id="${pid}"${locked ? ' disabled' : ''}>이 구성으로 게시 승인</button>
              ${locked ? `<button type="button" class="btn btn--line" data-act="rev-ready" data-id="${pid}">수정본 예시 보기</button>` : `<button type="button" class="btn" data-act="rev-open" data-id="${pid}" data-other="${other}" aria-haspopup="dialog">수정 요청</button>`}
              <button type="button" class="btn btn--ghost" data-act="later" data-id="${pid}">나중에 확인</button>
            </div>
            <p class="note">승인 전에는 게시하지 않습니다. ‘나중에 확인’은 상품 목록과 홈에 확인할 일로 남습니다.</p>
          </div>
        </section>
      </div>`);
  }

  /* ---------- A5 ---------- */
  function a5Product() {
    const want = S.view.a5;
    if (want && S.campaigns[want]) return want;
    const unread = firstPending('results');
    if (unread) return unread;
    return S.campaigns.P06 ? 'P06' : Object.keys(S.campaigns)[0];
  }
  function A5() {
    const pid = a5Product(); const p = prod(pid); const c = S.campaigns[pid];
    if (c.done && !c.viewed) { c.viewed = true; save(); }
    const list = uniq(c.roster);
    const all = !!S.view.a5All; const vis = all ? list : list.slice(0, 3);
    const more = list.length > 3 ? `<div class="tbl-foot"><button type="button" class="btn btn--sm" data-act="a5-all" aria-expanded="${all}">${all ? '처음 3곳만 보기' : `전체 보기, ${list.length - 3}곳 더`}</button></div>` : '';
    const isSw = (cid) => Object.prototype.hasOwnProperty.call(c.swaps || {}, cid);
    const copyBtn = (cls) => `<button type="button" class="btn ${cls}" data-act="copy-open" data-id="${pid}" aria-haspopup="dialog">이 구성으로 다른 상품 만들기</button>`;
    const posted = c.done ? list.length : 3;
    let table; let bar;
    if (!c.done) {
      bar = actbar(`<span><b>게시 ${posted}건</b> · 예정 ${list.length - posted}건</span><span class="note">시작일부터 2주간 순차 게시</span>`, `<button type="button" class="btn btn--vx" data-act="finish" data-id="${pid}">게시 완료 예시 보기</button>${copyBtn('btn--line')}`);
      table = `<div class="stat-row"><div class="stat"><b>게시 ${posted}건</b><span>올라간 영상</span></div><div class="stat"><b>예정 ${list.length - posted}건</b><span>시작일부터 2주간 순차 게시</span></div></div>
        <div class="tbl-wrap"><table class="tbl tbl--compact"><thead><tr><th>채널</th><th>상태</th><th>광고 표시</th><th><span class="visually-hidden">게시물</span></th></tr></thead><tbody>
        ${vis.map((cid) => { const i = list.indexOf(cid); return `<tr class="${isSw(cid) ? 'is-swapped' : ''}"><td data-label="채널"><div class="ch-name"><b>${esc(CH[cid].name)}</b><span class="tag tag--virtual">가상</span></div></td><td data-label="상태">${i < posted ? '<span class="chip chip--posting">게시됨</span>' : '<span class="chip chip--none">예정</span>'}</td><td data-label="광고 표시">유료광고 포함</td><td class="c-act" data-label="게시물">${i < posted ? `<button type="button" class="btn btn--sm" data-act="post" data-id="${cid}" data-p="${pid}" aria-haspopup="dialog">게시물 보기</button>` : '<span class="note">게시 전</span>'}</td></tr>`; }).join('')}
        </tbody></table></div>${more}
        <p class="note">게시 완료 예시는 시간을 건너뛴 예시입니다.</p>`;
    } else {
      const rows = list.map((cid) => ({ cid, r: result(pid, cid) }));
      const tot = rows.reduce((a, x) => [a[0] + x.r[0], a[1] + x.r[1], a[2] + x.r[2]], [0, 0, 0]);
      bar = actbar(`<span><b>${list.length}건 게시 완료</b></span><span>조회 <b class="num">${num(tot[0])}</b> · 좋아요 <b class="num">${num(tot[1])}</b> · 댓글 <b class="num">${num(tot[2])}</b></span><span class="tag tag--virtual">예시 집계 · 실적 아님</span>`, copyBtn('btn--vx'));
      table = `<div class="stat-row"><div class="stat"><b>${list.length}건 게시 완료</b><span>게시 완료 후 14일 집계 예시</span></div><div class="stat"><b class="num">${num(tot[0])}</b><span>조회 합계</span></div><div class="stat"><b class="num">${num(tot[1])}</b><span>좋아요 합계</span></div><div class="stat"><b class="num">${num(tot[2])}</b><span>댓글 합계</span></div></div>
        <p><span class="tag tag--virtual">예시 집계 · 실적 아님</span></p>
        <div class="tbl-wrap"><table class="tbl tbl--compact"><thead><tr><th>채널</th><th class="c-num">조회</th><th class="c-num">좋아요</th><th class="c-num">댓글</th><th><span class="visually-hidden">게시물</span></th></tr></thead><tbody>
        ${rows.filter((x) => vis.includes(x.cid)).map((x) => `<tr class="${isSw(x.cid) ? 'is-swapped' : ''}"><td data-label="채널"><div class="ch-name"><b>${esc(CH[x.cid].name)}</b><span class="tag tag--virtual">가상</span>${isSw(x.cid) ? '<span class="tag tag--vx">바꾼 채널</span>' : ''}</div></td><td class="c-num" data-label="조회">${num(x.r[0])}</td><td class="c-num" data-label="좋아요">${num(x.r[1])}</td><td class="c-num" data-label="댓글">${num(x.r[2])}</td><td class="c-act" data-label="게시물"><button type="button" class="btn btn--sm" data-act="post" data-id="${x.cid}" data-p="${pid}" aria-haspopup="dialog">게시물 보기</button></td></tr>`).join('')}
        </tbody><tfoot><tr><td data-label="합계">합계 ${list.length}곳</td><td class="c-num" data-label="조회">${num(tot[0])}</td><td class="c-num" data-label="좋아요">${num(tot[1])}</td><td class="c-num" data-label="댓글">${num(tot[2])}</td><td class="c-full"></td></tr></tfoot></table></div>${more}`;
    }
    return shell('a5', '앱 > 마이 앱 > 뷰엑스 > 결과', `${vxHead('result')}
      ${head('a5', '<span class="tag">현재 Lite 리포트</span><span class="tag tag--vx">재사용 · 제휴 시 추가</span>')}
      ${bar}
      ${flash('a5')}
      <section class="panel" aria-labelledby="a5-t">
        <div class="panel__head"><h2 id="a5-t">${esc(p.name)} 게시</h2><span class="note">첫 장면: ${esc(KINDS[p.kind][c.scene].label)}</span></div>
        <div class="panel__body">${table}
          <div class="metric-off"><b>카페24 지표</b><span>유입과 주문은 연동 범위를 정한 뒤 확인합니다.</span><span class="tag tag--off">연동 전</span></div>
        </div>
      </section>
      <section class="panel panel--vx" aria-labelledby="a5-re"><div class="panel__head"><h2 id="a5-re">게시한 영상을 다시 쓰기</h2></div>
        <div class="panel__body"><div class="reuse">
          <div class="reuse__item"><h3>다른 상품 만들기</h3><p>이 구성의 첫 장면 순서와 채널로 다른 상품을 만듭니다. 사진과 자막은 새 상품 것으로 바뀝니다.</p>${copyBtn('btn--line')}</div>
          <div class="reuse__item"><h3>영상 파일 받기</h3><p>받을 수 있는 파일과 사용 범위를 먼저 보여 줍니다.</p><button type="button" class="btn btn--line" data-act="files" data-id="${pid}" aria-haspopup="dialog">영상 파일 받기</button></div>
          <div class="reuse__item"><h3>상세페이지에 붙이기<span class="tag tag--vx">제휴 시 추가 · 미리보기</span></h3><p>붙일 위치를 미리 봅니다. 실제 상품 페이지는 바뀌지 않습니다.</p><button type="button" class="btn btn--line" data-act="pdp" data-id="${pid}" aria-haspopup="dialog">상세페이지에 붙이기</button></div>
        </div>
        <div class="actions"><button type="button" class="btn" data-act="save-from-a5" data-id="${pid}">내 구성에 저장</button><span class="note">첫 장면과 고른 채널을 함께 저장합니다. ${(c.exclude || []).length ? `다음 추천에서 뺄 채널: ${c.exclude.map((x) => CH[x].name).join(', ')}.` : '다음 추천에서 빼는 채널은 없습니다.'}</span></div></div>
      </section>`);
  }

  /* ---------- B ---------- */
  function cutSvg(a) {
    if (a === 'pair') return art('cart', 0, 'pos-top') + art('cart', 2, 'pos-bottom');
    if (typeof a === 'string') return art(a, 0);
    return art('cart', a);
  }
  function propFrame(key, dir) {
    return `<div class="scene"><div class="scene__frame">${cutSvg(B_CUTS[key][dir][0][0])}<p class="scene__sub">${esc(B_PROPS[key].sub[dir])}</p></div></div>`;
  }
  function B1() {
    const b = S.b;
    const sum = `<span>꼭 담을 장면 <b>${esc(DIRECTIONS[b.direction])}</b></span><span>영상 제작까지 맡기기 <b>${b.makeVideo ? '켜짐' : '꺼짐'}</b></span>${b.invite ? `<span>다시 부를 채널 <b>${esc(B_PROPS[b.invite].name)}</b></span>` : ''}`;
    return shell('b1', '크리에이터 마케팅 > 슈퍼딜 > 슈퍼딜 등록', `${head('b1', '<span class="tag tag--native">기존 메뉴를 바탕으로 만든 예시</span>')}
      ${actbar(sum, '<button type="button" class="btn btn--native" data-act="b-recruit">이 방향으로 모집하기</button>')}
      ${flash('b1')}
      <section class="panel panel--native-muted" aria-labelledby="b1-f"><div class="panel__head"><h2 id="b1-f">슈퍼딜 등록</h2><span class="tag tag--native">기존 양식 요약</span></div>
        <div class="panel__body"><dl class="form-muted">
          <div><dt>유형</dt><dd>브랜디드/PPL</dd></div><div><dt>홍보 상품</dt><dd>접이식 장바구니</dd></div>
          <div><dt>초안 제출일</dt><dd>예시 설정</dd></div><div><dt>검수기간</dt><dd>예시 설정</dd></div>
          <div><dt>게시 기한</dt><dd>예시 설정</dd></div><div><dt>크리에이터 혜택</dt><dd>예시 조건</dd></div>
        </dl></div></section>
      <section class="panel" aria-labelledby="b1-g"><div class="panel__head"><h2 id="b1-g">제작가이드</h2><span class="tag tag--native">기존 항목</span></div>
        <div class="panel__body"><fieldset class="radio-cards"><legend>꼭 담을 장면</legend>
          ${Object.keys(DIRECTIONS).map((key) => `<label class="radio-card"><input type="radio" name="dir" value="${key}" data-act="b-dir"${b.direction === key ? ' checked' : ''}><b>${esc(DIRECTIONS[key])}</b><small>${key === 'compare' ? '접었을 때와 펼쳤을 때를 함께 보여 주세요.' : '가방에 넣고 꺼내는 장면을 보여 주세요.'}</small></label>`).join('')}
        </fieldset><p class="note">금지 표현: 확인되지 않은 내구성 표현</p></div></section>
      <section class="panel panel--vx" aria-labelledby="b1-v"><div class="panel__head"><h2 id="b1-v">영상 제작까지 맡기기</h2><span class="tag tag--vx">제휴 시 추가</span></div>
        <div class="panel__body"><button type="button" class="switch" role="switch" aria-checked="${b.makeVideo}" aria-labelledby="b1-v" data-act="b-make"><span class="switch__track" aria-hidden="true"></span><span aria-hidden="true">${b.makeVideo ? '켜짐' : '꺼짐'}</span></button>
          <p class="note--md">켜면 상품 정보로도 영상을 만들 수 있는 채널이 신청합니다. 메타버즈 직영 채널은 운영사를 밝히고 신청합니다.</p>
          <p class="note">끄면 이 모집에는 직영 채널이 신청하지 않습니다.</p></div></section>
      <div class="actions actions--end"><span class="note">예시에서는 지원을 기다리는 시간을 생략했습니다.</span><button type="button" class="btn btn--native" data-act="b-recruit">이 방향으로 모집하기</button></div>`);
  }
  function B2() {
    const b = S.b; const dir = b.direction;
    const keys = b.makeVideo ? ['direct', 'indie'] : ['indie'];
    return shell('b2', '크리에이터 마케팅 > 슈퍼딜 > 신청자', `${head('b2', '<span class="tag tag--native">기존 메뉴를 바탕으로 만든 예시</span>')}
      <p class="sum-line"><span>공통 조건 <b>${esc(DIRECTIONS[dir])}</b></span><span>신청 <b>${keys.length}곳</b></span><span class="note">예시에서는 지원 대기 시간을 생략했습니다.</span></p>
      ${b.makeVideo ? '' : '<p class="msg msg--info" role="status">‘영상 제작까지 맡기기’를 끈 모집이라 직영 채널은 신청하지 않았습니다.</p>'}
      ${b.invite && !keys.includes(b.invite) ? `<p class="msg msg--info" role="status">‘${esc(B_PROPS[b.invite].name)}’는 영상 제작까지 맡기는 모집에만 신청합니다.</p>` : ''}
      <div class="proposals">${keys.map((key) => { const pr = B_PROPS[key]; return `<article class="proposal${key === 'direct' ? ' is-direct' : ''}" aria-labelledby="pr-${key}">
        ${propFrame(key, dir)}
        <div class="proposal__body"><h3 id="pr-${key}">${esc(pr.name)}<span class="tag ${key === 'direct' ? 'tag--direct' : 'tag--indie'}">${esc(pr.op)}</span><span class="tag tag--virtual">가상</span>${b.invite === key ? '<span class="tag tag--vx">다시 부른 채널</span>' : ''}</h3>
          <p class="proposal__idea">${esc(pr.idea[dir])}</p>
          <p class="avg">최근 5편 평균 조회수 ${num(pr.avg)}회 · 가상</p>
          <div class="actions"><button type="button" class="btn ${b.chosen === key ? 'btn--vx' : 'btn--line'}" data-act="b-choose" data-id="${key}">이 제안 선택</button>${b.chosen === key ? '<span class="tag tag--vx">선택됨</span>' : ''}</div></div>
      </article>`; }).join('')}</div>`);
  }
  function bExample() {
    const b = S.b;
    const chosen = b.chosen || (b.makeVideo ? 'direct' : 'indie');
    const key = `${chosen}|${b.direction}`;
    const ex = S.bEx && S.bEx.key === key ? S.bEx : { revision: null, published: false };
    return { ...b, chosen, selected: true, paid: true, revision: ex.revision, published: ex.published };
  }
  function bTarget() {
    if (S.b.paid) return S.b;
    const v = bExample(); const key = `${v.chosen}|${v.direction}`;
    if (!S.bEx || S.bEx.key !== key) S.bEx = { key, revision: null, published: false };
    return S.bEx;
  }
  function B3() {
    const b = S.b;
    const example = !b.chosen;
    const chosen = b.chosen || (b.makeVideo ? 'direct' : 'indie');
    const pr = B_PROPS[chosen];
    return shell('b3', '크리에이터 마케팅 > 슈퍼딜 > 선정', `${head('b3', '<span class="tag tag--native">기존 메뉴를 바탕으로 만든 예시</span>')}
      ${example ? '<p class="msg msg--info" role="status">예시로 보는 화면입니다. 제안을 고르기 전이라 실제 선정은 하지 않았습니다.</p>' : ''}
      <div class="cost">
        <section class="panel" aria-labelledby="b3-p"><div class="panel__head"><h2 id="b3-p">선택한 제안</h2><span class="right"><a class="linkish" href="#b2">다시 비교</a></span></div>
          <div class="panel__body"><div class="proposal">${propFrame(chosen, b.direction)}<div class="proposal__body"><h3>${esc(pr.name)}<span class="tag ${chosen === 'direct' ? 'tag--direct' : 'tag--indie'}">${esc(pr.op)}</span><span class="tag tag--virtual">가상</span></h3><p class="proposal__idea">${esc(pr.idea[b.direction])}</p></div></div></div></section>
        <section class="panel" aria-labelledby="b3-c"><div class="panel__head"><h2 id="b3-c">제작 조건</h2></div>
          <div class="panel__body"><dl class="kv">
            <div><dt>제작비</dt><dd>슈퍼딜에 등록한 조건</dd></div>
            <div><dt>판매수수료</dt><dd>해당할 때 적용</dd></div>
            <div><dt>중개수수료</dt><dd>카페24 기준</dd></div>
            <div><dt>상태</dt><dd>${b.paid ? '결제 완료 예시' : b.selected ? '결제 대기' : '선정 전'}</dd></div>
          </dl>
          <p class="note">설명을 위한 예시입니다. 금액은 청구되지 않습니다.</p>
          <div class="actions">
            <button type="button" class="btn btn--native" data-act="b-select" data-id="${chosen}"${b.selected ? ' disabled' : ''}>${b.selected ? '선정 확정됨' : '선정 확정'}</button>
            ${b.paid ? '<a class="btn btn--native" href="#b4">초안 보기</a>' : `<button type="button" class="btn btn--native" data-act="b-pay"${b.selected ? '' : ' disabled'}>슈퍼딜 예시 결제</button>`}
          </div>
          <p class="note">선정과 결제는 따로 합니다.</p></div></section>
      </div>`);
  }
  function B4() {
    const example = !S.b.paid;
    const b = example ? bExample() : S.b;
    const pr = B_PROPS[b.chosen]; const dir = b.direction;
    const locked = b.revision && b.revision.status === 'requested';
    const rv = b.revision && b.revision.status === 'ready';
    const cuts = B_CUTS[b.chosen][dir];
    const revKind = rv ? b.revision.kind : null;
    const firstSub = revKind === 'guide' ? (dir === 'compare' ? '접었을 때와 펼쳤을 때 비교' : '가방에 넣고 꺼내 볼게요') : pr.sub[dir];
    const draft = `<div class="scenes">${cuts.map((cut, i) => frame('cart', 0, i + 1, cut[1], { svg: cutSvg(cut[0]), sub: i === 0 ? firstSub : '', badges: true, ai: pr.ai, flag: i === 0 && revKind === 'long' ? '첫 장면 길게' : '' })).join('')}</div>`;
    const results = b.published ? `<section class="panel" aria-labelledby="b4-r"><div class="panel__head"><h2 id="b4-r">게시 결과</h2><span class="tag tag--virtual">예시 집계 · 실적 아님</span></div>
      <div class="panel__body"><div class="stat-row"><div class="stat"><b class="num">${num(pr.res[0])}</b><span>조회</span></div><div class="stat"><b class="num">${num(pr.res[1])}</b><span>좋아요</span></div><div class="stat"><b class="num">${num(pr.res[2])}</b><span>댓글</span></div></div>
      <div class="metric-off"><b>카페24 성과 리포트</b><span>제공 범위 안에서 확인합니다.</span><span class="tag tag--off">예시 생략</span></div>
      <div class="actions"><label class="check"><input type="checkbox" data-act="b-invite"${b.inviteNext === false ? '' : ' checked'}>이 채널을 다음 모집에 다시 부르기</label><button type="button" class="btn" data-act="b-again">이 가이드로 다시 모집</button><span class="note">상품, 제작비, 영상 권리는 복사하지 않습니다.</span></div></div></section>` : '';
    return shell('b4', '크리에이터 마케팅 > 슈퍼딜 > 콘텐츠 검토', `${head('b4', '<span class="tag tag--native">기존 메뉴를 바탕으로 만든 예시</span>')}
      ${example ? '<p class="msg msg--info" role="status">예시로 보는 화면입니다. 실제 선정·결제 상태는 바뀌지 않습니다.</p>' : ''}
      <div class="compare">
        <section class="panel" aria-labelledby="b4-a"><div class="panel__head"><h2 id="b4-a">제안한 첫 장면</h2><span class="note right">${esc(pr.name)}</span></div><div class="panel__body"><div class="scenes"><div>${propFrame(b.chosen, dir)}</div></div><p class="note--md">${esc(pr.idea[dir])}</p></div></section>
        <section class="panel" aria-labelledby="b4-b"><div class="panel__head"><h2 id="b4-b">제출한 초안</h2>${rv ? '<span class="tag tag--vx">수정본</span>' : ''}</div><div class="panel__body">${draft}
          <p class="note--md">${esc(B_CHECK[dir])}</p>${pr.ai ? '' : '<p class="note">AI를 쓴 경우에는 표시합니다.</p>'}</div></section>
      </div>
      ${locked ? '<p class="msg msg--lock" role="status">수정을 요청했습니다. 수정본을 확인하기 전에는 게시하지 않습니다.</p>' : ''}
      ${b.published ? '' : `<div class="actions">
        <button type="button" class="btn btn--native" data-act="b-publish"${locked ? ' disabled' : ''}>초안 확인 후 게시 예시 보기</button>
        ${locked ? '<button type="button" class="btn btn--line" data-act="b-rev-ready">수정본 예시 보기</button>' : '<button type="button" class="btn" data-act="b-rev-open" aria-haspopup="dialog">수정 요청</button>'}
      </div>`}
      ${results}`);
  }

  /* ---------- C ---------- */
  function C1() {
    const onSale = PRODUCTS.filter((p) => p.sale === '판매함').length;
    const hidden = PRODUCTS.filter((p) => p.display === '진열안함').length;
    const c = counts(); const ib = S.inbox; const wk = ib.week === 'next' ? '다음 주' : '이번 주';
    const main = c.unsorted ? `<a class="btn btn--vx" href="#c3">초안 ${c.unsorted}건 정리하기</a>` : '<a class="btn" href="#c3">확인함 보기</a>';
    return shell('c1', '홈', `${head('c1', `<span class="tag tag--native">기존 메뉴를 바탕으로 만든 예시</span>${ib.week === 'next' ? '<span class="tag">다음 주 예시</span>' : ''}`)}
      ${flash('c1')}
      <div class="home-sum"><div><b>${onSale}</b>판매 중 상품</div><div><b>0</b>품절 상품</div><div><b>${hidden}</b>진열 안 함</div><div><b>—</b>주문 요약, 예시 생략</div></div>
      <section class="panel panel--vx" aria-labelledby="c1-t"><div class="panel__head"><h2 id="c1-t">${wk} 숏폼 할 일</h2><span class="tag tag--vx">제휴 시 추가</span></div>
        ${todoList()}
        <div class="panel__body"><div class="actions"><a class="btn" href="#c2">알림 조건 고르기</a>${main}</div>
        <p class="note">초안은 결제 전 구성입니다. 첫 영상은 결제 후 승인을 기다리는 영상입니다.</p></div></section>`);
  }
  function C2() {
    if (!S.c.draft) S.c.draft = Object.fromEntries(PRODUCTS.map((p) => [p.id, { ...S.products[p.id].alert }]));
    const D = S.c.draft;
    const sw = (pid, key, label) => `<button type="button" class="switch" role="switch" aria-checked="${D[pid][key]}" data-act="alert-toggle" data-id="${pid}" data-k="${key}" aria-label="${esc(prod(pid).name)} ${label}"><span class="switch__track" aria-hidden="true"></span><span aria-hidden="true">${D[pid][key] ? '켜짐' : '꺼짐'}</span></button>`;
    const on = PRODUCTS.filter((p) => D[p.id].restock || D[p.id].event).length;
    const dirty = PRODUCTS.some((p) => D[p.id].restock !== S.products[p.id].alert.restock || D[p.id].event !== S.products[p.id].alert.event);
    const btns = '<button type="button" class="btn btn--vx" data-act="alert-save">알림 조건 저장</button><button type="button" class="btn" data-act="next-week">다음 주 예시 보기</button>';
    return shell('c2', '앱 > 마이 앱 > 뷰엑스 > 확인함 > 알림 조건', `${vxHead('inbox')}
      ${head('c2', '<span class="tag tag--vx">제휴 시 추가</span>')}
      ${actbar(`<span>알림 켠 상품 <b>${on}개</b></span><span class="note">${dirty ? '저장하지 않은 변경이 있습니다.' : '저장한 조건입니다.'}</span>`, btns)}
      ${flash('c2')}
      ${S.c.picked.length ? `<p class="msg msg--info" role="status">상품 목록에서 고른 ${S.c.picked.length}개를 표시했습니다.</p>` : ''}
      <section class="panel" aria-labelledby="c2-t"><div class="panel__head"><h2 id="c2-t">상품별 알림 조건</h2><span class="note right">받는 곳: 앱에서 모아 보기</span></div>
        <div class="tbl-wrap"><table class="tbl"><thead><tr><th>상품</th><th>판매 상태</th><th>재입고 때</th><th>행사 시작 전</th></tr></thead><tbody>
        ${PRODUCTS.map((p) => `<tr class="${S.c.picked.includes(p.id) ? 'is-swapped' : ''}"><td data-label="상품"><div class="prod-cell">${thumb(p.kind)}<b>${esc(p.name)}</b></div></td><td data-label="판매 상태">${p.sale}</td><td data-label="재입고 때">${sw(p.id, 'restock', '재입고 때 알림')}</td><td data-label="행사 시작 전">${sw(p.id, 'event', '행사 시작 전 알림')}</td></tr>`).join('')}
        </tbody></table></div>
        <div class="panel__body"><p class="note--md">알림만 켭니다. 결제나 게시는 하지 않습니다. 끄면 새 초안만 멈추고 이미 승인한 건은 그대로입니다.</p>
          <div class="actions">${btns}</div></div></section>`);
  }
  function C3() {
    const ib = S.inbox;
    const item = (it, i) => {
      const p = prod(it.productId); const d = draftFor(it.productId);
      const why = it.why === 'event' ? '행사 시작 전입니다.' : '다시 판매를 시작했습니다.';
      const diff = it.why === 'event' ? '행사 문구는 행사 기간에만 씁니다.' : '지난 구성의 첫 장면을 쓰고, 사진은 새로 고를 수 있습니다.';
      const choice = (val, label) => `<label><input type="radio" name="dec-${i}" value="${val}" data-act="decide" data-id="${i}"${it.decision === val ? ' checked' : ''}>${label}</label>`;
      let tail;
      if (!ib.done) tail = `<fieldset class="seg" aria-labelledby="ib-${i}">${choice('now', '지금 준비')}${choice('later', '나중에 보기')}${choice('skip', '이번엔 넘기기')}</fieldset>`;
      else if (it.decision === 'now') tail = `<div class="inbox-item__done"><span class="chip chip--draft">지금 준비</span><button type="button" class="btn btn--vx" data-act="open-ready" data-id="${it.productId}">${esc(p.name)} 구성 열기</button></div>`;
      else if (it.decision === 'later') tail = `<div class="inbox-item__done"><span class="chip chip--none">나중에 보기</span><button type="button" class="btn btn--line" data-act="prep-now" data-id="${i}">지금 준비하기</button></div>`;
      else tail = '<div class="inbox-item__done"><span class="chip chip--none">이번엔 넘김</span><span class="note">이번에는 넘겼습니다.</span></div>';
      return `<article class="inbox-item${it.decision ? ' is-decided' : ''}" aria-labelledby="ib-${i}">
        <div class="mini">${frame(p.kind, KINDS[p.kind][d.scene].states[0], 1, KINDS[p.kind][d.scene].label)}</div>
        <div><h3 id="ib-${i}">${esc(p.name)}<span class="tag">${it.why === 'event' ? '행사' : '재입고'}</span></h3><p>${esc(why)} ${esc(diff)}</p></div>
        ${tail}
      </article>`;
    };
    const total = ib.items.length; const decided = ib.items.filter((x) => x.decision).length;
    const all = total > 0 && decided === total;
    const c = counts();
    const wk = ib.week === 'next' ? '다음 주' : '이번 주';
    const finishBtn = `<button type="button" class="btn btn--vx" data-act="inbox-done"${all ? '' : ' disabled'}>정리 마치기</button>`;
    let bar = '';
    if (total && ib.done) bar = actbar(`<span>준비 <b>${c.ready}건</b> · 나중 <b>${c.later}건</b></span><span class="note">준비한 상품마다 구성을 열 수 있습니다.</span>`, '<a class="btn" href="#c1">홈에서 보기</a>');
    else if (total) bar = actbar(`<span><b>${decided}/${total}건</b> 골랐습니다</span><span class="note">결제와 승인은 여기서 하지 않습니다.</span>`, finishBtn);
    return shell('c3', '앱 > 마이 앱 > 뷰엑스 > 확인함', `${vxHead('inbox')}
      ${head('c3', `<span class="tag tag--vx">제휴 시 추가</span>${ib.week === 'next' ? '<span class="tag">다음 주 예시</span>' : ''}`)}
      ${bar}
      ${flash('c3')}
      <section class="panel" aria-labelledby="c3-t"><div class="panel__head"><h2 id="c3-t">${wk} 확인함</h2></div>
        <div class="panel__body">${total ? `<div class="inbox">${ib.items.map(item).join('')}</div>` : '<div class="empty"><b>확인할 초안이 없습니다.</b><p>알림을 켠 상품에 재입고나 행사가 생기면 여기에 모입니다.</p><a class="btn" href="#c2">알림 조건 고르기</a></div>'}
          <p class="note">행사가 끝났거나 품절된 상품은 ‘상품 상태를 다시 확인하세요’로만 알려 드리고 자동으로 고르지 않습니다.</p>
          ${total && !ib.done ? `<div class="actions">${finishBtn}<span class="note">${all ? '모두 골랐습니다.' : '상품마다 하나씩 고르세요.'}</span></div>` : ''}
        </div></section>`);
  }

  const VIEWS = { ov: OV, a1: A1, a2: A2, a3: A3, a4: A4, a5: A5, b1: B1, b2: B2, b3: B3, b4: B4, c1: C1, c2: C2, c3: C3 };
  const ROUTES = Object.keys(VIEWS).filter((k) => k !== 'ov');
  const route = () => { const h = location.hash.slice(1); return ROUTES.includes(h) ? h : 'ov'; };

  /* ---------- dialogs ---------- */
  let opener = null;
  let pendingFocus = null;
  function openDlg(title, body, drawer) {
    opener = document.activeElement;
    dlg.className = drawer ? 'dlg dlg--drawer' : 'dlg';
    dlg.innerHTML = `<div class="dlg__in"><div class="dlg__head"><h2 id="dlg-t">${esc(title)}</h2><button type="button" class="dlg__x" data-act="close" aria-label="닫기">${icon('x')}</button></div><div class="dlg__body">${body}</div></div>`;
    dlg.setAttribute('aria-labelledby', 'dlg-t');
    if (!dlg.open) dlg.showModal();
    const f = dlg.querySelector('.dlg__body button:not([disabled]), .dlg__body a, .dlg__body input');
    (f || dlg.querySelector('.dlg__x')).focus();
  }
  function closeDlg(sel) { pendingFocus = sel || null; if (dlg.open) dlg.close(); }
  dlg.addEventListener('close', () => {
    if (pendingFocus) { const pf = appEl.querySelector(pendingFocus); pendingFocus = null; if (pf) { pf.focus(); return; } }
    const key = opener && opener.getAttribute && opener.getAttribute('data-act');
    const id = opener && opener.getAttribute && opener.getAttribute('data-id');
    let target = opener && document.contains(opener) ? opener : null;
    if (!target && key) target = appEl.querySelector(`[data-act="${key}"]${id ? `[data-id="${id}"]` : ''}`);
    if (!target) target = appEl.querySelector('[data-title]');
    if (target) target.focus();
  });
  dlg.addEventListener('click', (e) => { if (e.target === dlg) closeDlg(); });

  function whyBody(r) {
    const w = WHY[r]; if (!w) return '<p>이 화면은 세 안을 고르는 시작 화면입니다.</p>';
    const rows = [];
    if (SHARE) {
      const now = [w.lite, w.cafe].filter(Boolean).join(' ');
      if (now) rows.push(['현재', now]);
      if (w.dev) rows.push(['제휴 시 추가', w.dev]);
    } else {
      if (w.lite) rows.push(['현재 Lite', w.lite]);
      if (w.cafe) rows.push(['기존 카페24', w.cafe]);
      if (w.dev) rows.push(['새로 개발', w.dev]);
      if (w.talk) rows.push(['추가 협의', w.talk]);
    }
    return `<dl class="why"><div><dt>직접 정하는 일</dt><dd>${esc(w.d)}</dd></div><div><dt>카페24 연결</dt><dd>${esc(w.l)}</dd></div><div><dt>다시 쓰는 이유</dt><dd>${esc(w.r)}</dd></div></dl>
      <dl class="state-rows">${rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
      <p class="note">예시 화면이며 데이터는 가상입니다. 결제, 게시, 알림은 실제로 일어나지 않습니다.</p>`;
  }
  function pickBody(exceptPid, act, extra) {
    return `<div class="pick">${PRODUCTS.filter((p) => p.id !== exceptPid).map((p) => { const sf = sfOf(p.id); return `<button type="button" data-act="${act}" data-id="${p.id}"${extra ? ` data-x="${extra}"` : ''}>${thumb(p.kind)}<span><b>${esc(p.name)}</b><br><span class="note">${p.code}</span></span><span class="chip chip--${SF[sf].c}">${SF[sf].label}</span></button>`; }).join('')}</div>
      <p class="note">이전 상품의 결제와 사용권 동의는 넘어가지 않습니다.</p>`;
  }

  /* ---------- actions ---------- */
  function say(t) { liveEl.textContent = ''; window.setTimeout(() => { liveEl.textContent = t; }, 30); }
  function go(r) {
    if (location.hash.slice(1) === r) { render(true); return; }
    location.hash = r;
  }
  function addLib(pid, cfg) {
    S.libSeq += 1;
    S.library.forEach((l) => { l.fresh = false; });
    S.library.unshift({ id: 'L' + S.libSeq, productId: pid, scene: cfg.scene, roster: uniq(cfg.roster || []), swaps: { ...(cfg.swaps || {}) }, exclude: cfg.exclude || [], fresh: true });
  }
  function applyConfig(target, cfg) {
    let roster = uniq(cfg && cfg.roster && cfg.roster.length ? cfg.roster : recommended());
    if (roster.length > 10) roster = roster.slice(0, 10);
    for (const x of recommended().concat(ALT)) { if (roster.length >= 10) break; if (!roster.includes(x) && !CH[x].closed) roster.push(x); }
    const swaps = {};
    Object.keys((cfg && cfg.swaps) || {}).forEach((key) => { if (roster.includes(key)) swaps[key] = cfg.swaps[key]; });
    S.drafts[target] = { scene: (cfg && cfg.scene) || 'fold', roster, swaps };
    S.a.productId = target; S.a.rights = false; S.a.showAll = false; S.a.tab = 'all';
    const closed = roster.filter((x) => CH[x].closed).length;
    S.flash = { route: 'a2', text: `지난번에 고른 채널과 첫 장면을 불러왔습니다. 사진과 자막은 ${prod(target).name} 것으로 바꿨고, 비용 동의는 새로 받습니다.${closed ? ' 마감된 채널만 다시 고르세요.' : ''}` };
  }

  const ACT = {
    reset() { S = initial(); save(); location.href = './' + (SHARE ? '?share=1' : ''); },
    close() { closeDlg(); },
    'open-why'() { openDlg('화면 설명', whyBody(route()), true); },
    'open-nav'() { openDlg('관리자 메뉴', `<nav class="adm__nav adm__nav--sheet" aria-label="관리자 메뉴">${navList(route())}</nav>`, true); },
    'open-bell'() {
      const c = counts(); const fc = firstPending('confirm'); const fr = firstPending('results');
      openDlg('알림', `<ul class="todo">
        <li><a href="#c3" data-act="nav-close"><span>도착한 초안</span><b>${c.unsorted}건</b><span class="go">확인함</span></a></li>
        <li>${fc ? `<a href="#a4" data-act="open-a4" data-id="${fc}"><span>첫 영상 확인</span><b>${c.confirm}건</b><span class="go">확인하기</span></a>` : `<div class="row"><span>첫 영상 확인</span><b>0건</b></div>`}</li>
        <li>${fr ? `<a href="#a5" data-act="open-a5" data-id="${fr}"><span>새 결과</span><b>${c.results}건</b><span class="go">보기</span></a>` : `<div class="row"><span>새 결과</span><b>0건</b></div>`}</li></ul>
        <p class="note">앱 안 알림 예시입니다. 기기 알림은 보내지 않습니다.</p>`);
    },
    'nav-close'() { closeDlg(); },
    'open-lib'() {
      openDlg('구성 모음', `${S.library.length ? `<div class="pick">${S.library.map((l) => `<button type="button" data-act="use-lib" data-id="${l.id}">${thumb(prod(l.productId).kind, l.scene === 'fold' ? 0 : 2)}<span><b>${esc(libLabel(l))}</b><br><span class="note">${Object.keys(l.swaps || {}).length ? `바꾼 채널 ${Object.keys(l.swaps).length}곳` : '바꾼 채널 없음'}</span></span><span class="tag tag--vx">쓰기</span></button>`).join('')}</div>` : '<p>저장한 구성이 없습니다.</p>'}<p class="note">누르면 이 구성으로 만들 상품을 고릅니다.</p>`);
    },
    'use-lib'(el) {
      const l = S.library.find((x) => x.id === el.dataset.id); if (!l) return;
      openDlg('이 구성으로 만들 상품', pickBody(null, 'lib-pick', l.id));
    },
    'lib-pick'(el) {
      const l = S.library.find((x) => x.id === el.dataset.x); if (!l) return;
      closeDlg(); applyConfig(el.dataset.id, l); save(); go('a2');
    },
    'apply-lib'(el) {
      const l = S.library.find((x) => x.id === el.dataset.id); if (!l) return;
      applyConfig(S.a.productId, l); save(); render();
      say('지난번에 고른 채널과 첫 장면을 불러왔습니다.');
    },
    preview(el) {
      const pid = el.dataset.id; S.a.productId = pid; S.a.rights = false; S.a.showAll = false; S.a.tab = 'all'; draftFor(pid); closeDlg(); save(); go('a2');
    },
    again(el) {
      const pid = el.dataset.id; const c = S.campaigns[pid];
      applyConfig(pid, c); save(); go('a2');
    },
    'open-a4'(el) { S.view.a4 = el.dataset.id; closeDlg(); save(); go('a4'); },
    'open-a5'(el) { S.view.a5 = el.dataset.id; closeDlg(); save(); go('a5'); },
    check(el) {
      const id = el.dataset.id; const L = S.list;
      L.checked = el.checked ? Array.from(new Set(L.checked.concat(id))) : L.checked.filter((x) => x !== id);
      save(); render();
    },
    'search-reset'() { S.list.q = ''; S.list.sale = 'all'; S.list.display = 'all'; S.list.sf = 'all'; S.list.applied = { q: '', sale: 'all', display: 'all', sf: 'all' }; save(); render(); say('검색 조건을 초기화했습니다.'); },
    'alert-selected'() { S.c.picked = S.list.checked.slice(); S.c.draft = null; save(); go('c2'); },
    'go-c2'(el) { S.c.picked = [el.dataset.id]; S.c.draft = null; save(); go('c2'); },
    scene(el) { const d = draftFor(S.a.productId); d.scene = el.value; save(); render(); say(`첫 장면을 ‘${KINDS[prod(S.a.productId).kind][el.value].label}’로 바꿨습니다.`); },
    tab(el) { S.a.tab = el.dataset.id; save(); render(); },
    'toggle-all'() { S.a.showAll = !S.a.showAll; save(); render(); },
    swap(el) {
      const from = el.dataset.id; const d = draftFor(S.a.productId);
      const cands = ALT.concat(BASE).filter((x, i, arr) => arr.indexOf(x) === i && !d.roster.includes(x));
      openDlg(`${CH[from].name} 대신 올릴 채널`, `<div class="cand">${cands.map((cid) => { const c = CH[cid]; return `<div class="cand__row${c.closed ? ' is-closed' : ''}"><div><div class="ch-name"><b>${esc(c.name)}</b><span class="tag tag--direct">메타버즈 직영</span><span class="tag tag--virtual">가상</span></div><p class="reason">${esc(c.topic)}. ${esc(c.reason)}</p>${c.closed ? '' : `<p class="avg">최근 5편 평균 조회수 ${num(c.avg)}회 · 가상</p>`}</div>${c.closed ? '<span class="tag tag--off">이번 일정 마감</span>' : `<button type="button" class="btn btn--sm btn--vx" data-act="swap-to" data-id="${cid}" data-x="${from}">이 채널로 바꾸기</button>`}</div>`; }).join('')}</div><p class="note">채널을 바꿔도 비용은 같습니다.</p>`);
    },
    'swap-to'(el) {
      const to = el.dataset.id; const from = el.dataset.x; const d = draftFor(S.a.productId);
      const i = d.roster.indexOf(from); if (i < 0 || d.roster.includes(to)) return;
      d.roster[i] = to;
      const origin = Object.prototype.hasOwnProperty.call(d.swaps, from) ? d.swaps[from] : from;
      delete d.swaps[from];
      if (origin !== to) d.swaps[to] = origin;
      save(); render();
      closeDlg(`[data-act="unswap"][data-id="${to}"]`);
      say(`바꿨습니다: ${CH[from].name} → ${CH[to].name}. 채널을 바꿔도 비용은 같습니다.`);
    },
    unswap(el) {
      const cur = el.dataset.id; const d = draftFor(S.a.productId); const origin = d.swaps[cur];
      const i = d.roster.indexOf(cur); if (i < 0 || !origin) return;
      if (d.roster.includes(origin)) {
        const text = '이미 고른 채널입니다. 다른 채널을 골라 주세요.';
        S.a.rowMsg = { id: cur, text }; save(); render(); say(text); return;
      }
      d.roster[i] = origin; delete d.swaps[cur]; save(); render();
      say(`되돌렸습니다: ${CH[origin].name}.`);
      const b = appEl.querySelector(`[data-act="swap"][data-id="${origin}"]`); if (b) b.focus();
    },
    'exclude-swapped'(el) { S.a.excludeSwapped = el.checked; save(); },
    'save-comp'() {
      const pid = S.a.productId; const d = draftFor(pid);
      const ex = S.a.excludeSwapped ? Object.values(d.swaps).filter((x) => !d.roster.includes(x)) : [];
      addLib(pid, { scene: d.scene, roster: d.roster, swaps: d.swaps, exclude: ex }); save(); render();
      say('구성을 저장했습니다. 첫 장면과 고른 채널을 함께 저장했습니다.');
    },
    'to-a3'() { const rc = rosterCheck(draftFor(S.a.productId).roster); if (!rc.ok) { say(rosterWarn(rc)); return; } save(); go('a3'); },
    rights(el) { S.a.rights = el.checked; save(); render(); const b = appEl.querySelector('[data-act="rights"]'); if (b) b.focus(); },
    pay(el) {
      if (!S.a.rights || el.disabled) return;
      const pid = S.a.productId; const d = draftFor(pid);
      if (!rosterCheck(d.roster).ok) return;
      el.disabled = true;
      S.orders[pid] = { scene: d.scene, roster: d.roster.slice(), swaps: { ...d.swaps }, exclude: S.a.excludeSwapped ? Object.values(d.swaps).filter((x) => !d.roster.includes(x)) : [], paid: true, approved: false, revision: null, revCount: 0, long: false };
      delete S.campaigns[pid];
      S.view.a4 = pid; S.a.rights = false;
      S.flash = { route: 'a4', text: '예시 결제를 마쳤습니다. 첫 영상이 도착했습니다.' };
      save(); go('a4');
    },
    skip() { const h = document.querySelector('#app [data-title]'); if (h) h.focus(); },
    'rev-open'(el) {
      const pid = el.dataset.id; const p = prod(pid); const o = S.orders[pid]; const other = o.scene === 'fold' ? 'open' : 'fold';
      openDlg('수정 요청', `<fieldset class="reasons"><legend class="note">무엇을 고칠까요?</legend>
        <label class="check"><input type="radio" name="rev" value="order" checked>${esc(KINDS[p.kind][other].order[0])}을 먼저 보여 주세요</label>
        <label class="check"><input type="radio" name="rev" value="long">첫 장면을 더 오래 보여 주세요</label></fieldset>
        <div class="actions"><button type="button" class="btn btn--vx" data-act="rev-send" data-id="${pid}">수정 요청 보내기</button><button type="button" class="btn" data-act="close">취소</button></div>`);
    },
    'rev-send'(el) {
      const pid = el.dataset.id; const o = S.orders[pid];
      const v = (dlg.querySelector('input[name="rev"]:checked') || {}).value || 'order';
      o.revision = { status: 'requested', kind: v };
      save(); render(); closeDlg(`[data-act="rev-ready"][data-id="${pid}"]`); say('수정을 요청했습니다. 고친 장면을 확인하기 전에는 게시하지 않습니다.');
    },
    'rev-ready'(el) {
      const pid = el.dataset.id; const o = S.orders[pid]; const p = prod(pid);
      if (o.revision.kind === 'order') { o.scene = o.scene === 'fold' ? 'open' : 'fold'; o.lastReason = `${KINDS[p.kind][o.scene].label} 순서`; }
      else { o.long = true; o.lastReason = '첫 장면 길게'; }
      o.revCount += 1; o.revision = null; save(); render(); say('수정본이 도착했습니다. 이제 승인할 수 있습니다.');
    },
    later() { S.flash = { route: 'a1', text: '첫 영상 확인을 나중으로 미뤘습니다. 상품 목록과 홈에 확인할 일로 남아 있습니다.' }; save(); go('a1'); },
    approve(el) {
      const pid = el.dataset.id; const o = S.orders[pid]; if (!o || (o.revision && o.revision.status === 'requested')) return;
      o.approved = true;
      S.campaigns[pid] = { scene: o.scene, roster: o.roster.slice(), swaps: { ...o.swaps }, exclude: (o.exclude || []).slice(), done: false, viewed: true };
      S.inbox.items = S.inbox.items.filter((x) => x.productId !== pid);
      S.view.a5 = pid;
      S.flash = { route: 'a5', text: '게시를 승인했습니다. 시작일부터 순차로 올라갑니다.' };
      save(); go('a5');
    },
    finish(el) { const c = S.campaigns[el.dataset.id]; c.done = true; c.viewed = true; save(); render(); say('게시 완료 후 14일 집계 예시입니다.'); },
    post(el) {
      const pid = el.dataset.p; const cid = el.dataset.id; const c = S.campaigns[pid]; const p = prod(pid); const k = KINDS[p.kind][c.scene];
      const r = c.done ? result(pid, cid) : null;
      openDlg(`${CH[cid].name} 게시물`, `<div class="scenes" style="grid-template-columns:minmax(0,160px)">${frame(p.kind, k.states[0], 1, k.order[0], { sub: k.line, badges: true })}</div>
        <div class="ch-name"><b>${esc(CH[cid].name)}</b><span class="tag tag--direct">메타버즈 직영</span><span class="tag tag--virtual">가상</span></div>
        ${r ? `<div class="stat-row"><div class="stat"><b class="num">${num(r[0])}</b><span>조회</span></div><div class="stat"><b class="num">${num(r[1])}</b><span>좋아요</span></div><div class="stat"><b class="num">${num(r[2])}</b><span>댓글</span></div></div><p class="note">예시 집계 · 실적 아님</p>` : '<p class="note--md">게시됨. 반응은 게시 완료 후 14일 동안 집계합니다.</p>'}
        <p class="note">예시 게시물입니다. 외부 사이트로 이동하지 않습니다.</p>`);
    },
    'copy-open'(el) { openDlg('어느 상품을 만들까요?', pickBody(el.dataset.id, 'copy-to', el.dataset.id)); },
    'copy-to'(el) {
      const from = el.dataset.x; const c = S.campaigns[from];
      closeDlg(); applyConfig(el.dataset.id, c); save(); go('a2');
    },
    files(el) {
      const p = prod(el.dataset.id);
      openDlg('영상 파일 받기', `<section class="panel"><div class="panel__head"><h3>파일 수령형 예시</h3><span class="tag tag--vx">받을 수 있음</span></div><div class="panel__body"><p class="note--md">게시하지 않고 파일로 받는 선택지입니다. 현재 Lite에서 가격은 같습니다.</p><button type="button" class="btn btn--line" data-act="files-list" data-id="${p.id}">파일 수령 예시 보기</button><div id="files-out"></div></div></section>
        <section class="panel"><div class="panel__head"><h3>이번 게시 영상</h3><span class="tag tag--off">제공 범위 확인 필요</span></div><div class="panel__body"><p class="note--md">게시한 영상의 파일 제공 범위는 확인이 필요합니다. 지금은 내려받지 않습니다.</p></div></section>`);
    },
    'files-list'(el) {
      const p = prod(el.dataset.id); const out = dlg.querySelector('#files-out');
      if (out) out.innerHTML = `<ul class="files">${[1, 2, 3].map((n) => `<li>${esc(p.name)} 숏폼 ${n}편, 세로 영상</li>`).join('')}</ul><p class="note">예시 목록입니다. 실제 파일은 없습니다.</p>`;
      el.disabled = true;
    },
    pdp(el) {
      const p = prod(el.dataset.id); const c = S.campaigns[p.id]; const k = KINDS[p.kind][c ? c.scene : 'fold'];
      openDlg('상세페이지에 붙이기 미리보기', `<div class="pdp">${thumb(p.kind)}<div><b>${esc(p.name)}</b><p class="note">가상 판매가 ${won(p.price)}</p><p class="note">상품 상세 설명</p></div>
        <div class="pdp__slot"><div>${frame(p.kind, k.states[0], 1, '숏폼 영상 자리')}</div><p class="note--md">상품 사진 아래에 숏폼이 들어갈 자리입니다.</p></div></div>
        <p class="note--md">사용 권리를 확인한 영상만 붙일 수 있습니다. 실제 상품 페이지는 바뀌지 않습니다.</p><p><span class="tag tag--vx">제휴 시 추가</span></p>`);
    },
    'save-from-a5'(el) {
      const pid = el.dataset.id; const c = S.campaigns[pid];
      addLib(pid, { scene: c.scene, roster: c.roster, swaps: c.swaps, exclude: (c.exclude || []).slice() }); save(); render(); say('내 구성에 저장했습니다. 첫 장면과 고른 채널을 함께 저장했습니다.');
    },
    'b-dir'(el) { S.b.direction = el.value; save(); render(); },
    'b-make'() { S.b.makeVideo = !S.b.makeVideo; if (!S.b.makeVideo && S.b.chosen === 'direct') S.b.chosen = null; save(); render(); const b = appEl.querySelector('[data-act="b-make"]'); if (b) b.focus(); },
    'b-recruit'() { S.bEx = null; S.b.chosen = null; S.b.selected = false; S.b.paid = false; S.b.revision = null; S.b.published = false; save(); go('b2'); },
    'b-choose'(el) { S.b.chosen = el.dataset.id; S.b.selected = false; S.b.paid = false; S.b.revision = null; S.b.published = false; save(); go('b3'); },
    'b-select'(el) { if (el && el.dataset.id) S.b.chosen = el.dataset.id; S.b.selected = true; save(); render(); say('선정을 확정했습니다. 결제 대기 상태입니다.'); const b = appEl.querySelector('[data-act="b-pay"]'); if (b) b.focus(); },
    'b-pay'() { if (!S.b.selected) return; S.b.paid = true; save(); go('b4'); },
    'b-rev-open'() {
      openDlg('수정 요청', `<fieldset class="reasons"><legend class="note">무엇을 고칠까요?</legend><label class="check"><input type="radio" name="brev" value="long" checked>첫 장면을 더 오래 보여 주세요</label><label class="check"><input type="radio" name="brev" value="guide">제작가이드 문구를 자막에 넣어 주세요</label></fieldset>
        <div class="actions"><button type="button" class="btn btn--native" data-act="b-rev-send">수정 요청 보내기</button><button type="button" class="btn" data-act="close">취소</button></div>`);
    },
    'b-rev-send'() { const v = (dlg.querySelector('input[name="brev"]:checked') || {}).value || 'long'; bTarget().revision = { status: 'requested', kind: v }; save(); render(); closeDlg('[data-act="b-rev-ready"]'); say('수정을 요청했습니다.'); },
    'b-rev-ready'() { const tg = bTarget(); tg.revision = { status: 'ready', kind: (tg.revision && tg.revision.kind) || 'long' }; save(); render(); say('수정본이 도착했습니다.'); },
    'b-publish'() { const tg = bTarget(); if (tg.revision && tg.revision.status === 'requested') return; tg.published = true; save(); render(); say('게시했습니다. 결과는 예시 집계입니다.'); },
    'b-again'() {
      const invite = S.b.inviteNext === false ? null : (S.b.paid ? S.b : bExample()).chosen;
      const keep = { direction: S.b.direction, makeVideo: S.b.makeVideo, inviteNext: S.b.inviteNext !== false };
      S.b = { ...keep, chosen: null, selected: false, paid: false, revision: null, published: false, invite }; S.bEx = null;
      S.flash = { route: 'b1', text: `지난 가이드의 소개 방향을 불러왔습니다.${invite ? ` ‘${B_PROPS[invite].name}’도 다시 부릅니다.` : ''} 상품, 제작비, 영상 권리는 새로 정합니다.` };
      save(); go('b1');
    },
    'b-invite'(el) { S.b.inviteNext = el.checked; save(); },
    'alert-toggle'(el) { const D = S.c.draft; const pid = el.dataset.id; const k = el.dataset.k; D[pid][k] = !D[pid][k]; save(); render(); const b = appEl.querySelector(`[data-act="alert-toggle"][data-id="${pid}"][data-k="${k}"]`); if (b) b.focus(); },
    'alert-save'() {
      const D = S.c.draft; Object.keys(D).forEach((pid) => { S.products[pid].alert = { ...D[pid] }; });
      S.c.saved = true; S.c.picked = []; S.flash = { route: 'c2', text: '알림 조건을 저장했습니다. 상품 목록과 홈에 반영했습니다.' }; save(); render();
    },
    'next-week'() {
      const D = S.c.draft; Object.keys(D).forEach((pid) => { S.products[pid].alert = { ...D[pid] }; });
      const items = [];
      PRODUCTS.forEach((p) => { const al = S.products[p.id].alert; if (al.restock) items.push({ productId: p.id, why: 'restock', decision: null }); else if (al.event) items.push({ productId: p.id, why: 'event', decision: null }); });
      items.forEach((it) => { if (!S.drafts[it.productId]) draftFor(it.productId); });
      S.inbox = { week: 'next', done: false, items };
      S.c.picked = [];
      S.flash = { route: 'c3', text: `저장한 조건으로 다음 주 예시를 만들었습니다. 초안 ${items.length}건이 도착했습니다.` };
      save(); go('c3');
    },
    decide(el) { const it = S.inbox.items[Number(el.dataset.id)]; if (!it || S.inbox.done) return; it.decision = el.value; save(); render(); const r = appEl.querySelector(`input[data-act="decide"][data-id="${el.dataset.id}"][value="${el.value}"]`); if (r) r.focus(); },
    'inbox-done'() {
      if (!S.inbox.items.every((x) => x.decision)) return;
      S.inbox.done = true;
      S.inbox.items = S.inbox.items.filter((x) => x.decision !== 'skip').concat(S.inbox.items.filter((x) => x.decision === 'skip'));
      save(); render(); const cc = counts(); say(`정리를 마쳤습니다. 준비 ${cc.ready}건, 나중 ${cc.later}건입니다.`);
      const t = appEl.querySelector('[data-title]'); if (t) t.focus();
    },
    'add-open'() {
      const d = draftFor(S.a.productId); const ex = excluded();
      const avail = ALT.concat(BASE).filter((x, i, a) => a.indexOf(x) === i && !d.roster.includes(x));
      const exList = avail.filter((x) => ex.has(x)); const list = exList.length ? exList : avail;
      openDlg('채널 한 곳 추가', `<p class="note--md">제외한 채널 중 다시 쓸 곳을 골라 주세요.</p><div class="cand">${list.map((cid) => { const c = CH[cid]; return `<div class="cand__row${c.closed ? ' is-closed' : ''}"><div><div class="ch-name"><b>${esc(c.name)}</b><span class="tag tag--direct">메타버즈 직영</span><span class="tag tag--virtual">가상</span>${ex.has(cid) ? '<span class="tag">제외한 채널</span>' : ''}</div><p class="reason">${esc(c.topic)}. ${esc(c.reason)}</p>${c.closed ? '' : `<p class="avg">최근 5편 평균 조회수 ${num(c.avg)}회 · 가상</p>`}</div>${c.closed ? '<span class="tag tag--off">이번 일정 마감</span>' : `<button type="button" class="btn btn--sm btn--vx" data-act="add-to" data-id="${cid}">이 채널 다시 넣기</button>`}</div>`; }).join('')}</div><p class="note">채널을 바꿔도 비용은 같습니다.</p>`);
    },
    'add-to'(el) {
      const id = el.dataset.id; const d = draftFor(S.a.productId);
      if (d.roster.length >= 10 || d.roster.includes(id) || CH[id].closed) return;
      d.roster.push(id); d.added = (d.added || []).concat(id);
      save(); render(); closeDlg(`[data-act="remove-added"][data-id="${id}"]`);
      say(`다시 넣었습니다: ${CH[id].name}.`);
    },
    'remove-added'(el) {
      const id = el.dataset.id; const d = draftFor(S.a.productId);
      d.roster = d.roster.filter((x) => x !== id); d.added = (d.added || []).filter((x) => x !== id);
      save(); render(); say(`뺐습니다: ${CH[id].name}.`);
      const b = appEl.querySelector('[data-act="add-open"]'); if (b) b.focus();
    },
    'prep-now'(el) {
      const it = S.inbox.items[Number(el.dataset.id)]; if (!it || it.decision !== 'later') return;
      it.decision = 'now'; save(); render();
      say(`지금 준비로 옮겼습니다: ${prod(it.productId).name}.`);
      const b = appEl.querySelector(`[data-act="open-ready"][data-id="${it.productId}"]`); if (b) b.focus();
    },
    'a5-all'() { S.view.a5All = !S.view.a5All; save(); render(); },
    'toggle-search'() { S.list.open = !S.list.open; save(); render(); },
    'open-ready'(el) { const pid = el.dataset.id; S.a.productId = pid; S.a.rights = false; S.a.tab = 'all'; S.a.showAll = false; draftFor(pid); S.flash = { route: 'a2', text: `${prod(pid).name}의 준비한 구성을 열었습니다. 비용과 승인은 새로 확인합니다.` }; save(); go('a2'); },
  };

  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]');
    if (!el) return;
    const fn = ACT[el.dataset.act];
    if (!fn) return;
    if (el.matches('input[type="radio"], input[type="checkbox"]')) return;
    if (el.tagName === 'A') {
      const href = el.getAttribute('href') || '';
      if (href.startsWith('#')) { e.preventDefault(); fn(el); if (el.dataset.act === 'nav-close') { closeDlg(); go(href.slice(1)); } return; }
    }
    if (el.disabled) return;
    fn(el, e);
  });
  document.addEventListener('change', (e) => {
    const el = e.target.closest('input[data-act]');
    if (!el) return;
    const fn = ACT[el.dataset.act];
    if (fn) fn(el, e);
  });
  document.addEventListener('submit', (e) => {
    const f = e.target.closest('[data-form="search"]');
    if (!f) return;
    e.preventDefault();
    const fd = new FormData(f);
    const v = { q: String(fd.get('q') || '').trim(), sale: fd.get('sale'), display: fd.get('display'), sf: fd.get('sf') };
    Object.assign(S.list, v); S.list.applied = { ...v };
    save(); render();
    const sb = appEl.querySelector('[data-form="search"] button[type="submit"]'); if (sb) sb.focus();
    const n = PRODUCTS.filter((p) => matchList(p, S.list.applied)).length;
    say(`검색 결과 ${n}건입니다.`);
  });
  appEl.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (a && !a.dataset.act && dlg.open) closeDlg();
  });
  dlg.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (a && !a.dataset.act) closeDlg();
  });

  /* ---------- render ---------- */
  function render(focusTitle) {
    const r = route();
    demoEl.innerHTML = demoStrip(r);
    const active = document.activeElement;
    const key = active && active.getAttribute ? [active.getAttribute('data-act'), active.getAttribute('data-id'), active.getAttribute('data-k'), active.value] : null;
    appEl.innerHTML = VIEWS[r]();
    document.title = `${titleOf(r)} | 뷰엑스 카페24 연동 화면 예시`;
    if (focusTitle) {
      window.scrollTo(0, 0);
      const t = appEl.querySelector('[data-title]');
      if (t) t.focus({ preventScroll: true });
    } else if (key && key[0] && !appEl.contains(active)) {
      let sel = `[data-act="${key[0]}"]`;
      if (key[1]) sel += `[data-id="${key[1]}"]`;
      if (key[2]) sel += `[data-k="${key[2]}"]`;
      if (active.tagName === 'INPUT' && active.type === 'radio' && key[3]) sel += `[value="${key[3]}"]`;
      const same = appEl.querySelector(sel);
      if (same) same.focus({ preventScroll: true });
    }
  }
  window.addEventListener('hashchange', () => { closeDlg(); render(true); });
  render(false);
})();
