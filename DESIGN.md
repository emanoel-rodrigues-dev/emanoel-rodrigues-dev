---
name: README animado do perfil — Emanoel Rodrigues
description: A carreira e as contribuições reais do GitHub contadas como um fliperama, em SVGs animados.
colors:
  tela: "#101216"
  cartao: "#171a20"
  borda: "#23272f"
  borda-cartao: "#2a2e36"
  pista-vazia: "#161a20"
  tinta: "#ecebe4"
  apagado: "#a2a6af"
  rotulo: "#878d97"
  recorde: "#ffd43b"
  recorde-fundo: "#1d1a0c"
  agua: "#5fd8c4"
  agua-funda: "#1f6f62"
  agua-media: "#23b39e"
  menta: "#b6f5ea"
  coral: "#ff8a86"
  parede: "#3d6fb3"
typography:
  display:
    fontFamily: "Geist, -apple-system, 'Segoe UI', sans-serif"
    fontSize: "34px"
    fontWeight: 700
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Geist, -apple-system, 'Segoe UI', sans-serif"
    fontSize: "16px"
    fontWeight: 700
    letterSpacing: "-0.01em"
  body:
    fontFamily: "Geist, -apple-system, 'Segoe UI', sans-serif"
    fontSize: "15px"
    fontWeight: 400
  data:
    fontFamily: "Geist Mono, ui-monospace, Menlo, monospace"
    fontSize: "19px"
    fontWeight: 600
  label:
    fontFamily: "Geist Mono, ui-monospace, Menlo, monospace"
    fontSize: "11px"
    fontWeight: 400
    letterSpacing: "0.12em"
rounded:
  ponto: "1.5px"
  chip: "4px"
  cartao: "12px"
  tela: "16px"
spacing:
  margem: "28px"
  vao-cartoes: "8px"
components:
  tela-de-jogo:
    backgroundColor: "{colors.tela}"
    rounded: "{rounded.tela}"
    padding: "28px"
    width: "840px"
  cartao-fase:
    backgroundColor: "{colors.cartao}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.cartao}"
    height: "45px"
  chip:
    backgroundColor: "{colors.cartao}"
    textColor: "{colors.tinta}"
    typography: "{typography.label}"
    rounded: "{rounded.chip}"
  placa-recorde:
    backgroundColor: "{colors.recorde-fundo}"
    textColor: "{colors.recorde}"
    rounded: "{rounded.cartao}"
  botao-contato:
    backgroundColor: "{colors.cartao}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.cartao}"
---

# Design System: README animado do perfil

## Overview

**Creative North Star: "O Fliperama da Carreira"**

O perfil inteiro é uma sequência de telas de fliperama: a Ficha do jogador apresenta, "Escolha sua fase" conta a trajetória, o Rock de contribuições, os Invasores, o Flappy e o Pac-Man jogam com o calendário real do GitHub, e "Continuar?" fecha com o contato. Brincalhão na forma, rigoroso no conteúdo: cada número na tela vem do calendário de contribuições ou do currículo, e nenhum enfeite existe sem um dado por trás.

O meio é fixo e manda em tudo: README do GitHub, sem CSS nem JS na página. Cada peça é um SVG animado (CSS dentro do SVG) carregado como `<img>`, com 840 px de largura de desenho e 100% da coluna; o texto fora das peças é markdown do GitHub, sem cor. As peças são telas escuras e planas que funcionam iguais nos temas claro e escuro do GitHub.

**Key Characteristics:**
- Telas escuras e planas, sem sombra; profundidade só por camada de cor.
- Verde-água para o que é dado e acerto; amarelo só para recorde e destaque.
- Mecânica de jogo de verdade (perspectiva exata, multiplicador, notas perdidas), visual próprio.
- Placar sempre igual às contribuições reais; multiplicadores aparecem mas não somam.
- Versão de celular por `@media (max-width:720px)` dentro de cada SVG: vale no celular e também nas telas de ~1013 a ~1220 px, em que o GitHub estreita a coluna para ~590 px e o desenho de computador ficaria pequeno demais (o Pac-Man segue em 500 px).

## Colors

Uma tela grafite quase preta, um verde-água que carrega os dados e um amarelo de fliperama guardado para o recorde.

