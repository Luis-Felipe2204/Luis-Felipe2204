// Desenha o topo do perfil: o mar ao pôr do sol, com um lugar para cada projeto.
// Uso: node desenho/gerar.js  ->  imagens/topo-dia.svg (tema claro), imagens/topo-noite.svg (tema escuro) e os três selos
const fs = require('fs'), path = require('path');
global.window = {};
['base', 'barcos', 'ilha'].forEach(f => require(`./${f}.js`));
const { TINTA, mix, esc, cla, sorte, c, m, l, e, q, em, F, costa, palmeira, nuvem, bandeira, bote, ilhas, barcos, ESTILO } = window.Arte;

const LARG = 1280, ALT = 420, HZ = 262;          // HZ = linha do horizonte
const n1 = v => Math.round(v * 10) / 10;
const VIDRO = '#7fcdec', LUZ = '#ffd75a', ROSA = '#ff5fa3', VERDE = '#3fe0d0';

// ---------------------------------------------------------------- as duas horas do dia
const mult = (cor, k) => '#' + (cor.length === 4 ? [...cor.slice(1)].map(x => x + x).join('') : cor.slice(1)).match(/../g).map((h, i) => Math.min(255, Math.round(parseInt(h, 16) * k[i])).toString(16).padStart(2, '0')).join('');
const TEMAS = {
  dia: {
    ceu: [['#43388a', 0], ['#9a4c93', .34], ['#ec6f6e', .64], ['#ffa963', .85], ['#ffe2a0', 1]],
    mar: [['#ffbe8c', 0], ['#d2708c', .13], ['#5f5cab', .46], ['#27508f', 1]],
    raio: ['#ffd27a', .42], halo: ['#fff3c4', '#ffb75e'], estrelas: 16, nuvem: ['#ffc9a3', '#f39a8c'], longe: '#a85a8a', onda: .4, reflexo: ['#ffe9a8', .8],
    tinge: h => mix(mult(h, [1, .93, .88]), '#ff9a6a', .05),
  },
  noite: {
    ceu: [['#0a0f2c', 0], ['#1a1b4b', .4], ['#43306f', .72], ['#8c4676', .92], ['#d0716f', 1]],
    mar: [['#a65a74', 0], ['#4f3a78', .14], ['#232a63', .5], ['#101740', 1]],
    raio: ['#ff9d6b', .3], halo: ['#ffe9a8', '#e8834f'], estrelas: 84, nuvem: ['#5a4481', '#3f3268'], longe: '#38285f', onda: .22, reflexo: ['#ffd98a', .7],
    tinge: h => ({ [VIDRO]: LUZ, [LUZ]: LUZ, [ROSA]: ROSA, [VERDE]: VERDE, '#ffe27a': '#ffe27a' }[h.toLowerCase()] || mix(mult(h, [.5, .52, .8]), '#1b1c54', .16)),
  },
};
const pinta = (svg, t) => svg.replace(/#[0-9a-f]{6}\b|#[0-9a-f]{3}\b/gi, h => t.tinge(h));
const grad = (id, cores) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${cores.map(([cor, p]) => `<stop offset="${p}" stop-color="${cor}"/>`).join('')}</linearGradient>`;
const anima = (classe, atraso, s) => `<g class="${classe}" style="animation-delay:${atraso}s">${s}</g>`;

// ---------------------------------------------------------------- o relógio que se põe (Ocaso dos Mundos)
function relogio(cx, cy, r) {
  const pt = (ang, d) => { const a = (ang - 90) * Math.PI / 180; return `${n1(Math.cos(a) * d)} ${n1(Math.sin(a) * d)}`; };
  let marcas = '';
  for (let i = 0; i < 12; i++) marcas += l(`M${pt(i * 30, r * .79)}L${pt(i * 30, r * (i % 3 ? .71 : .64))}`, '#ffe9b0', i % 3 ? 4 : 7.5);
  const ponteiro = (ang, comp, larg, cor) => em(0, 0, 1,
    F(`M0 ${-comp}L${larg} ${-comp * .3}L${larg * .42} 8H${-larg * .42}L${-larg} ${-comp * .3}Z`, cor, m(`M0 ${-comp}L${larg} ${-comp * .3}L${larg * .42} 8H0Z`, esc(cor, .3)), 2.2), ang);
  const racha = 'M4 6L24 26L20 46L46 62L52 84M20 46L2 66L-4 92M46 62L72 60';
  return em(cx, cy, 1,
    e(0, 0, r, r, '#f0b03e', 3) + e(0, 0, r - 5, r - 5, '#ffdf8e', 0) + e(0, 0, r - 11, r - 11, '#d58a33', 0) + e(0, 0, r - 16, r - 16, '#2b1538', 2.4) +
    `<circle r="${n1(r * .47)}" fill="none" stroke="#d58a33" stroke-width="1.8" opacity=".75"/><circle r="${n1(r * .82)}" fill="none" stroke="#d58a33" stroke-width="1.4" opacity=".6"/>` + marcas +
    l(racha, '#ff9d3c', 9, .35) + l(racha, '#ffc94f', 4.6) + l(racha, '#fff6d2', 1.8) +
    ponteiro(357, r * .56, 9, '#ffe2a0') + ponteiro(329, r * .8, 8, '#e2394f') + e(0, 0, 8.5, 8.5, '#ffd36a', 2.2));
}
function gema(x, y, s, cor, rot, atraso) {
  return em(x, y, s, anima('sobe', atraso, F('M0 -21L11.5 0L0 21L-11.5 0Z', cor,
    m('M0 -21L-11.5 0L0 -4Z', cla(cor, .55)) + m('M0 -21L11.5 0L0 -4Z', cla(cor, .25)) + m('M11.5 0L0 21V-4Z', esc(cor, .28)), 2)), rot);
}

// ---------------------------------------------------------------- a cidade de praia (guia de GTA 6)
function espigao(x, y, w, h, cor, sem, topo = 'reto') {
  const r = sorte(sem), t = y - h;
  const corpo = topo === 'curva' ? `M${x} ${y}V${t + w * .7}Q${x} ${t} ${x + w} ${t}V${y}Z` : topo === 'degrau' ? `M${x} ${y}V${t + 16}H${x + w * .22}V${t}H${x + w * .78}V${t + 16}H${x + w}V${y}Z` : `M${x} ${y}V${t}H${x + w}V${y}Z`;
  let dentro = m(`M${x + w * .68} ${t}H${x + w}V${y}H${x + w * .68}Z`, esc(cor, .15));
  for (let yy = t + (topo === 'reto' ? 8 : 24); yy < y - 6; yy += 9.5) for (let i = 0; i < 3; i++) dentro += m(`M${n1(x + w * (.12 + i * .28))} ${n1(yy)}h${n1(w * .2)}v5h${n1(-w * .2)}Z`, r() > .45 ? VIDRO : esc(cor, .3));
  return (topo === 'degrau' ? l(`M${x + w / 2} ${t}v-16`, TINTA, 1.8) + e(x + w / 2, t - 17, 1.8, 1.8, ROSA, 0) : '') + F(corpo, cor, dentro, 1.5);
}
function hotel(x, y, w, h, par, det, neon, andares) {
  const t = y - h, cx = x + w / 2, f = w * .17, ah = (h - 20) / andares, lado = w / 2 - f / 2 - 7, nj = lado > 27 ? 3 : 2;
  let s = q(x, t, w, h, par, 1.6, 6) + m(`M${n1(x + w * .74)} ${n1(t + .9)}H${n1(x + w - 6)}Q${n1(x + w - .9)} ${n1(t + .9)} ${n1(x + w - .9)} ${n1(t + 6)}V${n1(y - .9)}H${n1(x + w * .74)}Z`, esc(par, .15));
  for (let i = 0; i < andares; i++) {
    const yy = t + 7 + i * ah;
    for (const x0 of [x + 4, cx + f / 2 + 3]) for (let j = 0; j < nj; j++) s += q(x0 + (j + .12) * lado / nj, yy, lado / nj * .76, ah - 8, VIDRO, 1, 1);
    s += q(x - 1.6, yy + ah - 5.4, w + 3.2, 2.8, det, 1, 1.2);
  }
  s += q(cx - w * .2, y - 14, w * .4, 14, '#4a2f55', 1.2) + q(cx - w * .29, y - 17, w * .58, 4.4, det, 1.2, 2);
  return s + q(cx - f / 2, t - h * .26, f, h * .26 + h - 22, det, 1.5, 3) + l(`M${n1(cx)} ${n1(t - h * .26 + 6)}V${n1(y - 27)}`, neon, 5, .35) + l(`M${n1(cx)} ${n1(t - h * .26 + 6)}V${n1(y - 27)}`, neon, 2.2);
}
const guarita = (x, y, s) => em(x, y, s,
  l('M-16 1L-12 -20M16 1L12 -20M0 1V-20M-14.6 -8H14.6', TINTA, 4.2) + l('M-16 1L-12 -20M16 1L12 -20M0 1V-20M-14.6 -8H14.6', '#d9a066', 2) +
  c('M-40 2L-20 -21H-14L-33 2Z', '#efcf9a', 1.4) + q(-21, -23.5, 42, 4.6, '#fff1d6', 1.4) +
  F('M-15 -23V-44H15V-23Z', '#ffd25e', m('M-15 -44H-9V-23H-15ZM-3 -44H3V-23H-3ZM9 -44H15V-23H9Z', '#ff7f9a')) + q(-7, -40, 14, 9, VIDRO, 1.3) +
  c('M-22 -43L-14 -55H14L22 -43Z', '#38b8b0', 1.6) + m('M4 -54H13.6L20.6 -43.8H8Z', esc('#38b8b0', .22)) + bandeira(11, -55, .85, '#e4573d', 15));
const guardasol = (x, y, s, cor, rot = -10) => em(x, y, s, l('M0 2V-22', TINTA, 2) +
  F('M-17 -13C-15 -29 15 -29 17 -13C12 -16.6 7 -16.6 5.4 -13C3 -16.6 -3 -16.6 -5.4 -13C-7 -16.6 -12 -16.6 -17 -13Z', cor, m('M-5.4 -13C-5 -20 -2 -25 0 -26C2 -25 5 -20 5.4 -13C3 -16.6 -3 -16.6 -5.4 -13Z', '#fff')), rot);
const pino = (x, y, s, cor, atraso) => anima('sobe', atraso, em(x, y, s,
  F('M0 0C-5 -13 -18 -19 -18 -34A18 18 0 0 1 18 -34C18 -19 5 -13 0 0Z', cor, m('M4 0C5 -14 14 -20 12 -34C11 -44 6 -50 0 -53H22V0Z', esc(cor, .2)), 2.2) + e(0, -34, 7.4, 7.4, '#fff', 2)));

function cidade() {
  const praia = 'M1300 322C1210 316 1120 316 1046 322C972 328 896 334 868 346C846 356 868 368 912 374C1000 386 1096 392 1172 408C1220 418 1260 432 1300 436Z', B = 326;
  return costa(praia, '#f8dfa6', m('M860 356C920 374 1040 372 1140 384C1210 392 1260 408 1300 414V450H860Z', '#e9c788') + m('M930 338C1010 322 1150 318 1300 324V342C1190 336 1060 336 930 344Z', '#8fce78')) +
    espigao(976, B, 40, 124, '#e9b9c6', 3, 'curva') + espigao(1026, B, 44, 180, '#b9d3e6', 5, 'degrau') + espigao(1080, B, 50, 138, '#f4d2b4', 8) + espigao(1140, B, 42, 206, '#d9c2e4', 13, 'curva') + espigao(1192, B, 46, 152, '#b7dcd8', 21, 'degrau') + espigao(1246, B, 50, 182, '#f0c3bd', 34) +
    hotel(960, B + 10, 86, 68, '#ff9fb2', '#fff4e0', ROSA, 2) + hotel(1054, B + 12, 96, 90, '#fff0c8', '#58c9c2', VERDE, 3) + hotel(1158, B + 11, 82, 66, '#7fdccf', '#ff8fa8', ROSA, 2) + hotel(1246, B + 12, 90, 92, '#d9c4f2', '#fff4e0', VERDE, 3) +
    palmeira(1050, 344, 1.05, 5) + palmeira(1153, 345, 1.12, -5) +
    guarita(1120, 384, 1.12) + guardasol(1004, 370, .95, '#e4573d') + guardasol(1046, 382, 1.05, '#3f86c9', 8) + guardasol(1196, 396, 1.15, '#f3a42f', -8) +
    palmeira(890, 361, 1.9, -8) + palmeira(930, 368, 2.45, -5) + palmeira(1278, 414, 3.1, -9);
}

// ---------------------------------------------------------------- a cena
function cena(nome) {
  const t = TEMAS[nome], r = sorte(77), CX = 640, CY = 214, R = 116;
  let raios = '', estrelas = '', ondas = '', brilho = '';
  for (let i = 0; i < 30; i += 2) { const a = i * 12 * Math.PI / 180, b = (i * 12 + 9) * Math.PI / 180; raios += `M${CX} ${CY}L${n1(CX + Math.cos(a) * 900)} ${n1(CY + Math.sin(a) * 900)}L${n1(CX + Math.cos(b) * 900)} ${n1(CY + Math.sin(b) * 900)}Z`; }
  for (let i = 0; i < t.estrelas; i++) { const x = r() * LARG, y = 8 + Math.pow(r(), 1.5) * (nome === 'dia' ? 90 : 210), k = .8 + r() * 1.5; if (Math.hypot(x - CX, y - CY) > R + 26) estrelas += `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(k)}" fill="#fff"${i % 4 ? ' opacity=".8"' : ` class="pisca" style="animation-delay:-${n1(r() * 5)}s"`}/>`; }
  for (let i = 0; i < 74; i++) { const y = HZ + 8 + Math.pow(r(), 1.25) * 148, k = .45 + (y - HZ) / 105, x = r() * LARG; ondas += `M${n1(x)} ${n1(y)}q${n1(6 * k)} ${n1(-4 * k)} ${n1(12 * k)} 0t${n1(12 * k)} 0`; }
  for (let i = 0; i < 13; i++) { const y = HZ + 5 + i * 11.4, meia = (i < 2 ? 92 : 78 - i * 3.4) * (.62 + r() * .5), dx = (r() - .5) * 26, g = 1.6 + i * .28; brilho += anima('pisca', -n1(r() * 5), m(`M${n1(CX + dx - meia)} ${n1(y)}Q${n1(CX + dx)} ${n1(y - g)} ${n1(CX + dx + meia)} ${n1(y)}Q${n1(CX + dx)} ${n1(y + g)} ${n1(CX + dx - meia)} ${n1(y)}Z`, t.reflexo[0], t.reflexo[1])); }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${LARG} ${ALT}" width="${LARG}" height="${ALT}" role="img"><title>O mar ao pôr do sol, com uma ilha de moinhos, um relógio que se põe no horizonte e uma cidade de praia</title>` +
    ESTILO + `<defs>${grad('ceu', t.ceu)}${grad('mar', t.mar)}<radialGradient id="halo"><stop offset=".34" stop-color="${t.halo[0]}" stop-opacity=".95"/><stop offset=".52" stop-color="${t.halo[1]}" stop-opacity=".6"/><stop offset="1" stop-color="${t.halo[1]}" stop-opacity="0"/></radialGradient>` +
    `<radialGradient id="raio" gradientUnits="userSpaceOnUse" cx="${CX}" cy="${CY}" r="640"><stop offset=".15" stop-color="${t.raio[0]}" stop-opacity="${t.raio[1]}"/><stop offset="1" stop-color="${t.raio[0]}" stop-opacity="0"/></radialGradient>` +
    `<linearGradient id="some" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".75" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="fundo" maskUnits="userSpaceOnUse" x="0" y="${HZ}" width="${LARG}" height="${ALT - HZ}"><rect y="${HZ}" width="${LARG}" height="${ALT - HZ}" fill="url(#some)"/></mask>` +
    `<clipPath id="moldura"><rect width="${LARG}" height="${ALT}" rx="20"/></clipPath><clipPath id="agua"><rect y="${HZ}" width="${LARG}" height="${ALT - HZ}"/></clipPath><clipPath id="alto"><rect width="${LARG}" height="${HZ}"/></clipPath></defs>` +
    `<g clip-path="url(#moldura)" stroke-linejoin="round" stroke-linecap="round">` +
    `<rect width="${LARG}" height="${HZ + 2}" fill="url(#ceu)"/>` + estrelas +
    `<g clip-path="url(#alto)">` + m(raios, 'url(#raio)') + `<circle cx="${CX}" cy="${CY}" r="300" fill="url(#halo)"/>` +
    [[112, 74, 1.5], [392, 128, 1.15], [900, 104, 1.3], [1196, 60, 1.2], [310, 214, .9], [856, 216, .8]].map(([x, y, s]) => nuvem(x, y, s, t.nuvem[0], 0, t.nuvem[1])).join('') +
    m(`M330 ${HZ}C352 246 372 240 398 248C420 234 452 238 474 ${HZ}ZM776 ${HZ}C798 250 820 246 842 252C860 244 884 248 900 ${HZ}ZM0 ${HZ}V240C40 234 70 244 96 ${HZ}Z`, t.longe) + relogio(CX, CY, R) + '</g>' +
    gema(468, 108, 1.1, '#38c9d6', -14, -.4) + gema(486, 196, .82, '#a46be8', 12, -2.1) + gema(812, 108, 1.1, '#ff9f3a', 14, -1.3) + gema(794, 196, .82, '#ea3f54', -12, -3) +
    // mar, reflexo e ondas
    `<g clip-path="url(#agua)"><rect y="${HZ}" width="${LARG}" height="${ALT - HZ}" fill="url(#mar)"/><g mask="url(#fundo)"><g transform="translate(0 ${HZ * 2}) scale(1 -1)">${relogio(CX, CY, R)}</g></g>${brilho}` + l(ondas, '#fff', 2, t.onda) + '</g>' +
    // rota: do jeito do mapa do guia, o que já foi é dourado e o que falta é pontilhado
    l('M318 378C376 404 420 408 470 402', '#fff', 11, .25) + l('M318 378C376 404 420 408 470 402', '#ffcf4a', 5) + `<path d="M590 398C690 392 772 372 852 354" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="0 13" opacity=".92"/>` +
    pinta(em(6, 148, 1.3, ilhas.foosha()), t) + pinta(cidade(), t) + pinta(bote(760, 316, .8, '#fff'), t) +
    pinta(em(426, 268, 1.45, anima('sobe', 0, barcos.caravela())), t) +
    pinta(pino(112, 226, 1.02, '#ffc93c', -.8) + pino(1116, 122, 1.12, '#ff5f8d', -2.4), nome === 'dia' ? t : TEMAS.dia) + '</g></svg>';
}

