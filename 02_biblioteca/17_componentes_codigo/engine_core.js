/**
 * 02_biblioteca/17_componentes_codigo/engine_core.js
 * Motor principal reutilizável da Fábrica de Vídeos Animados (2D em Cenários 3D).
 *
 * Arquitetura Híbrida Profissional (igual a estúdios de composição 2D-em-3D):
 *   - Modo 'realtime': WebGL 3D ao vivo a cada frame (ideal na Biblioteca Visual Interativa com GPU).
 *   - Modo 'layered_fast' (padrão no renderizador batch 1080x1920):
 *       1) Renderiza o diorama 3D real no Three.js (com sombras suaves PCFSoft e iluminação 3 pontos)
 *          em 2 camadas reais de profundidade: Background 3D + Foreground 3D (com transparência).
 *       2) Projeta exatamente cada personagem 2D pelas matrizes 3D da câmera, aplicando paralaxe real
 *          entre as 3 camadas (Background 1.0x -> Personagens 2D 1.18x -> Foreground 3D 1.38x).
 *       3) Desenha personagens 2D, sombras de contato, nuvem pessoal, poeira, VFX, badges, transições
 *          e legendas AO VIVO em resolução nativa 1080x1920 a 30fps (~25-40 fps de throughput!).
 */

import * as THREE from '../../node_modules/three/build/three.module.js';
import { getPersonagem } from '../01_personagens/personagens.js';
import {
  desenharCabeca2D,
  desenharTorso2D,
  desenharMembroIK,
  desenharItemMao2D,
} from '../02_partes_corpo/partes_corpo.js';
import { calcularEstadoAnimacao } from '../06_animacoes/animacoes.js';
import { construirCenario3D } from '../07_cenarios/cenarios.js';
import { criarObjeto3D } from '../09_objetos/objetos.js';
import { configurarSombrasRenderer, criarSombraContato, atualizarSombraPorAltura } from '../12_sombras/sombras.js';
import { criarPoeira3D, desenharVFX2D, desenharBadge2D, desenharGraficoExplicativo2D } from '../13_efeitos_visuais/efeitos_visuais.js';
import { desenharIlustracao2D } from '../13_efeitos_visuais/ilustracoes_2d.js';
import { aplicarTransicaoEntrada } from '../14_transicoes/transicoes.js';
import { atualizarCamera3D } from '../15_camera/camera.js';
import { ease, lerp } from '../05_movimentos/movimentos.js';

function direcaoPerfil(actor) {
  if (actor.orientacaoCorpo === 'perfil_dir') return 1;
  if (actor.orientacaoCorpo === 'perfil_esq') return -1;
  if (actor.orientacaoCorpo === 'auto' && actor.moverPara &&
      Math.abs(actor.moverPara[0] - actor.basePos[0]) > 0.25) {
    return actor.moverPara[0] > actor.basePos[0] ? 1 : -1;
  }
  return 0;
}

function corSombreada(cor) {
  const hex = /^#([\da-f]{6})$/i.exec(cor);
  if (!hex) return cor;
  const n = parseInt(hex[1], 16);
  const canal = (v) => Math.round(v * 0.82);
  return `rgb(${canal((n >> 16) & 255)},${canal((n >> 8) & 255)},${canal(n & 255)})`;
}

