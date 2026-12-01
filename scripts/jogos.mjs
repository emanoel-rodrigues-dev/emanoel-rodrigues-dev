// Jogos: Rock de contribuições, Invasores e Flappy, com reação a cada acerto, clímax no recorde e loop sem buraco.
// Uso: node scripts/jogos.mjs [rock|invasores|flappy] (lê scripts/cal.json, grava em assets/)
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const b64 = (f) => readFileSync(join(here, 'fontes', f)).toString('base64');
const FONTS = `@font-face{font-family:G;src:url(data:font/woff2;base64,${b64('geist.woff2')}) format('woff2');font-weight:100 900}@font-face{font-family:GM;src:url(data:font/woff2;base64,${b64('geistmono.woff2')}) format('woff2');font-weight:100 900}`;
const C = { wall: '#3d6fb3', bg: '#101216', edge: '#23272f', ink: '#ecebe4', muted: '#a2a6af', dim: '#878d97', y: '#ffd43b', t: '#5fd8c4', r: '#ff8a86', b: '#58a6ff' };
const BASE = `.rm-show{display:none}.tt{font-family:G,-apple-system,'Segoe UI',sans-serif;font-size:16px;font-weight:700;letter-spacing:-.01em;fill:${C.ink}}text{font-family:G,-apple-system,'Segoe UI',Helvetica,Arial,sans-serif}.m{font-family:GM,ui-monospace,Menlo,Consolas,monospace}.lb{font-family:GM,ui-monospace,Menlo,monospace;font-size:11px;letter-spacing:.12em;fill:${C.dim}}`;
const frame = (W, H, label, body, css) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}"><title>${label}</title><style>${FONTS}${BASE}${css}@media (prefers-reduced-motion:reduce){*{animation:none!important}.rm-hide{display:none}.rm-show{display:inline}}</style><defs><clipPath id="r"><rect width="${W}" height="${H}" rx="16"/></clipPath></defs><g clip-path="url(#r)"><rect width="${W}" height="${H}" fill="${C.bg}"/>${body}</g><rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="15.5" fill="none" stroke="${C.edge}"/></svg>`;
const head = (W, title, sub) => `<text class="tt" x="28" y="39">${title}</text><text class="m sb" x="${W - 28}" y="38" text-anchor="end" style="font-size:11px" fill="${C.dim}">${sub}</text>`;

const CAL = JSON.parse(readFileSync(join(here, 'cal.json'), 'utf8'));
const DAYS = CAL.flat();
const TOP = DAYS.reduce((a, d) => (d[1] > a[1] ? d : a));
const WEEKS = CAL.map((w) => w.reduce((t, d) => t + d[1], 0));
const MOV = (extra = '') => `@media (max-width:720px){.sb{display:none}.tt{font-size:26px}.lb{font-size:26px;letter-spacing:.03em}.pts{transform:scale(1.5)}.fz{transform:scale(2)}.rv{font-size:26px!important}text.fx{font-size:26px!important}${extra}}`;
const placar = (x, y, s) => `<g class="pts" style="transform-origin:${x}px ${y}px">${s}</g>`;
const fz = (x, y, s) => `<g class="fz" style="transform-origin:${x}px ${y}px">${s}</g>`;
const lv = (v) => (v === 0 ? null : v < 4 ? '#1f6f62' : v < 9 ? '#23b39e' : v < 18 ? '#5fd8c4' : '#b6f5ea');
const dm = (d) => `${+d.slice(8)}/${d.slice(5, 7)}`;
const fmt = (n) => n.toLocaleString('pt-BR');
const f2 = (n) => +n.toFixed(2);

// Linha do tempo de um loop de T segundos. Tudo é posto em tempo absoluto (0..T) e o loop recomeça sem pausa.
function anim(T) {
  const kf = []; let n = 0;
  const pct = (t) => Math.max(0, Math.min(100, (t / T) * 100)).toFixed(3);
  // delay negativo que faz o tempo local 0 de uma animação de duração D cair no instante t
  const at = (t, D = T) => { const m = ((t % D) + D) % D; return m ? f2(m - D) : 0; };
  return {
    T, pct, at,
    add(body) { const id = 'k' + n++; kf.push(`@keyframes ${id}{${body}}`); return id; },
    // keyframes por eventos [t, valor] com degrau (valor vale do instante t até o próximo evento)
    steps(events, v0, fn) {
      const m = new Map(); m.set('0.000', v0);
      events.forEach(([t, v]) => m.set(pct(t), v));
      return [...m].map(([p, v]) => `${p}%{${fn(v)}}`).join('') + `100%{${fn(events.length ? events.at(-1)[1] : v0)}}`;
    },
    css: (extra = '') => `.a{animation-duration:${T}s;animation-iteration-count:infinite;animation-fill-mode:both;animation-timing-function:linear}${kf.join('')}${extra}`,
  };
}
// placar de fitas 0-9 (estilo odômetro). blank: zero à esquerda some.
function odometer(A, events, final, digits, x, y, { size = 19, color = C.ink, blank = false, v0 = 0 } = {}) {
  const dh = Math.round(size * 1.16), cw = Math.round(size * 0.68); let out = '';
  for (let k = 0; k < digits; k++) {
    const pow = 10 ** (digits - 1 - k);
    const pos = (v) => -(Math.floor(v / pow) % 10) * dh;
    const id = A.add(A.steps(events, v0, (v) => `transform:translateY(${pos(v)}px)`));
    const lead = blank && k < digits - 1;
    out += `<g class="a" style="animation-name:${id};animation-timing-function:steps(1);transform:translateY(${pos(final)}px)">${Array.from({ length: 10 }, (_, d) => `<text class="m" x="${k * cw}" y="${d * dh + size * 0.9}" style="font-size:${size}px;font-weight:600" fill="${color}">${lead && d === 0 ? '' : d}</text>`).join('')}</g>`;
  }
  return `<svg x="${x}" y="${y}" width="${digits * cw + 4}" height="${dh}" overflow="hidden">${out}</svg>`;
}
// janela de tempo: visível de t1 a t2 (aceita janela que passa da virada do loop)
const janela = (A, t1, t2) => {
  const T = A.T, a = ((t1 % T) + T) % T, b = a + (t2 - t1);
  if (b <= T) return A.add(`0%,${A.pct(a)}%{opacity:0}${A.pct(a + 0.001)}%,${A.pct(b)}%{opacity:1}${A.pct(b + 0.001)}%,100%{opacity:0}`);
  return A.add(`0%,${A.pct(b - T)}%{opacity:1}${A.pct(b - T + 0.001)}%,${A.pct(a)}%{opacity:0}${A.pct(a + 0.001)}%,100%{opacity:1}`);
};
// tremida da tela no instante t
const tremida = (A, t, f = 1) => A.add(`0%,${A.pct(t)}%{transform:translate(0,0)}${[[4, -3], [-4, 2], [3, 3], [-2, -2], [1, 1]].map(([x, y], i) => `${A.pct(t + 0.06 * (i + 1))}%{transform:translate(${x * f}px,${y * f}px)}`).join('')}${A.pct(t + 0.36)}%,100%{transform:translate(0,0)}`);
// faixa "RECORDE" que aparece no clímax
// visibilidade do aviso de recorde: ~3 s na tela; se passar do fim do loop, continua no começo da volta seguinte
const avisoKf = (A, t, fica = 3.2) => {
  const T = A.T, a = ((t % T) + T) % T;
  const est = (u) => (u < 0.12 ? [u / 0.12, 0.6 + (1.08 - 0.6) * (u / 0.12)] : u < 0.22 ? [1, 1.08 - 0.08 * ((u - 0.12) / 0.1)] : u < fica ? [1, 1] : u < fica + 0.3 ? [1 - (u - fica) / 0.3, 1] : [0, 1]);
  const pts = [0, 0.12, 0.22, fica, fica + 0.3].map((u) => [(a + u) % T, u]);
  pts.push([(a - 0.001 + T) % T, T - 0.001]);
  const at = (tt) => est((((tt - a) % T) + T) % T);
  const kf = [[0, ...at(0)], ...pts.map(([tt, u]) => [tt, ...est(u)]), [T, ...at(T - 0.0001)]].sort((p, q) => p[0] - q[0]);
  return A.add(kf.map(([tt, o, sc]) => `${A.pct(tt)}%{opacity:${o.toFixed(2)};transform:scale(${sc.toFixed(3)})}`).join(''));
};
// faixa de uma linha (centralizada em x)
const faixaCorpo = (x, y, txt) => { const w = txt.length * 8.6 + 34; return `<rect x="${x - w / 2}" y="${y - 17}" width="${w}" height="30" rx="15" fill="#1d1a0c" stroke="${C.y}" stroke-width="1.5"/><text class="m" x="${x}" y="${y + 3}" text-anchor="middle" style="font-size:13px;font-weight:700;letter-spacing:.06em" fill="${C.y}">${txt}</text>`; };
const faixa = (A, t, x, y, txt, fica) => `<g class="a rm-hide" style="animation-name:${avisoKf(A, t, fica)};transform-box:fill-box;transform-origin:center" opacity="0">${faixaCorpo(x, y, txt)}</g>`;
// com movimento reduzido o quadro parado mostra a faixa fixa (como a placa do Rock)
const faixaParada = (x, y, txt) => `<g class="rm-show">${faixaCorpo(x, y, txt)}</g>`;
// placa de três linhas para uma coluna lateral (não cobre o jogo)
const placaCorpo = (x, y, w, l1, l2, l3) => `<rect x="${x}" y="${y}" width="${w}" height="80" rx="12" fill="#1d1a0c" stroke="${C.y}" stroke-width="1.5"/><text class="m" x="${x + 14}" y="${y + 22}" style="font-size:11px;font-weight:700;letter-spacing:.12em" fill="${C.y}">${l1}</text><text x="${x + 14}" y="${y + 49}" style="font-size:22px;font-weight:800;letter-spacing:-.02em" fill="${C.y}">${l2}</text><text class="m" x="${x + 14}" y="${y + 68}" style="font-size:11.5px" fill="${C.ink}">${l3}</text>`;
const placa = (A, t, x, y, w, l1, l2, l3) => `<g class="a rm-hide" style="animation-name:${avisoKf(A, t)};transform-box:fill-box;transform-origin:center" opacity="0">${placaCorpo(x, y, w, l1, l2, l3)}</g><g class="rm-show">${placaCorpo(x, y, w, l1, l2, l3)}</g>`;
// CSS compartilhado de efeitos que usam delay negativo (um keyframe para todos)
const fxCss = (D) => `.fx{animation-duration:${D}s;animation-iteration-count:infinite;animation-fill-mode:both;animation-timing-function:ease-out;transform-box:fill-box;transform-origin:center}
@keyframes fl{0%{opacity:.75;transform:scale(1)}${((0.22 / D) * 100).toFixed(3)}%,100%{opacity:0;transform:scale(1.3)}}
@keyframes bu{0%{opacity:.95;transform:scale(.7)}${((0.4 / D) * 100).toFixed(3)}%,100%{opacity:0;transform:scale(2.7)}}
@keyframes pp{0%{opacity:0;transform:translateY(6px)}${((0.08 / D) * 100).toFixed(3)}%{opacity:1}${((0.75 / D) * 100).toFixed(3)}%{opacity:1}${((1 / D) * 100).toFixed(3)}%,100%{opacity:0;transform:translateY(-26px)}}
@keyframes ex{0%{opacity:1;transform:scale(.4) rotate(0)}${((0.32 / D) * 100).toFixed(3)}%,100%{opacity:0;transform:scale(1.6) rotate(45deg)}}`;
const popup = (A, t, x, y, txt, col, size = 14) => `<text class="fx m rm-hide" style="animation-name:pp;animation-delay:${A.at(t)}s" opacity="0" x="${x}" y="${y}" text-anchor="middle" font-size="${size}" font-weight="700" fill="${col}" stroke="${C.bg}" stroke-width="3" paint-order="stroke">${txt}</text>`;

// ───────── Rock de contribuições ─────────
function guitar() {
  const W = 840, H = 400, beat = 0.17, F = 1.45, N = CAL.length, T = f2(N * beat);
  const A = anim(T);
  const cx = 420, lw = 64, yHit = 296, yFar = 62, k0 = 0.24;
  const vy = (yFar - yHit * k0) / (1 - k0);
  const K = (s) => 1 / (1 + (1 / k0 - 1) * (1 - s));
  const Y = (k) => vy + (yHit - vy) * k;
  const X = (pos, k) => cx + pos * lw * k; // pos: -3.5..3.5 (bordas) ou d-3 (centro da pista)
  const kB = (yHit + 22 - vy) / (yHit - vy);
  const DIAS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];

  // pista em perspectiva
  const P = (pos, k) => `${X(pos, k).toFixed(1)},${Y(k).toFixed(1)}`;
  let hw = `<polygon points="${P(-3.5, k0)} ${P(3.5, k0)} ${P(3.5, kB)} ${P(-3.5, kB)}" fill="#12161c"/>`;
  for (let d = 0; d < 7; d += 2) hw += `<polygon points="${P(d - 3.5, k0)} ${P(d - 2.5, k0)} ${P(d - 2.5, kB)} ${P(d - 3.5, kB)}" fill="#151a21"/>`;
  for (let d = 1; d < 7; d++) hw += `<line x1="${X(d - 3.5, k0)}" y1="${Y(k0)}" x2="${X(d - 3.5, kB)}" y2="${Y(kB)}" stroke="#1c2129"/>`;
  // trastes que descem no ritmo das semanas
  const nFret = Math.ceil((F * 1.1) / beat) + 1, D = f2(nFret * beat);
  const sk = (s) => { const k = K(s); return `transform:translate(${cx}px,${Y(k).toFixed(2)}px) scale(${k.toFixed(4)},1)`; };
  let fretKf = ''; for (let i = 0; i <= 12; i++) { const s = (i / 12) * (1 + (kB - 1) * 0.9); fretKf += `${((s * F / D) * 100).toFixed(3)}%{${sk(s)};opacity:${i === 12 ? 0 : 1}}`; }
  let frets = '';
  for (let j = 0; j < nFret; j++) frets += `<line class="fr rm-hide" style="animation-delay:${A.at(j * beat - F, D)}s" x1="${-3.5 * lw}" x2="${3.5 * lw}" y1="0" y2="0" stroke="#232a33" opacity="0"/>`;
  const rails = `<line x1="${X(-3.5, k0)}" y1="${Y(k0)}" x2="${X(-3.5, kB)}" y2="${Y(kB)}"/><line x1="${X(3.5, k0)}" y1="${Y(k0)}" x2="${X(3.5, kB)}" y2="${Y(kB)}"/>`;
  let rings = '', labels = '';
  for (let d = 0; d < 7; d++) {
    rings += `<circle cx="${X(d - 3, 1)}" cy="${yHit}" r="18" fill="#0e1115" stroke="#323a45" stroke-width="2"/>`;
    labels += `<text class="m dl" x="${X(d - 3, 1)}" y="${yHit + 44}" text-anchor="middle" style="font-size:11px" fill="${C.dim}">${DIAS[d]}</text>`;
  }

  // notas: um keyframe por pista, cada nota entra com delay negativo
  let laneKf = '';
  for (let d = 0; d < 7; d++) {
    let b = '';
    for (let i = 0; i <= 10; i++) { const s = i / 10, k = K(s); b += `${A.pct(s * F)}%{transform:translate(${X(d - 3, k).toFixed(1)}px,${Y(k).toFixed(1)}px) scale(${k.toFixed(3)});opacity:${i === 0 ? 0 : 1}}`; }
    b += `${A.pct(F + 0.06)}%,100%{transform:translate(${X(d - 3, 1.04).toFixed(1)}px,${(yHit + 6).toFixed(1)}px) scale(1.25);opacity:0}`;
    laneKf += `@keyframes n${d}{${b}}`;
  }
  // depois da linha de acerto a perspectiva explodiria: segue reto com a inclinação que tinha em s = 1
  const KL = (s) => (s <= 1 ? K(s) : 1 + (s - 1) * (1 / k0 - 1));
  const pista = (d, sMax, some) => { let b = ''; for (let i = 0; i <= 11; i++) { const s = (i / 11) * sMax, k = KL(s); const op = i === 0 ? 0 : s > some ? Math.max(0, 1 - (s - some) / (sMax - some)) : 1; b += `${A.pct(s * F)}%{transform:translate(${X(d - 3, k).toFixed(1)}px,${Y(k).toFixed(1)}px) scale(${Math.min(k, 1.15).toFixed(3)});opacity:${op.toFixed(2)}}`; } return b + `${A.pct(sMax * F + 0.02)}%,100%{opacity:0}`; };
  for (let d = 0; d < 7; d++) laneKf += `@keyframes m${d}{${pista(d, 1.035, 1.0)}}`;
  const hitT = (w, d) => w * beat + d * 0.018;
  const recT = (() => { let r = 0; CAL.forEach((w, wi) => w.forEach((day) => { if (day[0] === TOP[0]) r = hitT(wi, day[2]); })); return r; })();
  let notes = '', fx = '', pops = '', tails = '', misses = '';
  const press = [[], [], [], [], [], [], []];
  const scoreEv = [], comboEv = [], maiorEv = [], lastPop = []; let acc = 0, streak = 0, best = 0, mostrada = 0;
  const fimSeq = (t) => { if (streak >= 5 && streak > mostrada) { mostrada = streak; maiorEv.push([t, streak]); } };
  const ev = [];
  CAL.forEach((w, wi) => w.forEach((day) => ev.push({ t: hitT(wi, day[2]), day })));
  ev.sort((p, q) => p.t - q.t);
  ev.forEach(({ t, day }) => {
    const [date, c, d] = day;
    if (!c) { fimSeq(t); streak = 0; comboEv.push([t, 0]); return; }
    streak++; best = Math.max(best, streak); comboEv.push([t, streak]);
    acc += c; scoreEv.push([t, acc]);
    const rec = date === TOP[0], col = rec ? C.y : lv(c), r = rec ? 15 : 7 + Math.min(8, Math.sqrt(c) * 1.4);
    notes += `<g class="nt" style="animation-name:n${d};animation-delay:${A.at(t - F)}s" opacity="0"><circle r="${r.toFixed(1)}" fill="${col}"/><circle cy="${(-r * 0.25).toFixed(1)}" r="${(r * 0.45).toFixed(1)}" fill="#fff" opacity=".2"/></g>`;
    const hx = X(d - 3, 1);
    const y0 = yHit - 2;
    fx += `<path class="fx rm-hide fm" style="animation-name:fm;animation-delay:${A.at(t)}s" opacity="0" d="M${hx} ${y0}c-12-3-13-18 0-31c13 13 12 28 0 31z" fill="${rec ? C.y : '#b6f5ea'}"/>`;
    press[d].push([t, col]);
    if (c >= 18) {
      const tau = beat * (0.45 + 0.3 * Math.min(1, (c - 18) / 30)), L = (tau * (yHit - vy) * (1 / k0 - 1)) / F, w2 = Math.max(4, r * 0.62);
      // linha da pista do ponto de fuga até abaixo da linha de acerto; o traço visível vai de K(s - tau) a K(s),
      // perspectiva exata em cada passo (o fim do rastro encurta mais rápido que a frente, como deve)
      const ex = X(d - 3, 1.2), ey = Y(1.2), D1 = Math.hypot(ex - cx, ey - vy) / 1.2;
      let kf = '';
      for (let i = 0; i <= 14; i++) {
        const sv = (i / 14) * 1.12, kh = KL(sv), kt = sv - tau / F > 0 ? KL(sv - tau / F) : 0;
        kf += `${A.pct(sv * F)}%{stroke-dasharray:${f2((kh - kt) * D1)}px 9999px;stroke-dashoffset:${f2(-kt * D1)}px;stroke-width:${f2(w2 * Math.min(kh, 1.15))}px;opacity:${i === 0 ? 0 : 1}}`;
      }
      tails += `<line class="nt" style="animation-name:${A.add(kf + `${A.pct(1.12 * F + 0.02)}%,100%{opacity:0}`)};animation-delay:${A.at(t - F)}s" opacity="0" x1="${cx}" y1="${f2(vy)}" x2="${f2(ex)}" y2="${f2(ey)}" stroke="${col}" stroke-opacity=".6" stroke-linecap="round" stroke-dasharray="0 9999"/>`;
      fx += `<circle class="fx rm-hide" style="animation-name:su;animation-delay:${A.at(t)}s" opacity="0" cx="${hx}" cy="${yHit}" r="21" fill="none" stroke="${col}" stroke-width="3"/>`;
    }
    fx += `<circle class="fx rm-hide" style="animation-name:${rec ? 'bu' : 'bg'};animation-delay:${A.at(t)}s" opacity="0" cx="${hx}" cy="${yHit}" r="${rec ? 19 : 18}" fill="none" stroke="${rec ? C.y : '#b6f5ea'}" stroke-width="${rec ? 4 : 2}"/>`;
    if (rec) fx += `<circle class="fx rm-hide" style="animation-name:bu;animation-delay:${A.at(t + 0.12)}s" opacity="0" cx="${hx}" cy="${yHit}" r="26" fill="none" stroke="${C.y}" stroke-width="3"/>`;
    // "+N" só nos dias grandes, um por pista de cada vez, e nada em volta do recorde para o +59 ficar sozinho
    if (rec || (c >= 12 && t - (lastPop[d] ?? -9) > 0.9 && Math.abs(t - recT) > 0.9 && t < A.T - 1.05)) { /* "+N" que passaria da virada apareceria com o placar zerado */ pops += popup(A, t, hx, yHit - 30, `+${c}`, col, rec ? 22 : 14); lastPop[d] = t; }
  });
  fimSeq(T - 0.4);
  rings = '';
  for (let d = 0; d < 7; d++) {
    const base = 'transform:scale(1);stroke:#323a45';
    let b = `0%{${base}}`;
    press[d].forEach(([t, col]) => { b += `${A.pct(Math.max(0, t - 0.01))}%{${base}}${A.pct(t)}%{transform:scale(.84);stroke:${col}}${A.pct(t + 0.11)}%{${base}}`; });
    rings += `<circle class="a rg" style="animation-name:${A.add(b + `100%{${base}}`)}" cx="${X(d - 3, 1)}" cy="${yHit}" r="18" fill="#0e1115" stroke="#323a45" stroke-width="2"/>`;
  }
  // multiplicador do gênero: sobe a cada 3 dias seguidos, até ×4; não soma nada aos pontos
  const weekEv = []; let wk = 0, bestW = 0;
  CAL.forEach((w, wi) => {
    const ativos = w.filter((day) => day[1]);
    if (ativos.length) { wk++; bestW = Math.max(bestW, wk); weekEv.push([hitT(wi, ativos[0][2]), wk]); return; }
    if (wk) weekEv.push([hitT(wi, 3), 0]);
    wk = 0;
    w.forEach((day) => {
      const d = day[2], t = hitT(wi, d);
      misses += `<g class="nt" style="animation-name:m${d};animation-delay:${A.at(t - F)}s" opacity="0"><circle r="8" fill="${C.bg}" stroke="#59606b" stroke-width="2" stroke-dasharray="3 3"/></g>`;
      fx += `<circle class="fx rm-hide" style="animation-name:bu;animation-delay:${A.at(t)}s" opacity="0" cx="${X(d - 3, 1)}" cy="${yHit}" r="11" fill="none" stroke="${C.r}" stroke-width="2"/>`;
    });
  });
  const mult = (v) => (v >= 9 ? 4 : v >= 6 ? 3 : v >= 3 ? 2 : 1);
  const naHora = (evs, t, v0) => evs.reduce((v, [te, x]) => (te <= t ? x : v), v0);
  const seqRec = naHora(weekEv, recT, 0);
  const MCOR = ['', C.dim, C.t, '#b6f5ea', C.y];
  let multi = '';
  for (let m = 1; m <= 4; m++) {
    const id = A.add(A.steps(weekEv, 0, (v) => `opacity:${mult(v) === m ? 1 : 0}`));
    multi += `<g class="a" style="animation-name:${id};animation-timing-function:steps(1)" opacity="${mult(seqRec) === m ? 1 : 0}"><circle cx="62" cy="181" r="21" fill="${m === 4 ? '#1d1a0c' : '#0e1115'}" stroke="${MCOR[m]}" stroke-width="${m === 1 ? 1.5 : 2.5}"/><text class="m" x="62" y="188" text-anchor="middle" style="font-size:19px;font-weight:700" fill="${MCOR[m]}">×${m}</text></g>`;
  }
  let segs = '';
  for (let i = 0; i < 3; i++) {
    const on = (v) => mult(v) === 4 || v % 3 > i;
    const id = A.add(A.steps(weekEv, 0, (v) => `fill:${on(v) ? (mult(v) === 4 ? C.y : C.t) : '#1d232b'}`));
    segs += `<rect class="a sl" style="animation-name:${id};animation-timing-function:steps(1)" x="${168 - 96 + i * 34}" y="232" width="28" height="5" rx="2.5" fill="${on(seqRec) ? (mult(seqRec) === 4 ? C.y : C.t) : '#1d232b'}"/>`;
  }
  // barra do combo: sobe a cada dia seguido com contribuição, zera quando o dia passa em branco
  // mês que está tocando
  const MES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  const meses = []; CAL.forEach((w, wi) => { const ref = w[Math.min(3, w.length - 1)][0].slice(0, 7); if (!meses.length || meses.at(-1).k !== ref) meses.push({ k: ref, t: wi * beat }); });
  let mes = '';
  meses.forEach((m, i) => {
    const t2 = i + 1 < meses.length ? meses[i + 1].t : T;
    const id = janela(A, m.t, t2);
    mes += `<g class="a" style="animation-name:${id};animation-timing-function:steps(1)" opacity="${i === meses.length - 1 ? 1 : 0}"><text x="672" y="190" style="font-size:30px;font-weight:700;letter-spacing:-.02em" fill="${C.ink}">${MES[+m.k.slice(5) - 1]}</text><text class="m yr" x="673" y="212" style="font-size:12px" fill="${C.dim}">${m.k.slice(0, 4)}</text></g>`;
  });
  // quadro parado (movimento reduzido): as notas que estão na pista no instante do recorde
  let estaticas = '';
  ev.forEach(({ t, day }) => {
    const [date, c, d] = day; if (!c || t < recT - 0.25 || t > recT + F * 0.98) return;
    const sP = Math.min(1, 1 - (t - recT) / F), k = K(sP), rec = date === TOP[0];
    const r = (rec ? 15 : 7 + Math.min(8, Math.sqrt(c) * 1.4)) * k;
    estaticas += `<circle cx="${X(d - 3, k).toFixed(1)}" cy="${Y(k).toFixed(1)}" r="${r.toFixed(1)}" fill="${rec ? C.y : lv(c)}"/>`;
  });
  const shakeId = tremida(A, recT, 1.2);
  const railId = A.add(`0%,${A.pct(recT)}%{stroke:#2a3038}${A.pct(recT + 0.05)}%,${A.pct(recT + 1.2)}%{stroke:${C.y}}${A.pct(recT + 1.7)}%,100%{stroke:#2a3038}`);

  const body = `${head(W, 'Rock de contribuições', 'cada nota é um dia com contribuição · quanto maior, mais contribuições')}
  <g class="a" style="animation-name:${shakeId}">
    ${hw}<g class="rm-hide">${frets}</g>
    <g class="a" style="animation-name:${railId}" stroke="#2a3038" stroke-width="2">${rails}</g>
    <line x1="${X(-3.5, 1)}" x2="${X(3.5, 1)}" y1="${yHit}" y2="${yHit}" stroke="#323a45" stroke-width="2"/>
    ${rings}${labels}<clipPath id="ac"><rect x="0" y="0" width="${W}" height="${yHit}"/></clipPath><g class="rm-hide" clip-path="url(#ac)">${tails}</g><g class="rm-hide">${misses}${notes}</g><g class="rm-show">${estaticas}</g>${fx}${pops}
  </g>
  <g class="dv">${placa(A, recT, 660, 226, 152, `RECORDE · ${dm(TOP[0])}`, `${TOP[1]}`, 'contribuições')}</g><g class="fz mvo" style="transform-origin:${W / 2}px 100px">${faixa(A, recT, W / 2, 100, `RECORDE · ${TOP[1]} em ${dm(TOP[0])}`)}</g>
  <text class="lb" x="168" y="150" text-anchor="end">SEQUÊNCIA</text>
  ${odometer(A, weekEv, seqRec, 2, 168 - 2 * 23 - 4, 160, { size: 34, blank: true })}<g class="mx" style="transform-origin:62px 181px">${multi}</g>
  <text class="m sl" x="168" y="222" text-anchor="end" style="font-size:11px" fill="${C.dim}">semanas · a maior: ${bestW}</text>${segs}
  <text class="lb" x="672" y="150">TOCANDO</text><g class="mes-anim">${mes}</g><g class="rm-show"><text x="672" y="190" style="font-size:30px;font-weight:700;letter-spacing:-.02em" fill="${C.ink}">${MES[+TOP[0].slice(5, 7) - 1]}</text><text class="m yr" x="673" y="212" style="font-size:12px" fill="${C.dim}">${TOP[0].slice(0, 4)}</text></g>
  <text class="lb" x="28" y="${H - 52}">PONTOS</text>${placar(28, H - 44, odometer(A, scoreEv, acc, 4, 28, H - 44))}
  <text class="lb" x="${W - 28}" y="${H - 52}" text-anchor="end">RECORDE</text><text class="m rv" x="${W - 28}" y="${H - 27}" text-anchor="end" style="font-size:15px;font-weight:600" fill="${C.y}">${TOP[1]} em ${dm(TOP[0])}</text>`;
  const css = A.css(`${laneKf}.nt{animation-duration:${T}s;animation-iteration-count:infinite;animation-fill-mode:both;animation-timing-function:linear}
.fr{animation:fr ${D}s linear infinite both}@keyframes fr{${fretKf}}${fxCss(T)}.rg{transform-box:fill-box;transform-origin:center}.fm{transform-origin:50% 100%}@keyframes fm{0%{opacity:.85;transform:scale(.5,.3)}${A.pct(0.07)}%{opacity:.8;transform:scale(1,1)}${A.pct(0.24)}%,100%{opacity:0;transform:scale(.7,1.25) translateY(-6px)}}@keyframes bg{0%{opacity:.8;transform:scale(1)}${A.pct(0.16)}%,100%{opacity:0;transform:scale(1.35)}}@keyframes su{0%{opacity:.7}${A.pct(0.13)}%{opacity:.6}${A.pct(0.24)}%,100%{opacity:0}}.mb,.mvo{display:none}@media (prefers-reduced-motion:reduce){.mes-anim{display:none}}${MOV('.mx{transform:translateY(9px) scale(1.4)}.dk,.dv,.sl{display:none}.mb,.mvo{display:inline}.dl,.yr{font-size:26px!important}.yr{transform:translateY(5px)}.fz{transform:translate(180px,-52px) scale(2)}')}`);
  return { svg: frame(W, H, `Rock de contribuições, jogo de ritmo: cada nota é um dia com contribuição do último ano, ${fmt(acc)} contribuições, maior sequência de ${best} dias seguidos, ${bestW} semanas seguidas com contribuição (o multiplicador vai a ×4) e recorde de ${TOP[1]} em ${dm(TOP[0])}`, body, css), T, best };
}