### Primary
- **Verde-água de dado** (agua): notas, barras de XP, pontos do calendário, botão que acende no acerto. A escala de intensidade das contribuições vai de **água funda** (agua-funda) e **água média** (agua-media) até **menta** (menta) nos dias maiores; a menta também é a cor da chama e da faísca do acerto.

### Secondary
- **Amarelo recorde** (recorde): o dia recorde do ano, a fase atual, o cursor P1, o multiplicador ×4, "PRESSIONE START" e o "Continuar?". Sobre fundo próprio escuro e quente (recorde-fundo) na placa de recorde.

### Tertiary
- **Coral de erro** (coral): só a nota perdida (semana sem contribuição) e o anel que pisca quando a sequência quebra. Nunca em texto nem em fundo.
- **Azul de parede** (parede): só as paredes do labirinto do Pac-Man.

### Neutral
- **Tela** (tela): fundo de toda peça. **Cartão** (cartao) e **borda de cartão** (borda-cartao): cartões de fase, chips e botões. **Borda** (borda): linhas de divisão. **Pista vazia** (pista-vazia): dia sem contribuição no labirinto.
- **Tinta** (tinta): nomes e números. **Apagado** (apagado): texto secundário. **Rótulo** (rotulo): rótulos e legendas, com contraste de 5:1 sobre a tela.

### Named Rules
**The Gold Means Record Rule.** O amarelo marca só o que é recorde, atual ou um convite para seguir. Se tudo brilha amarelo, nada é recorde.

**The No Violet Rule.** Sem violeta, lavanda nem gradiente em nenhuma peça.

## Typography

**Display Font:** Geist (com -apple-system, Segoe UI)
**Body Font:** Geist
**Label/Mono Font:** Geist Mono (com ui-monospace, Menlo)

**Character:** Uma grotesca firme para nomes e títulos, e uma mono para tudo que é dado: placar, datas, rótulos. As fontes vão embutidas no SVG como subconjunto (`data:` woff2), porque o GitHub não carrega fonte externa.

### Hierarchy
- **Display** (700, 30 a 34 px, -0.02em): nome na Ficha, nome da fase, mês tocando.
- **Title** (700, 16 px, -0.01em): título de cada peça ("Escolha sua fase", "Rock de contribuições"), em letra normal.
- **Body** (400, 15 px): descrição da fase, formação.
- **Data** (Geist Mono 600, 19 a 34 px): placares de odômetro, sequência, total de contribuições.
- **Label** (Geist Mono 400, 11 px, 0.12em, caixa alta): rótulos curtos (PONTOS, RECORDE, SEQUÊNCIA, TOCANDO).

### Named Rules
**The Few Labels Rule.** Rótulo mono em caixa alta só onde nomeia um número do placar. Título de peça é sempre em letra normal, nunca em caixa alta espaçada.

**The 9 px Floor Rule.** No celular o GitHub dá ao README a largura da tela menos 82 px: cerca de 308 px no iPhone e de 278 a 330 px nos Androids. Todo texto que precisa ser lido tem 25 a 26 px ou mais no desenho de 840 px (cerca de 9 px a 308 e 8,3 px a 278); a única exceção são os números dentro dos canos do Flappy (23 px, o limite da largura do cano). O que não cabe nesse tamanho é escondido no celular, nunca encolhido.

## Layout

Cada peça é uma tela de 840 px de largura de desenho, altura própria (256 a 428 px), margem interna de 28 px. O README empilha as peças numa coluna: Ficha, Fases, a lista "Ver as fases com calma" em texto, Rock de contribuições, Pac-Man, "Mais jogos" (Invasores e Flappy) em `<details>`, e "Continuar?" com três botões lado a lado (32% cada).

No celular, cada SVG troca de composição pela própria media query: legendas somem, rótulos e números crescem, a Ficha esconde HABILIDADES, FORMAÇÃO e PRESSIONE START (as habilidades viram até 3 linhas de texto; o que não cabe fica só no computador), as Fases mostram só os nomes e o painel põe o período numa linha própria, e a faixa de recorde muda de lugar. O Pac-Man ganha uma câmera: o labirinto aproxima 1,75× e acompanha o Pac na horizontal (cortando direto no túnel), e o placar fica numa linha só.

### Named Rules
**The Real Data Rule.** Todo número vem do calendário de contribuições (via API, regerado todo dia) ou do currículo. Número inventado não entra, nem como enfeite.

## Elevation & Depth