function desenharPersonagemPerfil(ctx, cfg, anim, opts) {
  const { t, fase = 0, pose = 'idle_respirando', animacao = 'respiracao_viva', movendo = false, expressao, overlay, itemMao, falando } = opts;
  const correndo = pose === 'correndo';
  const andando = correndo || movendo || (typeof animacao === 'string' && animacao.includes('caminhada'));
  const fasePasso = t * (correndo ? 11.2 : 7.0) + fase;
  const passo = andando ? Math.sin(fasePasso) : 0;
  const avanco = andando ? Math.cos(fasePasso) : 0;
  const hipY = 720;
  const torsoCX = 512;
  const inclinar = (correndo ? 0.16 : andando ? 0.08 : 0.02) + anim.torsoLean * 0.25;
  const corPerna = cfg.corCalca || '#2F3E4E';
  const corBraco = ['terno_gravata', 'jaleco_cientista', 'casaco_historico'].includes(cfg.estiloRoupa)
    ? (cfg.corRoupa || cfg.corPele || '#F3C7A4') : (cfg.corPele || '#F3C7A4');
  const pernaOpts = { espessura: 24, ehPerna: true };
  const bracoOpts = { espessura: 20, corPonta: cfg.corPele, raioPonta: 18, lado: 'dir' };

  // Pés plantados quando parado em perfil; passada anatômica natural quando andando/correndo.
  // ATENÇÃO ANATÔMICA (+X = frente, +Y = baixo): bendDir = -1 dobra AMBOS os joelhos PARA A FRENTE (humano)!
  const peTrasX = andando ? (476 - passo * 68) : 482;
  const peFrenteX = andando ? (548 + passo * 72) : 548;
  const peTrasY = andando ? (905 - Math.max(0, -avanco) * (correndo ? 56 : 36)) : 905;
  const peFrenteY = andando ? (905 - Math.max(0, avanco) * (correndo ? 62 : 40)) : 905;
  desenharMembroIK(ctx, 498, hipY, peTrasX, peTrasY, 108, 108, -1, {
    ...pernaOpts, cor: corSombreada(corPerna), corSapato: '#191722',
  });
  const bracoTrasX = andando ? (470 + passo * 52) : 482;
  const bracoTrasY = andando ? (660 + avanco * 18) : (664 + Math.sin(t * 2.5 + fase) * 4);
  desenharMembroIK(ctx, 492, 552, bracoTrasX, bracoTrasY, 105, 105, -1, {
    ...bracoOpts, cor: corSombreada(corBraco), corPonta: corSombreada(cfg.corPele || '#F3C7A4'),
  });

  ctx.save();
  ctx.translate(torsoCX, hipY);
  ctx.rotate(inclinar);
  ctx.translate(-torsoCX, -hipY);
  desenharTorso2D(ctx, torsoCX, 615, 216, 246, cfg, { perfil: 1 });
  ctx.restore();

  desenharMembroIK(ctx, 526, hipY, peFrenteX, peFrenteY, 108, 108, -1, {
    ...pernaOpts, cor: corPerna,
  });
  const gestoFala = falando ? Math.sin(t * 9.0 + fase) * 18 : Math.sin(t * 2.4 + fase) * 5;
  const bracoFrenteX = andando ? (586 - passo * 56) : (itemMao && itemMao !== 'nenhum' ? 625 : 592);
  const bracoFrenteY = andando ? (656 - avanco * 16) : (itemMao && itemMao !== 'nenhum' ? 612 + gestoFala * 0.4 : 652 + gestoFala);
  const maoFrente = desenharMembroIK(ctx, 548 + inclinar * 25, 550,
    bracoFrenteX, bracoFrenteY, 105, 105, 1, {
      ...bracoOpts, cor: corBraco,
    });
  if (itemMao && itemMao !== 'nenhum') {
    desenharItemMao2D(ctx, maoFrente.ex + 10, maoFrente.ey - 10, itemMao);
  }

  ctx.save();
  ctx.translate(528 + inclinar * 58, 378 + anim.headOffsetY);
  ctx.rotate(anim.headTilt + inclinar * 0.16);
  desenharCabeca2D(ctx, 0, 0, 154, cfg, {
    expressao, t, falando, overlay, overlayPop: anim.overlayPop,
    lookX: anim.lookX, lookY: anim.lookY, perfil: 1,
  });
  ctx.restore();
}

/**
 * Desenha um personagem 2D completo em um contexto Canvas 2D arbitrário
 * ancorado nos pés em (0, 0) no espaço de desenho 1024x1024.
 */
