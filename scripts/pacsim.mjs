// Simulação do Pac-Man de contribuições: labirinto sobre o calendário real, 4 fantasmas com comportamentos próprios.
// Exporta simular(CAL, opções) → linha do tempo (posições, estados, eventos). Não desenha nada.

// gerador pseudoaleatório com semente fixa (o labirinto e as decisões saem iguais a cada geração com os mesmos dados)
export const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

export const DIRS = { U: [0, -1], L: [-1, 0], D: [0, 1], R: [1, 0] };
const REV = { U: 'D', D: 'U', L: 'R', R: 'L' };
const ORDEM = ['U', 'L', 'D', 'R']; // desempate do arcade

// ───────── labirinto ─────────
export function labirinto(CAL, seed = 7) {
  const COLS = CAL.length, ROWS = 7, rnd = rng(seed);
  const day = Array.from({ length: COLS }, () => Array(ROWS).fill(null));
  CAL.forEach((w, c) => w.forEach((d) => (day[c][d[2]] = d)));
  const has = (c, r) => c >= 0 && c < COLS && r >= 0 && r < ROWS && !!day[c][r];
  const open = new Set();
  const k = (c, r, d) => (d === 'R' ? `${c},${r},R` : d === 'D' ? `${c},${r},D` : d === 'L' ? `${c - 1},${r},R` : `${c},${r - 1},D`);
  const isOpen = (c, r, d) => open.has(k(c, r, d));

  // cada linha do calendário é um corredor inteiro; entre as linhas, barras longas com travessias de uma casa
  // (travessia de uma casa só: nunca forma sala 2×2; corredor inteiro: nunca forma beco)
  for (let c = 0; c < COLS; c++) for (let r = 0; r < ROWS; r++) if (has(c, r) && has(c + 1, r)) open.add(k(c, r, 'R'));
  for (let r = 0; r < ROWS - 1; r++) {
    for (let c = 1 + Math.floor(rnd() * 4); c < COLS; c += 4 + Math.floor(rnd() * 4)) if (has(c, r) && has(c, r + 1)) open.add(k(c, r, 'D'));
  }
  const viz = (c, r) => ORDEM.filter((d) => { const [dc, dr] = DIRS[d]; return has(c + dc, r + dr) && isOpen(c, r, d); });
  return { COLS, ROWS, day, has, isOpen, viz };
}

