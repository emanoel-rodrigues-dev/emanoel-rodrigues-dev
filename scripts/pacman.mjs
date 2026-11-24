// Pac-Man de contribuições: labirinto de verdade sobre o calendário real, 4 fantasmas, 4 pastilhas (os 4 maiores dias).
// Simulação em pacsim.mjs; aqui só desenha. Uso: node scripts/pacman.mjs [semente] (lê scripts/cal.json, grava assets/pacman.svg)
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { simular } from './pacsim.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const b64 = (f) => readFileSync(join(here, 'fontes', f)).toString('base64');
const FONTS = `@font-face{font-family:G;src:url(data:font/woff2;base64,${b64('geist.woff2')}) format('woff2');font-weight:100 900}@font-face{font-family:GM;src:url(data:font/woff2;base64,${b64('geistmono.woff2')}) format('woff2');font-weight:100 900}`;
const C = { wall: '#3d6fb3', wallIn: '#2c568f', bg: '#101216', edge: '#23272f', ink: '#ecebe4', dim: '#878d97', y: '#ffd43b', t: '#5fd8c4', vazio: '#161a20' };
const GC = { blinky: '#ff5f57', pinky: '#ffa3d1', inky: '#5ad1f0', clyde: '#ffb454' };
const BASE = `.rm-show{display:none}.tt{font-family:G,-apple-system,'Segoe UI',sans-serif;font-size:16px;font-weight:700;letter-spacing:-.01em;fill:${C.ink}}text{font-family:G,-apple-system,'Segoe UI',Helvetica,Arial,sans-serif}.m{font-family:GM,ui-monospace,Menlo,Consolas,monospace}.lb{font-family:GM,ui-monospace,Menlo,monospace;font-size:11px;letter-spacing:.12em;fill:${C.dim}}`;
const frame = (W, H, label, body, css) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}"><title>${label}</title><style>${FONTS}${BASE}${css}@media (prefers-reduced-motion:reduce){*{animation:none!important}.rm-hide{display:none}.rm-show{display:inline}}</style><defs><clipPath id="r"><rect width="${W}" height="${H}" rx="16"/></clipPath></defs><g clip-path="url(#r)"><rect width="${W}" height="${H}" fill="${C.bg}"/>${body}</g><rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="15.5" fill="none" stroke="${C.edge}"/></svg>`;
const f2 = (n) => +n.toFixed(2);
const fmt = (n) => n.toLocaleString('pt-BR');
const dm = (d) => `${+d.slice(8)}/${d.slice(5, 7)}`;
const lv = (v) => (v === 0 ? null : v < 4 ? '#1f6f62' : v < 9 ? '#23b39e' : v < 18 ? '#5fd8c4' : '#b6f5ea');

// linha do tempo (4 casas no percentual: os saltos do túnel ficam a 2 ms um do outro)
function anim(T) {
  const kf = []; let n = 0;
  const pct = (t) => Math.max(0, Math.min(100, (t / T) * 100)).toFixed(4);
  const at = (t, D = T) => { const m = ((t % D) + D) % D; return m ? f2(m - D) : 0; };
  return {
    T, pct, at,
    add(body) { const id = 'k' + n++; kf.push(`@keyframes ${id}{${body}}`); return id; },
    steps(events, v0, fn) {
      const m = new Map(); m.set(pct(0), fn(v0));
      events.forEach(([t, v]) => m.set(pct(t), fn(v)));
      // só os pontos em que o valor muda (com steps(1), repetir o mesmo valor não muda nada)
      let ant = null; const out = [];
      for (const [p, s] of m) { if (s !== ant) out.push(`${p}%{${s}}`); ant = s; }
      return out.join('') + `100%{${events.length ? fn(events.at(-1)[1]) : fn(v0)}}`;
    },
    css: (extra = '') => `.a{animation-duration:${T}s;animation-iteration-count:infinite;animation-fill-mode:both;animation-timing-function:linear}${kf.join('')}${extra}`,
  };
}
function odometer(A, events, final, digits, x, y, { size = 19, color = C.ink, milhar = false } = {}) {
  const dh = Math.round(size * 1.16), cw = Math.round(size * 0.68), gap = milhar && digits > 3 ? Math.round(size * 0.32) : 0; let out = '';
  const xd = (k) => k * cw;
  for (let k = 0; k < digits; k++) {
    const pow = 10 ** (digits - 1 - k), pos = (v) => -(Math.floor(v / pow) % 10) * dh;
    const id = A.add(A.steps(events, 0, (v) => `transform:translateY(${pos(v)}px)`));
    out += `<g class="a" style="animation-name:${id};animation-timing-function:steps(1);transform:translateY(${pos(final)}px)">${Array.from({ length: 10 }, (_, d) => `<text class="m" x="${xd(k)}" y="${d * dh + size * 0.9}" style="font-size:${size}px;font-weight:600" fill="${color}">${d}</text>`).join('')}</g>`;
    // os 3 últimos dígitos só abrem espaço para o ponto quando passa de 999
    if (gap && k === digits - 4) out += `<g class="a" style="animation-name:${A.add(A.steps(events, 0, (v) => `transform:translateX(${v >= 1000 ? gap : 0}px)`))};animation-timing-function:steps(1);transform:translateX(${final >= 1000 ? gap : 0}px)">`;
  }
  if (gap) out += '</g>';
  // ponto de milhar do pt-BR, só a partir de 1.000 (antes "0.538" leria como decimal)
  if (gap) { const id = A.add(A.steps(events, 0, (v) => `opacity:${v >= 1000 ? 1 : 0}`)); out += `<text class="a m" style="animation-name:${id};animation-timing-function:steps(1);font-size:${size}px;font-weight:600" opacity="${final >= 1000 ? 1 : 0}" x="${xd(digits - 3) + gap / 2 - size * 0.3}" y="${size * 0.9}" fill="${color}">.</text>`; }
  return `<svg x="${x}" y="${y}" width="${digits * cw + gap + 4}" height="${dh}" overflow="hidden">${out}</svg>`;
}
const tremida = (A, t, f = 1) => A.add(`0%,${A.pct(t)}%{transform:translate(0,0)}${[[4, -3], [-4, 2], [3, 3], [-2, -2], [1, 1]].map(([x, y], i) => `${A.pct(t + 0.06 * (i + 1))}%{transform:translate(${x * f}px,${y * f}px)}`).join('')}${A.pct(t + 0.36)}%,100%{transform:translate(0,0)}`);
// faixa que entra com um pulo e fica "fica" segundos
const avisoKf = (A, t, fica) => A.add(`0%,${A.pct(t)}%{opacity:0;transform:scale(.6)}${A.pct(t + 0.12)}%{opacity:1;transform:scale(1.08)}${A.pct(t + 0.22)}%,${A.pct(t + fica)}%{opacity:1;transform:scale(1)}${A.pct(t + fica + 0.3)}%,100%{opacity:0;transform:scale(1)}`);
const faixa = (A, t, x, y, txt, fica = 3.2) => {
  const w = txt.length * 8.6 + 34;
  return `<g class="a rm-hide" style="animation-name:${avisoKf(A, t, fica)};transform-box:fill-box;transform-origin:center" opacity="0"><rect x="${x - w / 2}" y="${y - 17}" width="${w}" height="30" rx="15" fill="#1d1a0c" stroke="${C.y}" stroke-width="1.5"/><text class="m" x="${x}" y="${y + 3}" text-anchor="middle" style="font-size:13px;font-weight:700;letter-spacing:.06em" fill="${C.y}">${txt}</text></g>`;
};
const fxCss = (D) => `.fx{animation-duration:${D}s;animation-iteration-count:infinite;animation-fill-mode:both;animation-timing-function:ease-out;transform-box:fill-box;transform-origin:center}
@keyframes bu{0%{opacity:.95;transform:scale(.7)}${((0.4 / D) * 100).toFixed(4)}%,100%{opacity:0;transform:scale(2.7)}}
@keyframes pp{0%{opacity:0;transform:translateY(6px)}${((0.08 / D) * 100).toFixed(4)}%{opacity:1}${((0.75 / D) * 100).toFixed(4)}%{opacity:1}${((1 / D) * 100).toFixed(4)}%,100%{opacity:0;transform:translateY(-22px)}}`;
const popup = (A, t, x, y, txt, col, size = 13) => `<text class="fx m rm-hide" style="animation-name:pp;animation-delay:${A.at(t)}s" opacity="0" x="${x}" y="${y}" text-anchor="middle" font-size="${size}" font-weight="700" fill="${col}" stroke="${C.bg}" stroke-width="3" paint-order="stroke">${txt}</text>`;
const anel = (A, t, x, y, col, sw, r = 10) => `<circle class="fx rm-hide" style="animation-name:bu;animation-delay:${A.at(t)}s" opacity="0" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="none" stroke="${col}" stroke-width="${sw}"/>`;

const CAL = JSON.parse(readFileSync(join(here, 'cal.json'), 'utf8'));
const DAYS = CAL.flat(), ATIVOS = DAYS.filter((d) => d[1]);
const TOP = ATIVOS.reduce((a, d) => (d[1] > a[1] ? d : a));
const TOTAL = DAYS.reduce((t, d) => t + d[1], 0);
const GRANDES = ATIVOS.slice().sort((a, b) => b[1] - a[1]).slice(0, 4);
const PELLETS = new Set(); CAL.forEach((w, c) => w.forEach((d) => GRANDES.includes(d) && PELLETS.add(`${c},${d[2]}`)));
const FRIGHT = 6;

// escolhe a semente: o Pac não morre, come pelo menos 4 fantasmas, chega no recorde cedo (até ~12 s),
// faz a sequência dos 4 fantasmas numa pastilha só (×2 ×3 ×4), de preferência até ~18 s (quem abre o perfil vê), e o jogo é o mais curto possível
const REC_ATE = 12, X4_ATE = 18;
function escolher() {
  if (process.argv[2]) return simular(CAL, { seed: +process.argv[2], pellets: PELLETS, fright: FRIGHT });
  let best = null;
  // na velocidade real do arcade o fantasma corre mais que o Pac comendo: só ~1 semente em 12 termina sem morte
  for (let seed = 1; seed <= 3000; seed++) {
    const s = simular(CAL, { seed, pellets: PELLETS, fright: FRIGHT, paraNaMorte: true }); s.seed = seed;
    const tRec = s.ev.pastilha.find((p) => p[3] === TOP[1])?.[0] ?? s.fim;
    const nota = s.mortes * 1000 + (s.ev.comeFantasma.length >= 4 ? 0 : 200) + Math.max(0, tRec - REC_ATE) * 30 + (4 - Math.max(0, ...s.ev.comeFantasma.map((g) => g[4]))) * 8 + Math.max(0, Math.min(s.ev.comeFantasma.find((g) => g[4] >= 4)?.[0] ?? 80, 80) - X4_ATE) + s.fim;
    if (!best || nota < best.nota) best = Object.assign(s, { nota, tRec });
  }
  // o Pac nunca morre no perfil: sem semente boa, falha e o Action mantém o SVG anterior
  if (best.mortes > 0) { console.error(`nenhuma semente sem morte (melhor: ${best.seed})`); process.exit(1); }
  if (best.tRec > REC_ATE) console.warn(`aviso: recorde só aos ${best.tRec.toFixed(1)} s`);
  if (Math.max(0, ...best.ev.comeFantasma.map((g) => g[4])) < 4) console.warn('aviso: sem a sequência ×4');
  return best;
}

function pacman() {
  const S = escolher();
  const { M, DOOR, HOUSE_Y, TUN, tunL, tunR, PRONTO } = S;
  const W = 840, P = 14, COLS = M.COLS, ox = Math.round((W - COLS * P) / 2), oy = 82;
  const X = (x) => ox + x * P + P / 2, Y = (y) => oy + y * P + P / 2;
  const hudY = oy + 7 * P + 30, H = hudY + 46;
  const fim = S.fim, tFlash = fim + 0.45, tFaixaFim = fim + 0.5, tRefil = fim + 4.3, T = f2(fim + 5.2);
  const A = anim(T);
  // quadro do movimento reduzido: logo depois do recorde, com os fantasmas assustados
  const pRec = S.ev.pastilha.find((p) => p[3] === TOP[1]);
  const tRec = pRec[0], tSnap = tRec + 0.9;

  // ── posições a partir do registro da simulação ──
  const comprime = (log) => {
    const out = [log[0]];
    for (let i = 1; i < log.length - 1; i++) {
      const a = out.at(-1), b = log[i], c = log[i + 1];
      if (b.salto || c.salto || b.t - a.t < 1e-9) { out.push(b); continue; }
      const v1 = [(b.x - a.x) / (b.t - a.t), (b.y - a.y) / (b.t - a.t)], dt2 = c.t - b.t;
      if (dt2 < 1e-9) { out.push(b); continue; }
      const v2 = [(c.x - b.x) / dt2, (c.y - b.y) / dt2];
      if (Math.abs(v1[0] - v2[0]) > 0.02 || Math.abs(v1[1] - v2[1]) > 0.02) out.push(b);
    }
    out.push(log.at(-1)); return out;
  };
  const posEm = (log, t) => { let i = log.findIndex((p) => p.t > t); if (i <= 0) return log[i < 0 ? log.length - 1 : 0]; const a = log[i - 1], b = log[i], u = (t - a.t) / (b.t - a.t || 1); return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, dir: a.dir, st: a.st }; };
  // saltos do túnel: a casa virtual fora do labirinto fica mais longe para o boneco sumir por inteiro atrás da borda
  const px = (p) => (p.salto ? (p.x < 0 ? X(-1.4) : X(p.x + 0.4)) : X(p.x));
  const moveKf = (log, ini, extra = []) => {
    const pts = comprime(log).filter((p) => p.t <= fim + 1e-6).map((p) => [p.t, px(p), Y(p.y)]);
    // no fim fica parado onde terminou e volta para o começo de uma vez, escondido, quando o calendário se enche de novo
    const ult = pts.at(-1);
    const out = [[0, X(ini.x), Y(ini.y)], ...pts, [tRefil - 0.004, ult[1], ult[2]], [tRefil - 0.002, X(ini.x), Y(ini.y)], ...extra].sort((a, b) => a[0] - b[0]);
    const seen = new Set();
    return out.filter(([t]) => { const k = A.pct(t); if (seen.has(k)) return false; seen.add(k); return true; }).map(([t, x, y]) => `${A.pct(t)}%{transform:translate(${x.toFixed(1)}px,${y.toFixed(1)}px)}`).join('') + `100%{transform:translate(${X(ini.x).toFixed(1)}px,${Y(ini.y).toFixed(1)}px)}`;
  };
  const ANG = { R: 0, D: 90, L: 180, U: -90 };
  const dirEv = (log) => { const ev = []; let last = log[0].dir; log.forEach((p) => { if (p.t <= fim && p.dir !== last) { ev.push([p.t, p.dir]); last = p.dir; } }); return ev; };

  // ── calendário: quadrados e meses ──
  let vazios = '', tiles = '', pops = '', anels = '';
  const come = new Map(S.ev.come.map(([t, c, r, n]) => [`${c},${r}`, t]));
  const scoreEv = []; let acc = 0, accSnap = 0, lastPop = -9;
  const quieto = (t) => t > tRec - 0.8 && t < tRec + 1.2; // o recorde aparece sozinho
  const popT = [], soltos = [];
  S.ev.come.forEach(([t, c, r, n]) => {
    acc += n; scoreEv.push([t, acc]); if (t <= tSnap) accSnap = acc;
    const key = `${c},${r}`, pel = PELLETS.has(key), rec = pel && n === TOP[1];
    if (pel) anels += anel(A, t, X(c), Y(r), C.y, 3, 9);
    if (rec) { pops += popup(A, t, X(c), Y(r) - 11, `+${n}`, C.y, 20).replace('rm-hide', 'rm-hide rp'); popT.push(t); lastPop = t; }
    else if (quieto(t)) return;
    else if (pel) { pops += popup(A, t, X(c), Y(r) - 11, `+${n}`, C.y, 15); popT.push(t); lastPop = t; }
    else if (n >= 18 && t - lastPop > 0.8) { pops += popup(A, t, X(c), Y(r) - 11, `+${n}`, C.t, 13); popT.push(t); lastPop = t; }
    else soltos.push([t, c, r, n]);
  });
  // trecho sem número por mais de 2,5 s: mostra o maior dia comido em cada pedaço de ~2,5 s (sempre um dia real)
  const JAN = 2.5, marcos = [PRONTO, ...popT.sort((a, b) => a - b), fim];
  for (let i = 0; i < marcos.length - 1; i++) {
    const a = marcos[i], b = marcos[i + 1], partes = Math.floor((b - a) / JAN);
    for (let j = 0; j < partes; j++) {
      const ini = a + ((b - a) / (partes + 1)) * (j + 0.5), fimJ = ini + (b - a) / (partes + 1);
      const m = soltos.filter(([t]) => t >= ini && t < fimJ).sort((p, q) => q[3] - p[3])[0];
      if (m) pops += popup(A, m[0], X(m[1]), Y(m[2]) - 11, `+${m[3]}`, C.t, 13);
    }
  }
  for (let c = 0; c < COLS; c++) for (let r = 0; r < 7; r++) {
    const d = M.day[c][r]; if (!d) continue;
    const x = ox + c * P + 2, y = oy + r * P + 2, key = `${c},${r}`;
    vazios += `<rect x="${x}" y="${y}" width="10" height="10" rx="2"/>`;
    if (!d[1]) continue;
    const t = come.get(key), tr = tRefil + c * 0.012, pel = PELLETS.has(key);
    const id = A.add(`0%,${A.pct(t)}%{opacity:1}${A.pct(t + 0.002)}%,${A.pct(tr)}%{opacity:0}${A.pct(tr + 0.12)}%,100%{opacity:1}`);
    const fill = pel ? C.y : lv(d[1]);
    const r0 = `<rect x="${x}" y="${y}" width="10" height="10" rx="${pel ? 5 : 2}" fill="${fill}"/>`;
    const halo = pel && d[1] === TOP[1] ? `<circle class="halo" cx="${x + 5}" cy="${y + 5}" r="7.5" fill="none" stroke="${C.y}" stroke-width="1.3"/>` : '';
    tiles += `<g class="a" style="animation-name:${id};animation-timing-function:steps(1)" opacity="${t <= tSnap ? 0 : 1}">${halo}${pel ? `<g class="pwb">${r0}</g>` : r0}</g>`;
  }
  const MES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  let meses = '', lastX = -99;
  CAL.forEach((w, c) => { const d1 = w.find((d) => +d[0].slice(8) <= 7); if (!d1 || (c === 0 && +d1[0].slice(8) !== 1)) return; const x = ox + c * P + 2; if (x - lastX < 30) return; lastX = x; meses += `<text class="m mes" x="${x}" y="${oy - 8}" style="font-size:10px" fill="${C.dim}">${MES[+d1[0].slice(5, 7) - 1]}</text>`; });

  // ── paredes: arestas fechadas entre casas, borda e o túnel ──
  const seg = [], segIn = []; // [x1,y1,x2,y2] em coordenadas de grade; segIn = paredes do miolo (entre duas casas)
  for (let c = 0; c < COLS; c++) for (let r = 0; r < 7; r++) {
    if (!M.has(c, r)) continue;
    const tunel = r === TUN && ((c === tunL[0]) || (c === tunR[0]));
    if (!M.has(c + 1, r)) { if (!(tunel && c === tunR[0])) seg.push([c + 1, r, c + 1, r + 1]); } else if (!M.isOpen(c, r, 'R')) segIn.push([c + 1, r, c + 1, r + 1]);
    if (!M.has(c - 1, r)) if (!(tunel && c === tunL[0])) seg.push([c, r, c, r + 1]);
    if (!M.has(c, r + 1)) { if (!(r === 6 && c === DOOR)) seg.push([c, r + 1, c + 1, r + 1]); } else if (!M.isOpen(c, r, 'D')) segIn.push([c, r + 1, c + 1, r + 1]);
    if (!M.has(c, r - 1)) seg.push([c, r, c + 1, r]);
  }
  // junta segmentos alinhados em barras longas
  const junta = (lista, horiz) => {
    const g = new Map(); lista.forEach((s) => { const k = horiz ? s[1] : s[0]; (g.get(k) ?? g.set(k, []).get(k)).push(horiz ? [s[0], s[2]] : [s[1], s[3]]); });
    const out = []; for (const [k, v] of g) { v.sort((a, b) => a[0] - b[0]); let cur = v[0].slice(); for (const s of v.slice(1)) { if (s[0] <= cur[1]) cur[1] = Math.max(cur[1], s[1]); else { out.push([k, ...cur]); cur = s.slice(); } } out.push([k, ...cur]); }
    return out;
  };
  const gx = (v) => ox + v * P, gy = (v) => oy + v * P;
  const caminho = (lista) => { let p = ''; junta(lista.filter((s) => s[1] === s[3]), true).forEach(([y, a, b]) => (p += `M${gx(a)} ${gy(y)}H${gx(b)}`)); junta(lista.filter((s) => s[0] === s[2]), false).forEach(([x, a, b]) => (p += `M${gx(x)} ${gy(a)}V${gy(b)}`)); return p; };
  let d = caminho(seg); const dIn = caminho(segIn);
  // túnel: dois trilhos para fora de cada lado
  d += `M${gx(0)} ${gy(TUN)}h-18M${gx(0)} ${gy(TUN + 1)}h-18M${gx(tunR[0] + 1)} ${gy(TUN)}h18M${gx(tunR[0] + 1)} ${gy(TUN + 1)}h18`;
  // corredor da porta e a casa dos fantasmas
  const hTop = Y(HOUSE_Y) - 10, hBot = Y(HOUSE_Y) + 10, hL = gx(DOOR - 1) - 3, hR = gx(DOOR + 2) + 3;
  d += `M${gx(DOOR)} ${gy(7)}V${hTop}H${hL}V${hBot}H${hR}V${hTop}H${gx(DOOR + 1)}V${gy(7)}`;
  const pisca = (cor) => A.add(`0%,${A.pct(tFlash)}%{stroke:${cor}}${[0, 1, 2, 3].map((i) => `${A.pct(tFlash + i * 0.44)}%{stroke:#f3f1ea}${A.pct(tFlash + i * 0.44 + 0.22)}%{stroke:${cor}}`).join('')}100%{stroke:${cor}}`);
  const walls = `<path class="a" style="animation-name:${pisca(C.wallIn)};animation-timing-function:steps(1)" d="${dIn}" fill="none" stroke="${C.wallIn}" stroke-width="1.5" stroke-linecap="round"/><path class="a" style="animation-name:${pisca(C.wall)};animation-timing-function:steps(1)" d="${d}" fill="none" stroke="${C.wall}" stroke-width="2" stroke-linecap="round"/><path d="M${gx(DOOR) + 2} ${hTop}H${gx(DOOR + 1) - 2}" stroke="#ffa3d1" stroke-width="2"/>`;

  // ── Pac ──
  const mouth = (open, r = 6.6) => `<path d="M0 0 L${(r * Math.cos(open)).toFixed(2)} ${(-r * Math.sin(open)).toFixed(2)} A${r} ${r} 0 1 0 ${(r * Math.cos(open)).toFixed(2)} ${(r * Math.sin(open)).toFixed(2)} Z" fill="${C.y}"/>`;
  const pacLog = S.pac.log, ini = pacLog[0];
  const pacMove = A.add(moveKf(pacLog, ini));
  const pacRot = A.add(A.steps(dirEv(pacLog), ini.dir, (v) => `transform:rotate(${ANG[v]}deg)`));
  // boca fechada antes do PRONTO, nas pausas de comer fantasma e depois do fim
  const pausas = S.ev.pausa.flatMap(([a, b]) => [[a, 0], [b, 1]]);
  const andaEv = [[PRONTO, 1], ...pausas, [fim, 0]];
  const parado = A.add(A.steps(andaEv, 0, (v) => `opacity:${v ? 0 : 1}`));
  const andando = A.add(A.steps(andaEv, 0, (v) => `opacity:${v}`));
  const sP = posEm(pacLog, tSnap);
  // some quando o labirinto termina de piscar e reaparece no começo junto com o calendário
  const pacSome = A.add(`0%,${A.pct(tFlash + 1.8)}%{opacity:1}${A.pct(tFlash + 1.801)}%,${A.pct(tRefil + 0.3)}%{opacity:0}${A.pct(tRefil + 0.301)}%,100%{opacity:1}`);
  const pac = `<g class="a" style="animation-name:${pacSome};animation-timing-function:steps(1)"><g class="a" style="animation-name:${pacMove};transform:translate(${X(sP.x).toFixed(1)}px,${Y(sP.y).toFixed(1)}px)"><g class="a" style="animation-name:${pacRot};animation-timing-function:steps(1);transform:rotate(${ANG[sP.dir]}deg)">
    <g class="a" style="animation-name:${andando};animation-timing-function:steps(1)"><g class="m1">${mouth(0.75)}</g><g class="m2">${mouth(0.08)}</g></g>
    <g class="a rm-hide" style="animation-name:${parado};animation-timing-function:steps(1)" opacity="0"><circle r="6.6" fill="${C.y}"/></g></g></g></g>`;

  // ── fantasmas ──
  const corpo = (fill, cls = '') => `<path class="${cls}" d="M-6.5 6.5V-.5A6.5 6.5 0 0 1 6.5 -.5V6.5L4.3 4.6 2.2 6.5 0 4.6-2.2 6.5-4.3 4.6Z" fill="${fill}"/>`;
  const PUP = { R: [1.1, 0], L: [-1.1, 0], U: [0, -1.2], D: [0, 1.2] };
  const pupT = (dir) => `transform:translate(${PUP[dir][0]}px,${PUP[dir][1]}px)`;
  const look = (st) => (st === 'fright' ? 'f' : st === 'eyes' ? 'e' : 'n');
  // fim de cada susto: hora da pastilha + duração (para piscar no último 1,6 s)
  const sustos = S.ev.fimSusto.length ? S.ev.fimSusto : S.ev.pastilha.map((p) => p[0] + FRIGHT);
  let ghosts = '';
  S.fant.forEach((g) => {
    const log = g.log, ini = log[0];
    const mv = A.add(moveKf(log, ini));
    // estados com piscada
    const est = []; let last = 'n';
    log.forEach((p) => { if (p.t > fim) return; let v = look(p.st); if (v !== last) { est.push([p.t, v]); last = v; } });
    const ev2 = []; est.forEach(([t, v], i) => {
      ev2.push([t, v]);
      if (v === 'f') { const fimS = sustos.find((s) => s > t + 1e-6) ?? t + FRIGHT, prox = est[i + 1]?.[0] ?? Infinity; if (fimS - 1.6 < prox) ev2.push([Math.max(t, fimS - 1.6), 'b']); }
    });
    ev2.sort((a, b) => a[0] - b[0]);
    const vis = (alvo) => A.add(A.steps([...ev2, [fim, 'x'], [tRefil, 'n']], 'n', (v) => `opacity:${alvo.includes(v) ? 1 : 0}`));
    const dirs = dirEv(log);
    const pupId = A.add(A.steps(dirs, ini.dir, pupT));
    const sG = posEm(log, tSnap), lS = look(sG.st);
    const vNorm = vis(['n']), vFr = vis(['f']), vBl = vis(['b']), vEy = vis(['n', 'e']);
    const some = A.add(`0%,${A.pct(fim)}%{opacity:1}${A.pct(fim + 0.001)}%,${A.pct(tRefil)}%{opacity:0}${A.pct(tRefil + 0.001)}%,100%{opacity:1}`);
    ghosts += `<g class="a" style="animation-name:${some};animation-timing-function:steps(1)"><g class="a" style="animation-name:${mv};transform:translate(${X(sG.x).toFixed(1)}px,${Y(sG.y).toFixed(1)}px)">
      <g class="a" style="animation-name:${vNorm};animation-timing-function:steps(1)" opacity="${lS === 'n' ? 1 : 0}"><g class="sk1">${corpo(GC[g.nome])}</g><g class="sk2">${corpo(GC[g.nome]).replace('L4.3 4.6 2.2 6.5 0 4.6-2.2 6.5-4.3 4.6Z', 'L5.4 4.6 3.2 6.5 1.1 4.6-1.1 4.6-3.2 6.5-5.4 4.6Z')}</g></g>
      <g class="a" style="animation-name:${vFr};animation-timing-function:steps(1)" opacity="${lS === 'f' ? 1 : 0}">${corpo('#2f4fd8')}<rect x="-3.4" y="-2.4" width="2" height="2" fill="#f3e9d2"/><rect x="1.4" y="-2.4" width="2" height="2" fill="#f3e9d2"/><path d="M-4.4 3l1.5-1.2 1.5 1.2 1.4-1.2 1.4 1.2 1.5-1.2 1.5 1.2" fill="none" stroke="#f3e9d2" stroke-width="1"/></g>
      <g class="a rm-hide" style="animation-name:${vBl};animation-timing-function:steps(1)" opacity="0"><g class="pisca">${corpo('#2f4fd8', 'pb')}<rect x="-3.4" y="-2.4" width="2" height="2" fill="#ff5f57"/><rect x="1.4" y="-2.4" width="2" height="2" fill="#ff5f57"/></g></g>
      <g class="a" style="animation-name:${vEy};animation-timing-function:steps(1)" opacity="${lS === 'f' ? 0 : 1}"><circle cx="-2.5" cy="-1" r="2.1" fill="#fff"/><circle cx="2.5" cy="-1" r="2.1" fill="#fff"/><g class="a" style="animation-name:${pupId};animation-timing-function:steps(1);${pupT(sG.dir)}" fill="#1b2a4a"><circle cx="-2.5" cy="-1" r="1.1"/><circle cx="2.5" cy="-1" r="1.1"/></g></g>
    </g></g>`;
  });
  // comeu fantasma: anel, e a partir do segundo da mesma pastilha o "×n" da sequência (não vale ponto: o placar é só de contribuições)
  S.ev.comeFantasma.forEach(([t, , x, y, n]) => { anels += anel(A, t, X(x), Y(y), '#9fb4ff', 1.5, 5); if (n >= 2) pops += popup(A, t, X(x), y < 0.5 ? Y(y) + 17 : Y(y) - 9, `×${n}`, C.y, 14); });

  // ── clip: só dentro do labirinto, da porta e da casa (o túnel esconde quem atravessa) ──
  let clip = `<rect x="${ox}" y="${oy - 3}" width="${tunR[0] * P + P}" height="${7 * P + 6}"/>`;
  for (let c = tunR[0] + 1; c < COLS; c++) for (let r = 0; r < 7; r++) if (M.has(c, r)) clip += `<rect x="${ox + c * P}" y="${oy + r * P - 3}" width="${P + 3}" height="${P + 6}"/>`;
  clip += `<rect x="${gx(DOOR)}" y="${gy(7) - 2}" width="${P}" height="${hTop - gy(7) + 4}"/><rect x="${hL}" y="${hTop}" width="${hR - hL}" height="${hBot - hTop}"/>`;

  const shakeId = tremida(A, tRec, 1);
  const pronto = A.add(`0%,${A.pct(PRONTO - 0.05)}%{opacity:1}${A.pct(PRONTO)}%,${A.pct(tRefil + 0.5)}%{opacity:0}${A.pct(tRefil + 0.501)}%,100%{opacity:1}`);
  scoreEv.push([tRefil, 0]);
  const cx = W / 2;
  const body = `<defs><clipPath id="lab">${clip}</clipPath></defs>
  <text class="tt" x="28" y="39">Pac-Man de contribuições</text><text class="m sb" x="${W - 28}" y="38" text-anchor="end" style="font-size:11px" fill="${C.dim}">cada quadrado é um dia do último ano · os 4 maiores são pastilhas</text>
  <g class="a" style="animation-name:${shakeId}">
    ${meses}<g fill="${C.vazio}">${vazios}</g>${tiles}${walls}
    <g clip-path="url(#lab)">${ghosts}${pac}</g>${anels}${pops}
    <text class="a m rm-hide" style="animation-name:${pronto};animation-timing-function:steps(1);font-size:13px;font-weight:700;letter-spacing:.14em" x="${X(DOOR)}" y="${Y(5) + 4}" text-anchor="middle" fill="${C.y}" stroke="${C.bg}" stroke-width="4" paint-order="stroke">PRONTO!</text>
  </g>
  <g class="fz fzr" style="transform-origin:${cx}px ${Y(3)}px">${faixa(A, tRec + 0.05, cx, Y(3), `RECORDE · ${TOP[1]} contribuições em ${dm(TOP[0])}`)}</g>
  <g class="fz fzf" style="transform-origin:${cx}px ${Y(3)}px">${faixa(A, tFaixaFim, cx, Y(3), `TUDO LIMPO · ${fmt(TOTAL)} contribuições em ${ATIVOS.length} dias`, 3.3)}</g>
  <text class="lb lp" x="${ox}" y="${hudY}">PONTOS</text><g class="pts" style="transform-origin:${ox}px ${hudY + 6}px">${odometer(A, scoreEv, accSnap, 4, ox, hudY + 6, { milhar: true })}</g>
  <text class="lb lr" x="${ox + COLS * P}" y="${hudY}" text-anchor="end">RECORDE</text>
  <text class="m rv" x="${ox + COLS * P}" y="${hudY + 24}" text-anchor="end" style="font-size:15px;font-weight:600" fill="${C.y}">${TOP[1]} em ${dm(TOP[0])}</text>`;
  const css = A.css(`.pwb{animation:pwb .5s steps(1) infinite}@keyframes pwb{50%{opacity:.3}}
.m2{animation:ch .2s steps(1) infinite}.m1{animation:ch .2s steps(1) .1s infinite}@keyframes ch{50%{opacity:0}}
.sk2{animation:ch .3s steps(1) infinite}.sk1{animation:ch .3s steps(1) .15s infinite}
.pb{animation:pbk .4s steps(1) infinite}.halo{animation:halo 1.1s ease-out infinite;transform-box:fill-box;transform-origin:center}@keyframes halo{0%{opacity:.9;transform:scale(.75)}100%{opacity:0;transform:scale(1.6)}}@keyframes pbk{50%{fill:#f3f1ea}}${fxCss(T)}
@media (max-width:500px){.sb,.mes,.rp{display:none}.tt{font-size:24px}.lb{font-size:23px;letter-spacing:.04em}.pts{transform:scale(1.45)}.fz{transform:scale(1.6)}.rv{font-size:24px!important}.lp,.lr{transform:translateY(-4px)}.rv{transform:translateY(14px)}}`);
  const label = `Pac-Man de contribuições: o calendário do último ano vira um labirinto; o Pac-Man come os ${ATIVOS.length} dias com contribuição (${fmt(TOTAL)} contribuições) fugindo de quatro fantasmas, e os quatro maiores dias, com o recorde de ${TOP[1]} em ${dm(TOP[0])}, são as pastilhas de poder`;
  return { svg: frame(W, H, label, body, css), T, S, tRec, tSnap, fim };
}

const r = pacman();
const out = 'pacman.svg';
writeFileSync(join(here, '..', 'assets', out), r.svg);
console.log(out, `${r.T}s`, `${Math.round(r.svg.length / 1024)} KB`, '| semente', r.S.seed ?? process.argv[2], '| mortes', r.S.mortes, '| fantasmas comidos', r.S.ev.comeFantasma.length, '| recorde em', r.tRec.toFixed(1), '| fim', r.fim.toFixed(1));
console.log('pastilhas', r.S.ev.pastilha.map((p) => `${p[0].toFixed(1)}s(${p[3]})`).join(' '), '| fantasmas em', r.S.ev.comeFantasma.map((g) => `${g[0].toFixed(1)}s ${g[1]}`).join(', '));