// ───────── Invasores de contribuições ─────────
// desenho próprio em pixels (9×7): dois quadros de pernas para a marcha, a explosão e a bomba
const pix = (rows, px) => rows.map((r, y) => [...r].map((ch, x) => (ch === 'X' ? `M${f2(x * px)} ${f2(y * px)}h${px}v${px}h-${px}z` : '')).join('')).join('');
// mecânica do gênero: a nave dispara um projétil por invasor (o de baixo primeiro, até 3 no ar) e mira onde o alvo vai
// estar; a formação marcha em degraus, desce e volta ao bater na borda e acelera conforme encolhe; de vez em quando um
// invasor solta uma bomba que cai longe da nave. O dia recorde sai da formação e vira o chefe.
function invasores() {
  const W = 840, H = 330, s = 11, g = 3, P = s + g, ox = 49, oy = 86, shipY = 290, N = CAL.length;
  const boca = shipY - 16, chao = shipY + 8, VB = 1150, TIRO = 0.065, byBoss = 64, VBOMBA = 230;
  let t0 = 0.4;
  const px = 11 / 9;
  const SA = ['..XXXXX..', '.XXXXXXX.', 'XXXXXXXXX', 'XX.XXX.XX', 'XXXXXXXXX', '.X.XXX.X.', 'X.......X'];
  const SB = ['..XXXXX..', '.XXXXXXX.', 'XXXXXXXXX', 'XX.XXX.XX', 'XXXXXXXXX', '.X.XXX.X.', '.X.....X.'];
  const BOOM = ['X...X...X', '.X..X..X.', '..X...X..', 'XX.....XX', '..X...X..', '.X..X..X.', 'X...X...X'];
  const BOMBA = ['X.', '.X', 'X.', '.X'];
  const defs = `<defs><path id="ia" d="${pix(SA, px)}" transform="translate(0 2)"/><path id="ib" d="${pix(SB, px)}" transform="translate(0 2)"/><path id="bm" d="${pix(BOOM, 1.6)}" transform="translate(-1.7 -0.1)"/><path id="bb" d="${pix(BOMBA, 2)}" transform="translate(-2 -8)"/></defs>`;
  const colX = (c) => ox + c * P;
  const recCol = CAL.findIndex((w) => w.some((d) => d[0] === TOP[0])), recDia = CAL[recCol].find((d) => d[0] === TOP[0]), recRow = recDia[2];

  // marcha em função do tempo, a partir dos passos [t, dx, dy]
  let passos = [];
  const marcha = (t) => { let v = [0, 0]; for (const [a, x, y] of passos) { if (a > t) break; v = [x, y]; } return v; };
  // roteiro dos tiros: coluna a coluna, de baixo para cima; na coluna do recorde, o chefe por último (paira acima dela)
  const roteiro = () => {
    const out = []; let t = t0, lastC = -1;
    CAL.forEach((w, c) => {
      const alvos = w.filter((d) => d[1] && d[0] !== TOP[0]).sort((a, b) => b[2] - a[2]);
      if (!alvos.length && c !== recCol) return;
      if (lastC >= 0) t += 0.03 + (c - lastC) * 0.012; // a nave corre até a próxima coluna
      const tiro = (d, boss) => {
        const dy = marcha(t)[1], yEnd = boss ? byBoss + 8 : oy + d[2] * P + s + dy;
        const ti = t + (boca - yEnd) / VB, x = colX(c) + marcha(ti)[0] + s / 2;
        out.push({ c, d, boss, tf: t, ti, x, yEnd, yAlvo: boss ? byBoss : yEnd - s / 2 }); t += TIRO;
      };
      alvos.forEach((d) => tiro(d, false));
      if (c === recCol) { t += 0.12; tiro(recDia, true); }
      lastC = c;
    });
    return out;
  };
  // a formação: degraus de 4 px; na borda desce 6 px (até 6 vezes) e volta; o intervalo vai de 0,48 s a 0,06 s
  const marchar = (tiros) => {
    const fim = Math.max(...tiros.map((x) => x.ti)), total = tiros.length, tSai = tiros.find((x) => x.boss).ti - 1.4;
    const out = []; let dx = 0, dy = 0, dir = 1, quedas = 0, t = 0.48;
    while (t < fim) {
      const vivos = tiros.filter((x) => x.ti > t && !(x.boss && t > tSai));
      if (!vivos.length) break;
      const cMin = Math.min(...vivos.map((x) => x.c)), cMax = Math.max(...vivos.map((x) => x.c)), nx = dx + dir * 4;
      if (colX(cMin) + nx < 28 || colX(cMax) + s + nx > W - 28) { if (quedas < 6) { dy += 6; quedas++; } dir = -dir; } else dx = nx;
      out.push([t, dx, dy]);
      t += 0.06 + 0.42 * (tiros.filter((x) => x.ti > t).length / total);
    }
    return out;
  };
  // duas voltas: a marcha depende de quando cada invasor cai, e a mira depende da marcha
  const planeja = () => { passos = []; let r = roteiro(); passos = marchar(r); r = roteiro(); passos = marchar(r); return roteiro(); };
  let tiros = planeja();
  // recorde nas primeiras semanas: adia o começo para o chefe ter tempo de sair da formação depois do 0 s
  const tBoss = tiros.find((x) => x.boss).ti; if (tBoss < 1.9) { t0 += 1.9 - tBoss; tiros = planeja(); }
  const tEnd = Math.max(...tiros.map((x) => x.ti)), T = f2(tEnd + 1.1);
  const A = anim(T);
  const bossT = tiros.find((x) => x.boss), tR = bossT.ti, tSai = tR - 1.4;

  let grid = '', fx = '', pops = '', score = 0, lastPop = -9; const scoreEv = [];
  const boom = (t, x, y, col, k) => `<g transform="translate(${f2(x)} ${f2(y)}) scale(${k})"><g class="fx fxv rm-hide" style="animation-name:ex;animation-delay:${A.at(t)}s" opacity="0"><use href="#bm" x="-5.5" y="-5.5" fill="${col}"/></g></g>`;
  // invasores na formação: somem no instante do acerto (o do recorde, quando sai para virar o chefe)
  const quando = new Map(tiros.filter((x) => !x.boss).map((x) => [x.d[0], x]));
  CAL.forEach((w, c) => w.forEach((d) => {
    const y = oy + d[2] * P, col = lv(d[1]), rec = d[0] === TOP[0];
    if (!col) { grid += `<rect x="${colX(c)}" y="${y}" width="${s}" height="${s}" rx="2" fill="#161a20"/>`; return; }
    const th = rec ? tSai : quando.get(d[0]).ti;
    const id = A.add(`0%,${A.pct(th)}%{opacity:1}${A.pct(th + 0.02)}%,${A.pct(tEnd + 0.4)}%{opacity:0;transform:translateY(0)}${A.pct(tEnd + 0.41)}%{opacity:0;transform:translateY(-10px)}100%{opacity:1;transform:translateY(0)}`);
    grid += `<g class="a" style="animation-name:${id}" fill="${rec ? C.y : col}"><g transform="translate(${colX(c)} ${y})"><use href="#ia" class="fa"/><use href="#ib" class="fb"/></g></g>`;
  }));
  // acertos: explosão, placar e "+n" nos dias grandes
  [...tiros].sort((a, b) => a.ti - b.ti).forEach((x) => {
    score += x.d[1]; scoreEv.push([x.ti, score]);
    if (x.boss) return;
    const col = lv(x.d[1]); fx += boom(x.ti, x.x, x.yAlvo, col, 1);
    if (x.d[1] >= 18 && x.ti - lastPop > 0.8 && Math.abs(x.ti - tR) > 1.2) { pops += popup(A, x.ti, x.x, x.yAlvo - 12, `+${x.d[1]}`, col, 13); lastPop = x.ti; }
  });
  // projéteis: 4 elementos reaproveitados (no máximo 3 no ar), cada voo sobe em linha reta da boca até o alvo
  const pools = [[], [], [], []]; tiros.forEach((x, i) => pools[i % 4].push(x));
  const voos = (lst, y0, desenho) => {
    let kf = `0%{opacity:0;transform:translate(${f2(lst[0].x)}px,${y0(lst[0])}px)}`;
    lst.forEach((x) => { kf += `${A.pct(x.tf - 0.003)}%{opacity:0;transform:translate(${f2(x.x)}px,${y0(x)}px)}${A.pct(x.tf)}%{opacity:1;transform:translate(${f2(x.x)}px,${y0(x)}px)}${A.pct(x.ti)}%{opacity:1;transform:translate(${f2(x.x)}px,${f2(x.yEnd)}px)}${A.pct(x.ti + 0.003)}%{opacity:0;transform:translate(${f2(x.x)}px,${f2(x.yEnd)}px)}`; });
    kf += `100%{opacity:0;transform:translate(${f2(lst.at(-1).x)}px,${f2(lst.at(-1).yEnd)}px)}`;
    return `<g class="a rm-hide" style="animation-name:${A.add(kf)};transform-box:view-box;transform-origin:0 0" opacity="0">${desenho}</g>`;
  };
  const projeteis = pools.filter((l) => l.length).map((l) => voos(l, () => boca, `<rect x="-1" y="-9" width="2" height="9" fill="${C.ink}"/>`)).join('');
  // bombas: de um invasor vivo bem à frente da nave (colunas 10 a 44, longe do placar), caem retas até o chão;
  // nenhuma perto do chefe
  const bombas = []; let k = 0;
  for (let t = t0 + 1.2; t < tEnd - 1; t += 1.35, k++) {
    if (t > tR - 1.8 && t < tR + 2.2) continue; // nada cai enquanto o chefe sobe, paira e explode
    const atual = tiros.find((x) => x.tf >= t) || tiros.at(-1);
    const cand = [8, 13, 10, 16, 11, 14].map((d) => atual.c + d + (k % 3)).filter((c) => c >= 10 && c <= 44 && c !== recCol);
    const c = cand.find((cc) => tiros.some((x) => x.c === cc && !x.boss && x.ti > t + 1));
    if (c === undefined) continue;
    const baixo = tiros.filter((x) => x.c === c && !x.boss && x.ti > t + 1).sort((a, b) => b.d[2] - a.d[2])[0];
    const [dx, dy] = marcha(t), x = colX(c) + dx + s / 2, y0 = oy + baixo.d[2] * P + s + dy + 2;
    bombas.push({ tf: t, ti: t + (chao - 4 - y0) / VBOMBA, x, y0, yEnd: chao - 4 });
  }
  const bpools = [[], []]; bombas.forEach((b, i) => bpools[i % 2].push(b));
  const bombasSvg = bpools.filter((l) => l.length).map((l) => voos(l, (b) => f2(b.y0), `<use href="#bb" fill="${C.muted}"/>`)).join('');
  bombas.forEach((b) => { fx += boom(b.ti, b.x, chao - 4, C.muted, 0.7); });

  // o chefe: o invasor do recorde sobe, paira sobre a coluna dele e cai com o tiro
  const bx = bossT.x, by = byBoss, [sdx, sdy] = marcha(tSai), sx0 = colX(recCol) + sdx + s / 2, cy0 = oy + recRow * P + sdy + s / 2;
  const bossId = A.add(`0%,${A.pct(tSai)}%{opacity:0;transform:translate(${f2(sx0)}px,${f2(cy0)}px) scale(1)}${A.pct(tSai + 0.02)}%{opacity:1}${A.pct(tSai + 0.5)}%{transform:translate(${f2(bx)}px,${by}px) scale(1.7)}${A.pct(tSai + 0.8)}%{transform:translate(${f2(bx - 8)}px,${by}px) scale(1.7)}${A.pct(tSai + 1.1)}%{transform:translate(${f2(bx + 8)}px,${by}px) scale(1.7)}${A.pct(tR)}%{opacity:1;transform:translate(${f2(bx)}px,${by}px) scale(1.7)}${A.pct(tR + 0.02)}%,100%{opacity:0;transform:translate(${f2(bx)}px,${by}px) scale(1.7)}`);
  const boss = `<g class="a rm-hide" style="animation-name:${bossId};transform-box:view-box;transform-origin:0 0" opacity="0"><circle r="11" fill="${C.y}" opacity=".18"/><g transform="translate(-5.5 -5.5)" fill="${C.y}"><use href="#ia" class="fa"/><use href="#ib" class="fb"/></g></g>`;
  fx += boom(tR, bx, by, C.y, 2.6);
  fx += `<circle class="fx rm-hide" style="animation-name:bu;animation-delay:${A.at(tR)}s" opacity="0" cx="${f2(bx)}" cy="${by}" r="14" fill="none" stroke="${C.y}" stroke-width="3"/>`;
  pops += popup(A, tR, bx - 46, by + 30, `+${TOP[1]}`, C.y, 22).replace('rm-hide', 'rm-hide bp'); // no celular a faixa (que já diz o 59) cobriria o "+59" // nasce abaixo do chefe para não subir sobre o subtítulo

  // marcha (degraus) e pernas trocando a cada passo; a onda nova entra de cima no fim
  const marchId = A.add(`0%{transform:translate(0,0)}${passos.map(([t, x, y]) => `${A.pct(t)}%{transform:translate(${x}px,${y}px)}`).join('')}${A.pct(tEnd + 0.4)}%{transform:translate(0,-14px)}${A.pct(T)}%{transform:translate(0,0)}`);
  const pernas = passos.map(([t], i) => [t, i % 2]);
  const faId = A.add(A.steps(pernas, 0, (v) => `opacity:${v ? 0 : 1}`)), fbId = A.add(A.steps(pernas, 0, (v) => `opacity:${v ? 1 : 0}`));
  const legs = `.fa{animation:${faId} ${T}s steps(1) infinite}.fb{animation:${fbId} ${T}s steps(1) infinite;opacity:0}`;
  // a nave: fica sob o alvo de cada tiro (mira onde ele vai estar) e volta ao começo no fim
  const first = tiros[0].x;
  const shipId = A.add(`0%,${A.pct(Math.max(0, tiros[0].tf - 0.2))}%{transform:translateX(${f2(first)}px)}${tiros.map((x) => `${A.pct(x.tf)}%{transform:translateX(${f2(x.x)}px)}`).join('')}${A.pct(tEnd + 0.2)}%{transform:translateX(${f2(tiros.at(-1).x)}px)}${A.pct(T - 0.05)}%,100%{transform:translateX(${f2(first)}px)}`);
  const ship = `<g class="a" style="animation-name:${shipId};animation-timing-function:ease-in-out;transform-box:view-box;transform-origin:0 0;transform:translateX(${f2(first)}px)"><g transform="translate(0 ${shipY})"><path d="M-11 0 L-11 -6 L-4 -6 L-4 -11 L-1.5 -11 L-1.5 -15 L1.5 -15 L1.5 -11 L4 -11 L4 -6 L11 -6 L11 0 Z" fill="${C.ink}"/></g></g>`;
  const shakeId = tremida(A, tR, 1.2);
  const body = `${defs}<g class="a" style="animation-name:${shakeId}">
  ${head(W, 'Invasores de contribuições', 'um invasor por dia com contribuição · último ano')}
  <g class="a" style="animation-name:${marchId};animation-timing-function:steps(1)">${grid}</g>
  ${projeteis}${bombasSvg}${fx}${boss}${ship}${pops}
  <line x1="28" x2="${W - 28}" y1="${chao}" y2="${chao}" stroke="${C.edge}"/>
  <g class="hud"><text class="lb" x="28" y="${shipY - 56}">PONTOS</text>${placar(28, shipY - 48, odometer(A, scoreEv, score, 4, 28, shipY - 48))}</g>
  <text class="lb" x="${W - 28}" y="${shipY - 56}" text-anchor="end">RECORDE</text>
  <text class="m rv" x="${W - 28}" y="${shipY - 31}" text-anchor="end" style="font-size:15px;font-weight:600" fill="${C.y}">${TOP[1]} em ${dm(TOP[0])}</text></g>
  <g class="dv">${fz(W / 2, 226, faixa(A, tR, W / 2, 226, `RECORDE · ${TOP[1]} contribuições em ${dm(TOP[0])}`) + faixaParada(W / 2, 226, `RECORDE · ${TOP[1]} contribuições em ${dm(TOP[0])}`))}</g><g class="mvo">${fz(W / 2, 226, faixa(A, tR, W / 2, 226, `RECORDE · ${TOP[1]} em ${dm(TOP[0])}`) + faixaParada(W / 2, 226, `RECORDE · ${TOP[1]} em ${dm(TOP[0])}`))}</g>`;
  return { svg: frame(W, H, `Invasores de contribuições: a nave derruba os ${DAYS.filter((d) => d[1]).length} dias com contribuição do último ano, ${fmt(score)} contribuições, enquanto a formação marcha, e o recorde de ${TOP[1]} em ${dm(TOP[0])} vira o chefe`, body, A.css(legs + fxCss(T) + '.fxv{transform-box:view-box;transform-origin:0 0}.mvo{display:none}.hud text{stroke:#101216;stroke-width:5px;paint-order:stroke}' + MOV('.fz{transform:translate(195px,-178px) scale(1.95)}.dv{display:none}.mvo{display:inline}.bp{display:none}'))), T, tR, bombas: bombas.length, passos: passos.length, tiros: tiros.length };
}