export function desenharPersonagem2DNoCanvas(ctx, cfg, anim, opts = {}) {
  const {
    t = 0,
    expressao = 'neutro',
    overlay = 'nenhum',
    itemMao = 'nenhum',
    falando = false,
    virarX = false,
    nuvemPessoal = false,
    tintOverlay = null,
    perfil = 0,
    pose = 'idle_respirando',
    animacao = 'respiracao_viva',
    movendo = false,
    fase = 0,
  } = opts;

  ctx.save();
  // Anchor at feet center (512, 910)
  ctx.translate(anim.offsetX, anim.offsetY);
  if (perfil === -1 || (perfil === 0 && virarX)) ctx.scale(-1, 1);
  ctx.scale(anim.scaleX, anim.scaleY);
  ctx.translate(-512, -910);

  const hipY = 720;
  const torsoCX = 512;
  const torsoCY = 615;
  const torsoW = 216;
  const torsoH = 246;
  const headCX = 512 + anim.torsoLean * 85;
  const headCY = 378 + anim.headOffsetY;

  if (perfil !== 0) {
    desenharPersonagemPerfil(ctx, cfg, anim, { t, fase, pose, animacao, movendo, expressao, overlay, itemMao, falando });
  } else {
  // 1. Legs (thin articulated 2-bone IK limbs with natural outward knee bend — zero X-crossing!)
  desenharMembroIK(ctx, torsoCX - 48, hipY, anim.leftFoot[0], anim.leftFoot[1], 95, 95, 1, {
    cor: cfg.corCalca || '#2F3E4E',
    espessura: 24,
    ehPerna: true,
  });
  desenharMembroIK(ctx, torsoCX + 48, hipY, anim.rightFoot[0], anim.rightFoot[1], 95, 95, -1, {
    cor: cfg.corCalca || '#2F3E4E',
    espessura: 24,
    ehPerna: true,
  });

  // 2. Torso (pill/bean 2D cel-shaded shape with lean)
  ctx.save();
  ctx.translate(torsoCX, hipY);
  ctx.rotate(anim.torsoLean);
  ctx.translate(-torsoCX, -hipY);
  desenharTorso2D(ctx, torsoCX, torsoCY, torsoW, torsoH, cfg);
  ctx.restore();

  const shLX = torsoCX - 94 + anim.torsoLean * 45;
  const shLY = 548;
  const shRX = torsoCX + 94 + anim.torsoLean * 45;
  const shRY = 548;

  // 3. Arms (thin expressive smooth-elbow limbs with guaranteed anatomical curvature!)
  const armColor = cfg.estiloRoupa === 'terno_gravata' || cfg.estiloRoupa === 'jaleco_cientista' || cfg.estiloRoupa === 'casaco_historico'
    ? cfg.corRoupa
    : cfg.corPele;

  desenharMembroIK(ctx, shLX, shLY, anim.leftHand[0], anim.leftHand[1], 102, 102, anim.bendL, {
    cor: armColor,
    espessura: 20,
    corPonta: cfg.corPele,
    raioPonta: 18,
    lado: 'esq',
  });
  const rightIK = desenharMembroIK(ctx, shRX, shRY, anim.rightHand[0], anim.rightHand[1], 102, 102, anim.bendR, {
    cor: armColor,
    espessura: 20,
    corPonta: cfg.corPele,
    raioPonta: 18,
    lado: 'dir',
  });

  if (itemMao && itemMao !== 'nenhum') {
    desenharItemMao2D(ctx, rightIK.ex + 10, rightIK.ey - 10, itemMao);
  }

  // 4. Head (oversized 44% 2D cel-shaded head with crisp 2D expression & overlapping tilt!)
  ctx.save();
  ctx.translate(headCX, headCY);
  ctx.rotate(anim.headTilt);
  desenharCabeca2D(ctx, 0, 0, 154, cfg, {
    expressao,
    t,
    falando,
    overlay,
    overlayPop: anim.overlayPop,
    lookX: anim.lookX,
    lookY: anim.lookY,
  });
  ctx.restore();
  }

  // Optional stylized 2D personal stormcloud with CLEAN UNIFIED silhouette outline (Ref 01 frame_1980!)
  if (nuvemPessoal) {
    const cy = 96 + Math.sin(t * 2.8) * 10;
    ctx.save();
    ctx.translate(headCX, cy);
    const puffs = [[-96, 16, 54], [-38, -20, 70], [42, -14, 66], [98, 16, 52], [0, 22, 68]];
    // Pass 1: Unified dark silhouette outline behind all puffs
    ctx.fillStyle = '#18141E';
    for (const [px, py, pr] of puffs) {
      ctx.beginPath(); ctx.arc(px, py, pr + 10, 0, Math.PI * 2); ctx.fill();
    }
    // Pass 2: Smooth dark stormcloud fill (zero internal seams!)
    ctx.fillStyle = '#3B4450';
    for (const [px, py, pr] of puffs) {
      ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2); ctx.fill();
    }
    // Pass 3: Soft volumetric upper highlight & underside shadow
    ctx.fillStyle = '#525E6E';
    ctx.beginPath(); ctx.ellipse(-18, -28, 72, 26, -0.08, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(18, 22, 28, 0.35)';
    ctx.beginPath(); ctx.ellipse(0, 56, 118, 20, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  ctx.restore();

  // Subtle environmental atmospheric tint if scene is cold/storm/sunset
  if (tintOverlay) {
    ctx.save();
    ctx.globalCompositeOperation = 'source-atop';
    ctx.fillStyle = tintOverlay;
    ctx.fillRect(-520, -960, 1040, 1040);
    ctx.restore();
  }
}

/**
 * Ator 2D inserido fisicamente no espaço 3D (usado tanto no modo realtime quanto no modo layered_fast).
 */
export class Character2DActor {
  constructor(config = {}) {
    this.cfg = getPersonagem(config.personagem || 'milo_protagonista', config.overrides || {});
    this.expressao = config.expressao || 'neutro';
    this.pose = config.pose || 'idle_respirando';
    this.animacao = config.animacao || 'respiracao_viva';
    this.orientacaoCorpo = config.orientacaoCorpo || 'auto';
    this.overlay = config.overlay || 'nenhum';
    this.itemMao = config.itemMao || 'nenhum';
    this.falando = Boolean(config.falando);
    this.fase = config.fase ?? 0;
    this.escala = config.escala ?? 1.0;
    this.virarX = Boolean(config.virarX);
    this.nuvemPessoal = Boolean(config.nuvemPessoal);
    this.emFrenteFg = Boolean(config.emFrenteFg);
    this.tintLuz = config.tintLuz || '#FFFFFF';

    this.basePos = [...(config.pos || [0, 0, 0])];
    this.moverPara = config.moverPara || null;
    this.worldPos = new THREE.Vector3(...this.basePos);

    // Optional Three.js group for realtime WebGL mode
    this.group = null;
  }

  initWebGL() {
    if (this.group) return this.group;
    this.canvas = document.createElement('canvas');
    this.canvas.width = 512;
    this.canvas.height = 512;
    this.ctx = this.canvas.getContext('2d');
    this.texture = new THREE.CanvasTexture(this.canvas);
    this.texture.colorSpace = THREE.SRGBColorSpace;

    this.group = new THREE.Group();
    const planeW = 3.15 * this.escala;
    const planeH = 3.15 * this.escala;
    const mat = new THREE.MeshBasicMaterial({
      map: this.texture,
      transparent: true,
      alphaTest: 0.04,
      side: THREE.DoubleSide,
      color: new THREE.Color(this.tintLuz),
    });
    this.plane = new THREE.Mesh(new THREE.PlaneGeometry(planeW, planeH), mat);
    this.plane.position.y = planeH * 0.445;
    this.plane.castShadow = true;
    this.group.add(this.plane);

    this.contactShadow = criarSombraContato(0.68 * this.escala, 0.36 * this.escala, 0.85);
    this.group.add(this.contactShadow);
    this.group.position.copy(this.worldPos);
    return this.group;
  }

  computeWorldPos(t, dur) {
    if (this.moverPara && dur > 0) {
      const k = ease('easeInOut', Math.min(1, t / dur));
      this.worldPos.set(
        lerp(this.basePos[0], this.moverPara[0], k),
        lerp(this.basePos[1], this.moverPara[1], k),
        lerp(this.basePos[2], this.moverPara[2], k)
      );
    } else {
      this.worldPos.set(...this.basePos);
    }
    return this.worldPos;
  }

  updateWebGL(t, dur, camera) {
    this.computeWorldPos(t, dur);
    this.group.position.copy(this.worldPos);
    if (camera) {
      const dx = camera.position.x - this.group.position.x;
      const dz = camera.position.z - this.group.position.z;
      this.plane.rotation.y = Math.atan2(dx, dz);
    }
    const anim = calcularEstadoAnimacao(this.animacao, this.pose, t, this.fase);
    atualizarSombraPorAltura(this.contactShadow, Math.max(0, -anim.offsetY / 90));

    this.ctx.clearRect(0, 0, 512, 512);
    this.ctx.save();
    this.ctx.translate(256, 455);
    this.ctx.scale(0.5, 0.5);
    desenharPersonagem2DNoCanvas(this.ctx, this.cfg, anim, {
      t,
      expressao: this.expressao,
      overlay: this.overlay,
      itemMao: this.itemMao,
      falando: this.falando,
      virarX: this.virarX,
      nuvemPessoal: this.nuvemPessoal,
      perfil: direcaoPerfil(this),
      pose: this.pose,
      animacao: this.animacao,
      movendo: Boolean(this.moverPara && Math.hypot((this.moverPara[0] - this.basePos[0]), (this.moverPara[2] - this.basePos[2])) > 0.25),
      fase: this.fase,
    });
    this.ctx.restore();
    this.texture.needsUpdate = true;
  }
}

/**
 * Calcula transformação de paralaxe 2D/3D para a câmera da cena no modo layered_fast.
 */
function calcularTransformCameraCamadas(presetId = 'push_in_suave', localT = 0, dur = 1.5) {
  const u = dur > 0 ? Math.max(0, Math.min(1, localT / dur)) : 0;
  const driftX = Math.sin(localT * 1.4) * 8;
  const driftY = Math.cos(localT * 1.1) * 6;
  let zoom = 1.04, panX = driftX, panY = driftY, rot = 0;

  switch (presetId) {
    case 'push_in_suave': {
      const k = ease('easeOut', u);
      zoom = lerp(1.02, 1.14, k);
      panX = lerp(12, -10, k) + driftX;
      panY = lerp(8, -6, k) + driftY;
      break;
    }
    case 'pull_out_revelacao': {
      const k = ease('easeInOut', u);
      zoom = lerp(1.18, 1.02, k);
      panY = lerp(-18, 12, k) + driftY;
      break;
    }
    case 'close_up_reacao': {
      const k = ease('snappyOut', Math.min(1, u * 1.5));
      zoom = lerp(1.12, 1.24, k);
      panY = lerp(15, 45, k) + driftY * 0.5;
      break;
    }
    case 'dolly_lateral': {
      const k = ease('easeInOut', u);
      zoom = 1.10;
      panX = lerp(-48, 48, k);
      panY = driftY;
      break;
    }
    case 'orbit_epico': {
      const k = ease('easeInOut', u);
      zoom = lerp(1.05, 1.15, k);
      panX = lerp(-36, 36, k);
      rot = lerp(-0.014, 0.014, k);
      break;
    }
    case 'handheld_tensao': {
      const k = ease('softDrift', u);
      zoom = lerp(1.05, 1.15, k);
      panX = Math.sin(localT * 12.5) * 14 + Math.cos(localT * 18.2) * 6;
      panY = Math.cos(localT * 14.1) * 11;
      rot = Math.sin(localT * 8.0) * 0.016;
      break;
    }
    case 'impacto_shake': {
      const k = ease('snappyOut', Math.min(1, u * 2.1));
      const decay = Math.exp(-localT * 6.5);
      zoom = lerp(1.04, 1.20, k);
      panX = Math.sin(localT * 55) * 32 * decay;
      panY = Math.cos(localT * 47) * 26 * decay;
      rot = Math.sin(localT * 43) * 0.028 * decay;
      break;
    }
    case 'dutch_angle_misterio': {
      const k = ease('easeOut', u);
      zoom = lerp(1.08, 1.18, k);
      rot = lerp(-0.06, -0.032, k);
      panX = lerp(-18, 14, k);
      break;
    }
    case 'plano_geral_estabelecedor': {
      const k = ease('easeOut', u);
      zoom = lerp(1.02, 1.10, k);
      panX = lerp(-24, 24, k);
      break;
    }
    case 'pan_revelacao': {
      const k = ease('easeInOut', u);
      zoom = 1.12;
      panX = lerp(-56, 56, k);
      break;
    }
    case 'diagonal_3_4_esq':
    case 'diagonal_3_4_dir': {
      const k = ease('easeOut', u);
      zoom = lerp(1.01, 1.09, k);
      panX = lerp(presetId === 'diagonal_3_4_esq' ? -18 : 18, presetId === 'diagonal_3_4_esq' ? 14 : -14, k) + driftX * 0.6;
      panY = driftY * 0.5;
      break;
    }
    case 'aereo_plongee': {
      const k = ease('easeInOut', u);
      zoom = lerp(1.01, 1.10, k);
      panY = lerp(-16, 12, k);
      break;
    }
    case 'contra_plongee_epico': {
      const k = ease('easeOut', u);
      zoom = lerp(1.02, 1.13, k);
      panY = lerp(18, -12, k);
      break;
    }
    case 'insert_objeto_macro': {
      const k = ease('easeOut', u);
      zoom = lerp(1.02, 1.12, k);
      panX = driftX * 0.4;
      panY = driftY * 0.4;
      break;
    }
    case 'multi_plano_profundidade': {
      const k = ease('easeOut', u);
      zoom = lerp(1.01, 1.10, k);
      panX = lerp(-24, 22, k);
      break;
    }
  }
  return { zoom, panX, panY, rot };
}

/**
 * Desenha legenda sincronizada (auto-adaptativa para 9:16 vertical e 16:9 cinema widescreen!).
 * Suporta tag colorida de personagem quando há diálogo (speaker: 'TONY' | 'PEDRINHO' | 'RADIO' | 'TV').
 */
export function desenharLegenda(ctx, W, H, texto, wordLocalT = 0.2, speaker = null) {
  if (!texto || !texto.trim()) return;
  const isWide = W > H;
  const k = Math.min(1, wordLocalT / 0.12);
  const pop = isWide ? (0.95 + 0.05 * ease('overshootPop', k)) : (0.88 + 0.12 * ease('overshootPop', k));

  const speakerColors = {
    TONY: '#FACC15',
    PEDRINHO: '#86EFAC',
    RADIO: '#38BDF8',
    TV: '#F87171',
    CLARA: '#C084FC',
    DIRETOR: '#60A5FA',
    VITOR: '#4ADE80',
  };
  const spKey = speaker ? String(speaker).toUpperCase() : null;
  const spColor = spKey && speakerColors[spKey] ? speakerColors[spKey] : null;
  const displayTxt = spColor ? `${spKey}: ${texto}` : texto;

  ctx.save();
  ctx.translate(W / 2, isWide ? H * 0.895 : H * 0.74);
  ctx.scale(pop, pop);

  const resScale = Math.min(W, H) / 1080;
  const baseFont = isWide
    ? (displayTxt.length > 42 ? 38 : 44)
    : (displayTxt.length > 15 ? 64 : 80);
  const fontSize = Math.round(baseFont * resScale);
  ctx.font = `900 ${fontSize}px "Arial Black", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';

  if (isWide) {
    // Sleek cinema backdrop pill behind 16:9 subtitles for 100% clarity over any bright/dark diorama
    const tw = ctx.measureText(displayTxt).width;
    const padX = Math.round(28 * resScale);
    const padY = Math.round(14 * resScale);
    const bw = tw + padX * 2;
    const bh = fontSize + padY * 2;
    ctx.fillStyle = 'rgba(10, 12, 18, 0.72)';
    ctx.beginPath();
    ctx.roundRect(-bw / 2, -bh / 2, bw, bh, Math.round(14 * resScale));
    ctx.fill();
    if (spColor) {
      ctx.strokeStyle = spColor;
      ctx.lineWidth = Math.max(2, Math.round(3 * resScale));
      ctx.stroke();
    }
  }

  ctx.shadowColor = 'rgba(0, 0, 0, 0.75)';
  ctx.shadowBlur = (isWide ? 10 : 16) * resScale;
  ctx.shadowOffsetY = (isWide ? 4 : 8) * resScale;

  ctx.strokeStyle = '#0D0B12';
  ctx.lineWidth = Math.max(6, Math.round((isWide ? 10 : 20) * resScale));
  ctx.strokeText(displayTxt, 0, 0);

  ctx.shadowColor = 'transparent';
  ctx.fillStyle = spColor || '#FFFFFF';
  ctx.fillText(displayTxt, 0, 0);

  ctx.restore();
}

/**
 * Desenha indicador limpo de Capítulo / Dia no canto superior esquerdo (estilo Léo no Fim do Mundo / cinema 16:9).
 */
export function desenharCapituloHUD(ctx, W, H, cap, localT = 0) {
  if (!cap || (!cap.dia && !cap.titulo)) return;
  const resScale = Math.min(W, H) / 1080;
  const alpha = Math.min(1, localT / 0.35);
  const slideX = (1 - ease('easeOut', Math.min(1, localT / 0.4))) * -40 * resScale;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(Math.round(44 * resScale) + slideX, Math.round(40 * resScale));

  const diaTxt = cap.dia ? String(cap.dia).toUpperCase() : '';
  const titTxt = cap.titulo ? String(cap.titulo).toUpperCase() : '';

  ctx.font = `900 ${Math.round(24 * resScale)}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
  const wDia = diaTxt ? ctx.measureText(diaTxt).width + 28 * resScale : 0;
  ctx.font = `800 ${Math.round(22 * resScale)}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
  const wTit = titTxt ? ctx.measureText(titTxt).width + 32 * resScale : 0;
  const bh = Math.round(48 * resScale);
  const totalW = wDia + wTit;

  // Dark glass capsule
  ctx.fillStyle = 'rgba(13, 16, 24, 0.78)';
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
  ctx.lineWidth = Math.max(2, Math.round(2 * resScale));
  ctx.beginPath();
  ctx.roundRect(0, 0, totalW, bh, Math.round(12 * resScale));
  ctx.fill();
  ctx.stroke();

  if (diaTxt) {
    ctx.fillStyle = cap.cor || '#FACC15';
    ctx.beginPath();
    ctx.roundRect(0, 0, wDia, bh, [Math.round(12 * resScale), 0, 0, Math.round(12 * resScale)]);
    ctx.fill();
    ctx.fillStyle = '#111827';
    ctx.font = `900 ${Math.round(24 * resScale)}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(diaTxt, wDia / 2, bh / 2 + 1);
  }

  if (titTxt) {
    ctx.fillStyle = '#F8FAFC';
    ctx.font = `800 ${Math.round(22 * resScale)}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(titTxt, wDia + wTit / 2, bh / 2 + 1);
  }

  ctx.restore();
}

/**
 * Orquestrador principal de renderização (suporta modo 'layered_fast' e modo 'realtime').
 */
export class AnimationStage {
  constructor(outputCanvas, width = 1080, height = 1920, opts = {}) {
    this.width = width;
    this.height = height;
    this.renderMode = opts.renderMode || 'layered_fast';
    this.outCanvas = outputCanvas;
    this.outCanvas.width = width;
    this.outCanvas.height = height;
    this.outCtx = this.outCanvas.getContext('2d', { willReadFrequently: true });

    // WebGL Renderer for real 3D Dioramas (crisp resolution in layered_fast since rendered ONCE per scene!)
    this.glWidth = this.renderMode === 'layered_fast' ? Math.round(width * 0.56) : Math.round(width * 0.5);
    this.glHeight = this.renderMode === 'layered_fast' ? Math.round(height * 0.56) : Math.round(height * 0.5);
    this.glCanvas = document.createElement('canvas');
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.glCanvas,
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setSize(this.glWidth, this.glHeight, false);
    this.renderer.setPixelRatio(1);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    configurarSombrasRenderer(this.renderer);

    // Offscreen 3D Depth Plates (Background + Foreground with Alpha!)
    this.bgPlate = document.createElement('canvas');
    this.bgPlate.width = width;
    this.bgPlate.height = height;
    this.bgCtx = this.bgPlate.getContext('2d', { willReadFrequently: true });

    this.fgPlate = document.createElement('canvas');
    this.fgPlate.width = width;
    this.fgPlate.height = height;
    this.fgCtx = this.fgPlate.getContext('2d', { willReadFrequently: true });
    this.hasForeground = false;

    this.camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 120);
    this.scene = null;
    this.activeRig = null;
    this.actors = [];
    this.extraObjects = [];
    this.dust = null;
    this.ambientTintOverlay = null;
    this.sceneCache = new Map();
  }

  _collectForegroundMeshes(root) {
    const fg = [];
    root.traverse((obj) => {
      if (obj.userData && obj.userData.isForeground) fg.push(obj);
    });
    return fg;
  }

  /**
   * Carrega e pré-renderiza as camadas 3D reais da cena (Background 3D + Foreground 3D) com sombras suaves.
   */
  loadScene(sceneDef) {
    this.scene = new THREE.Scene();
    this.actors = [];
    this.extraObjects = [];
    this.dust = null;

    this.activeRig = construirCenario3D(
      this.scene,
      sceneDef.cenario || 'escritorio_moderno',
      sceneDef.cenarioOpts || {},
      this.renderer
    );

    for (const p of (sceneDef.objetos || [])) {
      const obj = criarObjeto3D(p.tipo, p.opts || {});
      if (p.pos) obj.position.set(...p.pos);
      if (p.rot) obj.rotation.set(...p.rot);
      if (p.escala) obj.scale.setScalar(p.escala);
      if (p.foreground) obj.userData.isForeground = true;
      this.scene.add(obj);
      this.extraObjects.push(obj);
    }

    const ambId = this.activeRig.ambiente.cfg.id;
    const defaultTint = ambId === 'escritorio_frio_depressao' ? '#C7D6DC'
      : ambId === 'tempestade_noturna' ? '#B5CBE8'
      : ambId === 'por_do_sol_dourado' ? '#FFE8D4'
      : '#FFFFFF';

    this.ambientTintOverlay = ambId === 'escritorio_frio_depressao' ? 'rgba(42, 68, 76, 0.18)'
      : ambId === 'tempestade_noturna' ? 'rgba(18, 42, 82, 0.24)'
      : ambId === 'por_do_sol_dourado' ? 'rgba(255, 165, 95, 0.10)'
      : null;

    for (const aDef of (sceneDef.personagens || [])) {
      const actor = new Character2DActor({ ...aDef, tintLuz: aDef.tintLuz || defaultTint });
      if (this.renderMode === 'realtime') {
        this.scene.add(actor.initWebGL());
      }
      this.actors.push(actor);
    }

    if (this.renderMode === 'realtime') {
      if (sceneDef.poeira !== false) {
        this.dust = criarPoeira3D(this.scene, 55, '#FFF8DF');
      }
      return;
    }

    // --- LAYERED_FAST MODE: Bake 2 crisp 3D WebGL depth plates ONCE for this scene! ---
    // Position base 3D camera cleanly at mid-point of shot for accurate perspective projection
    atualizarCamera3D(this.camera, sceneDef.camera || 'push_in_suave', 0, 1.5, sceneDef.cameraOpts || {});
    this.camera.updateMatrixWorld();

    const fgNodes = this._collectForegroundMeshes(this.scene);
    this.hasForeground = fgNodes.length > 0;

    // 1. Render Background/Midground 3D Diorama (hide foreground props temporarily)
    for (const n of fgNodes) n.visible = false;
    this.renderer.setClearAlpha(1);
    this.renderer.render(this.scene, this.camera);
    this.bgCtx.clearRect(0, 0, this.width, this.height);
    this.bgCtx.drawImage(this.glCanvas, 0, 0, this.width, this.height);

    // 2. Render Foreground 3D Props with transparent alpha so 2D characters sit physically BEHIND desks/podiums!
    this.fgCtx.clearRect(0, 0, this.width, this.height);
    if (this.hasForeground) {
      const savedBg = this.scene.background;
      const savedFog = this.scene.fog;
      const allChildren = [...this.scene.children];
      // Hide everything except lighting and foreground nodes
      const bgHidden = [];
      this.scene.traverse((o) => {
        if (o.isMesh && !o.userData._inFg) {
          // mark later
        }
      });
      // Mark foreground subtrees
      const fgSet = new Set();
      for (const n of fgNodes) {
        n.visible = true;
        n.traverse((sub) => fgSet.add(sub));
      }
      const hiddenMeshes = [];
      this.scene.traverse((o) => {
        if (o.isMesh && !fgSet.has(o) && o.visible) {
          o.visible = false;
          hiddenMeshes.push(o);
        }
      });
      this.scene.background = null;
      this.scene.fog = null;
      this.renderer.setClearColor(0x000000, 0);
      this.renderer.render(this.scene, this.camera);
      this.fgCtx.drawImage(this.glCanvas, 0, 0, this.width, this.height);

      // Restore visibility
      for (const o of hiddenMeshes) o.visible = true;
      this.scene.background = savedBg;
      this.scene.fog = savedFog;
    }
  }

  _projectToScreen(vec3) {
    const v = vec3.clone().project(this.camera);
    return {
      x: (v.x * 0.5 + 0.5) * this.width,
      y: (-v.y * 0.5 + 0.5) * this.height,
      ndcZ: v.z,
    };
  }

  renderSceneFrame(sceneDef, localT, dur, subtitleInfo = null) {
    const ctx = this.outCtx;
    const W = this.width;
    const H = this.height;

    if (this.renderMode === 'realtime') {
      atualizarCamera3D(this.camera, sceneDef.camera || 'push_in_suave', localT, dur, sceneDef.cameraOpts || {});
      if (this.activeRig) this.activeRig.update(localT);
      if (this.dust) this.dust.update(localT);
      for (const obj of this.extraObjects) {
        if (obj.userData && typeof obj.userData.update === 'function') obj.userData.update(localT);
      }
      for (const actor of this.actors) {
        actor.updateWebGL(localT, dur, this.camera);
      }
      this.renderer.render(this.scene, this.camera);
      ctx.clearRect(0, 0, W, H);
      ctx.drawImage(this.glCanvas, 0, 0, W, H);
    } else {
      // --- LAYERED_FAST: Multi-Layer 3D Parallax + Live 1080x1920 2D Characters (~30+ FPS!) ---
      const cam = calcularTransformCameraCamadas(sceneDef.camera || 'push_in_suave', localT, dur);
      ctx.clearRect(0, 0, W, H);

      // LAYER 1: 3D Background Diorama (1.0x parallax)
      ctx.save();
      ctx.translate(W / 2 + cam.panX * 0.85, H / 2 + cam.panY * 0.85);
      ctx.rotate(cam.rot);
      ctx.scale(cam.zoom, cam.zoom);
      ctx.drawImage(this.bgPlate, -W / 2, -H / 2, W, H);
      ctx.restore();

      // Helper to draw a filtered subset of 2D actors cleanly at their 3D projected coordinates
      const drawActorSubset = (subset, parallaxMul = 1.15) => {
        if (!subset.length) return;
        ctx.save();
        ctx.translate(W / 2 + cam.panX * parallaxMul, H / 2 + cam.panY * parallaxMul);
        ctx.rotate(cam.rot);
        ctx.scale(cam.zoom, cam.zoom);
        ctx.translate(-W / 2, -H / 2);

        for (const actor of subset) {
          const wp = actor.computeWorldPos(localT, dur);
          const feet = this._projectToScreen(wp);
          const top = this._projectToScreen(new THREE.Vector3(wp.x, wp.y + 3.05 * actor.escala, wp.z));
          const pxHeight = Math.max(120, feet.y - top.y);
          const drawScale = pxHeight / 710;
          const anim = calcularEstadoAnimacao(actor.animacao, actor.pose, localT, actor.fase);

          const jumpH = Math.max(0, -anim.offsetY / 110);
          const shScale = Math.max(0.45, 1 - jumpH * 0.25);
          ctx.save();
          ctx.translate(feet.x, feet.y + 4);
          const grad = ctx.createRadialGradient(0, 0, 8, 0, 0, 155 * drawScale * shScale);
          grad.addColorStop(0, `rgba(18, 14, 24, ${0.46 * Math.max(0.25, 1 - jumpH * 0.35)})`);
          grad.addColorStop(1, 'rgba(18, 14, 24, 0)');
          ctx.fillStyle = grad;
          ctx.scale(1.0, 0.32);
          ctx.beginPath();
          ctx.arc(0, 0, 155 * drawScale * shScale, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

          ctx.save();
          ctx.translate(feet.x, feet.y);
          ctx.scale(drawScale, drawScale);
          desenharPersonagem2DNoCanvas(ctx, actor.cfg, anim, {
            t: localT,
            expressao: actor.expressao,
            overlay: actor.overlay,
            itemMao: actor.itemMao,
            falando: actor.falando,
            virarX: actor.virarX,
            nuvemPessoal: actor.nuvemPessoal,
            perfil: direcaoPerfil(actor),
            pose: actor.pose,
            animacao: actor.animacao,
            movendo: Boolean(actor.moverPara && Math.hypot((actor.moverPara[0] - actor.basePos[0]), (actor.moverPara[2] - actor.basePos[2])) > 0.25),
            fase: actor.fase,
          });
          ctx.restore();
        }
        ctx.restore();
      };

      const sortedActors = [...this.actors].sort((a, b) => a.computeWorldPos(localT, dur).z - b.computeWorldPos(localT, dur).z);
      const behindFgActors = sortedActors.filter((a) => !a.emFrenteFg);
      const inFrontFgActors = sortedActors.filter((a) => a.emFrenteFg);

      // LAYER 2: Actors behind Foreground 3D Props / Window Glass & Crossbars!
      drawActorSubset(behindFgActors, 1.05);

      // LAYER 3: 3D Foreground Props / Window Wall + Glass + Crossbars with Alpha!
      if (this.hasForeground) {
        ctx.save();
        ctx.translate(W / 2 + cam.panX * 1.18, H / 2 + cam.panY * 1.18);
        ctx.rotate(cam.rot);
        ctx.scale(cam.zoom * 1.005, cam.zoom * 1.005);
        ctx.drawImage(this.fgPlate, -W / 2, -H / 2, W, H);
        ctx.restore();
      }

      // LAYER 3B: Actors physically INSIDE the room in front of the window wall!
      drawActorSubset(inFrontFgActors, 1.28);

      // Live 2D floating atmospheric dust motes (signature Ref 01 depth feel)
      if (sceneDef.poeira !== false) {
        ctx.save();
        for (let i = 0; i < 28; i++) {
          const dx = ((i * 193.7 + Math.sin(localT * 0.7 + i) * 35) % W + W) % W;
          const dy = ((i * 127.3 + Math.cos(localT * 0.9 + i * 1.4) * 30 - localT * 14) % H + H) % H;
          const alpha = 0.16 + 0.14 * Math.sin(localT * 2.4 + i);
          ctx.fillStyle = `rgba(255, 248, 224, ${alpha})`;
          ctx.beginPath();
          ctx.arc(dx, dy, 2.5 + (i % 3) * 1.2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }

    // LAYER 4: 2D VFX (rain, 2-frame lightning, splashes, foam, confetti, vignette)
    const vfxList = [...(sceneDef.vfx || []), { tipo: 'vinheta_cinematografica', opacidade: 0.28 }];
    desenharVFX2D(ctx, W, H, vfxList, localT);

    // LAYER 5: Frame-accurate Entry Transition (applied to scene BEFORE HUD badges & subtitles!)
    if (sceneDef.transicao && sceneDef.transicao !== 'corte_seco') {
      aplicarTransicaoEntrada(ctx, W, H, sceneDef.transicao, localT, sceneDef.transicaoDur || 0.28);
    }

    // LAYER 6: 2D Informative Pill Badges + Cinema Chapter HUD (crisp, never smeared by whip-pan!)
    if (sceneDef.badge) {
      desenharBadge2D(ctx, W, H, sceneDef.badge, localT);
    }
    if (sceneDef.capitulo) {
      desenharCapituloHUD(ctx, W, H, sceneDef.capitulo, localT);
    }
    if (sceneDef.grafico) {
      desenharGraficoExplicativo2D(ctx, W, H, sceneDef.grafico, localT);
    }
    if (sceneDef.ilustracao) {
      desenharIlustracao2D(ctx, W, H, sceneDef.ilustracao, localT);
    }

    // LAYER 7: Crisp Word-by-Word / Cinema Dialogue Subtitles
    if (subtitleInfo && subtitleInfo.text) {
      desenharLegenda(ctx, W, H, subtitleInfo.text, subtitleInfo.localT ?? 0.2, subtitleInfo.speaker || null);
    }
  }
}
