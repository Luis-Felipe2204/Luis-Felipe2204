// A ilha dos moinhos, a mesma do guia de One Piece (one-piece-mapa-da-viagem/guia/arte/ilhas-1.js).
{
  const { TINTA, esc, cla, c, m, l, e, q, em, op, F, suave, ilha, costa, arvore, palmeira, pinheiro, casa, torre, cupula,
    nuvem, moinho, bandeira, farol, pedra, pier, bote, predios, pagode, fumaca, estrela, ilhas } = window.Arte;

  const AREIA = '#f6dca2', GRAMA = '#86cb5e', ROCHA = '#c69a6d';

  ilhas.foosha = () => {
    const base = ilha(130, 153, 112, 25, 3, .06);
    return costa(base, AREIA, m('M10 160C70 176 190 178 250 156V190H10Z', '#e6c382')) +
      F('M26 150C36 128 60 116 88 110C104 82 142 58 178 66C212 72 232 112 236 146C206 164 66 168 26 150Z', GRAMA,
        m('M178 60C236 70 250 130 240 170H150C206 152 214 104 178 60Z', '#6cb84e') + m('M88 110C108 118 128 132 134 152C110 160 60 160 26 150C40 124 60 116 88 110Z', '#97d66c') +
        l('M40 140c5 -3 9 -3 13 0M196 92c4 -3 8 -3 12 0M146 78c4 -3 8 -3 12 0M206 124c4 -3 8 -3 12 0', '#5ea544', 1.6)) +
      l('M112 156C116 144 136 136 152 128C170 119 180 108 182 94', '#f7e6b4', 6) + l('M112 156C116 144 136 136 152 128C170 119 180 108 182 94', '#e0c587', 1.2, .7) +
      arvore(206, 104, .7) + arvore(218, 116, .85, '#4d9f45') +
      moinho(178, 92, 1.16) + moinho(214, 134, .86, '#3f86c9') + moinho(120, 116, .92, '#f3a42f') +
      arvore(144, 112, .7, '#4d9f45') + arvore(78, 126, .8) + arvore(66, 130, .62, '#4d9f45') +
      casa(88, 136, 13, 9, '#e4573d') + casa(150, 146, 14, 10, '#3f86c9') + casa(46, 146, 14, 10, '#f3a42f') + casa(180, 154, 14, 10, '#e4573d') +
      casa(74, 157, 15, 11, '#e4573d', '#ffe9bd') + arvore(212, 156, .8) + arvore(36, 152, .7) +
      pier(126, 165, .9) + bote(150, 186, .62) + bote(92, 188, .5, '#ffe9bd') + pedra(236, 172, .7);
  };
}
