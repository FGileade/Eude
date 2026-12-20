(function () {
  'use strict';

  var CW = 720;
  var CH = 480;
  var VW = 240;
  var VH = 160;

  // Chaves de imagem prontas para troca por artes externas sem alterar a lógica.
  var IMAGE_FILES = {
    guer_furtivo: '/guer/guer-furtivo-v1.png',
    guardas_1A: '/beatemup/guardas-1a-v1.png',
    bg_1A_sky: '/beatemup/bg-1a-sky-v1.png',
    bg_1A_far: '/beatemup/bg-1a-far-v1.png',
    bg_1A_mid: '/beatemup/bg-1a-mid-v1.png',
    bg_1A_ground: '/beatemup/bg-1a-ground-v1.png',
    bg_1A_fore: '/beatemup/bg-1a-fore-v1.png'
  };

  var STAGE_LAYERS = {
    '1A': {
      back: [
        { key: 'bg_1A_sky', y: 0, h: 160, speed: 0.08, mode: 'clamp' },
        { key: 'bg_1A_far', y: 0, h: 160, speed: 0.24, mode: 'clamp' },
        { key: 'bg_1A_mid', y: 0, h: 160, speed: 0.56, mode: 'clamp' },
        { key: 'bg_1A_ground', y: 0, h: 160, speed: 1.0, mode: 'clamp' }
      ],
      fore: [
        { key: 'bg_1A_fore', y: 132, h: 28, speed: 1.18, mode: 'repeat' }
      ]
    }
  };

  var IMG = {};
  var imagesRequested = false;

  function assetUrl(url) {
    if (typeof window.gameAsset === 'function') return window.gameAsset(url);
    var meta = document.querySelector('meta[name="game-build"]');
    var build = meta ? meta.content : 'dev';
    return build === 'dev' ? url : url + '?build=' + encodeURIComponent(build);
  }

  function ensureImages() {
    if (imagesRequested) return;
    imagesRequested = true;
    // Só pré-carrega as folhas de sprites geradas; camadas bg_1A_* ficam prontas
    // caso artes externas sejam adicionadas futuramente.
    var loadNow = ['guer_furtivo', 'guardas_1A'];
    for (var i = 0; i < loadNow.length; i++) {
      var k = loadNow[i];
      var im = new Image();
      im.src = assetUrl(IMAGE_FILES[k]);
      IMG[k] = im;
    }
  }

  function imgOk(im) {
    return !!(im && im.complete && im.naturalWidth > 0);
  }

  function playSfx(type) {
    if (window.__audio && typeof window.__audio.sfx === 'function') {
      window.__audio.sfx(type);
    }
  }

  // ======================== DEFINIÇÃO DA CÂMARA 1A ========================
  var STAGE_1A = {
    id: '1A',
    short: '1A · Ir Hevel',
    title: 'A Fuga de Ir Hevel',
    worldW: 1440,
    minY: 106,
    maxY: 148,
    cartX: 1396,
    cartY: 126,
    checkpoints: [
      { id: 0, triggerX: 0, spawnX: 30, spawnY: 128, name: 'Vielas Cinzentas', hint: 'Ir Hevel · Madrugada. Saia sem ser visto pelos guardas.' },
      { id: 1, triggerX: 482, spawnX: 492, spawnY: 128, name: 'Praça das Oficinas', hint: 'Ponto seguro · Use o vapor das minas para tapar a visão dos guardas.' },
      { id: 2, triggerX: 962, spawnX: 972, spawnY: 128, name: 'Muralha do Portão Leste', hint: 'Ponto seguro · Evite o feixe dos arqueiros no alto e alcance a carroça.' }
    ],
    // Obstáculos altos bloqueiam colisão e linha de visão dos cones.
    obstacles: [
      // Trecho 1
      { x: 138, y: 112, w: 18, h: 10, kind: 'pillar', blocksSight: true },
      { x: 252, y: 109, w: 22, h: 10, kind: 'crates', blocksSight: true },
      { x: 374, y: 112, w: 18, h: 10, kind: 'pillar', blocksSight: true },
      // Trecho 2
      { x: 538, y: 124, w: 22, h: 12, kind: 'furnace', blocksSight: true },
      { x: 676, y: 112, w: 22, h: 12, kind: 'crates', blocksSight: true },
      { x: 814, y: 126, w: 22, h: 12, kind: 'furnace', blocksSight: true },
      // Trecho 3
      { x: 1072, y: 114, w: 20, h: 12, kind: 'pillar', blocksSight: true },
      { x: 1204, y: 126, w: 22, h: 12, kind: 'crates', blocksSight: true },
      { x: 1326, y: 112, w: 18, h: 12, kind: 'pillar', blocksSight: true }
    ],
    // Esconderijos: invisível dentro (A para entrar/sair).
    hides: [
      // Trecho 1
      { id: 'h1', x: 84, y: 109, kind: 'doorway', label: 'Vão de porta' },
      { id: 'h2', x: 210, y: 109, kind: 'barrel', label: 'Barris' },
      { id: 'h3', x: 314, y: 143, kind: 'hay', label: 'Feno' },
      { id: 'h4', x: 426, y: 109, kind: 'alley', label: 'Beco escuro' },
      // Trecho 2
      { id: 'h5', x: 510, y: 109, kind: 'barrel', label: 'Barris' },
      { id: 'h6', x: 654, y: 143, kind: 'hay', label: 'Feno' },
      { id: 'h7', x: 786, y: 109, kind: 'doorway', label: 'Vão da oficina' },
      { id: 'h8', x: 928, y: 143, kind: 'barrel', label: 'Barris' },
      // Trecho 3
      { id: 'h9', x: 994, y: 109, kind: 'alley', label: 'Vão da muralha' },
      { id: 'h10', x: 1124, y: 109, kind: 'doorway', label: 'Beco da muralha' },
      { id: 'h11', x: 1184, y: 143, kind: 'barrel', label: 'Barris' },
      { id: 'h12', x: 1284, y: 109, kind: 'hay', label: 'Feno' },
      { id: 'h13', x: 1352, y: 142, kind: 'barrel', label: 'Barris' }
    ],
    // Lampiões e tochas: dentro do halo, Guer é visto de muito mais longe.
    lamps: [
      { x: 120, y: 118, r: 30, kind: 'lantern' },
      { x: 242, y: 116, r: 34, kind: 'lantern' },
      { x: 396, y: 118, r: 30, kind: 'torch' },
      { x: 594, y: 120, r: 36, kind: 'lantern' },
      { x: 744, y: 124, r: 38, kind: 'torch' },
      { x: 874, y: 118, r: 36, kind: 'lantern' },
      { x: 1054, y: 118, r: 32, kind: 'torch' },
      { x: 1228, y: 118, r: 34, kind: 'torch' },
      { x: 1372, y: 118, r: 28, kind: 'lantern' }
    ],
    // Zonas de sombra densa (além de ficar rente ao muro y <= 114 fora da luz).
    shadows: [
      { x: 56, y: 104, w: 46, h: 15 },
      { x: 162, y: 104, w: 58, h: 15 },
      { x: 294, y: 134, w: 46, h: 16 },
      { x: 410, y: 104, w: 52, h: 15 },
      { x: 484, y: 104, w: 48, h: 15 },
      { x: 636, y: 135, w: 48, h: 15 },
      { x: 770, y: 104, w: 46, h: 15 },
      { x: 912, y: 135, w: 44, h: 15 },
      { x: 972, y: 104, w: 48, h: 15 },
      { x: 1106, y: 104, w: 46, h: 15 },
      { x: 1266, y: 104, w: 44, h: 15 }
    ],
    // Jatos de vapor na Praça das Oficinas (tapam visão por alguns segundos).
    steams: [
      { x: 622, y: 126, w: 38, h: 36, onDur: 3.4, offDur: 2.8, phase: 0.0 },
      { x: 762, y: 128, w: 42, h: 36, onDur: 3.5, offDur: 2.7, phase: 2.1 },
      { x: 892, y: 126, w: 38, h: 36, onDur: 3.3, offDur: 2.9, phase: 4.0 }
    ],
    // Guardas de Ir Hevel (2 no trecho 1, 3 no trecho 2, 2 no trecho 3).
    guards: [
      // Trecho 1: 2 guardas em ida e volta com pausas
      { id: 'g1', stretch: 0, x0: 168, x1: 274, y: 125, speed: 22, pause: 1.7, range: 64, halfAngle: 0.42, startDir: 1 },
      { id: 'g2', stretch: 0, x0: 334, x1: 444, y: 132, speed: 23, pause: 1.6, range: 66, halfAngle: 0.42, startDir: -1 },
      // Trecho 2: 3 patrulhas na praça das oficinas
      { id: 'g3', stretch: 1, x0: 556, x1: 662, y: 120, speed: 24, pause: 1.5, range: 68, halfAngle: 0.43, startDir: 1 },
      { id: 'g4', stretch: 1, x0: 696, x1: 802, y: 136, speed: 25, pause: 1.4, range: 68, halfAngle: 0.43, startDir: -1 },
      { id: 'g5', stretch: 1, x0: 828, x1: 930, y: 124, speed: 24, pause: 1.5, range: 68, halfAngle: 0.43, startDir: 1 },
      // Trecho 3: 2 guardas rente à muralha
      { id: 'g6', stretch: 2, x0: 1036, x1: 1144, y: 134, speed: 23, pause: 1.6, range: 66, halfAngle: 0.42, startDir: 1 },
      { id: 'g7', stretch: 2, x0: 1216, x1: 1314, y: 122, speed: 24, pause: 1.6, range: 66, halfAngle: 0.42, startDir: -1 }
    ],
    // Arqueiros no alto da muralha no Trecho 3 (feixe de vigia em ritmo previsível).
    archers: [
      { id: 'a1', x: 1094, y: 60, minX: 1012, maxX: 1172, beamY: 128, rx: 19, ry: 22, period: 6.4, phase: 0.0 },
      { id: 'a2', x: 1264, y: 60, minX: 1192, maxX: 1342, beamY: 128, rx: 19, ry: 22, period: 5.8, phase: 2.7 }
    ],
    // Frases curtas de ensino no Trecho 1 (disparadas uma vez).
    tips: [
      { id: 'tip_crouch', x: 52, text: 'Segure B ou L para agachar: passos em silêncio e menos visível na sombra.' },
      { id: 'tip_hide', x: 186, text: 'Ao lado de barris, feno ou vãos, aperte A para se esconder dos guardas.' },
      { id: 'tip_light', x: 292, text: 'Evite ficar sob os lampiões: na luz você é visto de muito mais longe.' }
    ]
  };

  // Cena final fiel ao livro (padrão STORY_PAGES da 5A).
  var KOHELET_PAGES = [
    {
      scene: 'dive',
      text: 'Aproveitando a nuvem de poeira, Guer mergulhou no feno. O cheiro de erva seca o envolveu, mas a carroça parou subitamente.'
    },
    {
      scene: 'voice',
      text: '— Guer... — a voz de Kohelet era como o som de águas calmas. — Não se esconda de quem já o esperava.'
    },
    {
      scene: 'emerge',
      text: 'Guer emergiu parcialmente, os olhos arregalados: — O senhor me conhece? — Conheço cada alma que suspira nesta cidade — respondeu Kohelet sem olhar para trás.'
    },
    {
      scene: 'warn',
      text: '— Há anos tento avisá-los que o solo de Ir Hevel está prestes a arder. Eu vim para avisá-los, mas não quiseram me ouvir.'
    },
    {
      scene: 'city',
      text: 'O coração de Guer queimou: — Então o senhor conhece a Cidade Dourada? Kohelet respondeu que sim, e que estava retornando para lá.'
    },
    {
      scene: 'hide',
      text: 'Guer implorou para ir com ele. O velho assentiu com um aceno leve, mas avisou para se esconder no feno: os guardas não seriam piedosos.'
    },
    {
      scene: 'gate',
      text: 'O portão de ferro rangeu como um grito. — Pare a carroça, velho! O que leva aí além de lixo seco? Um guarda remexeu o feno com a lança; a ponta tocou as costas de Guer.'
    },
    {
      scene: 'pass',
      text: 'Kohelet foi tomado por uma tosse violenta e profunda. Os guardas, com nojo de uma possível doença, mandaram-no seguir viagem depressa. Guer passou.'
    }
  ];

  // ======================== CENÁRIO EM CAMADAS (MADRUGADA IR HEVEL) ========================
  var bgCache = null;

  function rng(a) {
    return function () {
      a |= 0;
      a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  function mkCanvas(w, h) {
    var c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    var g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    return { c: c, g: g };
  }

  function buildIrHevelLayers() {
    if (bgCache) return bgCache;
    var W = STAGE_1A.worldW;
    var W1 = 440; // Céu e torres distantes (0.16x)
    var W2 = 880; // Telhados, chaminés e muralha média (0.50x)
    var W3 = W;   // Rua de calcário, fachadas, choupana, oficinas, muralha e portão leste (1.0x)
    var W4 = 480; // Vigas e silhuetas de primeiro plano repetíveis (1.18x)

    var L1 = mkCanvas(W1, 96);
    var L2 = mkCanvas(W2, 108);
    var L3 = mkCanvas(W3, VH);
    var L4 = mkCanvas(W4, 28);
    var R = rng(1019);

    function rect(g, x, y, w, h, col) {
      g.fillStyle = col;
      g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    }

    // ---- Camada 1: Céu de madrugada (azul acinzentado, lua tênue, chaminés ao longe) ----
    var sk = L1.g.createLinearGradient(0, 0, 0, 96);
    sk.addColorStop(0, '#0c1322');
    sk.addColorStop(0.45, '#182438');
    sk.addColorStop(0.82, '#273852');
    sk.addColorStop(1, '#3a4b63');
    L1.g.fillStyle = sk;
    L1.g.fillRect(0, 0, W1, 96);
    // Estrelas suaves e lua pálida da madrugada
    for (var s = 0; s < 48; s++) {
      var sx = Math.floor(R() * W1), sy = 14 + Math.floor(R() * 38);
      rect(L1.g, sx, sy, 1, 1, s % 5 === 0 ? 'rgba(225,238,255,0.75)' : 'rgba(180,202,232,0.45)');
    }
    L1.g.fillStyle = 'rgba(205,222,245,0.16)';
    L1.g.beginPath(); L1.g.arc(348, 30, 17, 0, 6.283); L1.g.fill();
    L1.g.fillStyle = '#dce8f8';
    L1.g.beginPath(); L1.g.arc(348, 30, 8, 0, 6.283); L1.g.fill();
    L1.g.fillStyle = '#182438';
    L1.g.beginPath(); L1.g.arc(351, 28, 7, 0, 6.283); L1.g.fill();
    // Silhueta distante da Cidade do Vapor (torres de mina e fumaça)
    for (var x1 = 0; x1 < W1; x1 += 24) {
      var bh = 22 + Math.floor(R() * 28);
      rect(L1.g, x1, 96 - bh, 22, bh, '#152033');
      rect(L1.g, x1, 96 - bh, 22, 1, '#30435f');
      if (R() < 0.45) {
        // Chaminé de mina ao longe
        rect(L1.g, x1 + 6, 96 - bh - 16, 5, 16, '#101928');
        L1.g.fillStyle = 'rgba(130,152,182,0.18)';
        L1.g.beginPath(); L1.g.ellipse(x1 + 12, 96 - bh - 20, 10, 4, 0, 0, 6.283); L1.g.fill();
      }
      if (R() < 0.35) rect(L1.g, x1 + 5, 96 - bh + 8, 2, 3, 'rgba(255,198,108,0.55)');
    }

    // ---- Camada 2: Plano médio — casas de calcário, telhados, vigas e muralha distante ----
    for (var x2 = 0; x2 < W2; x2 += 44) {
      var h2 = 44 + Math.floor(R() * 28);
      var y2 = 106 - h2;
      rect(L2.g, x2, y2, 42, h2, '#243145');
      rect(L2.g, x2, y2, 42, 2, '#455873');
      // Vigas escuras de madeira
      rect(L2.g, x2, y2 + 12, 42, 2, '#131924');
      rect(L2.g, x2 + 2, y2, 2, h2, '#131924');
      rect(L2.g, x2 + 38, y2, 2, h2, '#131924');
      // Telhado em degrau ou inclinado
      if (x2 % 88 === 0) {
        rect(L2.g, x2 - 2, y2 - 5, 46, 5, '#192233');
      } else {
        rect(L2.g, x2 + 6, y2 - 8, 12, 8, '#1d2738');
        rect(L2.g, x2 + 24, y2 - 8, 12, 8, '#1d2738');
      }
      // Pequenas janelas com luz quente rara ou escuras
      for (var wy = y2 + 18; wy < 94; wy += 14) {
        var lit = R() < 0.28;
        rect(L2.g, x2 + 9, wy, 6, 8, lit ? '#d99848' : '#101622');
        if (lit) rect(L2.g, x2 + 10, wy + 1, 4, 5, '#ffd88a');
        rect(L2.g, x2 + 26, wy, 6, 8, '#101622');
      }
    }

    // ---- Camada 3: Mundo 1.0x — Calcário gasto, muralhas, oficinas, vigas e piso ----
    // Parede contínua traseira (y = 52 .. 104)
    for (var bx = 0; bx < W3; bx += 20) {
      var stretch = bx < 480 ? 0 : (bx < 960 ? 1 : 2);
      var wallTop = stretch === 2 ? 44 : 52;
      for (var by = wallTop; by < 104; by += 8) {
        var off = ((by / 8) & 1) * 10;
        var baseCol = stretch === 2
          ? ((bx + by) % 3 === 0 ? '#505b6d' : '#434d5e') // Muralha de calcário gasto
          : stretch === 1
            ? ((bx + by) % 3 === 0 ? '#424a59' : '#363e4d') // Oficinas escurecidas por fuligem
            : ((bx + by) % 3 === 0 ? '#4d586b' : '#404a5c'); // Vielas de calcário
        rect(L3.g, bx + off - 10, by, 19, 7, baseCol);
        rect(L3.g, bx + off - 10, by, 19, 1, 'rgba(182,200,224,0.22)');
        rect(L3.g, bx + off - 10, by + 6, 19, 1, 'rgba(10,14,22,0.55)');
      }
    }

    // Detalhes por trecho na parede traseira:
    // Trecho 1 (0..480): Choupana do Guer à esquerda + vigas escuras + janelinhas
    rect(L3.g, 0, 44, 52, 60, '#38343a');
    rect(L3.g, 0, 42, 56, 5, '#221f26'); // Beiral da choupana
    rect(L3.g, 14, 68, 22, 36, '#1b1518'); // Porta da choupana
    rect(L3.g, 16, 70, 18, 34, '#2e221b');
    rect(L3.g, 38, 62, 10, 10, '#141926'); // Fresta da janela
    rect(L3.g, 40, 64, 6, 6, '#e8a84a');   // Resto de brasa/luz interna
    for (var vx = 68; vx < 470; vx += 62) {
      rect(L3.g, vx, 50, 5, 54, '#1b202b');
      rect(L3.g, vx + 1, 50, 1, 54, '#363f52');
    }
    rect(L3.g, 52, 52, 428, 4, '#1d2433'); // Viga superior

    // Trecho 2 (480..960): Oficinas de vapor, arcos metálicos, dutos de ferro
    rect(L3.g, 480, 50, 480, 5, '#191f2c');
    for (var ox = 510; ox < 950; ox += 86) {
      rect(L3.g, ox, 54, 42, 50, '#2b3240');
      rect(L3.g, ox + 4, 62, 34, 42, '#161b26');
      // Grade industrial / fornalha ao fundo
      for (var gx = ox + 8; gx < ox + 36; gx += 6) rect(L3.g, gx, 62, 2, 42, '#2d3647');
      rect(L3.g, ox + 10, 84, 22, 10, 'rgba(235,120,42,0.35)');
    }
    // Dutos dos 3 jatos de vapor na parede
    for (var si = 0; si < STAGE_1A.steams.length; si++) {
      var stj = STAGE_1A.steams[si];
      rect(L3.g, stj.x - 10, 52, 20, 54, '#252d3b');
      rect(L3.g, stj.x - 7, 56, 14, 48, '#394457');
      rect(L3.g, stj.x - 9, 96, 18, 9, '#161c26'); // Bocal do vapor
      rect(L3.g, stj.x - 6, 98, 12, 4, '#5a6b82');
    }

    // Trecho 3 (960..1440): Grande muralha de calcário com ameias e torres dos Arqueiros + Portão Leste
    rect(L3.g, 960, 40, 480, 6, '#657285'); // Parapeito superior
    for (var mx = 960; mx < 1430; mx += 22) {
      rect(L3.g, mx, 32, 13, 10, '#5a6678');
      rect(L3.g, mx, 32, 13, 2, '#8896ab');
    }
    // Torres dos Arqueiros
    for (var ai = 0; ai < STAGE_1A.archers.length; ai++) {
      var arc = STAGE_1A.archers[ai];
      rect(L3.g, arc.x - 18, 44, 36, 60, '#4f5b6e');
      rect(L3.g, arc.x - 20, 40, 40, 5, '#78879c');
      rect(L3.g, arc.x - 14, 46, 28, 3, '#232c3d');
    }
    // Grande Portão de Ferro Leste no final (x = 1412..1440)
    rect(L3.g, 1404, 34, 36, 72, '#3a4352');
    rect(L3.g, 1412, 56, 26, 50, '#10151f');
    for (var px = 1415; px < 1437; px += 5) rect(L3.g, px, 56, 2, 50, '#5f6d82');
    for (var py = 64; py < 104; py += 12) rect(L3.g, 1412, py, 26, 2, '#5f6d82');
    rect(L3.g, 1410, 52, 30, 4, '#7d8ba1');

    // Meio-fio superior e piso de calcário gasto (y = 104 .. 160)
    rect(L3.g, 0, 101, W3, 4, '#69758a');
    rect(L3.g, 0, 105, W3, 2, '#1a2230');
    var fg = L3.g.createLinearGradient(0, 106, 0, 154);
    fg.addColorStop(0, '#364154');
    fg.addColorStop(0.45, '#424f63');
    fg.addColorStop(1, '#2d3747');
    L3.g.fillStyle = fg;
    L3.g.fillRect(0, 106, W3, 54);
    // Lajotas de calcário no chão
    for (var gy = 108; gy < 152; gy += 10) {
      L3.g.fillStyle = 'rgba(12,18,28,0.34)';
      L3.g.fillRect(0, gy, W3, 1);
      L3.g.fillStyle = 'rgba(180,200,228,0.12)';
      L3.g.fillRect(0, gy + 1, W3, 1);
      var rowOff = ((gy / 10) & 1) * 16;
      for (var lx = rowOff; lx < W3; lx += 32) {
        L3.g.fillStyle = 'rgba(12,18,28,0.28)';
        L3.g.fillRect(lx, gy, 1, 10);
      }
    }
    // Faixa de sombra junto à muralha traseira (ajuda leitura visual da sombra!)
    var wallSh = L3.g.createLinearGradient(0, 106, 0, 120);
    wallSh.addColorStop(0, 'rgba(8,12,22,0.58)');
    wallSh.addColorStop(1, 'rgba(8,12,22,0)');
    L3.g.fillStyle = wallSh;
    L3.g.fillRect(0, 106, W3, 14);
    // Meio-fio inferior
    rect(L3.g, 0, 151, W3, 9, '#1b2333');
    rect(L3.g, 0, 151, W3, 2, '#4f5d75');

    // Desenho dos postes dos lampiões na parede traseira
    for (var li = 0; li < STAGE_1A.lamps.length; li++) {
      var lp = STAGE_1A.lamps[li];
      rect(L3.g, lp.x - 1, 66, 2, 40, '#1e2430');
      rect(L3.g, lp.x - 3, 66, 7, 2, '#1e2430');
      rect(L3.g, lp.x - 2, 68, 5, 6, '#ffcf70');
      rect(L3.g, lp.x - 1, 69, 3, 4, '#fff4cc');
    }

    // ---- Camada 4: Primeiro plano (vigas e muretas escuras em paralaxe 1.18x) ----
    for (var fx = 28; fx < W4; fx += 120) {
      rect(L4.g, fx, 14, 34, 14, '#0c111c');
      rect(L4.g, fx + 2, 14, 30, 2, '#222d42');
      rect(L4.g, fx + 72, 18, 18, 10, '#0e1421');
    }

    bgCache = { l1: L1.c, l2: L2.c, l3: L3.c, l4: L4.c };
    return bgCache;
  }

  // ======================== ESTADO E INPUT ========================
  var host = { cv: null, cx: null, stat: null, reduce: false, retrato: null };
  var cx = null;
  var NOW = 0;
  var G = null;

  function resetInput() {
    FURTIVO.held = { up: 0, down: 0, left: 0, right: 0 };
    FURTIVO.padHeld = { up: 0, down: 0, left: 0, right: 0 };
    FURTIVO.crouch = 0;
    FURTIVO.padCrouch = 0;
    FURTIVO.actReq = 0;
  }

  function getVec() {
    var h = FURTIVO.held || {};
    var pd = FURTIVO.padHeld || {};
    var rx = ((h.right || pd.right) ? 1 : 0) - ((h.left || pd.left) ? 1 : 0);
    var ry = ((h.down || pd.down) ? 1 : 0) - ((h.up || pd.up) ? 1 : 0);
    return [rx, ry];
  }

  function isCrouchingInput() {
    return !!(FURTIVO.crouch || FURTIVO.padCrouch);
  }

  function updateHostStat() {
    if (!host.stat || !G) return;
    var cp = STAGE_1A.checkpoints[G.checkpoint] || STAGE_1A.checkpoints[0];
    host.stat.textContent = STAGE_1A.title + ' · Trecho ' + (G.checkpoint + 1) + '/3 · ' + cp.name;
  }

  function makeGuards() {
    return STAGE_1A.guards.map(function (def) {
      var sx = def.startDir > 0 ? def.x0 : def.x1;
      return {
        id: def.id,
        stretch: def.stretch,
        x0: def.x0,
        x1: def.x1,
        x: sx,
        y: def.y,
        speed: def.speed,
        pause: def.pause,
        range: def.range,
        halfAngle: def.halfAngle,
        face: def.startDir,
        angle: def.startDir > 0 ? 0 : Math.PI,
        targetAngle: def.startDir > 0 ? 0 : Math.PI,
        st: 'patrol', // patrol | pause | investigate | alert
        t: 0,
        anim: 0,
        susp: 0,
        investigateX: null,
        investigateY: null,
        investigateT: 0
      };
    });
  }

  function makeArchers() {
    return STAGE_1A.archers.map(function (def) {
      return {
        id: def.id,
        x: def.x,
        y: def.y,
        minX: def.minX,
        maxX: def.maxX,
        beamX: (def.minX + def.maxX) * 0.5,
        beamY: def.beamY,
        rx: def.rx,
        ry: def.ry,
        period: def.period,
        phase: def.phase,
        susp: 0,
        pose: 0, // 0 idle, 1 aim, 2 draw, 3 fire
        arrow: null
      };
    });
  }

  function startStage(cpIndex) {
    ensureImages();
    var idx = Math.max(0, Math.min(STAGE_1A.checkpoints.length - 1, cpIndex || 0));
    var cp = STAGE_1A.checkpoints[idx];
    var camX = Math.max(0, Math.min(STAGE_1A.worldW - VW, cp.spawnX - 50));
    G = {
      stageId: '1A',
      checkpoint: idx,
      camX: camX,
      time: 0,
      stageClear: false,
      clearNotified: false,
      clearTimer: 0,
      captured: null, // { t, reason, arrow }
      story: null,    // { page, t }
      shake: 0,
      shownTips: {},
      banner: { text: cp.hint, t: 4.0 },
      ripples: [],    // Ondas sonoras de passos em pé
      parts: [],
      guards: makeGuards(),
      archers: makeArchers(),
      p: {
        x: cp.spawnX,
        y: cp.spawnY,
        face: 1,
        dir: 'right', // right | left | down | up
        crouching: false,
        moving: false,
        hidden: null, // objeto do esconderijo
        hideCd: 0,
        inLight: false,
        inShadow: false,
        inSteam: false,
        maxSusp: 0,
        anim: 0,
        stepIdx: 0
      }
    };
    resetInput();
    updateHostStat();
    return true;
  }

  function respawnAtCheckpoint() {
    var cp = STAGE_1A.checkpoints[G.checkpoint] || STAGE_1A.checkpoints[0];
    G.p.x = cp.spawnX;
    G.p.y = cp.spawnY;
    G.p.face = 1;
    G.p.dir = 'right';
    G.p.crouching = false;
    G.p.moving = false;
    G.p.hidden = null;
    G.p.hideCd = 0;
    G.p.maxSusp = 0;
    G.camX = Math.max(0, Math.min(STAGE_1A.worldW - VW, cp.spawnX - 50));
    G.captured = null;
    G.ripples = [];
    G.guards = makeGuards();
    G.archers = makeArchers();
    G.banner = { text: 'Ponto seguro · ' + cp.name, t: 2.6 };
    FURTIVO.actReq = 0;
  }

  // ======================== GEOMETRIA, LUZ, VAPOR E VISIBILIDADE ========================
  function steamActive(stj, time) {
    var cycle = stj.onDur + stj.offDur;
    var local = ((time + stj.phase) % cycle + cycle) % cycle;
    return {
      on: local < stj.onDur,
      warning: local >= cycle - 0.85,
      strength: local < stj.onDur
        ? Math.min(1, local / 0.35, (stj.onDur - local) / 0.4)
        : 0
    };
  }

  function segIntersectsRect(x1, y1, x2, y2, rx, ry, rw, rh) {
    var dx = x2 - x1;
    var dy = y2 - y1;
    var t0 = 0;
    var t1 = 1;
    var p = [-dx, dx, -dy, dy];
    var q = [x1 - rx, rx + rw - x1, y1 - ry, ry + rh - y1];
    for (var i = 0; i < 4; i++) {
      if (Math.abs(p[i]) < 1e-6) {
        if (q[i] < 0) return null;
      } else {
        var t = q[i] / p[i];
        if (p[i] < 0) {
          if (t > t1) return null;
          if (t > t0) t0 = t;
        } else {
          if (t < t0) return null;
          if (t < t1) t1 = t;
        }
      }
    }
    return t0 <= t1 ? t0 : null;
  }

  function raycastSight(ox, oy, angle, maxDist) {
    var ex = ox + Math.cos(angle) * maxDist;
    var ey = oy + Math.sin(angle) * maxDist;
    var bestT = 1;
    var i, hitT;
    for (i = 0; i < STAGE_1A.obstacles.length; i++) {
      var o = STAGE_1A.obstacles[i];
      if (!o.blocksSight) continue;
      hitT = segIntersectsRect(ox, oy, ex, ey, o.x, o.y - 3, o.w, o.h + 5);
      if (hitT !== null && hitT < bestT) bestT = hitT;
    }
    for (i = 0; i < STAGE_1A.steams.length; i++) {
      var stj = STAGE_1A.steams[i];
      if (!steamActive(stj, G.time).on) continue;
      hitT = segIntersectsRect(ox, oy, ex, ey, stj.x - stj.w * 0.5, stj.y - 16, stj.w, 32);
      if (hitT !== null && hitT < bestT) bestT = hitT;
    }
    return bestT * maxDist;
  }

  function hasLineOfSight(x1, y1, x2, y2) {
    var i;
    for (i = 0; i < STAGE_1A.obstacles.length; i++) {
      var o = STAGE_1A.obstacles[i];
      if (!o.blocksSight) continue;
      var t = segIntersectsRect(x1, y1, x2, y2, o.x, o.y - 3, o.w, o.h + 5);
      if (t !== null && t > 0.02 && t < 0.98) return false;
    }
    for (i = 0; i < STAGE_1A.steams.length; i++) {
      var stj = STAGE_1A.steams[i];
      if (!steamActive(stj, G.time).on) continue;
      var ts = segIntersectsRect(x1, y1, x2, y2, stj.x - stj.w * 0.5, stj.y - 16, stj.w, 32);
      if (ts !== null && ts > 0.02 && ts < 0.98) return false;
    }
    return true;
  }

  function pointInLight(x, y) {
    for (var i = 0; i < STAGE_1A.lamps.length; i++) {
      var l = STAGE_1A.lamps[i];
      var dx = x - l.x, dy = (y - l.y) * 1.45;
      if (dx * dx + dy * dy <= l.r * l.r) return true;
    }
    return false;
  }

  function pointInShadow(x, y) {
    if (pointInLight(x, y)) return false;
    if (y <= 115) return true;
    for (var i = 0; i < STAGE_1A.shadows.length; i++) {
      var s = STAGE_1A.shadows[i];
      if (x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) return true;
    }
    return false;
  }

  function pointInSteam(x, y) {
    for (var i = 0; i < STAGE_1A.steams.length; i++) {
      var stj = STAGE_1A.steams[i];
      if (!steamActive(stj, G.time).on) continue;
      if (Math.abs(x - stj.x) <= stj.w * 0.48 && Math.abs(y - stj.y) <= 16) return true;
    }
    return false;
  }

  function nearestHideSpot(px, py) {
    var best = null;
    var bestD = 22;
    for (var i = 0; i < STAGE_1A.hides.length; i++) {
      var h = STAGE_1A.hides[i];
      var d = Math.hypot(px - h.x, (py - h.y) * 1.25);
      if (d < bestD) {
        bestD = d;
        best = h;
      }
    }
    return best;
  }

  function resolveObstacles(ent, rx, ry) {
    for (var i = 0; i < STAGE_1A.obstacles.length; i++) {
      var o = STAGE_1A.obstacles[i];
      var cxO = o.x + o.w * 0.5;
      var cyO = o.y + o.h * 0.5;
      var dx = ent.x - cxO;
      var dy = ent.y - cyO;
      var ox = (o.w * 0.5 + rx) - Math.abs(dx);
      var oy = (o.h * 0.5 + ry) - Math.abs(dy);
      if (ox > 0 && oy > 0) {
        if (ox < oy) ent.x += dx < 0 ? -ox : ox;
        else ent.y += dy < 0 ? -oy : oy;
      }
    }
  }

  function angleDiff(a, b) {
    var d = a - b;
    while (d > Math.PI) d -= 6.2831853;
    while (d < -Math.PI) d += 6.2831853;
    return d;
  }

  function triggerCapture(source, arrowOrigin) {
    if (G.captured || G.story || G.stageClear) return;
    G.captured = {
      t: 0,
      source: source || 'guard',
      arrow: arrowOrigin ? {
        x0: arrowOrigin.x,
        y0: arrowOrigin.y,
        x1: G.p.x,
        y1: G.p.y - 6,
        t: 0
      } : null
    };
    G.p.hidden = null;
    G.shake = host.reduce ? 0 : 4.5;
    playSfx(arrowOrigin ? 'flecha' : 'dano');
    FURTIVO.actReq = 0;
  }

  // ======================== UPDATE ========================
  function updateStory(dt) {
    var s = G.story;
    s.t += dt;
    var press = FURTIVO.actReq > 0;
    FURTIVO.actReq = 0;
    if (press && s.t > 0.8 && !G.stageClear) {
      if (s.page + 1 < KOHELET_PAGES.length) {
        s.page++;
        s.t = 0;
        playSfx('menu');
      } else {
        G.stageClear = true;
        G.clearTimer = 0;
        playSfx('vitoria');
      }
    }
    if (G.stageClear && !G.clearNotified) {
      G.clearTimer += dt;
      if (G.clearTimer > 0.6) {
        G.clearNotified = true;
        if (typeof window.BEAT_ONCLEAR === 'function') window.BEAT_ONCLEAR('1A');
      }
    }
  }

  function updatePlayer(dt) {
    var p = G.p;
    if (p.hideCd > 0) p.hideCd = Math.max(0, p.hideCd - dt);
    if (FURTIVO.actReq > 0) FURTIVO.actReq = Math.max(0, FURTIVO.actReq - dt);

    var nearCart = !p.hidden && Math.abs(p.x - STAGE_1A.cartX) < 28 && Math.abs(p.y - STAGE_1A.cartY) < 24;
    var nearHide = p.hidden || nearestHideSpot(p.x, p.y);

    // Entrar na carroça de Kohelet ao apertar A ou encostar nela
    if (nearCart && (FURTIVO.actReq > 0 || p.x >= STAGE_1A.cartX - 10)) {
      FURTIVO.actReq = 0;
      p.hidden = null;
      p.moving = false;
      G.story = { page: 0, t: 0 };
      G.banner = null;
      playSfx('coleta');
      return;
    }

    // Esconder / sair com A
    if (FURTIVO.actReq > 0 && p.hideCd <= 0 && nearHide) {
      FURTIVO.actReq = 0;
      p.hideCd = 0.25;
      if (p.hidden) {
        p.hidden = null;
        p.crouching = true;
        playSfx('passo');
      } else {
        p.hidden = nearHide;
        p.x = nearHide.x;
        p.y = Math.max(STAGE_1A.minY, Math.min(STAGE_1A.maxY, nearHide.y));
        p.moving = false;
        p.crouching = true;
        playSfx('rolar');
      }
    }

    if (p.hidden) {
      p.inLight = false;
      p.inShadow = true;
      p.inSteam = false;
      p.moving = false;
      return;
    }

    p.crouching = isCrouchingInput();
    var vec = getVec();
    var vx = vec[0], vy = vec[1];
    p.moving = !!(vx || vy);

    if (p.moving) {
      var len = Math.hypot(vx, vy) || 1;
      var spdX = p.crouching ? 38 : 60;
      var spdY = p.crouching ? 28 : 42;
      var ox = p.x, oy = p.y;
      p.x += (vx / len) * spdX * dt;
      p.y += (vy / len) * spdY * dt;
      if (vx !== 0) {
        p.face = vx > 0 ? 1 : -1;
        p.dir = vx > 0 ? 'right' : 'left';
      } else {
        p.dir = vy > 0 ? 'down' : 'up';
      }
      p.anim += dt * (p.crouching ? 0.72 : 1.05);

      p.x = Math.max(12, Math.min(STAGE_1A.worldW - 24, p.x));
      p.y = Math.max(STAGE_1A.minY, Math.min(STAGE_1A.maxY, p.y));
      resolveObstacles(p, 7, 4);
      p.x = Math.max(12, Math.min(STAGE_1A.worldW - 24, p.x));
      p.y = Math.max(STAGE_1A.minY, Math.min(STAGE_1A.maxY, p.y));

      var moved = Math.hypot(p.x - ox, p.y - oy) > 0.05;
      var stepNow = Math.floor(p.anim * 4.5);
      if (moved && stepNow !== p.stepIdx) {
        p.stepIdx = stepNow;
        if (!p.crouching) {
          playSfx('passo');
          G.ripples.push({ x: p.x, y: p.y, r: 4, maxR: 46, t: 0, dur: 0.55 });
          emitNoiseToGuards(p.x, p.y, 46);
        }
      }
    } else {
      p.anim += dt * 0.45;
    }

    p.inSteam = pointInSteam(p.x, p.y);
    p.inLight = !p.inSteam && pointInLight(p.x, p.y);
    p.inShadow = p.inSteam || pointInShadow(p.x, p.y);

    // Avanço de pontos seguros (checkpoints)
    for (var ci = G.checkpoint + 1; ci < STAGE_1A.checkpoints.length; ci++) {
      if (p.x >= STAGE_1A.checkpoints[ci].triggerX) {
        G.checkpoint = ci;
        G.banner = { text: STAGE_1A.checkpoints[ci].hint, t: 3.8 };
        playSfx('coleta');
        updateHostStat();
      }
    }

    // Dicas curtas no Trecho 1
    for (var ti = 0; ti < STAGE_1A.tips.length; ti++) {
      var tip = STAGE_1A.tips[ti];
      if (!G.shownTips[tip.id] && p.x >= tip.x) {
        G.shownTips[tip.id] = true;
        G.banner = { text: tip.text, t: 3.6 };
      }
    }

    // Câmera suave acompanhando Guer
    var look = p.face > 0 ? 84 : 132;
    var targetCam = Math.max(0, Math.min(STAGE_1A.worldW - VW, p.x - look));
    G.camX += (targetCam - G.camX) * Math.min(1, dt * 5.5);
  }

  function emitNoiseToGuards(nx, ny, radius) {
    for (var i = 0; i < G.guards.length; i++) {
      var g = G.guards[i];
      var d = Math.hypot(nx - g.x, (ny - g.y) * 1.25);
      if (d <= radius) {
        g.st = 'investigate';
        g.investigateX = nx;
        g.investigateY = ny;
        g.investigateT = 2.4;
        g.targetAngle = Math.atan2(ny - g.y, nx - g.x);
        g.face = nx < g.x ? -1 : 1;
        g.susp = Math.max(g.susp, 0.28);
      }
    }
  }

  function effectiveGuardRange(g, p) {
    if (p.hidden) return 0;
    if (p.inSteam) return 18;
    if (p.inLight) return g.range * 1.35;
    if (p.inShadow && p.crouching) return g.range * 0.42;
    if (p.crouching) return g.range * 0.66;
    if (p.inShadow) return g.range * 0.78;
    return g.range;
  }

  function updateGuardsAndArchers(dt) {
    var p = G.p;
    var maxSusp = 0;
    var i;

    for (i = 0; i < G.guards.length; i++) {
      var g = G.guards[i];
      g.t += dt;

      // Visão do guarda (alinhada exatamente ao cone desenhado no chão com fator 0.72 no eixo Y)
      var effRange = effectiveGuardRange(g, p);
      var dx = p.x - g.x;
      var dy = p.y - g.y;
      var dyCone = dy / 0.72;
      var dist = Math.hypot(dx, dyCone);
      var seen = false;

      if (!p.hidden && dist < effRange) {
        var angToP = Math.atan2(dyCone, dx);
        var ad = Math.abs(angleDiff(angToP, g.angle));
        // Também percebe se Guer esbarrar de pé muito perto por trás
        var bumped = Math.hypot(dx, dy) < 13 && !p.crouching;
        if ((ad <= g.halfAngle || bumped) && hasLineOfSight(g.x, g.y - 4, p.x, p.y - 4)) {
          seen = true;
        }
      }

      if (seen) {
        g.face = dx < 0 ? -1 : 1;
        g.targetAngle = Math.atan2(dy, dx);
        var closeness = Math.max(0, 1 - dist / Math.max(1, effRange));
        // Cerca de 1s no limite do cone, quase imediato de perto ou sob luz forte
        var rate = (0.95 + closeness * 3.1) * (p.inLight ? 1.35 : 1.0);
        if (dist < 22) rate = 5.2;
        g.susp = Math.min(1, g.susp + rate * dt);
        if (g.susp >= 1) {
          g.st = 'alert';
          triggerCapture('guard', null);
          return;
        }
      } else {
        g.susp = Math.max(0, g.susp - 0.55 * dt);
      }

      if (g.susp > maxSusp) maxSusp = g.susp;

      // Suaviza rotação do cone
      var da = angleDiff(g.targetAngle, g.angle);
      g.angle += da * Math.min(1, dt * 8);

      // Movimento do guarda (só anda se não estiver focado travando suspeita alta)
      if (seen && g.susp > 0.35) {
        // Para para encarar o alvo
      } else if (g.st === 'investigate') {
        g.investigateT -= dt;
        var ix = g.investigateX - g.x;
        var iy = g.investigateY - g.y;
        var idist = Math.hypot(ix, iy);
        if (idist > 16 && g.investigateT > 0.9) {
          g.x += (ix / idist) * (g.speed * 0.72) * dt;
          g.y += (iy / idist) * (g.speed * 0.5) * dt;
          g.y = Math.max(STAGE_1A.minY, Math.min(STAGE_1A.maxY, g.y));
          g.anim += dt * 0.85;
        }
        if (g.investigateT <= 0) {
          g.st = 'patrol';
          g.t = 0;
        }
      } else if (g.st === 'pause') {
        if (g.t >= g.pause) {
          g.face = -g.face;
          g.targetAngle = g.face > 0 ? 0 : Math.PI;
          g.st = 'patrol';
          g.t = 0;
        }
      } else {
        // Patrulha em ida e volta
        g.targetAngle = g.face > 0 ? 0 : Math.PI;
        g.x += g.face * g.speed * dt;
        g.anim += dt;
        if (g.face > 0 && g.x >= g.x1) {
          g.x = g.x1;
          g.st = 'pause';
          g.t = 0;
        } else if (g.face < 0 && g.x <= g.x0) {
          g.x = g.x0;
          g.st = 'pause';
          g.t = 0;
        }
      }
      resolveObstacles(g, 7, 4);
    }

    // Arqueiros na muralha (Trecho 3)
    for (i = 0; i < G.archers.length; i++) {
      var a = G.archers[i];
      // Movimento previsível em senoide com pequenas pausas nas pontas
      var raw = Math.sin(((G.time + a.phase) / a.period) * 6.2831853);
      var eased = Math.max(-1, Math.min(1, raw * 1.12));
      a.beamX = (a.minX + a.maxX) * 0.5 + eased * ((a.maxX - a.minX) * 0.5);

      var inBeam = false;
      if (!p.hidden) {
        var bdx = (p.x - a.beamX) / a.rx;
        var bdy = (p.y - a.beamY) / a.ry;
        if (bdx * bdx + bdy * bdy <= 1) {
          inBeam = true;
        }
      }

      if (inBeam) {
        var arate = p.crouching ? 1.45 : 2.6;
        a.susp = Math.min(1, a.susp + arate * dt);
        a.pose = a.susp > 0.45 ? 2 : 1;
        if (a.susp >= 1) {
          a.pose = 3;
          triggerCapture('archer', { x: a.x, y: a.y });
          return;
        }
      } else {
        a.susp = Math.max(0, a.susp - 0.7 * dt);
        a.pose = Math.abs(eased) > 0.88 ? 0 : 1;
      }
      if (a.susp > maxSusp) maxSusp = a.susp;
    }

    p.maxSusp = maxSusp;
  }

  function updateEffects(dt) {
    if (G.banner && G.banner.t > 0) G.banner.t -= dt;
    for (var i = G.ripples.length - 1; i >= 0; i--) {
      var rp = G.ripples[i];
      rp.t += dt;
      rp.r = 4 + (rp.t / rp.dur) * (rp.maxR - 4);
      if (rp.t >= rp.dur) G.ripples.splice(i, 1);
    }
  }

  // ======================== RENDERIZAÇÃO ========================
  function drawBackground(camX) {
    var layers = STAGE_LAYERS['1A'];
    var allExternal = layers && layers.back.every(function (l) { return imgOk(IMG[l.key]); });
    if (allExternal) {
      for (var i = 0; i < layers.back.length; i++) {
        var L = layers.back[i];
        var im = IMG[L.key];
        var w = Math.max(1, Math.round(im.naturalWidth * L.h / im.naturalHeight));
        var off = -Math.round(camX * L.speed);
        cx.drawImage(im, Math.max(VW - w, Math.min(0, off)), L.y, w, L.h);
      }
      return;
    }
    var bg = buildIrHevelLayers();
    cx.drawImage(bg.l1, -Math.round(camX * 0.16), 0);
    cx.drawImage(bg.l2, -Math.round(camX * 0.5), 0);
    cx.drawImage(bg.l3, -Math.round(camX), 0);
  }

  function drawForeground(camX) {
    var bg = buildIrHevelLayers();
    var w = bg.l4.width;
    var off = -Math.round(camX * 1.18);
    var start = ((off % w) + w) % w - w;
    cx.save();
    cx.globalAlpha = 0.78;
    for (var x = start; x < VW; x += w) {
      cx.drawImage(bg.l4, x, 134);
    }
    cx.restore();
  }

  function drawLightsAndShadows() {
    var i;
    // Zonas de sombra visíveis (textura escura discreta + borda fria)
    cx.save();
    for (i = 0; i < STAGE_1A.shadows.length; i++) {
      var sh = STAGE_1A.shadows[i];
      if (sh.x + sh.w < G.camX - 10 || sh.x > G.camX + VW + 10) continue;
      cx.fillStyle = 'rgba(6,10,20,0.44)';
      cx.fillRect(sh.x, sh.y, sh.w, sh.h);
    }
    cx.restore();

    // Poças quentes de luz de lampião / tocha no chão
    cx.save();
    for (i = 0; i < STAGE_1A.lamps.length; i++) {
      var lp = STAGE_1A.lamps[i];
      if (lp.x + lp.r < G.camX - 12 || lp.x - lp.r > G.camX + VW + 12) continue;
      var fl = host.reduce ? 0 : Math.sin(NOW * 9 + i * 1.9) * 1.4;
      var r = lp.r + fl;
      cx.save();
      cx.translate(lp.x, lp.y);
      cx.scale(1, 0.68);
      var gr = cx.createRadialGradient(0, 0, 2, 0, 0, r);
      gr.addColorStop(0, 'rgba(255,214,126,0.42)');
      gr.addColorStop(0.55, 'rgba(255,176,78,0.18)');
      gr.addColorStop(1, 'rgba(255,150,55,0)');
      cx.fillStyle = gr;
      cx.beginPath();
      cx.arc(0, 0, r, 0, 6.283);
      cx.fill();
      // Contorno tracejado bem sutil indicando o limite da zona iluminada
      cx.strokeStyle = 'rgba(255,220,140,0.22)';
      cx.lineWidth = 0.8;
      cx.setLineDash([3, 3]);
      cx.beginPath();
      cx.arc(0, 0, lp.r, 0, 6.283);
      cx.stroke();
      cx.restore();

      // Brilho no topo do lampião
      var topGr = cx.createRadialGradient(lp.x, 71, 1, lp.x, 71, 14 + fl);
      topGr.addColorStop(0, 'rgba(255,235,165,0.68)');
      topGr.addColorStop(1, 'rgba(255,165,60,0)');
      cx.fillStyle = topGr;
      cx.fillRect(lp.x - 16, 55, 32, 32);
    }
    cx.restore();
  }

  function drawVisionCones() {
    var i, r;
    for (i = 0; i < G.guards.length; i++) {
      var g = G.guards[i];
      if (g.x + g.range < G.camX - 20 || g.x - g.range > G.camX + VW + 20) continue;
      var oy = g.y - 2;
      var rays = 16;
      var alert = g.susp >= 0.99;
      var warn = g.susp > 0.05 && !alert;

      cx.save();
      cx.beginPath();
      cx.moveTo(g.x, oy);
      for (r = 0; r <= rays; r++) {
        var a = g.angle - g.halfAngle + (2 * g.halfAngle * r) / rays;
        var dist = raycastSight(g.x, oy, a, g.range);
        cx.lineTo(g.x + Math.cos(a) * dist, oy + Math.sin(a) * dist * 0.72);
      }
      cx.closePath();

      // Opacidade e padrão da borda mudam conforme o estado (legível sem depender só de cor)
      if (alert) {
        cx.fillStyle = 'rgba(255,82,78,0.48)';
        cx.strokeStyle = 'rgba(255,230,210,0.95)';
        cx.lineWidth = 1.6;
      } else if (warn) {
        cx.fillStyle = 'rgba(255,208,92,0.34)';
        cx.strokeStyle = 'rgba(255,238,164,0.88)';
        cx.lineWidth = 1.2;
      } else {
        cx.fillStyle = 'rgba(150,218,255,0.28)';
        cx.strokeStyle = 'rgba(220,244,255,0.78)';
        cx.lineWidth = 1.1;
        cx.setLineDash([3, 2]);
      }
      cx.fill();
      cx.stroke();
      cx.restore();
    }

    // Feixes dos Arqueiros na muralha (Trecho 3)
    for (i = 0; i < G.archers.length; i++) {
      var arc = G.archers[i];
      if (arc.maxX + 30 < G.camX || arc.minX - 30 > G.camX + VW) continue;
      var aAlert = arc.susp >= 0.99;
      var aWarn = arc.susp > 0.05 && !aAlert;

      cx.save();
      // Feixe diagonal saindo do alto da muralha até o chão
      cx.beginPath();
      cx.moveTo(arc.x, arc.y - 6);
      cx.lineTo(arc.beamX - arc.rx, arc.beamY);
      cx.lineTo(arc.beamX + arc.rx, arc.beamY);
      cx.closePath();
      cx.fillStyle = aAlert ? 'rgba(255,86,78,0.26)' : (aWarn ? 'rgba(255,210,96,0.20)' : 'rgba(195,228,255,0.11)');
      cx.fill();

      // Elipse do foco de vigia no chão
      cx.beginPath();
      cx.ellipse(arc.beamX, arc.beamY, arc.rx, arc.ry * 0.64, 0, 0, 6.283);
      cx.fillStyle = aAlert ? 'rgba(255,82,78,0.46)' : (aWarn ? 'rgba(255,208,92,0.34)' : 'rgba(190,230,255,0.22)');
      cx.fill();
      cx.strokeStyle = aAlert ? '#fff0e6' : (aWarn ? '#ffe99a' : 'rgba(220,242,255,0.75)');
      cx.lineWidth = aAlert ? 1.8 : (aWarn ? 1.3 : 1.0);
      if (!aWarn && !aAlert) cx.setLineDash([4, 2]);
      cx.stroke();
      cx.setLineDash([]);

      // Mira central em cruz (forma distinta dos cones dos guardas!)
      cx.strokeStyle = aAlert ? '#ffffff' : 'rgba(235,246,255,0.75)';
      cx.lineWidth = 0.8;
      cx.beginPath();
      cx.moveTo(arc.beamX - 4, arc.beamY); cx.lineTo(arc.beamX + 4, arc.beamY);
      cx.moveTo(arc.beamX, arc.beamY - 3); cx.lineTo(arc.beamX, arc.beamY + 3);
      cx.stroke();
      cx.restore();
    }
  }

  function drawSteamJets() {
    for (var i = 0; i < STAGE_1A.steams.length; i++) {
      var stj = STAGE_1A.steams[i];
      if (stj.x + 40 < G.camX || stj.x - 40 > G.camX + VW) continue;
      var st = steamActive(stj, G.time);
      if (!st.on && !st.warning) continue;

      cx.save();
      if (st.warning && !st.on) {
        // Sopro fino de aviso antes da nuvem abrir
        cx.fillStyle = 'rgba(215,232,248,0.38)';
        for (var w = 0; w < 3; w++) {
          var wy = 104 + ((NOW * 26 + w * 9) % 20);
          cx.fillRect(Math.round(stj.x - 4 + w * 3), Math.round(wy), 3, 4);
        }
      } else {
        // Nuvem densa de vapor tapando a visão
        var alpha = 0.56 * st.strength;
        for (var k = 0; k < 7; k++) {
          var ox = Math.sin(NOW * 2.6 + k * 1.4) * (stj.w * 0.28);
          var oy = ((k * 7 + NOW * 14) % 28) - 12;
          var rad = 9 + (k % 3) * 3;
          cx.fillStyle = 'rgba(205,222,238,' + alpha.toFixed(2) + ')';
          cx.beginPath();
          cx.ellipse(Math.round(stj.x + ox), Math.round(stj.y + oy), rad, rad * 0.72, 0, 0, 6.283);
          cx.fill();
        }
        cx.strokeStyle = 'rgba(235,245,255,' + (0.42 * st.strength).toFixed(2) + ')';
        cx.lineWidth = 0.8;
        cx.setLineDash([2, 2]);
        cx.strokeRect(Math.round(stj.x - stj.w * 0.45), Math.round(stj.y - 14), Math.round(stj.w * 0.9), 28);
      }
      cx.restore();
    }
  }

  function drawHideSpot(h, isNear, isOccupied) {
    var x = Math.round(h.x), y = Math.round(h.y);
    cx.save();
    if (h.kind === 'doorway' || h.kind === 'alley') {
      // Vão escuro embutido na muralha traseira
      var wy = 105;
      cx.fillStyle = '#090e18';
      cx.fillRect(x - 10, wy - 25, 20, 25);
      cx.strokeStyle = isNear || isOccupied ? '#ffd878' : '#566680';
      cx.lineWidth = isNear || isOccupied ? 1.4 : 1;
      cx.strokeRect(x - 10, wy - 25, 20, 25);
      cx.fillStyle = '#2d374a';
      cx.fillRect(x - 12, wy - 27, 24, 3);
      if (isOccupied) drawWorldBadge(x, wy - 29, 'ESCONDIDO · A sair', '#7ef2c8');
      else if (isNear && !G.p.hidden) drawWorldBadge(x, wy - 29, 'A · esconder', '#ffe27a');
      cx.restore();
      return;
    } else if (h.kind === 'barrel') {
      // Par de barris de madeira escura
      cx.fillStyle = 'rgba(0,0,0,0.42)';
      cx.beginPath(); cx.ellipse(x, y + 1, 12, 4, 0, 0, 6.283); cx.fill();
      var bx = [x - 5, x + 5];
      for (var i = 0; i < 2; i++) {
        cx.fillStyle = '#241814'; cx.fillRect(bx[i] - 5, y - 14, 10, 14);
        cx.fillStyle = '#6c462a'; cx.fillRect(bx[i] - 4, y - 13, 8, 12);
        cx.fillStyle = '#92623c'; cx.fillRect(bx[i] - 3, y - 13, 3, 12);
        cx.fillStyle = '#333b4a'; cx.fillRect(bx[i] - 5, y - 11, 10, 2);
        cx.fillRect(bx[i] - 5, y - 5, 10, 2);
      }
      if (isNear || isOccupied) {
        cx.strokeStyle = '#ffd878';
        cx.lineWidth = 1.2;
        cx.strokeRect(x - 11, y - 16, 22, 18);
      }
    } else {
      // Monte de feno dourado-escuro
      cx.fillStyle = 'rgba(0,0,0,0.42)';
      cx.beginPath(); cx.ellipse(x, y + 1, 13, 4, 0, 0, 6.283); cx.fill();
      cx.fillStyle = '#5c461e';
      cx.beginPath(); cx.ellipse(x, y - 5, 12, 7, 0, 0, 6.283); cx.fill();
      cx.fillStyle = '#9e7d36';
      cx.beginPath(); cx.ellipse(x, y - 7, 10, 5.5, 0, 0, 6.283); cx.fill();
      cx.fillStyle = '#cfb05c';
      cx.fillRect(x - 6, y - 9, 4, 1);
      cx.fillRect(x + 1, y - 10, 5, 1);
      cx.fillRect(x - 2, y - 6, 5, 1);
      if (isNear || isOccupied) {
        cx.strokeStyle = '#ffd878';
        cx.lineWidth = 1.2;
        cx.beginPath(); cx.ellipse(x, y - 5, 13, 8, 0, 0, 6.283); cx.stroke();
      }
    }

    if (isOccupied) {
      drawWorldBadge(x, y - 28, 'ESCONDIDO · A sair', '#7ef2c8');
    } else if (isNear && !G.p.hidden) {
      drawWorldBadge(x, y - 26, 'A · esconder', '#ffe27a');
    }
    cx.restore();
  }

  function drawObstacle(o) {
    var x = Math.round(o.x), y = Math.round(o.y + o.h);
    cx.save();
    cx.fillStyle = 'rgba(6,10,18,0.48)';
    cx.fillRect(x - 2, y - 3, o.w + 4, 5);
    if (o.kind === 'pillar') {
      cx.fillStyle = '#252e3f';
      cx.fillRect(x, y - 26, o.w, 26);
      cx.fillStyle = '#5a687e';
      cx.fillRect(x + 1, y - 25, o.w - 2, 23);
      cx.fillStyle = '#8596b0';
      cx.fillRect(x + 1, y - 25, o.w - 2, 3);
      cx.fillStyle = '#3c4658';
      cx.fillRect(x + 2, y - 14, o.w - 4, 2);
    } else if (o.kind === 'furnace') {
      cx.fillStyle = '#1b202b';
      cx.fillRect(x, y - 24, o.w, 24);
      cx.fillStyle = '#404859';
      cx.fillRect(x + 1, y - 23, o.w - 2, 21);
      cx.fillStyle = '#252b38';
      cx.fillRect(x + 4, y - 12, o.w - 8, 10);
      cx.fillStyle = '#e88235';
      cx.fillRect(x + 6, y - 9, o.w - 12, 4);
      cx.fillStyle = '#ffd17a';
      cx.fillRect(x + 8, y - 8, o.w - 16, 2);
    } else {
      // Pilha alta de caixotes
      cx.fillStyle = '#221712';
      cx.fillRect(x, y - 22, o.w, 22);
      cx.fillStyle = '#6b492c';
      cx.fillRect(x + 1, y - 21, o.w - 2, 20);
      cx.fillStyle = '#8e643e';
      cx.fillRect(x + 2, y - 20, o.w - 4, 3);
      cx.fillRect(x + 2, y - 11, o.w - 4, 2);
      cx.fillStyle = '#3d2817';
      cx.fillRect(x + Math.round(o.w / 2) - 1, y - 21, 2, 20);
    }
    cx.restore();
  }

  function drawKoheletCart() {
    var x = Math.round(STAGE_1A.cartX);
    var y = Math.round(STAGE_1A.cartY);
    if (x + 50 < G.camX || x - 50 > G.camX + VW) return;

    cx.save();
    // Sombra no chão
    cx.fillStyle = 'rgba(0,0,0,0.45)';
    cx.beginPath(); cx.ellipse(x, y + 3, 28, 6, 0, 0, 6.283); cx.fill();

    // Nuvem suave de poeira perto das rodas
    var dustA = 0.16 + 0.08 * Math.sin(NOW * 3);
    cx.fillStyle = 'rgba(186,196,214,' + dustA.toFixed(2) + ')';
    cx.beginPath(); cx.ellipse(x - 16, y + 1, 14, 5, 0, 0, 6.283); cx.fill();

    // Monte de feno na carroça
    cx.fillStyle = '#6e5422';
    cx.beginPath(); cx.ellipse(x - 5, y - 14, 18, 9, 0, 0, 6.283); cx.fill();
    cx.fillStyle = '#b48f3e';
    cx.beginPath(); cx.ellipse(x - 5, y - 16, 16, 7.5, 0, 0, 6.283); cx.fill();
    cx.fillStyle = '#e0c068';
    cx.fillRect(x - 14, y - 19, 8, 2);
    cx.fillRect(x - 4, y - 21, 9, 2);
    cx.fillRect(x - 10, y - 15, 7, 1);

    // Caçamba de madeira da carroça
    cx.fillStyle = '#2b1b12';
    cx.fillRect(x - 24, y - 14, 38, 12);
    cx.fillStyle = '#6c472b';
    cx.fillRect(x - 23, y - 13, 36, 10);
    cx.fillStyle = '#8b5e3a';
    cx.fillRect(x - 23, y - 13, 36, 2);
    cx.fillStyle = '#402818';
    cx.fillRect(x - 23, y - 8, 36, 1);

    // Velho Kohelet sentado à frente (manto escuro, barba grisalha)
    cx.fillStyle = '#2c3244';
    cx.fillRect(x + 12, y - 24, 9, 13);
    cx.fillStyle = '#535e78';
    cx.fillRect(x + 13, y - 23, 6, 11);
    cx.fillStyle = '#d8b48c';
    cx.fillRect(x + 15, y - 29, 5, 5);
    cx.fillStyle = '#dfe5ef'; // Barba e cabelos grisalhos
    cx.fillRect(x + 16, y - 26, 4, 4);
    cx.fillRect(x + 13, y - 30, 7, 2);

    // Rodas de madeira
    var wheels = [x - 15, x + 8];
    for (var i = 0; i < 2; i++) {
      cx.fillStyle = '#1d120c';
      cx.beginPath(); cx.arc(wheels[i], y - 2, 6, 0, 6.283); cx.fill();
      cx.strokeStyle = '#8c603a';
      cx.lineWidth = 1.6;
      cx.beginPath(); cx.arc(wheels[i], y - 2, 4.5, 0, 6.283); cx.stroke();
      cx.fillStyle = '#d6b272';
      cx.fillRect(wheels[i] - 1, y - 3, 2, 2);
    }

    if (!G.story && Math.abs(G.p.x - x) < 42) {
      drawWorldBadge(x - 4, y - 35, 'A · mergulhar no feno', '#ffe27a');
    }
    cx.restore();
  }

  function drawWorldBadge(x, y, text, color) {
    cx.save();
    cx.font = 'bold 6px monospace';
    var tw = cx.measureText(text).width + 6;
    cx.fillStyle = 'rgba(8,12,24,0.88)';
    cx.fillRect(Math.round(x - tw / 2), Math.round(y - 7), Math.round(tw), 9);
    cx.strokeStyle = color;
    cx.lineWidth = 0.7;
    cx.strokeRect(Math.round(x - tw / 2), Math.round(y - 7), Math.round(tw), 9);
    cx.fillStyle = color;
    cx.textAlign = 'center';
    cx.textBaseline = 'top';
    cx.fillText(text, Math.round(x), Math.round(y - 5.5));
    cx.restore();
  }

  function drawGuerStealth() {
    var p = G.p;
    if (p.hidden) {
      // Silhueta sutil escondida (capuz verde discreto atrás do esconderijo)
      cx.save();
      cx.globalAlpha = 0.45;
      cx.fillStyle = '#3c6138';
      cx.fillRect(Math.round(p.x) - 4, Math.round(p.y) - 11, 8, 8);
      cx.restore();
      return;
    }

    // Sombra no chão
    cx.fillStyle = 'rgba(6,10,18,0.48)';
    cx.beginPath();
    cx.ellipse(Math.round(p.x), Math.round(p.y) - 1, p.crouching ? 8 : 7, 2.8, 0, 0, 6.283);
    cx.fill();

    // Halo discreto sob luz ou sombra para leitura imediata em tela clara de celular
    if (p.inLight) {
      cx.strokeStyle = 'rgba(255,222,130,0.85)';
      cx.lineWidth = 1;
      cx.beginPath();
      cx.ellipse(Math.round(p.x), Math.round(p.y) - 1, 10, 4, 0, 0, 6.283);
      cx.stroke();
    }

    var sheet = IMG.guer_furtivo;
    if (imgOk(sheet)) {
      // Folha guer/guer-furtivo-v1.png: 6 colunas x 3 linhas, células 96x96, baseline y=88
      // Linhas: 0=lado (dir/esq), 1=frente (sul), 2=costas (norte)
      // Colunas: 0=parado, 1=andarA, 2=andarB, 3=agachado, 4=andarAgachado, 5=capturado
      var row = (p.dir === 'down') ? 1 : (p.dir === 'up' ? 2 : 0);
      var col = 0;
      if (G.captured) {
        col = 5;
      } else if (p.crouching) {
        col = p.moving ? (Math.floor(p.anim * 6) % 2 === 0 ? 4 : 3) : 3;
      } else if (p.moving) {
        col = 1 + (Math.floor(p.anim * 7) % 2);
      } else {
        col = 0;
      }
      var flipLeft = (row === 0 && p.face < 0);
      var size = 44;
      cx.save();
      cx.imageSmoothingEnabled = false;
      cx.translate(Math.round(p.x), Math.round(p.y));
      if (flipLeft) cx.scale(-1, 1);
      // Leve escurecimento se na sombra agachado (mas mantendo bem visível)
      cx.drawImage(sheet, col * 96, row * 96, 96, 96, -Math.round(size / 2), -Math.round(size * 88 / 96), size, size);
      cx.restore();
      return;
    }

    // Fallback por código (túnica verde + capuz, SEM espada e SEM escudo)
    cx.save();
    cx.translate(Math.round(p.x), Math.round(p.y));
    if (p.face < 0) cx.scale(-1, 1);
    var hBody = p.crouching ? 14 : 21;
    // Botas
    cx.fillStyle = '#4a2c1c';
    var step = p.moving ? Math.round(Math.sin(p.anim * 12) * 2) : 0;
    cx.fillRect(-4 + step, -4, 3, 4);
    cx.fillRect(1 - step, -4, 3, 4);
    // Capa e túnica verde
    cx.fillStyle = '#1f2b1c';
    cx.fillRect(-7, -hBody - 2, 14, hBody - 1);
    cx.fillStyle = '#4b733e';
    cx.fillRect(-6, -hBody - 1, 12, hBody - 3);
    cx.fillStyle = '#659452';
    cx.fillRect(-5, -hBody, 5, hBody - 6);
    // Capuz verde puxado sobre o rosto
    cx.fillStyle = '#3a5c30';
    cx.fillRect(-5, -hBody - 8, 10, 8);
    cx.fillStyle = '#20261e';
    cx.fillRect(0, -hBody - 6, 4, 4);
    cx.fillStyle = '#f0c69b';
    cx.fillRect(2, -hBody - 5, 2, 2);
    cx.restore();
  }

  function drawAlertBadge(x, y, susp) {
    if (susp <= 0.04) return;
    var full = susp >= 0.99;
    cx.save();
    if (full) {
      // Forma de losango para "!" (distinta do retângulo de "?")
      cx.fillStyle = '#d9383a';
      cx.strokeStyle = '#ffffff';
      cx.lineWidth = 1;
      cx.beginPath();
      cx.moveTo(x, y - 14);
      cx.lineTo(x + 7, y - 7);
      cx.lineTo(x, y);
      cx.lineTo(x - 7, y - 7);
      cx.closePath();
      cx.fill();
      cx.stroke();
      cx.fillStyle = '#ffffff';
      cx.font = 'bold 9px monospace';
      cx.textAlign = 'center';
      cx.textBaseline = 'middle';
      cx.fillText('!', x, y - 6.5);
    } else {
      // Retângulo com "?" + barra de preenchimento legível sem cor
      cx.fillStyle = 'rgba(12,16,30,0.92)';
      cx.strokeStyle = '#ffe07d';
      cx.lineWidth = 0.9;
      cx.fillRect(Math.round(x - 7), Math.round(y - 16), 14, 14);
      cx.strokeRect(Math.round(x - 7), Math.round(y - 16), 14, 14);
      cx.fillStyle = '#ffe07d';
      cx.font = 'bold 8px monospace';
      cx.textAlign = 'center';
      cx.textBaseline = 'top';
      cx.fillText('?', Math.round(x), Math.round(y - 15));
      // Medidor de suspeita
      cx.fillStyle = '#252d45';
      cx.fillRect(Math.round(x - 6), Math.round(y - 5), 12, 2.5);
      cx.fillStyle = susp > 0.65 ? '#ff7d5c' : '#ffe07d';
      cx.fillRect(Math.round(x - 6), Math.round(y - 5), Math.round(12 * susp), 2.5);
    }
    cx.restore();
  }

  function drawGuard(g) {
    if (g.x < G.camX - 30 || g.x > G.camX + VW + 30) return;
    cx.fillStyle = 'rgba(6,10,18,0.46)';
    cx.beginPath();
    cx.ellipse(Math.round(g.x), Math.round(g.y) - 1, 8, 3, 0, 0, 6.283);
    cx.fill();

    var sheet = IMG.guardas_1A;
    if (imgOk(sheet)) {
      // Folha beatemup/guardas-1a-v1.png: 4 colunas x 2 linhas, células 96x80, baseline y=78
      // Linha 0: Guarda com lança (0=parado, 1..2=patrulha, 3=alerta)
      var col = 0;
      if (g.susp >= 0.7 || g.st === 'alert') col = 3;
      else if (g.st === 'patrol' || g.st === 'investigate') col = 1 + (Math.floor(g.anim * 6) % 2);
      var vh = 42;
      var vw = Math.round(vh * 96 / 80);
      cx.save();
      cx.imageSmoothingEnabled = false;
      cx.translate(Math.round(g.x), Math.round(g.y));
      if (g.face < 0) cx.scale(-1, 1);
      cx.drawImage(sheet, col * 96, 0, 96, 80, -Math.round(vw / 2), -vh + 1, vw, vh);
      cx.restore();
    } else {
      // Fallback por código (Guarda de Ir Hevel com lança e elmo)
      cx.save();
      cx.translate(Math.round(g.x), Math.round(g.y));
      if (g.face < 0) cx.scale(-1, 1);
      cx.fillStyle = '#1a2030'; cx.fillRect(-6, -24, 12, 20);
      cx.fillStyle = '#3e4e6e'; cx.fillRect(-5, -23, 10, 14);
      cx.fillStyle = '#8b99b0'; cx.fillRect(-5, -30, 10, 7); // Elmo
      cx.fillStyle = '#d9b28a'; cx.fillRect(0, -27, 4, 3);
      // Lança
      cx.fillStyle = '#754c29'; cx.fillRect(5, -32, 2, 30);
      cx.fillStyle = '#dce6f5'; cx.fillRect(4, -36, 4, 5);
      cx.restore();
    }

    drawAlertBadge(Math.round(g.x), Math.round(g.y - 36), g.susp);
  }

  function drawArchers() {
    var sheet = IMG.guardas_1A;
    for (var i = 0; i < G.archers.length; i++) {
      var a = G.archers[i];
      if (a.x < G.camX - 30 || a.x > G.camX + VW + 30) continue;
      var face = a.beamX < a.x ? -1 : 1;
      if (imgOk(sheet)) {
        var vh = 34;
        var vw = Math.round(vh * 96 / 80);
        cx.save();
        cx.imageSmoothingEnabled = false;
        cx.translate(Math.round(a.x), Math.round(a.y));
        if (face < 0) cx.scale(-1, 1);
        cx.drawImage(sheet, a.pose * 96, 80, 96, 80, -Math.round(vw / 2), -vh + 1, vw, vh);
        cx.restore();
      } else {
        cx.save();
        cx.translate(Math.round(a.x), Math.round(a.y));
        if (face < 0) cx.scale(-1, 1);
        cx.fillStyle = '#252d3e'; cx.fillRect(-5, -20, 10, 18);
        cx.fillStyle = '#5c6b82'; cx.fillRect(-4, -24, 8, 6);
        cx.strokeStyle = '#c49052'; cx.lineWidth = 1.4;
        cx.beginPath(); cx.arc(5, -13, 6, -1.1, 1.1); cx.stroke();
        cx.restore();
      }
      drawAlertBadge(Math.round(a.x), Math.round(a.y - 28), a.susp);
    }
  }

  function drawWarningArrow() {
    if (!G.captured || !G.captured.arrow) return;
    var ar = G.captured.arrow;
    var k = Math.min(1, ar.t / 0.22);
    var ax = ar.x0 + (ar.x1 - ar.x0) * k;
    var ay = ar.y0 + (ar.y1 - ar.y0) * k;
    var ang = Math.atan2(ar.y1 - ar.y0, ar.x1 - ar.x0);
    cx.save();
    cx.translate(ax, ay);
    cx.rotate(ang);
    cx.fillStyle = '#ffe599';
    cx.fillRect(-10, -1, 12, 2);
    cx.fillStyle = '#ffffff';
    cx.fillRect(0, -1.5, 3, 3);
    cx.restore();
  }

  function stealthStateInfo() {
    var p = G.p;
    if (G.captured) return { text: 'VISTO !', icon: '!', bg: '#6e1d24', border: '#ff9ca3', fg: '#ffffff' };
    if (p.maxSusp > 0.06) return { text: 'ALERTA ?', icon: '?', bg: '#5e4314', border: '#ffe07d', fg: '#fff2bf' };
    if (p.hidden) return { text: 'ESCONDIDO', icon: '■', bg: '#163d35', border: '#7ef2c8', fg: '#c8ffeb' };
    if (p.inSteam) return { text: 'NO VAPOR', icon: '≈', bg: '#20364a', border: '#a8dcff', fg: '#e3f4ff' };
    if (p.inLight) return { text: 'EXPOSTO · LUZ', icon: '☀', bg: '#5a3a14', border: '#ffd27a', fg: '#fff1cc' };
    if (p.crouching && p.inShadow) return { text: 'SOMBRA · SILÊNCIO', icon: '◐', bg: '#182b47', border: '#8ec5ff', fg: '#d9ecff' };
    if (p.crouching) return { text: 'AGACHADO', icon: '▾', bg: '#1d2d45', border: '#9ebce8', fg: '#dceaff' };
    return { text: 'DE PÉ', icon: '▲', bg: '#252d42', border: '#8e9db8', fg: '#e2e8f5' };
  }

  // HUD limpa da 1A: SEM corações, SEM vidas, SEM energia, SEM HP, SEM combo, SEM especial, SEM ouro, SEM "ONDA".
  function drawHUD() {
    var cp = STAGE_1A.checkpoints[G.checkpoint] || STAGE_1A.checkpoints[0];
    var heroName = (window.campaignName || 'Guer').toUpperCase();
    var stInfo = stealthStateInfo();

    cx.save();
    cx.fillStyle = 'rgba(8,12,24,0.88)';
    cx.fillRect(0, 0, CW, 48);
    cx.fillStyle = '#384b6e';
    cx.fillRect(0, 48, CW, 2);

    // Retrato do Guer
    cx.fillStyle = '#151e34';
    cx.fillRect(10, 5, 38, 38);
    cx.strokeStyle = '#6f8ec2';
    cx.lineWidth = 2;
    cx.strokeRect(10, 5, 38, 38);
    if (host.retrato && host.retrato.complete && host.retrato.naturalWidth > 0) {
      var s = Math.min(host.retrato.naturalWidth, host.retrato.naturalHeight);
      cx.imageSmoothingEnabled = true;
      cx.drawImage(host.retrato, (host.retrato.naturalWidth - s) / 2, 0, s, s, 12, 7, 34, 34);
      cx.imageSmoothingEnabled = false;
    }

    // Título e trecho atual
    cx.textBaseline = 'top';
    cx.textAlign = 'left';
    cx.font = '13px "Ark Pixel",monospace';
    cx.fillStyle = '#dce8ff';
    cx.fillText(heroName + ' · ' + STAGE_1A.title, 58, 6, 370);
    cx.font = '11px "Ark Pixel",monospace';
    cx.fillStyle = '#9bb2d9';
    cx.fillText('Trecho ' + (G.checkpoint + 1) + '/3 · ' + cp.name, 58, 26, 360);

    // Pílula de visibilidade (ícone + texto)
    if (!G.story) {
      cx.font = '11px "Ark Pixel",monospace';
      var label = stInfo.icon + ' ' + stInfo.text;
      var pw = Math.max(138, cx.measureText(label).width + 24);
      var px = CW - pw - 12;
      cx.fillStyle = stInfo.bg;
      cx.fillRect(px, 6, pw, 22);
      cx.strokeStyle = stInfo.border;
      cx.lineWidth = 1.5;
      cx.strokeRect(px, 6, pw, 22);
      cx.fillStyle = stInfo.fg;
      cx.textAlign = 'center';
      cx.fillText(label, px + pw / 2, 11);

    // Legenda curta dos controles na 1A
      cx.textAlign = 'right';
      cx.font = 'bold 11px monospace';
      cx.fillStyle = '#c2d4f2';
      cx.fillText('B/L Agachar · A Esconder', CW - 12, 32);
    }

    // Banner curto de instrução / checkpoint
    if (G.banner && G.banner.t > 0 && !G.story && !G.captured) {
      cx.save();
      cx.globalAlpha = Math.min(1, G.banner.t * 2);
      cx.fillStyle = 'rgba(8,12,24,0.90)';
      cx.fillRect(16, CH - 48, CW - 32, 36);
      cx.strokeStyle = '#7ca2dc';
      cx.lineWidth = 2;
      cx.strokeRect(16, CH - 48, CW - 32, 36);
      cx.font = '11px "Ark Pixel",monospace';
      cx.fillStyle = '#f2f6ff';
      cx.textAlign = 'center';
      cx.fillText(G.banner.text, CW / 2, CH - 35, CW - 54);
      cx.restore();
    }

    cx.restore();
  }

  function drawCapturedOverlay() {
    if (!G.captured || G.captured.t < 0.35) return;
    var a = Math.min(1, (G.captured.t - 0.35) / 0.25);
    cx.save();
    cx.fillStyle = 'rgba(20,6,10,' + (0.76 * a).toFixed(2) + ')';
    cx.fillRect(0, 0, CW, CH);
    cx.fillStyle = 'rgba(18,12,22,' + (0.95 * a).toFixed(2) + ')';
    cx.fillRect(130, 174, CW - 260, 130);
    cx.strokeStyle = '#ff7e85';
    cx.lineWidth = 2;
    cx.strokeRect(130, 174, CW - 260, 130);
    cx.textAlign = 'center';
    cx.textBaseline = 'top';
    cx.fillStyle = '#ffb3b8';
    cx.font = 'bold 26px "Ark Pixel",monospace';
    cx.fillText('Os guardas o viram.', CW / 2, 204);
    cx.fillStyle = '#dce4f2';
    cx.font = '13px "Ark Pixel",monospace';
    cx.fillText('Voltando ao último ponto seguro...', CW / 2, 254);
    cx.restore();
  }

  // Caixa de texto da cena final com Kohelet (padrão STORY_PAGES da 5A).
  function drawKoheletText() {
    var s = G.story;
    if (!s || G.stageClear) return;
    var raw = KOHELET_PAGES[s.page].text.replace(/\bGuer\b/g, function () { return window.campaignName || 'Guer'; });
    var words = raw.split(' ');
    var lines = [''];
    cx.save();
    cx.font = 'bold 20px monospace';
    words.forEach(function (word) {
      var test = (lines[lines.length - 1] + ' ' + word).trim();
      if (cx.measureText(test).width > 654 && lines[lines.length - 1]) lines.push(word);
      else lines[lines.length - 1] = test;
    });
    var h = lines.length * 26 + 44;
    var y = 62;
    cx.fillStyle = 'rgba(10,13,26,0.92)';
    cx.fillRect(14, y, CW - 28, h);
    cx.strokeStyle = '#f2c230';
    cx.lineWidth = 2;
    cx.strokeRect(14, y, CW - 28, h);
    cx.textAlign = 'left';
    cx.textBaseline = 'top';
    cx.fillStyle = '#ffffff';
    lines.forEach(function (line, i) { cx.fillText(line, 30, y + 12 + i * 26); });
    if (s.t > 0.8) {
      cx.textAlign = 'right';
      cx.fillStyle = '#ffe27a';
      cx.fillText(s.page + 1 < KOHELET_PAGES.length ? 'A ▶' : 'A · Seguir viagem ▶', CW - 30, y + h - 28);
    }
    cx.restore();
  }

  function renderGame() {
    cx.setTransform(1, 0, 0, 1, 0, 0);
    cx.clearRect(0, 0, CW, CH);

    cx.save();
    if (G.shake > 0.1) {
      cx.translate((Math.random() - 0.5) * G.shake, (Math.random() - 0.5) * G.shake);
      G.shake *= 0.84;
    } else {
      G.shake = 0;
    }

    cx.scale(3, 3);
    cx.imageSmoothingEnabled = false;

    drawBackground(G.camX);
    cx.translate(-Math.round(G.camX), 0);

    drawLightsAndShadows();
    drawArchers();
    if (!G.story) drawVisionCones();

    // Ondas de barulho de passos em pé
    for (var ri = 0; ri < G.ripples.length; ri++) {
      var rp = G.ripples[ri];
      var ra = Math.max(0, 1 - rp.t / rp.dur) * 0.65;
      cx.save();
      cx.strokeStyle = 'rgba(255,226,138,' + ra.toFixed(2) + ')';
      cx.lineWidth = 1;
      cx.beginPath();
      cx.ellipse(rp.x, rp.y, rp.r, rp.r * 0.45, 0, 0, 6.283);
      cx.stroke();
      cx.restore();
    }

    // Vãos de porta e becos pertencem à muralha traseira (sempre atrás dos personagens)
    var nearHide = G.p.hidden || nearestHideSpot(G.p.x, G.p.y);
    STAGE_1A.hides.forEach(function (h) {
      if (h.x < G.camX - 30 || h.x > G.camX + VW + 30) return;
      if (h.kind === 'doorway' || h.kind === 'alley') {
        drawHideSpot(h, nearHide === h, G.p.hidden === h);
      }
    });

    // Ordenação por Y de obstáculos, barris/feno, guardas, carroça e Guer
    var ents = [];

    STAGE_1A.hides.forEach(function (h) {
      if (h.x < G.camX - 30 || h.x > G.camX + VW + 30) return;
      if (h.kind !== 'doorway' && h.kind !== 'alley') {
        ents.push({
          y: h.y,
          fn: function () { drawHideSpot(h, nearHide === h, G.p.hidden === h); }
        });
      }
    });

    STAGE_1A.obstacles.forEach(function (o) {
      if (o.x + o.w < G.camX - 20 || o.x > G.camX + VW + 20) return;
      ents.push({ y: o.y + o.h, fn: function () { drawObstacle(o); } });
    });

    G.guards.forEach(function (g) {
      ents.push({ y: g.y, fn: function () { drawGuard(g); } });
    });

    ents.push({ y: STAGE_1A.cartY, fn: drawKoheletCart });

    if (!G.story) {
      ents.push({ y: G.p.y, fn: drawGuerStealth });
    }

    ents.sort(function (a, b) { return a.y - b.y; });
    for (var ei = 0; ei < ents.length; ei++) ents[ei].fn();

    drawSteamJets();
    drawWarningArrow();

    cx.translate(Math.round(G.camX), 0);
    drawForeground(G.camX);

    // Vinheta fria suave da madrugada (mantém centro bem visível sob sol forte)
    var vg = cx.createRadialGradient(VW / 2, VH * 0.56, 78, VW / 2, VH * 0.56, 152);
    vg.addColorStop(0, 'rgba(8,14,28,0)');
    vg.addColorStop(1, 'rgba(8,14,28,0.30)');
    cx.fillStyle = vg;
    cx.fillRect(0, 0, VW, VH);

    cx.restore();
    drawHUD();
    drawCapturedOverlay();
    drawKoheletText();
  }

  // ======================== API PÚBLICA window.FURTIVO ========================
  var FURTIVO = {
    on: false,
    cam: null,
    held: { up: 0, down: 0, left: 0, right: 0 },
    padHeld: { up: 0, down: 0, left: 0, right: 0 },
    crouch: 0,
    padCrouch: 0,
    actReq: 0,
    IMAGE_FILES: IMAGE_FILES,
    STAGE_LAYERS: STAGE_LAYERS,

    iniciar: function (opts) {
      if (opts) {
        if (opts.cv) host.cv = opts.cv;
        if (opts.cx) host.cx = opts.cx;
        if (opts.stat) host.stat = opts.stat;
        if (opts.reduce !== undefined) host.reduce = !!opts.reduce;
        if (opts.retrato) host.retrato = opts.retrato;
      }
      if (!host.cv) host.cv = document.getElementById('j-cv');
      if (!host.cx && host.cv) host.cx = host.cv.getContext('2d');
      if (!host.stat) host.stat = document.getElementById('j-stat');
      cx = host.cx;
      FURTIVO.cam = '1A';
      FURTIVO.on = true;
      return startStage(0);
    },

    reiniciar: function () {
      if (!FURTIVO.on) return false;
      return startStage(0);
    },

    parar: function () {
      FURTIVO.on = false;
      FURTIVO.cam = null;
      G = null;
      resetInput();
    },

    resetInput: resetInput,

    nomeCamara: function (id) {
      return id === '1A' ? STAGE_1A.title : null;
    },

    estado: function () {
      if (!G) return null;
      var cp = STAGE_1A.checkpoints[G.checkpoint] || STAGE_1A.checkpoints[0];
      return {
        cam: '1A',
        trecho: G.checkpoint + 1,
        trechos: STAGE_1A.checkpoints.length,
        nomeTrecho: cp.name,
        visibilidade: stealthStateInfo().text,
        escondido: !!G.p.hidden,
        agachado: !!G.p.crouching,
        capturado: !!G.captured,
        cenaFinal: !!G.story,
        encerrado: G.stageClear
      };
    },

    frame: function (t, dt) {
      if (!FURTIVO.on || !G || !cx) return;
      NOW = t;
      var stepDt = Math.min(0.05, Math.max(0, dt || 0.016));
      G.time += stepDt;

      if (G.story) {
        updateStory(stepDt);
        // Aproxima a câmera suavemente na carroça e portão leste durante o diálogo
        var targetEndCam = STAGE_1A.worldW - VW;
        G.camX += (targetEndCam - G.camX) * Math.min(1, stepDt * 3);
      } else if (G.captured) {
        G.captured.t += stepDt;
        if (G.captured.arrow) G.captured.arrow.t += stepDt;
        var skipCap = FURTIVO.actReq > 0 && G.captured.t > 0.55;
        FURTIVO.actReq = 0;
        if (G.captured.t >= 1.75 || skipCap) {
          respawnAtCheckpoint();
        }
      } else {
        updatePlayer(stepDt);
        if (!G.story) updateGuardsAndArchers(stepDt);
        updateEffects(stepDt);
      }

      renderGame();
    }
  };

  window.FURTIVO = FURTIVO;
})();