// ---------------------------------------------------------------- os selos dos projetos
function selo(titulo, ceu, dentro) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160" width="160" height="160" role="img"><title>${titulo}</title>` + ESTILO +
    `<defs>${grad('ceu', ceu)}<clipPath id="moldura"><rect x="2" y="2" width="156" height="156" rx="30"/></clipPath></defs>` +
    `<g stroke-linejoin="round" stroke-linecap="round"><g clip-path="url(#moldura)"><rect width="160" height="160" fill="url(#ceu)"/>${dentro}</g><rect x="2" y="2" width="156" height="156" rx="30" fill="none" stroke="${TINTA}" stroke-width="4"/></g></svg>`;
}
const leque = (cx, cy, n, cor, o) => { let d = ''; for (let i = 0; i < n; i++) { const a = i * 2 * Math.PI / n, b = a + Math.PI / n; d += `M${cx} ${cy}L${n1(cx + Math.cos(a) * 160)} ${n1(cy + Math.sin(a) * 160)}L${n1(cx + Math.cos(b) * 160)} ${n1(cy + Math.sin(b) * 160)}Z`; } return m(d, cor, o); };
const SELOS = {
  gta6: () => selo('Hotel de praia com palmeiras e um marcador de mapa', [['#7a4aa0', 0], ['#ff7d8e', .5], ['#ffd58a', .84]],
    e(46, 104, 34, 34, '#ffe9a0', 0) + q(0, 112, 160, 12, '#4a7fb8', 0) + m('M0 124C50 118 110 118 160 124V160H0Z', '#f8dfa6') + m('M0 146C60 138 110 142 160 150V160H0Z', '#e9c788') +
    hotel(48, 134, 80, 66, '#ffb0bf', '#58c9c2', ROSA, 3) + palmeira(36, 142, 2.2, -5) + palmeira(134, 146, 1.7, 5) + pino(122, 54, .82, '#ff5f8d', -1)),
  'one-piece': () => selo('Barco a vela com proa de carneiro no mar', [['#8fdcf5', 0], ['#e2f8ff', .62]],
    e(126, 40, 20, 20, '#ffe27a', 0) + nuvem(34, 40, .8, '#fff', 0, '#cfeaf5') + q(0, 104, 160, 60, '#3fc0d6', 0) + m('M0 132C50 126 110 138 160 130V160H0Z', '#2598b8') +
    l('M12 118q6 -4 12 0t12 0M124 114q6 -4 12 0t12 0M20 150q6 -4 12 0t12 0M112 150q6 -4 12 0t12 0', '#fff', 2.4, .7) + em(13, 18, 1.12, anima('sobe', 0, barcos.caravela()))),
  ocaso: () => selo('Relógio dourado quase à meia-noite, com quatro cristais', [['#4b1f5c', 0], ['#a8405f', .55], ['#e8834f', 1]],
    leque(80, 80, 18, '#ffcf8a', .26) + e(80, 80, 60, 60, '#ffd98a', 0).replace('/>', ' opacity=".35"/>') + em(80, 80, .43, relogio(0, 0, 116)) +
    gema(26, 28, .8, '#38c9d6', 28, -.4) + gema(134, 28, .8, '#ff9f3a', -28, -1.3) + gema(26, 132, .8, '#a46be8', -28, -2.1) + gema(134, 132, .8, '#ea3f54', 28, -3)),
};

const grava = (nome, svg) => { fs.writeFileSync(path.join(__dirname, '..', 'imagens', nome + '.svg'), svg); console.log(nome + '.svg', Math.round(svg.length / 1024) + ' KB'); };
for (const nome of Object.keys(TEMAS)) grava('topo-' + nome, cena(nome));
for (const nome of Object.keys(SELOS)) grava(nome, SELOS[nome]());