Plano por padrão. Não há sombra em nenhuma peça; a profundidade vem da camada de cor (tela, cartão, borda) e da perspectiva da pista do Rock de contribuições, que é calculada exata, com o ponto de fuga acima da pista.

### Named Rules
**The Flat Screen Rule.** Sem sombra, sem brilho de borda e sem vidro. Luz só como evento de jogo (acerto, recorde), e ela apaga.

**The Invitation Blink Rule.** Piscar só em convite para agir ("PRESSIONE START", "escolha uma opção abaixo"), e nunca abaixo de 60% de opacidade, para o texto continuar legível no momento apagado. Espera não pisca: usa contagem.

## Shapes

Cantos suavemente arredondados: telas com 16 px, cartões, placas e botões com 10 a 12 px, chips com 4 px, pontos do calendário com 1,5 px. Pixel art só nos bonecos (invasores, fantasmas), desenhada em grade.

## Components

### Buttons
- **Botão de contato** (Portfólio, LinkedIn, E-mail): cartão escuro com rótulo pequeno e o endereço embaixo, seta no canto. Proporção 2:1: 44 px ou mais de altura em celular de 360 px para cima. É uma imagem dentro de um link do markdown; não tem estado de hover próprio.

### Chips
- **Chip de habilidade e de tipo de fase**: cartão escuro com borda fina e texto mono. No celular as habilidades viram uma linha de texto com pontos.

### Cards / Containers
- **Tela de jogo**: o contêiner de toda peça. Fundo de tela, borda fina, cantos de 16 px.
- **Cartão de fase**: 45 px de altura, nome em display pequeno, "FASE n" e período em mono, cadeado nas de código privado.
- **Painel da fase**: nome em display e, embaixo, cargo e período numa linha mono, com o período em amarelo só na fase atual. Sem rótulo acima do nome.

### Navigation
- **Cursor P1**: moldura amarela que passa de fase em fase, com a etiqueta "P1 ▾" sólida no canto (escondida no celular).
- **Espera da fase atual**: a imagem começa a animar quando a página abre, não quando a pessoa chega nela. Na primeira volta, a fase atual (Qintess) segura uns 10 s com a contagem "próxima fase em 10…1" no rodapé do painel (cinza dos rótulos, alinhada ao rodapé) e o primeiro tracinho da barra enchendo devagar; nada pisca, porque piscar parece travado. Da segunda volta em diante, o ciclo é o normal. Os 10 s são de propósito e não devem ser reduzidos: é o tempo de ver, lá em cima, a troca dos avatares da Ficha.

### Placar de fliperama
- **Placar**: rótulo mono em cima, número em odômetro embaixo. PONTOS à esquerda (sempre as contribuições reais), RECORDE à direita (fixo, como o HI-SCORE). A placa e a faixa amarela de recorde são o evento do clímax e ficam uns 3 s na tela, continuando no começo da volta seguinte.
- **Multiplicador**: selo redondo ×1 a ×4 com 3 segmentos de progresso; sobe a cada 3 semanas seguidas com contribuição e não soma pontos.

## Do's and Don'ts

### Do:
- **Do** gerar toda peça a partir do calendário real e conferir que os números batem com a API.
- **Do** dar a cada peça `@media (prefers-reduced-motion:reduce)` com um quadro parado completo, sem esconder conteúdo.
- **Do** conferir cada SVG com `xmllint`, como `<img>` no Chromium, no WebKit e no Firefox, e a 308 e 278 px de largura.
- **Do** usar mecânica de jogo de verdade (perspectiva exata, notas perdidas, multiplicador; nos Invasores, um tiro por invasor e a marcha que acelera; no Flappy, gravidade e batida de asa) com visual próprio.

### Don't:
- **Don't** inventar número, hash, sinal ou métrica que não venha dos dados.
- **Don't** copiar a cara de um jogo existente (gemas coloridas, palco, logo); só a mecânica do gênero.
- **Don't** usar rótulo mono em caixa alta espaçada como título de peça, nem rótulo acima de rótulo.
- **Don't** pôr frutas, itens ou bônus que deem pontos que não são contribuições.
- **Don't** usar mapa de linhas, foto em pixel art, nem texto com logos (recusados pelo dono).
- **Don't** citar empresa, projeto ou formação que não esteja nas 11 fases ou na Ficha.
