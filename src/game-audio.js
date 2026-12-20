// O jogo chama window.__audio.sfx(tipo) e informa a trilha por window.__audioEstado().

let ctx = null, saidaSfx = null, saidaMusica = null, saidaSintetizada = null, ruido = null;
const arquivosSfx = {
  golpe:'slash', impacto:'hit', pesado:'heavy', aparar:'parry', rolar:'roll', dano:'hurt',
  especial:'special', coleta:'pickup', reforco:'powerup', jarro:'jar', explosao:'explode',
  vitoria:'win', passo:'step', estocada:'dash_atk', defesa:'guard_block', quique:'wall_bounce',
  machado:'axe_swing', lanca:'spear_thrust', flecha:'bow_shoot', pedregulho:'boulder_roll',
  vento:'wind_gust', menu:'ui_select', derrota:'game_over'
};
const fallbackSfx = {
  coleta:'aparar', reforco:'especial', jarro:'impacto', explosao:'pesado',
  machado:'pesado', lanca:'estocada', flecha:'golpe', pedregulho:'pesado',
  vento:'rolar', menu:'defesa', derrota:'dano'
};
const arquivosBgm = { titulo:'bgm_title', '2A':'bgm_combat_2a', chefe:'bgm_boss' };
const buffers = new Map(), carregando = new Map();

function carregar(grupo, nome) {
  const caminho = `/audio/${grupo}/${nome}.wav`;
  if (carregando.has(nome)) return;
  carregando.set(nome, fetch(window.gameAsset(caminho))
    .then(resposta => {
      if (!resposta.ok) throw new Error('Áudio indisponível');
      return resposta.arrayBuffer();
    })
    .then(bytes => ctx.decodeAudioData(bytes))
    .then(buffer => buffers.set(nome, buffer))
    .catch(() => {}));
}

function volume() {
  const campo = document.getElementById('j-volume');
  return campo ? Number(campo.value) / 100 : .7;
}

