// Ficha do jogador: foto que alterna, nome, XP com as contribuições do último ano, habilidades e formação.
// Uso: node scripts/ficha.mjs (lê scripts/cal.json, grava assets/ficha.svg)
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const b64 = (f) => readFileSync(join(here, 'fontes', f)).toString('base64');
const FONTS = `@font-face{font-family:G;src:url(data:font/woff2;base64,${b64('geist.woff2')}) format('woff2');font-weight:100 900}@font-face{font-family:GM;src:url(data:font/woff2;base64,${b64('geistmono.woff2')}) format('woff2');font-weight:100 900}`;
const C = { bg: '#101216', edge: '#23272f', ink: '#ecebe4', muted: '#a2a6af', dim: '#878d97', y: '#ffd43b', t: '#5fd8c4', r: '#ff8a86', b: '#58a6ff' };
const BASE = `.tt{font-family:G,-apple-system,'Segoe UI',sans-serif;font-size:16px;font-weight:700;letter-spacing:-.01em;fill:#ecebe4}text{font-family:G,-apple-system,'Segoe UI',Helvetica,Arial,sans-serif}.m{font-family:GM,ui-monospace,Menlo,Consolas,monospace}.lb{font-family:GM,ui-monospace,Menlo,monospace;font-size:11px;letter-spacing:.12em;fill:${C.dim}}@media (prefers-reduced-motion:reduce){*{animation:none!important}}`;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const frame = (W, H, label, body, css) => `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}"><title>${label}</title><style>${FONTS}${BASE}${css}</style><defs><clipPath id="r"><rect width="${W}" height="${H}" rx="16"/></clipPath></defs><g clip-path="url(#r)"><rect width="${W}" height="${H}" fill="${C.bg}"/>${body}</g><rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="15.5" fill="none" stroke="${C.edge}"/></svg>`;
function anim(T) {
  const kf = []; let n = 0;
  const pct = (t) => Math.max(0, Math.min(100, (t / T) * 100)).toFixed(2);
  return { pct, add(body) { const id = 'k' + n++; kf.push(`@keyframes ${id}{${body}}`); return id; },
    show(t, { dy = 6 } = {}) { return this.add(`0%,${pct(t)}%{opacity:0;transform:translateY(${dy}px)}${pct(t + 0.35)}%,${pct(T - 0.8)}%{opacity:1;transform:none}${pct(T - 0.3)}%,100%{opacity:0}`); },
    once(t, { dy = 6 } = {}) { return this.add(`0%,${pct(t)}%{opacity:0;transform:translateY(${dy}px)}${pct(t + 0.35)}%,100%{opacity:1;transform:none}`); },
    css: (extra = '') => `.a{animation-duration:${T}s;animation-iteration-count:infinite;animation-fill-mode:both;transform-box:fill-box;transform-origin:center}${kf.join('')}${extra}` };
}
const CAL = JSON.parse(readFileSync(join(here, 'cal.json'), 'utf8'));
const TOTAL = CAL.flat().reduce((t, d) => t + d[1], 0).toLocaleString('pt-BR');
// história da ficha: do código sem ajuda até o equilíbrio com a IA, uma conquista por personagem
const SLIDES = [
  ['s0.jpg', 'HELLO, WORLD', 'primeiro código, sem ajuda'],
  ['s1.jpg', 'FUNDAÇÃO', 'o porquê antes do como'],
  ['s2.jpg', 'NOVO ALIADO', 'a IA entrou no time'],
  ['s3.jpg', 'DESCONFIADO', 'leu o código antes de aceitar'],
  ['s4.jpg', 'EQUILÍBRIO', 'metade IA, inteiro no comando'],
].map(([f, t, d]) => [`data:image/jpeg;base64,${readFileSync(join(here, 'fotos', f)).toString('base64')}`, t, d]);
const IA_DESDE = 2; // a conquista em que o "+ IA" acende na classe

const PROJ = [
  ['DARM · Furukawa · Lightera', 'monitoramento de redes ópticas em tempo real'],
  ['DARM Labs', 'arquitetura front-end, Design System e code review'],
  ['UpClinic', 'SaaS clínico com painel TV, filas e chamadas'],
  ['UpLicita', 'licitações, compras e fornecedores com IA'],
  ['Minha Grana', 'finanças pessoais com dashboards e projeções'],
  ['PanicBoard', 'quadro de demandas de código aberto'],
];

