// Contato: tela de "Continuar?" e três botões (cada um vira uma imagem com o próprio link no README).
// Não depende dos dados. Uso: node scripts/contato.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const b64 = (f) => readFileSync(join(here, 'fontes', f)).toString('base64');
const FONTS = `@font-face{font-family:G;src:url(data:font/woff2;base64,${b64('geist.woff2')}) format('woff2');font-weight:100 900}@font-face{font-family:GM;src:url(data:font/woff2;base64,${b64('geistmono.woff2')}) format('woff2');font-weight:100 900}`;
const C = { bg: '#101216', edge: '#23272f', ink: '#ecebe4', muted: '#a2a6af', dim: '#878d97', y: '#ffd43b', t: '#5fd8c4', r: '#ff8a86', card: '#171a20', cardEdge: '#2a2e36' };
const BASE = `.tt{font-family:G,-apple-system,'Segoe UI',sans-serif;font-size:16px;font-weight:700;letter-spacing:-.01em;fill:#ecebe4}text{font-family:G,-apple-system,'Segoe UI',Helvetica,Arial,sans-serif}.m{font-family:GM,ui-monospace,Menlo,Consolas,monospace}@media (prefers-reduced-motion:reduce){*{animation:none!important}}`;
const svg = (W, H, label, body, css) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}"><title>${label}</title><style>${FONTS}${BASE}${css}</style>${body}</svg>`;

function continuar() {
  const W = 840, H = 190, T = 10;
  let digits = '', kf = '';
  for (let k = 0; k < 10; k++) {
    const n = 9 - k, a = (k / T) * 100, b = ((k + 1) / T) * 100;
    kf += `@keyframes d${k}{0%,${a.toFixed(2)}%{opacity:0}${(a + 0.01).toFixed(2)}%,${(b - 0.01).toFixed(2)}%{opacity:1}${b.toFixed(2)}%,100%{opacity:0}}`;
    digits += `<text class="m dg${k ? '' : ' d0'}" style="animation-name:d${k}" x="${W / 2}" y="132" text-anchor="middle" font-size="58" font-weight="700" fill="${C.y}">${n}</text>`;
  }
  const body = `<defs><clipPath id="r"><rect width="${W}" height="${H}" rx="16"/></clipPath></defs><g clip-path="url(#r)"><rect width="${W}" height="${H}" fill="${C.bg}"/>
  <text class="m c1" x="${W / 2}" y="44" text-anchor="middle" font-size="11" letter-spacing="2" fill="${C.dim}">OBRIGADO POR JOGAR</text>
  <text class="c2" x="${W / 2}" y="82" text-anchor="middle" font-size="30" font-weight="800" letter-spacing="-.5" fill="${C.ink}">Continuar?</text>
  ${digits}
  <text class="m blink c3" x="${W / 2}" y="168" text-anchor="middle" font-size="12" fill="${C.t}">escolha uma opção abaixo ▾</text></g>
  <rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="15.5" fill="none" stroke="${C.edge}"/>`;
  return svg(W, H, 'Continuar? Escolha uma forma de contato abaixo', body, `.dg{opacity:0;animation-duration:${T}s;animation-iteration-count:infinite;animation-fill-mode:both}${kf}.blink{animation:bl 1.2s steps(1) infinite}@keyframes bl{50%{opacity:.6}}@media (max-width:720px){.c1{font-size:26px}.c2{font-size:42px}.c3{font-size:26px}}@media (prefers-reduced-motion:reduce){.d0{opacity:1}}`);
}

function botao(file, label, value, color, delay) {
  // 2:1 → com o botão a 32% da coluna, 44 px ou mais de altura em celular de 360 px para cima (coluna de 278 px)
  const W = 272, H = 136;
  const body = `<defs><clipPath id="r"><rect width="${W}" height="${H}" rx="14"/></clipPath><linearGradient id="sh" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".07"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
  <g clip-path="url(#r)"><rect width="${W}" height="${H}" fill="${C.card}"/><rect class="sh" x="-120" width="120" height="${H}" fill="url(#sh)"/>
  <text class="m bl" x="22" y="56" font-size="12" letter-spacing=".2" fill="${C.muted}">${label}</text>
  <text class="bv" x="22" y="88" font-size="14.5" font-weight="600" fill="${C.ink}">${value}</text>
  <text class="ar" x="${W - 22}" y="58" text-anchor="end" font-size="18" fill="${color}">↗</text></g>
  <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="13" fill="none" stroke="${C.cardEdge}" stroke-width="2"/>`;
  writeFileSync(join(here, '..', 'assets', file), svg(W, H, `${label}: ${value}`, body, `.sh{animation:sh 5s ${delay}s ease-in-out infinite}@keyframes sh{0%,60%{transform:translateX(0)}100%{transform:translateX(${W + 240}px)}}.ar{animation:ar 2.5s ${delay}s ease-in-out infinite}@keyframes ar{0%,70%,100%{transform:none}80%{transform:translate(3px,-3px)}}@media (max-width:150px){.bv{display:none}.bl{font-size:34px;letter-spacing:0;transform:translateY(24px);font-weight:700;fill:${C.ink}}.ar{font-size:30px}}`));
}

writeFileSync(join(here, '..', 'assets', 'continuar.svg'), continuar());
botao('portfolio.svg', 'Portfólio', 'emanoelrodrigues.dev', C.t, 0);
botao('linkedin.svg', 'LinkedIn', '/in/emanoel-rodrigues', C.t, 0.4);
botao('email.svg', 'E-mail', 'contato@emanoelrodrigues.dev', C.t, 0.8);
console.log('ok');
