// Busca o calendário de contribuições do último ano (o mesmo que aparece no perfil) e grava scripts/cal.json:
// uma lista de semanas, cada dia como [data, contribuições, dia da semana (0 = domingo)].
// Uso: GITHUB_TOKEN=... node scripts/dados.mjs [usuário]
// Se algo vier estranho, sai com erro e não grava nada: o Action mantém os SVGs do dia anterior.
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const login = process.argv[2] || process.env.GITHUB_REPOSITORY_OWNER || 'emanoel-rodrigues-dev';
const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
if (!token) { console.error('falta GITHUB_TOKEN'); process.exit(1); }

const query = `query($login: String!) { user(login: $login) { contributionsCollection { contributionCalendar {
  totalContributions weeks { contributionDays { date contributionCount weekday } } } } } }`;
const res = await fetch('https://api.github.com/graphql', {
  method: 'POST',
  headers: { Authorization: `bearer ${token}`, 'Content-Type': 'application/json', 'User-Agent': 'perfil-animado' },
  body: JSON.stringify({ query, variables: { login } }),
});
const json = await res.json();
const cal = json?.data?.user?.contributionsCollection?.contributionCalendar;
if (!res.ok || !cal) { console.error('resposta inesperada do GitHub', res.status, JSON.stringify(json).slice(0, 300)); process.exit(1); }

const CAL = cal.weeks.map((w) => w.contributionDays.map((d) => [d.date, d.contributionCount, d.weekday]));
const dias = CAL.flat();
const total = dias.reduce((t, d) => t + d[1], 0);
const ok = CAL.length >= 52 && CAL.length <= 54 && dias.length >= 360
  && dias.every(([data, n, wd]) => /^\d{4}-\d{2}-\d{2}$/.test(data) && Number.isInteger(n) && n >= 0 && wd >= 0 && wd <= 6)
  && total > 0;
if (!ok) { console.error('calendário fora do esperado', CAL.length, dias.length, total, cal.totalContributions); process.exit(1); }
// o totalContributions do GitHub às vezes difere da soma dos dias (ex.: 1158 × 1151); as peças usam a soma dos dias
if (total !== cal.totalContributions) console.warn(`aviso: soma dos dias ${total} ≠ total do GitHub ${cal.totalContributions}`);

writeFileSync(join(here, 'cal.json'), JSON.stringify(CAL));
console.log(`cal.json: ${CAL.length} semanas, ${dias[0][0]} a ${dias.at(-1)[0]}, ${total} contribuições`);