// ───────── Flappy de contribuições ─────────
function flappy() {
  const W = 840, H = 360, N = WEEKS.length, sp = 120, T = 30, L = N * sp, v = L / T, birdX = 170, ground = 320, gap = 92;
  const A = anim(T);
  const max = Math.max(...WEEKS), best = WEEKS.indexOf(max);
  // fase do loop: a raspada no cano recorde cai aos 9 s, longe da virada
  const x0 = birdX - 17 + (9 - (best * sp) / v) * v;
  const tm = (t) => ((t % T) + T) % T;
  const bottomH = WEEKS.map((w) => 14 + Math.pow(w / max, 0.7) * 150);
  const tAt = (i) => (x0 + i * sp + 17 - birdX) / v;
  const gy = (i) => ground - bottomH[i] - gap / 2;
    let pipes = '', flashes = '';
  for (let j = Math.floor((-60 - x0) / sp); j <= Math.ceil((W + L - x0) / sp); j++) {
    const i = ((j % N) + N) % N, w = WEEKS[i], x = x0 + j * sp, top = ground - bottomH[i] - gap, rec = i === best;
    const col = rec ? C.y : '#1f8a78', cap = rec ? '#ffe27a' : '#2fb39d';
    pipes += `<rect x="${x}" y="${ground - bottomH[i]}" width="34" height="${bottomH[i]}" fill="${col}"/><rect x="${x - 3}" y="${ground - bottomH[i]}" width="40" height="10" rx="2" fill="${cap}"/>`;
    // os canos de cima começam abaixo do título (no celular ele tem 26 px e as descendentes chegam a y≈45)
    pipes += `<rect x="${x}" y="52" width="34" height="${Math.max(0, top - 52)}" fill="${col}" opacity=".28"/><rect x="${x - 3}" y="${top - 10}" width="40" height="10" rx="2" fill="${cap}" opacity=".4"/>`;
    pipes += `<text class="m pn" x="${x + 17}" y="${ground - bottomH[i] + 24}" text-anchor="middle" style="font-size:10px;font-weight:600" fill="#0c0e12">${w}</text>`.repeat(bottomH[i] >= 26 ? 1 : 0); /* cano com menos de 26 (semanas de 0 a 3): o número passaria do toco e ficaria escuro sobre a tela */
    // o cano acende quando o pássaro passa
    flashes += `<rect class="fx rm-hide" style="animation-name:fl;animation-delay:${A.at(tAt(i))}s" opacity="0" x="${x - 3}" y="${ground - bottomH[i]}" width="40" height="10" rx="2" fill="#fff"/>`;
  }
  // o pássaro, com a física do gênero: gravidade constante, cada batida de asa joga a velocidade para cima e o bico
  // acompanha a velocidade. O voo é planejado por busca em feixe: a cada 1/60 s ele bate asa ou não; caminhos que
  // encostam num cano são descartados e fica o mais centrado nos vãos, rente ao cano recorde (a raspada).
  const G = 1500, VF = 380, R = 9, meia = (17 + 11) / v, DD = 1 / 60, SUB = 4, MG = 6;
  const tcs = Array.from({ length: N }, (_, i) => tm(tAt(i)));
  const yCimaVao = (i) => ground - bottomH[i] - gap, yCano = (i) => ground - bottomH[i];
  const noVao = (t) => { for (let i = 0; i < N; i++) { let d = (((t - tcs[i]) % T) + T) % T; if (d > T / 2) d -= T; if (Math.abs(d) <= meia) return i; } return null; };
  // parte entre os dois canos vizinhos de altura mais parecida (longe do recorde), batendo asa um pouco abaixo do vão seguinte
  const ordem = [...tcs.keys()].sort((a, b) => tcs[a] - tcs[b]);
  const pares = ordem.map((i, j) => [i, ordem[(j + 1) % N]]).filter(([p, q]) => Math.abs(p - best) > 2 && Math.abs(q - best) > 2);
  const [iA, iB] = pares.reduce((p, q) => (Math.abs(gy(q[0]) - gy(q[1])) < Math.abs(gy(p[0]) - gy(p[1])) ? q : p));
  const t0 = ((((tcs[iA] + (tcs[iB] < tcs[iA] ? tcs[iB] + T : tcs[iB])) / 2) % T) + T) % T, yS = gy(iB) + 35;
  const passosT = Math.round(T / DD), passosV = 2 * passosT + 120;
  const vaoEm = Array.from({ length: passosV * SUB + 1 }, (_, q) => noVao((t0 + (q * DD) / SUB) % T));
  // voo contínuo de pouco mais de duas voltas. Se o feixe perder todos os caminhos (ex.: semana baixa logo depois do
  // recorde pede um mergulho que os 400 melhores descartaram), tenta de novo com um feixe maior; nos dias que já
  // passam com 400, o voo sai idêntico.
  const voar = (FEIXE) => {
  let feixe = [{ y: yS, vy: -VF, ult: 0, custo: 0, pai: null, bateu: true }];
  for (let k = 0; k < passosV; k++) {
    const t = k * DD, melhores = new Map();
    for (const s of feixe) for (const bate of k === 0 ? [false] : [false, true]) {
      if (bate && t - s.ult < 0.1) continue;
      let y = s.y, vy = bate ? -VF : s.vy, ok = true, custo = s.custo + (bate ? 20 : 0);
      for (let q = 1; q <= SUB; q++) {
        const h = DD / SUB; y += vy * h + 0.5 * G * h * h; vy += G * h;
        if (y - R < 52 || y + R > ground - 2) { ok = false; break; }
        const i = vaoEm[k * SUB + q]; if (i === null) continue;
        const rec = i === best, cima = yCimaVao(i) + R + MG, baixo = yCano(i) - R - (rec ? 1 : MG);
        if (y < cima || y > baixo) { ok = false; break; }
        custo += (rec ? 0.6 : 0.015) * (y - (rec ? yCano(i) - R - 3 : gy(i))) ** 2;
      }
      if (!ok) continue;
      const chave = `${Math.round(y / 2)}|${Math.round(vy / 25)}|${Math.min(4, Math.floor((t + DD - (bate ? t : s.ult)) / 0.025))}`;
      const n = { y, vy, ult: bate ? t : s.ult, custo, pai: s, bateu: bate };
      const ant = melhores.get(chave); if (!ant || custo < ant.custo) melhores.set(chave, n);
    }
    feixe = [...melhores.values()].sort((a, b) => a.custo - b.custo).slice(0, FEIXE);
    if (!feixe.length) return { t };
  }
  return { feixe };
  };
  let feixe, falha;
  for (const tam of [400, 1500, 5000]) { const r = voar(tam); if (r.feixe) { feixe = r.feixe; if (tam > 400) console.log(`  voo: feixe de 400 não bastou, achou com ${tam}`); break; } falha = r.t; }
  if (!feixe) throw new Error(`o Flappy não achou voo possível em ${f2(falha)} s`);
  // a batida do instante k fica no estado criado na volta k do feixe; o estado inicial é a batida do começo
  const bat = [0]; { const ks = []; for (let s = feixe[0], k = passosV - 1; s.pai; s = s.pai, k--) if (s.bateu) ks.unshift(k); bat.push(...ks.map((k) => k * DD)); }
  const hs = [yS]; for (let j = 1; j < bat.length; j++) { const d = bat[j] - bat[j - 1]; hs.push(hs[j - 1] - VF * d + 0.5 * G * d * d); }
  // a volta é um trecho de exatamente T do voo, de uma batida até a mesma altura T segundos depois: a última batida antes
  // do fim é ajustada para fechar; de todos os trechos possíveis fica o que pede o menor ajuste e passa na conferência
  const alturas = (f, y0) => { const ys = [y0]; for (let j = 1; j < f.length; j++) { const d = f[j] - f[j - 1]; ys.push(ys[j - 1] - VF * d + 0.5 * G * d * d); } return ys; };
  const noFim = (f, y0) => { const ys = alturas(f, y0), d = T - f.at(-1); return ys.at(-1) - VF * d + 0.5 * G * d * d; };
  const caminho = (f, y0) => { const ys = alturas(f, y0), m = [];
    f.forEach((a, j) => { const b = f[j + 1] ?? T, ap = a + VF / G; m.push([a, ys[j], -VF]); if (ap < b) m.push([ap, ys[j] - (VF * VF) / (2 * G), 0]); });
    m.push([T, y0, -VF]); return m; };
  const yNa = (m, t) => { let p = m[0]; for (const x of m) { if (x[0] > t) break; p = x; } const d = t - p[0]; return p[1] + p[2] * d + 0.5 * G * d * d; };
  const confere = (m, ts) => { let folga = 99, folgaRec = 99, tB = 0, yB = 0;
    for (let i = 0; i < N; i++) for (let u = -meia; u <= meia; u += 0.002) { const tt = tcs[i] + u, yy = yNa(m, (((tt - ts) % T) + T) % T);
      const f = Math.min(yCano(i) - (yy + R), (yy - R) - yCimaVao(i));
      if (i === best) { if (f < folgaRec) { folgaRec = f; tB = (((tt) % T) + T) % T; yB = yy; } } else folga = Math.min(folga, f); }
    return { folga, folgaRec, tB, yB }; };
  let escolha = null;
  bat.forEach((a, ja) => {
    if (a < 1 || a > T + 1) return;
    const f = [0, ...bat.filter((t) => t > a && t < a + T).map((t) => t - a)], y0 = hs[ja], L = f.length - 1;
    if (L < 2) return;
    const erro = (x) => noFim([...f.slice(0, L), x], y0) - y0; let raiz = null;
    for (let x = f[L - 1] + 0.1; x < T - 0.05; x += 0.002) if (Math.sign(erro(x)) !== Math.sign(erro(x + 0.002))) {
      let p = x, q = x + 0.002; for (let k = 0; k < 50; k++) { const mm = (p + q) / 2; if (Math.sign(erro(mm)) === Math.sign(erro(p))) p = mm; else q = mm; }
      if (raiz === null || Math.abs(p - f[L]) < Math.abs(raiz - f[L])) raiz = p; }
    if (raiz === null) return;
    const ajuste = Math.abs(raiz - f[L]); f[L] = raiz;
    const ts = (t0 + a) % T, m = caminho(f, y0), c = confere(m, ts);
    if (c.folga < 5 || c.folgaRec < 0 || c.folgaRec > 10) return;
    if (!escolha || ajuste < escolha.ajuste) escolha = { ajuste, f, y0, ts, m, ...c };
  });
  if (!escolha) throw new Error('o Flappy não achou uma volta que feche sem encostar');
  const { f: fl, y0, ts, m: marcos, folga, folgaRec, tB, yB } = escolha;
  // keyframes exatos: cubic-bezier(1/3, a/3, 2/3, (a+1)/3) reproduz a parábola de cada trecho
  const cb = (p, q) => { const dy = q[1] - p[1]; if (Math.abs(dy) < 0.05) return 'linear'; const a = (p[2] * (q[0] - p[0])) / dy; return `cubic-bezier(.3333,${(a / 3).toFixed(4)},.6667,${((a + 1) / 3).toFixed(4)})`; };
  const ang = (vv) => Math.max(-24, Math.min(55, vv * 0.11));
  let kfY = '', kfR = '';
  marcos.forEach((p, j) => { const q = marcos[j + 1];
    kfY += `${A.pct(p[0])}%{transform:translate(${birdX}px,${p[1].toFixed(1)}px)${q ? `;animation-timing-function:${cb(p, q)}` : ''}}`;
    kfR += `${A.pct(p[0])}%{transform:rotate(${ang(p[2]).toFixed(1)}deg)}`;
    if (q) { const mm = (p[0] + q[0]) / 2; kfR += `${A.pct(mm)}%{transform:rotate(${ang(p[2] + G * (mm - p[0])).toFixed(1)}deg)}`; } });
  const birdId = A.add(kfY), birdRot = A.add(kfR);
  const atraso = f2(-(T - ts));
  console.log(`  voo: ${fl.length} batidas, folga mínima ${folga.toFixed(1)} px, raspada a ${folgaRec.toFixed(1)} px do cano recorde aos ${tB.toFixed(2)} s, emenda com ajuste de ${(escolha.ajuste * 1000).toFixed(0)} ms`);
  // penas que soltam na raspada
  let penas = '';
  [[-16, 46, 200], [10, 58, -160], [24, 38, 120]].forEach(([dx, dy, rot], k) => {
    const id = A.add(`0%,${A.pct(tB)}%{opacity:0;transform:translate(${birdX}px,${yB}px) rotate(0)}${A.pct(tB + 0.02)}%{opacity:1}${A.pct(tB + 1)}%{opacity:0;transform:translate(${birdX + dx - 60}px,${yB + dy}px) rotate(${rot}deg)}100%{opacity:0}`);
    penas += `<g class="a rm-hide" style="animation-name:${id};transform-box:view-box;transform-origin:0 0" opacity="0"><ellipse rx="4.5" ry="2" fill="${k === 1 ? C.ink : C.muted}"/></g>`;
  });
  // placar e "+N" das semanas grandes
  let acc = 0, pops = '', lastPop = -9; const scoreEv = [], comPop = new Set();
  for (let i = 0; i < N; i++) {
    acc += WEEKS[i]; scoreEv.push([tAt(i) + 0.08, acc]);
    const t = tAt(i);
    if (i === best || (WEEKS[i] >= 48 && t - lastPop > 0.8 && Math.abs(t - tB) > 1)) { comPop.add(i); lastPop = t; }
  }
  // o "+N" nasce sobre o próprio cano, 0,25 s depois de o pássaro passar (longe dele), e anda com o cano no grupo que
  // rola: fica sempre na semana certa e nunca encosta no cano seguinte
  for (let j = Math.floor((-60 - x0) / sp); j <= Math.ceil((W + L - x0) / sp); j++) {
    const i = ((j % N) + N) % N; if (!comPop.has(i)) continue;
    pops += popup(A, tAt(i) + 0.25, x0 + j * sp + 17, ground - bottomH[i] - 22, `+${WEEKS[i]}`, i === best ? C.y : C.t, i === best ? 22 : 14);
  }
  const scoreN = scoreEv.map(([t, s]) => [tm(t), s]).sort((p, q) => p[0] - q[0]);
  // a faixa do recorde fica ~1,4 s: se o ano virar enquanto ela está na tela, o placar segura o total até ela sair
  { const fimFaixa = tB + 1.45, tUlt = tm(tAt(N - 1) + 0.08);
    if (tUlt < fimFaixa) { scoreN.forEach((e) => { if (e[0] > tUlt && e[0] < fimFaixa) e[0] = fimFaixa; }); scoreN.sort((p, q) => p[0] - q[0]); } }
  // chão e fundo andando (o fundo mais devagar)
  let ticks = ''; for (let x = 0; x <= W + 24; x += 24) ticks += `<path d="M${x} ${ground + 2}l-10 8" stroke="#1d232b" stroke-width="3"/>`;
  let estrelas = ''; for (let k = 0; k < 2; k++) for (let i = 0; i < 26; i++) { const x = ((i * 137) % W) + k * W, y = 54 + ((i * 89) % 220); estrelas += `<circle cx="${x}" cy="${y}" r="${i % 3 ? 1 : 1.6}" fill="#232a34"/>`; }
  const shakeId = tremida(A, tB, 1.3);
  const body = `${head(W, 'Flappy de contribuições', 'cada cano é uma semana · a altura é o total de contribuições')}
  <g class="a" style="animation-name:${shakeId}">
  <g class="rm-hide" style="animation:bgx ${f2(W / (v * 0.2))}s linear infinite">${estrelas}</g>
  <g style="animation:mundo ${T}s linear infinite;transform:translateX(${f2(-v * tB)}px)">${pipes}${flashes}${pops}</g>
  <rect y="${ground}" width="${W}" height="${H - ground}" fill="#0c0e12"/><line x1="0" x2="${W}" y1="${ground}" y2="${ground}" stroke="${C.edge}"/>
  <g style="animation:chao ${f2(24 / v)}s linear infinite">${ticks}</g>
  ${penas}
  <g class="a" style="animation-name:${birdId};animation-delay:${atraso}s;transform-box:view-box;transform-origin:0 0;transform:translate(${birdX}px,${yB.toFixed(1)}px)"><g class="a" style="animation-name:${birdRot};animation-delay:${atraso}s;transform-box:view-box;transform-origin:0 0"><ellipse cx="0" cy="0" rx="11" ry="9" fill="${C.ink}"/><circle cx="5.5" cy="-3" r="1.8" fill="#0c0e12"/><path d="M10 1 L17 3 L10 5 Z" fill="${C.muted}"/><ellipse class="wing" cx="-3" cy="2" rx="6" ry="3.5" fill="${C.dim}"/></g></g>
  </g>
  ${fz(W / 2, 86, faixa(A, tB, W / 2, 86, `RECORDE · ${max} na semana`, 1) + faixaParada(W / 2, 86, `RECORDE · ${max} na semana`))}
  <text class="lb" x="28" y="${H - 16}">PONTOS</text>${placar(92, H - 34, odometer(A, scoreN, acc, 4, 92, H - 34, { v0: scoreN.at(-1)[1] }))}
  <text class="m rv" x="${W - 28}" y="${H - 16}" text-anchor="end" style="font-size:17px;font-weight:600" fill="${C.y}"><tspan class="lb">RECORDE</tspan><tspan dx="12">${max} na semana</tspan></text>`;
  const css = A.css(`.wing{transform-box:fill-box;transform-origin:center;animation:wing .25s steps(2) infinite}@keyframes wing{50%{transform:scaleY(-1)}}
@keyframes mundo{from{transform:translateX(0)}to{transform:translateX(-${L}px)}}@keyframes chao{from{transform:translateX(0)}to{transform:translateX(-24px)}}@keyframes bgx{from{transform:translateX(0)}to{transform:translateX(-${W}px)}}${fxCss(T)}${MOV('.fz{transform:translate(170px,-38px) scale(2)}.pts{transform:translate(60px,-10px) scale(1.5)}.pn{font-size:23px!important;letter-spacing:-.06em}')}`);
  return { svg: frame(W, H, `Flappy de contribuições: cada cano é uma semana do último ano, ${fmt(acc)} contribuições, e o pássaro passa raspando no cano recorde de ${max}`, body, css), T, tB };
}

const out = (f, r) => { writeFileSync(join(here, '..', 'assets', f), r.svg); console.log(f, `${r.T}s`, `${Math.round(r.svg.length / 1024)} KB`); };
const only = process.argv[2];
if (!only || only === 'rock') out('rock.svg', guitar());
if (!only || only === 'invasores') { const r = invasores(); out('invasores.svg', r); console.log('  recorde em', r.tR.toFixed(2), '| tiros', r.tiros, '| passos da marcha', r.passos, '| bombas', r.bombas); }
if (!only || only === 'flappy') { const r = flappy(); out('flappy.svg', r); console.log('  raspada em', r.tB.toFixed(2)); }