// ───────── simulação ─────────
export function simular(CAL, o = {}) {
  const M = labirinto(CAL, o.seed ?? 7), { COLS, has, viz } = M;
  const rnd = rng((o.seed ?? 7) * 31 + 1);
  // velocidades reais do arcade, nível 1 (Pac-Man Dossier, tabela A.1): 100% = 75,7576 px/s; casa de 8 px → 9,47 casas/s
  const U = 75.7576 / 8;
  const VP = { anda: 0.80, come: 0.71, susto: 0.90, comeSusto: 0.79 }, VG = { anda: 0.75, susto: 0.50, tunel: 0.40 };
  const OLHOS = 20, CASA = 3; // o dossiê não dá: olhos voltando e o balanço dentro da casa ficam como eram (casas/s)
  const TUN = 3, DOOR = Math.floor(COLS / 2), HOUSE_Y = 8.6;
  const tunL = [0, TUN], tunR = [has(COLS - 1, TUN) ? COLS - 1 : COLS - 2, TUN];
  const pellets = o.pellets; // Set de "c,r"
  // vizinhos com o túnel
  const nb = (c, r) => {
    const out = viz(c, r).map((d) => [d, c + DIRS[d][0], r + DIRS[d][1]]);
    if (c === tunL[0] && r === TUN) out.push(['TL', 'TL']);
    if (c === tunR[0] && r === TUN) out.push(['TR', 'TR']);
    return out;
  };
  const passo = (c, r, d) => (d === 'TL' ? [tunR[0], TUN] : d === 'TR' ? [tunL[0], TUN] : [c, r]);
  const bfs = (c0, r0, bloq = new Set()) => {
    const dist = new Map([[`${c0},${r0}`, 0]]), prim = new Map(), fila = [[c0, r0]];
    while (fila.length) {
      const [c, r] = fila.shift(), key = `${c},${r}`;
      for (const [d, a, b] of nb(c, r)) {
        const [nc, nr] = typeof a === 'string' ? passo(0, 0, a) : [a, b], nk = `${nc},${nr}`;
        if (dist.has(nk) || bloq.has(nk)) continue;
        dist.set(nk, dist.get(key) + 1); prim.set(nk, key === `${c0},${r0}` ? d : prim.get(key)); fila.push([nc, nr]);
      }
    }
    return { dist, prim };
  };

  const restantes = new Set(); let ativos = 0;
  for (let c = 0; c < COLS; c++) for (let r = 0; r < 7; r++) if (M.day[c][r]?.[1]) { restantes.add(`${c},${r}`); ativos++; }
  const ev = { come: [], pastilha: [], comeFantasma: [], morte: [], modo: [], fimSusto: [], pausa: [] };

  // entidade: vai de (fx,fy) a (tx,ty) com velocidade v; ao chegar, decide
  const mk = (nome, x, y, dir) => ({ nome, fx: x, fy: y, tx: x, ty: y, p: 1, v: 0, dir, log: [], st: 'house' });
  const pac = mk('pac', DOOR, 3, 'L'); pac.st = 'normal';
  const fant = [
    { ...mk('blinky', DOOR, 6, 'L'), st: 'normal', sai: 0, canto: [COLS - 1, 0] },
    { ...mk('pinky', DOOR, HOUSE_Y, 'U'), sai: 1.5, canto: [0, 0] },
    { ...mk('inky', DOOR - 1, HOUSE_Y, 'U'), sai: 4, canto: [COLS - 1, 6] },
    { ...mk('clyde', DOOR + 1, HOUSE_Y, 'U'), sai: 7, canto: [0, 6] },
  ];
  const todos = [pac, ...fant];
  const pos = (e) => [e.fx + (e.tx - e.fx) * e.p, e.fy + (e.ty - e.fy) * e.p];
  const log = (e, t, extra = {}) => { const [x, y] = pos(e); e.log.push({ t, x, y, dir: e.dir, st: e.st, ...extra }); };
  const vel = (g) => (g.st === 'eyes' ? OLHOS : g.st === 'house' ? CASA : g.fy === TUN && (g.fx <= 1 || g.fx >= COLS - 3) ? U * VG.tunel : g.st === 'fright' ? U * VG.susto : U * VG.anda);
  // Pac: mais lento no trecho em que come um dia; mais rápido com os fantasmas assustados
  const velPac = () => { const come = restantes.has(`${Math.round(pac.tx)},${Math.round(pac.ty)}`), s = frightAte > t; return U * (s ? (come ? VP.comeSusto : VP.susto) : come ? VP.come : VP.anda); };

  let t = 0, modo = 'scatter', frightAte = -1, comidos = 0, mortes = 0, congelado = 0;
  const MODOS = [[0, 'scatter'], [5, 'chase'], [25, 'scatter'], [30, 'chase'], [50, 'scatter'], [54, 'chase']];
  let inicioVida = 0;
  const FRIGHT = o.fright ?? 6;
  const CACA = o.caca ?? 14; // até quantas casas o Pac vai atrás de fantasma assustado (assustado ele corre 8,5 contra 4,7)
  const PAUSA = o.pausa ?? 0.5; // comeu fantasma: tudo para um instante (o tempo do susto e dos modos para junto)

  const alvo = (g) => {
    const [px, py] = [Math.round(pos(pac)[0]), Math.round(pos(pac)[1])], [dx, dy] = DIRS[pac.dir] ?? [0, 0];
    if (modo === 'scatter' && mortes < 2) return g.canto;
    if (g.nome === 'blinky') return [px, py];
    if (g.nome === 'pinky') return [px + 4 * dx, py + 4 * dy];
    if (g.nome === 'inky') { const b = pos(fant[0]); return [2 * (px + 2 * dx) - b[0], 2 * (py + 2 * dy) - b[1]]; }
    const [gx, gy] = pos(g); return Math.hypot(gx - px, gy - py) > 8 ? [px, py] : g.canto;
  };

  // decisões ao chegar no centro de uma casa
  const decideFant = (g) => {
    const c = Math.round(g.tx), r = Math.round(g.ty);
    if (g.st === 'house') {
      if (t - inicioVida < g.sai) { // balança dentro da casa
        g.fx = g.tx; g.fy = g.ty; g.ty = g.ty <= HOUSE_Y ? HOUSE_Y + 0.25 : HOUSE_Y - 0.25; g.dir = g.ty > g.fy ? 'D' : 'U'; return;
      }
      g.st = 'saindo';
    }
    if (g.st === 'saindo') {
      g.fx = g.tx; g.fy = g.ty;
      if (Math.abs(g.fx - DOOR) > 0.01) { g.tx = DOOR; g.ty = HOUSE_Y; g.dir = g.fx < DOOR ? 'R' : 'L'; return; }
      if (g.fy > 6.01) { g.tx = DOOR; g.ty = 6; g.dir = 'U'; return; }
      g.st = frightAte > t && !g.jaComido ? 'fright' : 'normal'; g.dir = 'L';
    }
    if (g.st === 'eyes') {
      g.fx = g.tx; g.fy = g.ty;
      if (c === DOOR && g.fy >= 6 && g.fy < HOUSE_Y - 0.01) { g.tx = DOOR; g.ty = g.fy < 7 ? 7 : HOUSE_Y; g.dir = 'D'; return; }
      if (c === DOOR && g.fy >= HOUSE_Y - 0.01) { g.st = 'saindo'; g.jaComido = true; g.ty = g.fy; g.tx = g.fx; return decideFant(g); }
      const { prim } = bfs(DOOR, 6); // caminho de volta: do destino até aqui
      const op = nb(c, r).map(([d, a, b]) => [d, ...(typeof a === 'string' ? passo(0, 0, a) : [a, b])]);
      const { dist } = bfs(DOOR, 6);
      op.sort((p, q) => (dist.get(`${p[1]},${p[2]}`) ?? 99) - (dist.get(`${q[1]},${q[2]}`) ?? 99));
      return anda(g, c, r, op[0][0]);
    }
    const dirDe = (d) => (d === 'TL' ? 'L' : d === 'TR' ? 'R' : d);
    let op = nb(c, r).filter(([d]) => dirDe(d) !== REV[g.dir]);
    if (!op.length) op = nb(c, r);
    let d;
    if (g.st === 'fright') d = op[Math.floor(rnd() * op.length)][0];
    else {
      const [ax, ay] = alvo(g);
      const custo = ([dd, a, b]) => { const [nx, ny] = typeof a === 'string' ? passo(0, 0, a) : [a, b]; return Math.hypot(nx - ax, ny - ay); };
      d = op.slice().sort((p, q) => custo(p) - custo(q))[0][0];
    }
    anda(g, c, r, d);
  };
  const anda = (e, c, r, d) => {
    e.fx = c; e.fy = r; e.dir = d === 'TL' ? 'L' : d === 'TR' ? 'R' : d;
    if (d === 'TL' || d === 'TR') { e.tun = d; e.tx = c + (d === 'TL' ? -1 : 1); e.ty = r; return; }
    e.tx = c + DIRS[d][0]; e.ty = r + DIRS[d][1];
  };

  // meia-volta do arcade (no túnel, entrando ou saindo, não vira)
  const vira = (g) => { if (g.tun || !has(g.fx, g.fy)) return; g.dir = REV[g.dir]; [g.fx, g.tx, g.fy, g.ty] = [g.tx, g.fx, g.ty, g.fy]; g.p = 1 - g.p; log(g, t); };
  const perigo = () => fant.filter((g) => g.st === 'normal' || g.st === 'saindo');
  const decidePac = () => {
    const c = Math.round(pac.tx), r = Math.round(pac.ty), key = `${c},${r}`;
    if (restantes.has(key)) {
      restantes.delete(key); const d = M.day[c][r]; ev.come.push([t, c, r, d[1], d[0]]);
      if (pellets.has(key)) {
        ev.pastilha.push([t, c, r, d[1]]); frightAte = t + FRIGHT; comidos = 0;
        fant.forEach((g) => { g.jaComido = false; if (g.st === 'normal') { g.st = 'fright'; vira(g); } });
      }
    }
    if (!restantes.size) return 'fim';
    // bloqueia a casa de cada fantasma perigoso e a próxima casa dele
    const bloq = new Set();
    for (const g of perigo()) {
      let gc = Math.round(g.tx), gr = Math.round(g.ty), gd = g.dir;
      bloq.add(`${Math.round(g.fx)},${Math.round(g.fy)}`); bloq.add(`${gc},${gr}`);
      // projeta o fantasma duas casas à frente (onde ele vai estar quando o Pac chegar)
      for (let i = 0; i < 2; i++) {
        const op = nb(gc, gr).filter(([d]) => d !== REV[gd]);
        if (op.length !== 1) { op.forEach(([d, a, b]) => { const [nx, ny] = typeof a === 'string' ? passo(0, 0, a) : [a, b]; bloq.add(`${nx},${ny}`); }); break; }
        const [d, a, b] = op[0]; [gc, gr] = typeof a === 'string' ? passo(0, 0, a) : [a, b]; gd = d; bloq.add(`${gc},${gr}`);
      }
    }
    bloq.delete(key);
    const { dist, prim } = bfs(c, r, bloq);
    let d = null;
    // caça: fantasma assustado perto e ainda com tempo
    const caça = fant.filter((g) => g.st === 'fright' && frightAte - t > 1.2).map((g) => [g, dist.get(`${Math.round(g.tx)},${Math.round(g.ty)}`)]).filter(([, q]) => q != null && q <= CACA).sort((a, b) => a[1] - b[1]);
    if (caça.length) d = prim.get(`${Math.round(caça[0][0].tx)},${Math.round(caça[0][0].ty)}`);
    if (!d) {
      // fantasma perto: prefere a pastilha se der para chegar antes
      const perto = perigo().some((g) => Math.hypot(pos(g)[0] - c, pos(g)[1] - r) < 4);
      let melhor = null;
      for (const kk of restantes) { const q = dist.get(kk); if (q == null) continue; const pts = q - (perto && pellets.has(kk) ? 6 : 0); if (!melhor || pts < melhor[1]) melhor = [kk, pts]; }
      if (melhor) d = prim.get(melhor[0]);
    }
    if (!d) { // sem rota segura: foge para o lado mais longe dos fantasmas
      const op = nb(c, r);
      const longe = ([dd, a, b]) => { const [nx, ny] = typeof a === 'string' ? passo(0, 0, a) : [a, b]; return Math.min(...perigo().map((g) => Math.hypot(pos(g)[0] - nx, pos(g)[1] - ny)), 99); };
      d = op.sort((p, q) => longe(q) - longe(p))[0][0];
    }
    anda(pac, c, r, d);
  };

  const DT = 1 / 400;
  const reset = () => {
    pac.fx = pac.tx = DOOR; pac.fy = pac.ty = 3; pac.p = 1; pac.dir = 'L'; pac.st = 'normal';
    const ini = [[DOOR, 6, 'normal', 'L'], [DOOR, HOUSE_Y, 'house', 'U'], [DOOR - 1, HOUSE_Y, 'house', 'U'], [DOOR + 1, HOUSE_Y, 'house', 'U']];
    fant.forEach((g, i) => { [g.fx, g.fy, g.st, g.dir] = ini[i]; g.tx = g.fx; g.ty = g.fy; g.p = 1; g.tun = null; });
    frightAte = -1;
  };
  const PRONTO = o.pronto ?? 1.6;
  reset(); todos.forEach((e) => log(e, 0));
  congelado = PRONTO; inicioVida = PRONTO;
  let fim = null;
  while (t < (o.max ?? 400)) {
    t += DT;
    if (t < congelado) continue;
    if (Math.abs(t - congelado) < DT * 1.01) todos.forEach((e) => log(e, t));
    if (frightAte > 0 && t >= frightAte) { fant.forEach((g) => { if (g.st === 'fright') { g.st = 'normal'; log(g, t); } }); ev.fimSusto.push(t); frightAte = -1; }
    const m = [...MODOS].reverse().find(([s]) => t - inicioVida >= s)[1];
    if (m !== modo) { modo = m; ev.modo.push([t, m]); fant.forEach((g) => { if (g.st === 'normal') vira(g); }); }
    for (const e of todos) {
      const v = e === pac ? velPac() : vel(e), len = Math.hypot(e.tx - e.fx, e.ty - e.fy) || 1;
      e.p += (v * DT) / len;
      if (e.p >= 1) {
        e.p = 1;
        if (e.tun) { // atravessou o túnel: reaparece do outro lado
          const [nc] = e.tun === 'TR' ? tunL : tunR;
          log(e, t, { salto: 'sai' });
          e.fx = nc + (e.tun === 'TR' ? -1 : 1); e.fy = TUN; e.tx = nc; e.ty = TUN; e.p = 0; e.tun = null;
          log(e, t + 0.0005, { salto: 'entra' }); continue;
        }
        const antes = [e.dir, e.st];
        if (e === pac) { if (decidePac() === 'fim') { fim = t; log(pac, t); break; } }
        else decideFant(e);
        e.p = 0; log(e, t);
      }
    }
    if (fim != null) break;
    // colisão
    const [px, py] = pos(pac);
    for (const g of fant) {
      const [gx, gy] = pos(g);
      if (Math.hypot(gx - px, gy - py) > 0.6) continue;
      if (g.st === 'fright') {
        g.st = 'eyes'; comidos++; ev.comeFantasma.push([t, g.nome, gx, gy, comidos]); todos.forEach((e) => log(e, t));
        if (PAUSA) { ev.pausa.push([t, t + PAUSA]); congelado = t + PAUSA; frightAte += PAUSA; inicioVida += PAUSA; }
      }
      else if (g.st === 'normal' || g.st === 'saindo') {
        mortes++; ev.morte.push([t, px, py]);
        if (o.paraNaMorte) { fim = t; break; } // na busca da semente, morrer já descarta: não precisa simular o resto
        todos.forEach((e) => log(e, t, { morte: true }));
        const volta = t + 0.9 + 1.5;
        t = volta; reset(); todos.forEach((e) => log(e, t, { reinicio: true }));
        congelado = t + PRONTO; inicioVida = congelado; break;
      }
    }
    if (fim != null) break;
  }
  fant.forEach((g) => log(g, fim ?? t)); log(pac, fim ?? t);
  return { M, pac, fant, ev, fim, mortes, ativos, DOOR, HOUSE_Y, TUN, tunL, tunR, PRONTO };
}
