// Escolha sua fase v2: 12 fases, as do currículo de 05/11 e os projetos próprios, com período, tipo e cadeado nos projetos de código privado. Não depende dos dados; usa as fontes completas (tem "ô").
// Uso: node scripts/fases.mjs (grava assets/fases.svg e scripts/fases-lista.html, a lista em texto do README)
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const b64 = (f) => readFileSync(join(here, 'fontes', 'completas', f)).toString('base64');
const FONTS = `@font-face{font-family:G;src:url(data:font/woff2;base64,${b64('geist.woff2')}) format('woff2');font-weight:100 900}@font-face{font-family:GM;src:url(data:font/woff2;base64,${b64('geistmono.woff2')}) format('woff2');font-weight:100 900}`;
const C = { bg: '#101216', edge: '#23272f', ink: '#ecebe4', muted: '#a2a6af', dim: '#878d97', y: '#ffd43b', t: '#5fd8c4', r: '#ff8a86', card: '#171a20', cardEdge: '#2a2e36' };
const BASE = `.tt{font-family:G,-apple-system,'Segoe UI',sans-serif;font-size:16px;font-weight:700;letter-spacing:-.01em;fill:#ecebe4}text{font-family:G,-apple-system,'Segoe UI',Helvetica,Arial,sans-serif}.m{font-family:GM,ui-monospace,Menlo,Consolas,monospace}.lb{font-family:GM,ui-monospace,Menlo,monospace;font-size:11px;letter-spacing:.12em;fill:${C.dim}}@media (prefers-reduced-motion:reduce){*{animation:none!important}}`;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const frame = (W, H, label, body, css) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}"><title>${label}</title><style>${FONTS}${BASE}${css}</style><defs><clipPath id="r"><rect width="${W}" height="${H}" rx="16"/></clipPath></defs><g clip-path="url(#r)"><rect width="${W}" height="${H}" fill="${C.bg}"/>${body}</g><rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="15.5" fill="none" stroke="${C.edge}"/></svg>`;
const pctOf = (T) => (t) => Math.max(0, Math.min(100, (t / T) * 100)).toFixed(2);

const wrap = (s, n) => { const out = []; let line = ''; for (const w of s.split(' ')) { if ((line + ' ' + w).trim().length > n) { out.push(line.trim()); line = w; } else line += ' ' + w; } out.push(line.trim()); return out; };
const PRIV = true;
const EXP = [
  { n: 'Qintess', s: 'Analista Desenvolvedor I', p: 'set 2026 até hoje', k: 'emprego', priv: PRIV, d: 'Desenvolvimento e evolução do aplicativo SEI.', tags: ['em andamento'] },
  { n: 'Radar', demo: 'https://radar-de-vagas-demo.vercel.app', s: 'busca de vagas', p: 'dez 2026 até hoje', k: 'projeto próprio', priv: PRIV, d: 'Junta vagas de tecnologia, dá uma nota explicada a cada uma e adapta o currículo a cada vaga, sem inventar nada.', tags: ['Python', 'SQLite', 'JavaScript'] },
  { n: 'PanicBoard', url: 'https://github.com/emanoel-rodrigues-dev/panicboard', demo: 'https://emanoel-rodrigues-dev.github.io/panicboard/', s: 'código aberto', p: 'nov 2026', k: 'projeto próprio', priv: false, d: 'Quadro de demandas para quem toca vários projetos, que reage quando um prazo aperta.', tags: ['React', 'TypeScript', 'Supabase'] },
  { n: 'ACT', s: 'Analista de Suporte', p: 'ago a set 2026', k: 'emprego', priv: false, d: 'Analista de suporte em regime CLT, antes de entrar na Qintess.', tags: ['suporte'] },
  { n: 'APRECIA', s: 'DARM Labs · líder técnico', p: 'ago 2026', k: 'P&D', priv: PRIV, d: 'Precificação e recomendação de promoções para farmácias: arquitetura, dashboards, alertas e integrações.', tags: ['liderança', 'arquitetura', 'IA'] },
  { n: 'RHIA', s: 'IFCE', p: 'jul 2026 até hoje', k: 'P&D', priv: PRIV, d: 'Plataforma de RH com IA para recrutamento, triagem, entrevistas automatizadas e ranking de candidatos.', tags: ['IA', 'APIs', 'LGPD'] },
  { n: 'Minha Grana', s: 'finanças pessoais', p: 'abr 2026 até hoje', k: 'projeto próprio', priv: PRIV, d: 'Finanças pessoais com dashboard, contas a pagar e receber, cartões com parcelas e projeção de 30 dias.', tags: ['React', 'Supabase', 'gráficos'] },
  { n: 'Freelas', s: 'UpClinic · UpLicita · Jôjô Make', p: 'mar a jul 2026', k: 'freela', priv: PRIV, d: 'Três sistemas sob encomenda: SaaS clínico com painel de TV, gestão de licitações com IA, estoque e vendas de cosméticos.', tags: ['React', 'Supabase', 'Vitest'] },
  { n: 'DARM Labs', s: 'líder de front-end', p: 'nov 2025 a jun 2026', k: 'P&D', priv: PRIV, d: 'Liderança técnica de front-end: arquitetura, componentização, Design System, code review e padrões de qualidade.', tags: ['liderança', 'Design System', 'code review'] },
  { n: 'MAESTRO', s: 'DARM Labs', p: 'jul 2024 a jul 2025', k: 'P&D', priv: PRIV, d: 'Front-end de uma plataforma que organiza requisitos, código, testes e documentação.', tags: ['Next.js', 'TypeScript', 'Vercel'] },
  { n: 'BookTrade', s: 'co-criador · PO e full stack', p: 'fev 2024 a mai 2026', k: 'projeto próprio', priv: PRIV, d: 'Compra, venda e troca de livros entre estudantes. Como PO e full stack, defini funcionalidades, fluxos e regras de negócio e desenvolvi a plataforma.', tags: ['produto', 'React', 'Spring Boot'] },
  { n: 'Lightera', s: 'OSP · Event Handler · Insights', p: 'jan 2024 a jun 2026', k: 'P&D', priv: PRIV, d: 'Full stack pela DARM Labs com a Furukawa: monitoramento em tempo real de redes ópticas e GPON, com React, Angular, APIs REST, WebSocket e Spring Boot.', tags: ['React · Angular', 'Spring Boot', 'WebSocket'] },
];
const cadeado = (x, y, col, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})" fill="none" stroke="${col}" stroke-width="1.6"><rect x="0" y="5" width="10" height="8" rx="1.5" fill="${col}" stroke="none"/><path d="M2.4 5.5V3.6a2.6 2.6 0 0 1 5.2 0v1.9"/></g>`;