// ───────── 1 · Ficha de personagem ─────────
function ficha() {
  const W = 840, H = 372, T = 17.5;
  const A = anim(T);
  const px = 28, py = 64, ps = 176;
  const skills = ['Python', 'FastAPI', 'React', 'Angular', 'Next.js', 'TypeScript', 'Java', 'Docker', 'Spring Boot', 'Supabase', 'WebSocket', 'Playwright'];
  let chips = '', x = 258, y = 232;
  skills.forEach((s, i) => {
    const w = s.length * 7.3 + 22;
    if (x + w > W - 28) { x = 258; y += 30; }
    chips += `<g class="o ch" style="animation-name:${A.once(0.1 + i * 0.045, { dy: 0 })}"><rect x="${x}" y="${y}" width="${w}" height="22" rx="4" fill="#171b22" stroke="#2b313a"/><text class="m" x="${x + 11}" y="${y + 15}" style="font-size:12px" fill="${C.ink}">${s}</text></g>`;
    x += w + 6;
  });
  const linhasMob = []; let cur = '';
  skills.forEach((k) => { if ((cur ? cur + ' · ' : '').length + k.length > 36) { linhasMob.push(cur); cur = k; } else cur = cur ? cur + ' · ' + k : k; });
  linhasMob.push(cur);
  // no celular cabem 3 linhas acima da formação: o que passa disso fica só no computador (escondido, nunca encolhido)
  linhasMob.length = Math.min(linhasMob.length, 3);
  const mchips = `<g class="mchips">${linhasMob.map((l, k) => `<text class="m" x="258" y="${254 + k * 29}" style="font-size:25px" fill="${C.ink}">${l}</text>`).join('')}</g>`;
  let quests = '';
  PROJ.forEach(([n], i) => {
    const qy = 96 + i * 22;
    quests += `<g class="o" style="animation-name:${A.once(1.4 + i * 0.2, { dy: 0 })}"><text class="m" x="${W - 222}" y="${qy}" style="font-size:12px"><tspan fill="${C.t}">✓</tspan><tspan fill="${C.ink}" dx="8">${esc(n)}</tspan></text></g>`;
  });
  // troca de personagem, como na tela de seleção: o atual sai pela esquerda, o próximo entra pela direita,
  // com flash, faixa de varredura, a moldura dando um pulo e as setas piscando. 3,2 s cada.
  const N = SLIDES.length, P = T / N, D = 0.3, OFF = ps + 8;
  // aviso de conquista: sobe pela base da foto logo depois que o personagem chega, brilha e desce antes da troca.
  // Faixa de 40 px (só pega a camisa) + etiqueta "CONQUISTA" de 15 px no canto esquerdo.
  const ty = py + ps - 40, TAB = 15, SOBE = 40 + TAB + 2;
  const trofeu = (x, y) => `<g transform="translate(${x} ${y})" fill="${C.y}"><path d="M3 0h6v4a3 3 0 0 1-6 0z"/><path d="M3 1.2H1v1.2a2.2 2.2 0 0 0 2.3 2.2M9 1.2h2v1.2a2.2 2.2 0 0 1-2.3 2.2" fill="none" stroke="${C.y}" stroke-width="1.1"/><rect x="5.3" y="6.8" width="1.4" height="2"/><rect x="3.3" y="8.8" width="5.4" height="1.7" rx=".4"/></g>`;
  // o aviso fica preso à imagem e desliza com ela na troca (sem movimento próprio); só o brilho passa depois que pousa
  const avisos = [];
  SLIDES.forEach(([, t, d], i) => {
    const pousa = i * P + 0.1;
    const brilho = `0%,${A.pct(pousa)}%{transform:translateX(-40px)}${A.pct(pousa + 0.6)}%,100%{transform:translateX(${ps + 40}px)}`;
    avisos[i] = `<g class="cp">
      <path d="M${px} ${ty}V${ty - TAB + 3}a3 3 0 0 1 3-3h71a3 3 0 0 1 3 3V${ty}z" fill="${C.y}"/>
      <text class="m" x="${px + 6}" y="${ty - 4}" style="font-size:10px;font-weight:700;letter-spacing:.12em" fill="${C.bg}">CONQUISTA</text>
      <rect x="${px}" y="${ty}" width="${ps}" height="40" fill="#0b0d10" opacity=".9"/>
      <rect x="${px}" y="${ty}" width="${ps}" height="1.2" fill="${C.y}"/>
      <g clip-path="url(#avs)"><path class="a" style="animation-name:${A.add(brilho)};transform:translateX(-40px)" d="M${px} ${ty}h22l-14 40h-22z" fill="url(#sh)"/></g>
      ${trofeu(px + 8, ty + 7)}
      <text class="m" x="${px + 25}" y="${ty + 16}" style="font-size:11px;font-weight:700;letter-spacing:.08em" fill="${C.y}">${esc(t)}</text>
      <text x="${px + 8}" y="${ty + 32}" style="font-size:11px" fill="${C.ink}">${esc(d)}</text>
    </g>`;
  });
  const img = (u) => `<image href="${u}" x="${px}" y="${py}" width="${ps}" height="${ps}" preserveAspectRatio="xMidYMid slice"/>`;
  const tx = (v) => `{transform:translateX(${v}px)}`;
  const EASE = 'animation-timing-function:cubic-bezier(.7,0,.25,1)';
  let slides = '';
  SLIDES.forEach(([u], i) => {
    const inA = i * P - D, inB = i * P, outA = (i + 1) * P - D, outB = (i + 1) * P;
    let kf;
    if (i === 0) kf = `0%${tx(0)}${A.pct(outA)}%${tx(0)}${A.pct(outB)}%${tx(-OFF)}${A.pct(outB + 0.01)}%${tx(OFF)}${A.pct(T - D)}%${tx(OFF)}100%${tx(0)}`;
    else if (i === N - 1) kf = `0%,${A.pct(inA)}%${tx(OFF)}${A.pct(inB)}%${tx(0)}${A.pct(outA)}%${tx(0)}100%${tx(-OFF)}`;
    else kf = `0%,${A.pct(inA)}%${tx(OFF)}${A.pct(inB)}%${tx(0)}${A.pct(outA)}%${tx(0)}${A.pct(outB)}%${tx(-OFF)}${A.pct(outB + 0.01)}%,100%${tx(OFF)}`;
    const extra = i === 0 ? `<rect class="scan" x="${px}" y="${py}" width="${ps}" height="3" fill="${C.t}" opacity=".35"/>` : '';
    slides += `<g class="a" style="animation-name:${A.add(kf)};${EASE};transform:translateX(${i === 0 ? 0 : OFF}px)">${img(u)}${extra}${avisos[i]}</g>`;
  });
  // instantes de troca (o último é a volta para a foto)
  const sw = Array.from({ length: N }, (_, k) => (k + 1) * P);
  const pulsos = (on, off, depois = 0.14) => '0%{' + off + '}' + sw.map((t) => `${A.pct(t - D - 0.01)}%{${off}}${A.pct(t - D / 2)}%{${on}}${A.pct(Math.min(T, t + depois))}%{${off}}`).join('') + '100%{' + off + '}';
  const flash = `<rect class="a fx-t" style="animation-name:${A.add(pulsos('opacity:.55', 'opacity:0'))}" x="${px}" y="${py}" width="${ps}" height="${ps}" fill="#fff" opacity="0"/>`;
  const varre = `<rect class="a fx-t" style="animation-name:${A.add('0%{opacity:0}' + sw.map((t) => `${A.pct(t - D - 0.01)}%{opacity:0;transform:translateY(0)}${A.pct(t - D)}%{opacity:.9;transform:translateY(0)}${A.pct(Math.min(T, t + 0.15))}%{opacity:0;transform:translateY(${ps}px)}`).join('') + '100%{opacity:0}')};transform-box:view-box;transform-origin:0 0" x="${px}" y="${py}" width="${ps}" height="5" fill="${C.t}" opacity="0"/>`;
  const molduraId = A.add(pulsos('transform:scale(1.05);stroke-width:3', 'transform:scale(1);stroke-width:2', 0.22));
  const setaId = (d) => A.add(pulsos(`transform:translateX(${d}px);opacity:1`, 'transform:translateX(0);opacity:.45', 0.25));
  const setas = `<g class="dt"><path class="a" style="animation-name:${setaId(-4)}" opacity=".45" d="M${px - 10} ${py + ps / 2 - 7} l-7 7 7 7z" fill="${C.dim}"/><path class="a" style="animation-name:${setaId(4)}" opacity=".45" d="M${px + ps + 10} ${py + ps / 2 - 7} l7 7 -7 7z" fill="${C.dim}"/></g>`;
  let dotsOn = '';
  SLIDES.forEach((_, i) => {
    const a = i * P - D / 2, b = (i + 1) * P - D / 2;
    const kf = i === 0 ? `0%,${A.pct(b - 0.01)}%{opacity:1}${A.pct(b)}%,${A.pct(T - D / 2 - 0.01)}%{opacity:0}${A.pct(T - D / 2)}%,100%{opacity:1}` : `0%,${A.pct(a - 0.01)}%{opacity:0}${A.pct(a)}%,${A.pct(Math.min(b, T) - 0.01)}%{opacity:1}${A.pct(Math.min(b, T))}%,100%{opacity:0}`;
    dotsOn += `<circle class="a" style="animation-name:${A.add(kf)};animation-timing-function:steps(1)" ${i ? 'opacity="0"' : ''} cx="${px + 5 + i * 14}" cy="${py + ps + 14}" r="3.5" fill="${C.y}"/>`;
  });
  const dots = SLIDES.map((_, i) => `<circle cx="${px + 5 + i * 14}" cy="${py + ps + 14}" r="3.5" fill="#2a3038"/>`).join('') + dotsOn;
  // "+ IA" na classe: acende quando a conquista NOVO ALIADO pousa e fica até a volta para a foto.
  // Duas linhas trocadas em degrau (a de baixo é o estado parado, para celular e movimento reduzido).
  const liga = IA_DESDE * P + 0.1, desliga = T - 0.15, ADV = 13 * 0.6; // Geist Mono: avanço de 0,6 em
  const iaX = 258 + 'classe Full Stack '.length * ADV;
  const degrau = (on, off) => A.add(`0%,${A.pct(liga - 0.01)}%{${off}}${A.pct(liga)}%,${A.pct(desliga - 0.01)}%{${on}}${A.pct(desliga)}%,100%{${off}}`);
  const iaBrilho = A.add(`0%,${A.pct(liga - 0.01)}%{opacity:0;transform:scale(1)}${A.pct(liga)}%{opacity:.7;transform:scale(1.18)}${A.pct(liga + 0.7)}%,${A.pct(desliga - 0.01)}%{opacity:.18;transform:scale(1)}${A.pct(desliga)}%,100%{opacity:0;transform:scale(1)}`);
  const classe = `<rect class="a ia-b" style="animation-name:${iaBrilho}" opacity="0" x="${iaX - 3}" y="120" width="${4 * ADV + 6}" height="17" rx="4" fill="${C.t}"/>
  <text class="m cl a ia-a" style="font-size:13px;animation-name:${degrau('opacity:0', 'opacity:1')};animation-timing-function:steps(1)" x="258" y="132" fill="${C.muted}">classe <tspan fill="${C.ink}" font-weight="600">Full Stack</tspan>  ·  web e SaaS</text>
  <text class="m cl a ia-b" style="font-size:13px;animation-name:${degrau('opacity:1', 'opacity:0')};animation-timing-function:steps(1)" opacity="0" x="258" y="132" fill="${C.muted}">classe <tspan fill="${C.ink}" font-weight="600">Full Stack</tspan> <tspan fill="${C.t}" font-weight="700">+ IA</tspan>  ·  web e SaaS</text>`;
  // a ficha fica completa antes de 1 s (chips até ~0,95 s, barra até 0,8 s): ninguém vê a ficha vazia ao abrir
  const xpBar = A.add(`0%,${A.pct(0.1)}%{transform:scaleX(0)}${A.pct(0.8)}%,100%{transform:scaleX(1)}`);
  const body = `
  <text class="m p1" x="${W - 28}" y="42" text-anchor="end" style="font-size:11px" fill="${C.dim}">P1</text>
  <rect class="a" style="animation-name:${molduraId}" x="${px - 4}" y="${py - 4}" width="${ps + 8}" height="${ps + 8}" rx="6" fill="none" stroke="${C.y}" stroke-width="2"/>
  <clipPath id="av"><rect x="${px}" y="${py}" width="${ps}" height="${ps}" rx="3"/></clipPath>
  <clipPath id="avs"><rect x="${px}" y="${ty}" width="${ps}" height="40"/></clipPath>
  <linearGradient id="sh" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
  <g clip-path="url(#av)">${slides}${varre}${flash}</g>${setas}
  <g class="dt">${dots}</g>
  <text class="m nl" x="${px}" y="${py + ps + 30}" style="font-size:11px" fill="${C.dim}">NÍVEL</text><text class="lv" x="${px}" y="${py + ps + 60}" style="font-size:30px;font-weight:800" fill="${C.ink}">3 anos</text>
  <text class="m dl" x="${px}" y="${py + ps + 80}" style="font-size:11px" fill="${C.muted}">de experiência</text>
  <text class="nm" x="256" y="104" style="font-size:33px;font-weight:800;letter-spacing:-.03em" fill="${C.ink}">Emanoel Rodrigues</text>
  ${classe}
  <text class="m xl" x="258" y="172" style="font-size:11px" fill="${C.dim}">XP · CONTRIBUIÇÕES NO ÚLTIMO ANO</text>
  <g class="xb"><rect x="258" y="182" width="480" height="12" rx="6" fill="#1a1f26"/>
  <rect class="o" style="animation-name:${xpBar};transform-origin:left" x="258" y="182" width="480" height="12" rx="6" fill="${C.t}"/></g>
  <text class="m xn" x="748" y="193" style="font-size:12px;font-weight:600" fill="${C.ink}">${TOTAL}</text>
  <text class="m hl" x="258" y="224" style="font-size:11px" fill="${C.dim}">HABILIDADES</text>
  ${chips}${mchips}
  <text class="m fl" x="258" y="${y + 52}" style="font-size:11px" fill="${C.dim}">FORMAÇÃO</text>
  <text class="fm" x="258" y="${y + 74}" style="font-size:14px" fill="${C.ink}">Análise e Desenvolvimento de Sistemas · IFCE <tspan fill="${C.t}">✓</tspan></text>
    <text class="m start" x="${W - 28}" y="${H - 26}" text-anchor="end" style="font-size:13px;font-weight:600" fill="${C.y}">PRESSIONE START ▾</text>`;
  return frame(W, H, 'Ficha de jogador do Emanoel Rodrigues', body, A.css(`.o{animation-duration:${T}s;animation-iteration-count:1;animation-fill-mode:both;transform-box:fill-box;transform-origin:center}.mchips{display:none}@media (prefers-reduced-motion:reduce){.fx-t{display:none}}@media (prefers-reduced-motion:reduce){rect.ia-b,.ia-a{display:none}text.ia-b{opacity:1}}@media (max-width:720px){.cp,.dt,rect.ia-b,.hl,.fl,.start,.p1{display:none!important}.ch{display:none}.mchips{display:inline}.nm{font-size:50px!important}.cl{font-size:25px!important}.xl,.hl,.fl,.nl,.dl{font-size:25px!important}.nl{transform:translateY(7px)}.lv{transform:translateY(10px)}.dl{transform:translateY(17px)}.xn{font-size:26px!important;transform:translate(-14px,3px)}.xb{transform:scaleX(.97);transform-origin:258px 0}.fm{font-size:25px!important;transform:translateY(10px)}.lv{font-size:36px!important}}.start{animation:blink 1.2s steps(1) infinite}@keyframes blink{50%{opacity:.6}}.scan{animation:scan 3s linear infinite}@keyframes scan{from{transform:translateY(0)}to{transform:translateY(${ps - 3}px)}}`));
}

writeFileSync(join(here, '..', 'assets', 'ficha.svg'), ficha());

console.log('ok');
