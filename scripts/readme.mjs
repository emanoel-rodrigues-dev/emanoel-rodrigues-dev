// Monta o README.md a partir de scripts/README.modelo.md, trocando os {{CAMPOS}} pelos números do cal.json
// (os mesmos que os SVGs mostram) e {{FASES}} pela lista em texto gerada por fases.mjs.
// Uso: node scripts/readme.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const CAL = JSON.parse(readFileSync(join(here, 'cal.json'), 'utf8'));
const DAYS = CAL.flat();
const fmt = (n) => n.toLocaleString('pt-BR');
const dm = (d) => `${+d.slice(8)}/${d.slice(5, 7)}`;

// mesmas contas do Rock de contribuições (jogos.mjs): dias seguidos e semanas seguidas com contribuição
let seq = 0, seqDias = 0;
DAYS.forEach((d) => { seq = d[1] ? seq + 1 : 0; seqDias = Math.max(seqDias, seq); });
let sw = 0, seqSemanas = 0;
CAL.forEach((w) => { sw = w.some((d) => d[1]) ? sw + 1 : 0; seqSemanas = Math.max(seqSemanas, sw); });
const TOP = DAYS.reduce((a, d) => (d[1] > a[1] ? d : a));
// mesma conta do Flappy (jogos.mjs): a semana com mais contribuições
const SEMANA_TOP = Math.max(...CAL.map((w) => w.reduce((t, d) => t + d[1], 0)));

const campos = {
  TOTAL: fmt(DAYS.reduce((t, d) => t + d[1], 0)),
  DIAS: fmt(DAYS.filter((d) => d[1]).length),
  SEQ_DIAS: seqDias,
  SEQ_SEMANAS: seqSemanas,
  RECORDE: TOP[1],
  RECORDE_DATA: dm(TOP[0]),
  RECORDE_SEMANA: fmt(SEMANA_TOP),
  FASES: readFileSync(join(here, 'fases-lista.html'), 'utf8').trim(),
};
// largura e altura de cada peça na coluna de 846 px do perfil: o navegador reserva o espaço antes de a imagem chegar
// (o GitHub mantém width/height em pixels e acrescenta height:auto; loading="lazy" ele remove)
const tam = (svg) => { const [, w, h] = readFileSync(join(here, '..', 'assets', svg), 'utf8').match(/<svg[^>]* width="(\d+)" height="(\d+)"/); return `width="846" height="${Math.round((h * 846) / w)}"`; };
const md = readFileSync(join(here, 'README.modelo.md'), 'utf8').replace(/\{\{TAM:([\w.]+)\}\}/g, (m, svg) => tam(svg)).replace(/\{\{(\w+)\}\}/g, (m, k) => {
  if (!(k in campos)) throw new Error(`campo desconhecido no modelo: ${m}`);
  return String(campos[k]);
});
writeFileSync(join(here, '..', 'README.md'), md);
console.log('README.md:', Object.entries(campos).filter(([k]) => k !== 'FASES').map(([k, v]) => `${k}=${v}`).join(' '));