function fases() {
  const N = EXP.length, W = 840, H = 428;
  const dur = EXP.map((e) => +(1.6 + e.d.split(' ').length / 4.2).toFixed(2));
  const ini = dur.map((_, i) => dur.slice(0, i).reduce((a, b) => a + b, 0));
  // a imagem começa a animar quando a página abre, não quando a pessoa chega nela: na primeira volta a Qintess
  // segura ESPERA s a mais (contagem "próxima fase em N" e o primeiro tracinho enchendo devagar); da segunda volta em diante, ciclo normal
  const ESPERA = 7;
  const T = +dur.reduce((a, b) => a + b, 0).toFixed(2), pct = pctOf(T);
  const tw = 192, th = 45, gx = 10, gy = 8, ox = 28, oy = 72, linhas = Math.ceil(N / 2); // 6 linhas de 45 cabem onde cabiam 5 de 54
  let tiles = '', panels = '', kf = '';
  const pos = (i) => [ox + (i % 2) * (tw + gx), oy + Math.floor(i / 2) * (th + gy)];
  EXP.forEach((e, i) => {
    const [x, y] = pos(i), atual = /hoje/.test(e.p) && e.k === 'emprego';
    tiles += `<g><rect x="${x}" y="${y}" width="${tw}" height="${th}" rx="10" fill="${C.card}" stroke="${atual ? '#4a4320' : C.cardEdge}"/>
      <text class="m tf" x="${x + 12}" y="${y + 16}" style="font-size:9.5px" fill="${C.dim}">FASE ${N - i}</text>${e.priv ? `<g class="lk">${cadeado(x + tw - 21, y + 24, '#5b616b', 0.9)}</g>` : ''}
      <text class="tn" x="${x + 12}" y="${y + 36}" style="font-size:15px;font-weight:700" fill="${C.ink}">${esc(e.n)}</text>
      <text class="m tp" x="${x + tw - 12}" y="${y + 16}" text-anchor="end" style="font-size:9.5px" fill="${atual ? C.y : C.dim}">${esc(e.p.replace(/([a-z]{3}) 20(\d\d)/g, '$1 $2'))}</text></g>`;
    const a = ini[i], b = a + dur[i];
    kf += `@keyframes p${i}{0%,${pct(Math.max(0, a - 0.01))}%{opacity:0;transform:translateX(10px)}${pct(a + 0.15)}%,${pct(b - 0.15)}%{opacity:1;transform:none}${pct(b)}%,100%{opacity:0;transform:translateX(-10px)}}`;
    if (i === 0) kf = kf.replace(`@keyframes p0{0%,0.00%{opacity:0;transform:translateX(10px)}`, `@keyframes p0{0%{opacity:0;transform:translateX(10px)}`);
    const px = 460, lines = wrap(e.d, 44), ty = 232 + lines.length * 22;
    // sem sobretítulo: o período vai na linha do cargo (no celular, linha própria), em amarelo só na fase atual
    const per = (p) => p.replace(/([a-z]{3}) 20(\d\d)/g, '$1 $2');
    const chip = (tx, txt, col, lock) => { const w = txt.length * 7.2 + 22 + (lock ? 16 : 0); return [w, `<rect x="${tx}" y="186" width="${w}" height="22" rx="11" fill="none" stroke="${C.cardEdge}"/>${lock ? cadeado(tx + 10, 190, col, 0.85) : ''}<text class="m" x="${tx + 11 + (lock ? 16 : 0)}" y="201" style="font-size:11px" fill="${col}">${esc(txt)}</text>`]; };
    // chip de tipo em tinta (DESIGN.md: o amarelo fica para recorde, fase atual e convite)
    const [w1, c1] = chip(px, e.k, C.ink, false), [, c2] = e.priv ? chip(px + w1 + 8, 'código privado', C.dim, true) : [0, ''];
    panels += `<g class="pn${i === 0 ? ' pn0' : ''}" style="${i === 0 ? `animation:p0 ${T}s ${ESPERA}s infinite both,hd ${ESPERA + 0.3}s linear 1` : `animation-name:p${i}`}">
      <text class="pt" x="${px - 2}" y="140" style="font-size:32px;font-weight:800;letter-spacing:-.03em" fill="${C.ink}">${esc(e.n)}</text>
      <text class="m su${e.s.length >= 24 ? ' sl' : ''}" x="${px}" y="164" style="font-size:12px" fill="${C.dim}">${esc(e.s)}<tspan class="pd"> · <tspan fill="${i === 0 ? C.y : C.dim}">${esc(per(e.p))}</tspan></tspan></text><text class="m sp" x="${px}" y="${e.s.length >= 24 ? 224 : 194}" style="font-size:25px" fill="${i === 0 ? C.y : C.dim}">${esc(per(e.p))}</text>${e.s.length >= 24 ? (() => {
        // no celular (25 px) o cargo longo passaria da borda: quebra em duas linhas no "·" que equilibra melhor
        const sep = e.s.includes(' · ') ? ' · ' : ' ', p = e.s.split(sep); let mel = null;
        for (let k = 1; k < p.length; k++) { const a = p.slice(0, k).join(sep), z = p.slice(k).join(sep); if (!mel || Math.max(a.length, z.length) < Math.max(mel[0].length, mel[1].length)) mel = [a, z]; }
        return `<text class="m su2" style="font-size:25px" fill="${C.dim}"><tspan x="${px}" y="164">${esc(mel[0])}</tspan><tspan x="${px}" y="194">${esc(mel[1])}</tspan></text>`;
      })() : ''}
      <g class="ch">${c1}${c2}</g>
      <g class="ds">${lines.map((l, k) => `<text x="${px}" y="${238 + k * 22}" style="font-size:15px" fill="${C.muted}">${esc(l)}</text>`).join('')}</g>
      <g class="tg">${(() => { let tx = px, out = ''; e.tags.forEach((t) => { const w = t.length * 7.2 + 22; out += `<rect x="${tx}" y="${ty}" width="${w}" height="24" rx="12" fill="none" stroke="${C.cardEdge}"/><text class="m" x="${tx + 11}" y="${ty + 16}" style="font-size:11.5px" fill="${C.t}">${esc(t)}</text>`; tx += w + 8; }); return out; })()}</g>
    </g>`;
  });
  // barra de progresso em segmentos (tipo stories): a fase atual enche no tempo dela
  const bx0 = 460, bw = 352, bg = 4, sw = (bw - (N - 1) * bg) / N, by = 72;
  let barra = '';
  EXP.forEach((e, i) => {
    const a = ini[i], b = a + dur[i], x = bx0 + i * (sw + bg);
    kf += `@keyframes sg${i}{0%,${pct(a)}%{transform:scaleX(0)}${pct(b)}%,100%{transform:scaleX(1)}}`;
    barra += `<rect x="${x.toFixed(1)}" y="${by}" width="${sw.toFixed(1)}" height="3" rx="1.5" fill="${C.cardEdge}"/><rect class="sg" style="animation-name:sg${i}" x="${x.toFixed(1)}" y="${by}" width="${sw.toFixed(1)}" height="3" rx="1.5" fill="${C.y}"/>${i === 0 ? `<rect class="hs" x="${x.toFixed(1)}" y="${by}" width="${sw.toFixed(1)}" height="3" rx="1.5" fill="${C.y}"/>` : ''}`;
  });
  let cur = '';
  EXP.forEach((e, i) => { const [x, y] = pos(i); const a = ini[i]; cur += `${pct(a)}%{transform:translate(${x - 4}px,${y - 4}px)}${pct(a + dur[i] - 0.25)}%{transform:translate(${x - 4}px,${y - 4}px)}`; });
  cur += `100%{transform:translate(${ox - 4}px,${oy - 4}px)}`;
  kf += `@keyframes cur{${cur}}`;
  const body = `<text class="tt gt" x="28" y="43">Escolha sua fase</text><g class="hd">${cadeado(W - 136, 32, C.dim, 0.85)}</g><text class="m hd" x="${W - 28}" y="42" text-anchor="end" style="font-size:11px" fill="${C.dim}">código privado</text>
  ${tiles}
  <g class="cur" style="transform:translate(${ox - 4}px,${oy - 4}px)"><rect x="0" y="0" width="${tw + 8}" height="${th + 8}" rx="13" fill="none" stroke="${C.y}" stroke-width="2.5"/><rect class="tag" x="${tw - 34}" y="-12" width="34" height="13" rx="3" fill="${C.y}"/><text class="m" x="${tw - 17}" y="-2.5" text-anchor="middle" style="font-size:9px;font-weight:700" fill="${C.bg}">P1 ▾</text></g>
  <line x1="436" x2="436" y1="72" y2="${oy + linhas * th + (linhas - 1) * gy}" stroke="${C.edge}"/>
  ${Array.from({ length: Math.round(ESPERA + dur[0]) }, (_, k) => { const n = Math.round(ESPERA + dur[0]) - k; return `<text class="m cd" x="460" y="${H - 22}" style="font-size:11px;animation-delay:${k}s" fill="${C.dim}" opacity="0">próxima fase em ${n}</text>`; }).join('')}
  <g class="barra">${barra}</g>
  ${panels}
  <text class="m ft" x="28" y="${H - 22}" style="font-size:11px" fill="${C.dim}">3 anos em produtos web e SaaS</text>`;
  const css = `.su2{display:none}@media (prefers-reduced-motion:reduce){.pn0{opacity:1!important;transform:none!important}}@media (max-width:720px){.lk{transform:translateX(4px)}.tf,.tp,.ds,.tg,.ch,.hd,.ft,.pd,.sl{display:none}text.sp{display:inline;transform:translateY(8px)}.su,.su2{transform:translateY(8px)}.su2{display:inline}.tn{font-size:25px!important}.pt{font-size:46px!important}.su{font-size:25px!important}.gt{font-size:28px!important}.cur text,.tag{display:none}}.sg{animation-duration:${T}s;animation-iteration-count:infinite;animation-fill-mode:both;animation-delay:${ESPERA}s;animation-timing-function:linear;transform-box:fill-box;transform-origin:left center;transform:scaleX(0)}@media (prefers-reduced-motion:reduce){.barra{display:none}}.sp{display:none}.pn{opacity:0;animation-duration:${T}s;animation-iteration-count:infinite;animation-fill-mode:both;animation-delay:${ESPERA}s}.cur{animation:cur ${T}s ${ESPERA}s infinite;animation-timing-function:cubic-bezier(.5,0,.2,1)}${kf}@keyframes hd{0%,100%{opacity:1;transform:none}}.hs{transform-box:fill-box;transform-origin:left center;animation:hs ${+(ESPERA + dur[0]).toFixed(2)}s linear 1 both}@keyframes hs{0%{transform:scaleX(0);opacity:1}99.8%{transform:scaleX(1);opacity:1}100%{transform:scaleX(1);opacity:0}}.cd{animation-name:cd;animation-duration:1s;animation-timing-function:linear;animation-iteration-count:1;animation-fill-mode:forwards}@keyframes cd{0%,99.9%{opacity:1}100%{opacity:0}}@media (max-width:720px){.cd{font-size:25px!important;transform:translateY(-26px)}}`;
  return frame(W, H, `Trajetória do Emanoel Rodrigues em ${N} fases, de Lightera em 2024 até Qintess, Radar e PanicBoard em 2026`, body, css);
}
writeFileSync(join(here, '..', 'assets', 'fases.svg'), fases());
// a mesma lista em texto, para o "Ver as fases com calma" do README
writeFileSync(join(here, 'fases-lista.html'), `<ul>${EXP.map((e) => `<li><strong>${e.url ? `<a href="${e.url}">${esc(e.n)}</a>` : esc(e.n)}</strong> (${esc(e.s)}) · ${esc(e.p)}${e.priv ? ' · código privado' : ''}${e.demo ? ` · <a href="${e.demo}">ver ao vivo</a>` : ''}<br>${esc(e.d)}</li>`).join('')}</ul>`);
console.log('fases.svg ok');