function ligar() {
  if (!ctx) {
    const Contexto = window.AudioContext || window.webkitAudioContext;
    if (!Contexto) return;
    ctx = new Contexto();
    const limitador = ctx.createDynamicsCompressor();
    limitador.connect(ctx.destination);
    saidaSfx = ctx.createGain();
    saidaMusica = ctx.createGain();
    saidaSintetizada = ctx.createGain();
    saidaSintetizada.connect(saidaMusica);
    saidaSfx.connect(limitador);
    saidaMusica.connect(limitador);
    ruido = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const dados = ruido.getChannelData(0);
    // Ruído segurado por 3 amostras: textura granulada de portátil 16-bit.
    for (let i = 0; i < dados.length; i += 3) dados.fill(Math.random() * 2 - 1, i, i + 3);
    ajustar();
    for (const nome of Object.values(arquivosBgm)) carregar('bgm', nome);
    for (const nome of Object.values(arquivosSfx)) carregar('sfx', nome);
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
}

function ajustar() {
  if (!ctx) return;
  saidaSfx.gain.value = volume() * .5;
  saidaMusica.gain.value = volume() * .08;
}

function tocarBuffer(nome, destino, loop = false) {
  const buffer = buffers.get(nome);
  if (!buffer) return null;
  const fonte = ctx.createBufferSource();
  fonte.buffer = buffer;
  fonte.loop = loop;
  fonte.connect(destino);
  fonte.onended = () => fonte.disconnect();
  fonte.start();
  return fonte;
}

function envelope(destino, quando, pico, duracao) {
  const ganho = ctx.createGain();
  ganho.gain.setValueAtTime(pico, quando);
  ganho.gain.exponentialRampToValueAtTime(.001, quando + duracao);
  ganho.connect(destino);
  return ganho;
}

function tom(destino, forma, de, ate, duracao, pico, quando) {
  const osc = ctx.createOscillator();
  osc.type = forma;
  osc.frequency.setValueAtTime(de, quando);
  osc.frequency.exponentialRampToValueAtTime(ate, quando + duracao);
  osc.connect(envelope(destino, quando, pico, duracao));
  osc.start(quando);
  osc.stop(quando + duracao + .02);
}

function chiado(destino, filtro, de, ate, duracao, pico, quando) {
  const fonte = ctx.createBufferSource(), corte = ctx.createBiquadFilter();
  fonte.buffer = ruido;
  corte.type = filtro;
  corte.frequency.setValueAtTime(de, quando);
  corte.frequency.exponentialRampToValueAtTime(ate, quando + duracao);
  fonte.connect(corte);
  corte.connect(envelope(destino, quando, pico, duracao));
  fonte.start(quando, Math.random() * .5);
  fonte.stop(quando + duracao + .02);
}

// Cada efeito: [ruído ou tom, forma/filtro, freq inicial, freq final, duração, volume, atraso]
const EFEITOS = {
  golpe: [['r', 'bandpass', 3200, 900, .1, .7]],
  estocada: [['r', 'bandpass', 900, 4200, .18, .5], ['t', 'sawtooth', 260, 90, .16, .25]],
  impacto: [['r', 'lowpass', 2600, 300, .12, .8], ['t', 'sine', 150, 48, .16, .9]],
  pesado: [['r', 'lowpass', 1800, 120, .26, 1], ['t', 'sine', 110, 30, .34, 1], ['t', 'square', 80, 40, .18, .3]],
  dano: [['r', 'lowpass', 1500, 200, .16, .7], ['t', 'sawtooth', 190, 55, .24, .5]],
  defesa: [['r', 'highpass', 2400, 3600, .06, .35], ['t', 'square', 240, 120, .1, .35]],
  aparar: [['r', 'highpass', 4000, 6000, .05, .4], ['t', 'square', 880, 1320, .14, .35], ['t', 'triangle', 1760, 1760, .2, .25, .05]],
  rolar: [['r', 'lowpass', 900, 300, .14, .35]],
  passo: [['r', 'lowpass', 900, 250, .06, .4]],
  especial: [['t', 'sawtooth', 180, 720, .2, .35], ['r', 'bandpass', 400, 3000, .34, .5], ['t', 'sine', 90, 32, .4, .8, .08]],
  quique: [['r', 'lowpass', 1400, 150, .2, .9], ['t', 'sine', 70, 190, .22, .8]],
  vitoria: [['t', 'square', 523, 523, .14, .6], ['t', 'square', 659, 659, .14, .6, .1], ['t', 'square', 784, 784, .14, .6, .2], ['t', 'square', 1047, 1047, .4, .6, .3]]
};

function sfx(tipo) {
  const arquivo = arquivosSfx[tipo];
  const partes = EFEITOS[fallbackSfx[tipo] || tipo];
  if (!partes || !ctx || ctx.state !== 'running' || volume() <= 0 || document.hidden) return;
  if (tocarBuffer(arquivo, saidaSfx)) return;
  for (const [fonte, forma, de, ate, duracao, pico, atraso = 0] of partes) {
    (fonte === 'r' ? chiado : tom)(saidaSfx, forma, de, ate, duracao, pico, ctx.currentTime + atraso);
  }
}

// Trilhas originais: notas em semitons a partir da tônica; '.' é pausa.
const notas = texto => texto.split(' ').map(n => n === '.' ? null : Number(n));
const TRILHAS = {
  BC: { bpm: 112, tonica: 220, baixo: notas('0 . 0 7 -4 . -4 3 -2 . -2 5 -5 . -5 -1'), melodia: notas('12 . 15 . 19 17 15 . 14 . 17 . 15 14 12 . 12 . 15 . 20 19 17 . 19 . 17 14 11 . . .') },
  '1A': { bpm: 84, tonica: 164.8, baixo: notas('0 . . . -2 . . . -5 . . . -4 . . .'), melodia: notas('12 . . 15 . . 14 . 12 . . . 10 . 11 . 12 . . . . . 15 . 14 . 12 . . . . .') },
  '2A': { bpm: 100, tonica: 196, baixo: notas('0 . 7 . 0 . 7 . 5 . 12 . 3 . 10 .'), melodia: notas('12 . . 14 15 . 19 . 17 . 15 . 14 . . . 12 . . 15 17 . 22 . 19 . 17 15 14 . . .') },
  '3A': { bpm: 92, tonica: 174.6, baixo: notas('0 . . 7 . . 5 . -2 . . 5 . . 3 .'), melodia: notas('12 . 16 . 19 . . . 17 . 16 . 14 . . . 12 . 16 . 21 . . . 19 . 16 . 14 . . .') },
  '4A': { bpm: 104, tonica: 207.7, baixo: notas('0 . 0 . 1 . 0 . -2 . -2 . 1 . 0 .'), melodia: notas('12 13 16 . 17 . 16 13 12 . . . 10 . 12 . 19 . 17 16 17 . 13 . 12 . . . . . . .') },
  '5A': { bpm: 88, tonica: 164.8, baixo: notas('0 . . . -4 . . . -2 . . . -5 . . .'), melodia: notas('12 . 19 . 24 . . 22 20 . 19 . 17 . . . 15 . 19 . 22 . . 20 19 . 14 . 12 . . .') },
  '6A': { bpm: 88, tonica: 164.8, baixo: notas('0 . . . -4 . . . -2 . . . -5 . . .'), melodia: notas('12 . 19 . 24 . . 22 20 . 19 . 17 . . . 15 . 19 . 22 . . 20 19 . 14 . 12 . . .') }
};

let faixa = null, passo = 0, proximo = 0;
let loop = null, faixaLoop = null;

function sequenciar() {
  const estado = window.__audioEstado?.();
  if (!ctx) return;
  const ativo = ctx.state === 'running' && estado && volume() > 0 && !document.hidden;
  const nome = ativo ? arquivosBgm[estado.chefe ? 'chefe' : estado.faixa] : null;
  const pronta = nome && buffers.has(nome) ? nome : null;
  if (faixaLoop !== pronta) {
    if (loop) loop.stop();
    faixaLoop = pronta;
    loop = pronta ? tocarBuffer(pronta, saidaMusica, true) : null;
  }
  saidaSintetizada.gain.value = ativo && !loop ? 1 : 0;
  if (!ativo || loop || !TRILHAS[estado.faixa]) {
    faixa = null;
    return;
  }
  if (faixa !== estado.faixa) {
    faixa = estado.faixa;
    passo = 0;
    proximo = ctx.currentTime + .05;
  }
  const trilha = TRILHAS[faixa];
  const duracao = 60 / (trilha.bpm * estado.ritmo) / 4;
  if (proximo < ctx.currentTime) proximo = ctx.currentTime + .02;
  while (proximo < ctx.currentTime + .15) {
    const hz = n => trilha.tonica * 2 ** (n / 12);
    const grave = trilha.baixo[passo % trilha.baixo.length];
    const agudo = trilha.melodia[passo % trilha.melodia.length];
    if (grave !== null) tom(saidaSintetizada, 'triangle', hz(grave) / 2, hz(grave) / 2, duracao * 1.7, .9, proximo);
    if (agudo !== null) tom(saidaSintetizada, 'square', hz(agudo), hz(agudo), duracao * 1.5, .28, proximo);
    if (passo % 4 === 2) chiado(saidaSintetizada, 'highpass', 6000, 8000, .04, .25, proximo);
    if (estado.chefe && passo % 4 === 0) tom(saidaSintetizada, 'sine', 130, 45, .12, .9, proximo);
    passo++;
    proximo += duracao;
  }
}

// O navegador só libera som depois de um toque ou tecla.
for (const evento of ['pointerdown', 'keydown', 'touchend']) {
  window.addEventListener(evento, ligar, { capture: true, passive: true });
}
document.getElementById('j-volume')?.addEventListener('input', () => { ligar(); ajustar(); sequenciar(); sfx('menu'); });
document.addEventListener('visibilitychange', sequenciar);
window.addEventListener('online', () => {
  if (!ctx) return;
  for (const [grupo, arquivos] of [['bgm', arquivosBgm], ['sfx', arquivosSfx]]) {
    for (const nome of Object.values(arquivos)) {
      if (buffers.has(nome)) continue;
      carregando.delete(nome);
      carregar(grupo, nome);
    }
  }
});
let ultimoSomMenu = -Infinity;
function somMenu(event) {
  if (!event.target.closest?.('#campaign button,#j-painel button,#j-gear')) return;
  if (!ctx || ctx.state !== 'running' || performance.now() - ultimoSomMenu < 65) return;
  ultimoSomMenu = performance.now();
  sfx('menu');
}
window.addEventListener('click', somMenu, true);
window.addEventListener('focusin', somMenu, true);
setInterval(sequenciar, 40);

window.__audio = { ligar, sfx };
