/**
 * 02_biblioteca/02_partes_corpo/partes_corpo.js
 * Motor modular de desenho 2D para partes do corpo dos personagens.
 * Proporções calibradas sobre Ref 01 e Ref 02:
 *   - Cabeça: ~45% da altura total (leitura expressiva imediata em mobile 9:16)
 *   - Tronco cápsula/pílula: ~33%
 *   - Pernas e braços articulados finos com IK analítico de 2 ossos: ~22%
 *   - Contorno escuro consistente (#1F1829) + sombreamento cel/suave 3 tons
 *     para integração impecável em cenários 3D iluminados.
 */

import { desenharExpressao2D } from '../03_expressoes/expressoes.js';

const INK = '#1F1829';

export const PARTES_CORPO_CATALOGO = {
  cabelos: [
    'curto_classico', 'executivo_penteado', 'afro_cachos', 'franja_lateral',
    'coque_elegante', 'espetado_rebelde', 'grisalho_topete', 'careca_brilho',
    'chapeu_explorador', 'bone_esportivo', 'longo_prateado',
    'ondulado_longo', 'penteado_para_tras',
  ],
  roupas: [
    'camiseta_lisa', 'terno_gravata', 'camisa_xadrez', 'jaleco_cientista',
    'uniforme_futebol', 'avental_trabalho', 'casaco_historico', 'macacao_agricola',
  ],
  acessorios: ['nenhum', 'oculos_redondos', 'oculos_escuros', 'faixa_testa', 'bigode', 'barba_curta', 'gravata_borboleta'],
  itens_mao: ['nenhum', 'caneca', 'celular', 'dinheiro', 'lupa', 'microfone', 'pergaminho', 'bola', 'apito', 'chave', 'cartao_vermelho', 'varinha_magica', 'carta_selo', 'chapeu_seletor'],
};

/**
 * Solucionador Analítico de Cinemática Inversa (IK 2-ossos) para braços e pernas 2D.
 */
export function resolverIK2Ossos(ax, ay, tx, ty, L1, L2, bendDir = 1) {
  const dx = tx - ax;
  const dy = ty - ay;
  const dist = Math.max(1e-3, Math.hypot(dx, dy));
  const clamped = Math.min(dist, L1 + L2 - 0.5);
  const cosA = Math.max(-1, Math.min(1, (L1 * L1 + clamped * clamped - L2 * L2) / (2 * L1 * clamped)));
  const baseAngle = Math.atan2(dy, dx);
  const jointAngle = baseAngle + bendDir * Math.acos(cosA);
  const jx = ax + Math.cos(jointAngle) * L1;
  const jy = ay + Math.sin(jointAngle) * L1;
  const ex = ax + (dx / dist) * clamped;
  const ey = ay + (dy / dist) * clamped;
  return { jx, jy, ex, ey };
}

function shadeColor(hex, pct) {
  const num = parseInt(hex.replace('#', ''), 16);
  const r = Math.max(0, Math.min(255, ((num >> 16) & 255) + pct));
  const g = Math.max(0, Math.min(255, ((num >> 8) & 255) + pct));
  const b = Math.max(0, Math.min(255, (num & 255) + pct));
  return `rgb(${r},${g},${b})`;
}

export function desenharMembroIK(ctx, ax, ay, tx, ty, L1, L2, bendDir, opts = {}) {
  const {
    cor = '#F3C7A4',
    espessura = 22,
    corPonta = '#231D2B',
    raioPonta = 19,
    ehPerna = false,
    corSapato = '#231D2B',
    corMeia = '#FFFFFF',
    lado = null, // 'esq' | 'dir' for guaranteed anatomical elbow curve
  } = opts;

  let jx, jy, ex, ey;
  if (!ehPerna && lado) {
    // Guaranteed natural anatomical cartoon arm (smooth outward-and-downward elbow curve — ZERO awkward V-kinks!)
    const dx = tx - ax;
    const dy = ty - ay;
    const dist = Math.max(1e-3, Math.hypot(dx, dy));
    const maxReach = L1 + L2;
    const clamped = Math.min(dist, maxReach);
    ex = ax + (dx / dist) * clamped;
    ey = ay + (dy / dist) * clamped;
    const mx = (ax + ex) * 0.5;
    const my = (ay + ey) * 0.5;
    const slack = Math.min(62, Math.sqrt(Math.max(0, maxReach * maxReach - clamped * clamped)) * 0.42);
    const outX = lado === 'esq' ? -1 : 1;
    // Slight outward bow + natural gravity sag at elbow
    jx = mx + outX * slack * 0.88;
    jy = my + slack * 0.52;
  } else {
    ({ jx, jy, ex, ey } = resolverIK2Ossos(ax, ay, tx, ty, L1, L2, bendDir));
  }

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const drawLimbPath = () => {
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    if (!ehPerna && lado) {
      ctx.quadraticCurveTo(jx, jy, ex, ey);
    } else {
      ctx.lineTo(jx, jy);
      ctx.lineTo(ex, ey);
    }
  };

  // Dark outer ink stroke
  ctx.strokeStyle = INK;
  ctx.lineWidth = espessura + 12;
  drawLimbPath();
  ctx.stroke();

  // Inner limb color
  ctx.strokeStyle = cor;
  ctx.lineWidth = espessura;
  drawLimbPath();
  ctx.stroke();

  // Subtle rim highlight along limb
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = Math.max(3, espessura * 0.25);
  ctx.beginPath();
  ctx.moveTo(ax - 2, ay - 2);
  ctx.quadraticCurveTo(jx - 2, jy - 2, (jx + ex) * 0.5, (jy + ey) * 0.5);
  ctx.stroke();

  if (ehPerna) {
    // Stylized rounded shoe with white sole/sock cuff (Ref 01 & Ref 02)
    ctx.fillStyle = corMeia;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.ellipse(ex, ey - 6, 17, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = corSapato;
    ctx.beginPath();
    ctx.ellipse(ex + 6, ey + 6, 26, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    // Expressive rounded cartoon hand
    ctx.fillStyle = corPonta;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(ex, ey, raioPonta, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
  return { jx, jy, ex, ey };
}

export function desenharTorso2D(ctx, cx, cy, w, h, cfg, opts = {}) {
  const {
    corRoupa = '#26A69A',
    corDetalhe = '#D94E4E',
    estiloRoupa = 'camiseta_lisa',
    numero = '10',
  } = cfg;
  const perfil = opts.perfil || 0;
  if (perfil) w *= 0.78;

  ctx.save();
  ctx.translate(cx, cy);

  // Pill/bean torso shape
  const drawPillPath = () => {
    ctx.beginPath();
    ctx.roundRect(-w / 2, -h / 2, w, h, [w * 0.45, w * 0.45, w * 0.34, w * 0.34]);
  };

  // Directional 3-tone cel shading gradient
  const grad = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
  grad.addColorStop(0, shadeColor(corRoupa, 26));
  grad.addColorStop(0.55, corRoupa);
  grad.addColorStop(1, shadeColor(corRoupa, -44));

  drawPillPath();
  ctx.fillStyle = grad;
  ctx.fill();

  // Clip outfit details inside torso
  ctx.save();
  drawPillPath();
  ctx.clip();
  if (perfil) ctx.translate(26, 0);

  if (estiloRoupa === 'terno_gravata') {
    if (cfg.tunicaBruxa) {
      const acabamento = cfg.corAcabamento || '#FACC15';
      // Túnica aberta, gola escolar, gravata e acabamento da casa.
      ctx.fillStyle = '#F5F0E7';
      ctx.beginPath();
      ctx.moveTo(-35, -h / 2); ctx.lineTo(35, -h / 2);
      ctx.lineTo(19, h * 0.32); ctx.lineTo(-19, h * 0.32);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = corDetalhe;
      ctx.beginPath();
      ctx.moveTo(-10, -h / 2 + 12); ctx.lineTo(10, -h / 2 + 12);
      ctx.lineTo(13, 30); ctx.lineTo(0, 48); ctx.lineTo(-13, 30);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();
      ctx.fillStyle = corRoupa;
      ctx.strokeStyle = INK; ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-w / 2, -h / 2); ctx.lineTo(-28, -h / 2);
      ctx.lineTo(-8, h / 2); ctx.lineTo(-w / 2, h / 2);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(w / 2, -h / 2); ctx.lineTo(28, -h / 2);
      ctx.lineTo(8, h / 2); ctx.lineTo(w / 2, h / 2);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = acabamento; ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-28, -h / 2); ctx.lineTo(-8, h / 2);
      ctx.moveTo(28, -h / 2); ctx.lineTo(8, h / 2);
      ctx.stroke();
      ctx.fillStyle = acabamento;
      ctx.beginPath(); ctx.arc(w * 0.3, 7, 7, 0, Math.PI * 2); ctx.fill();
      if (cfg.estampaRoupa === 'estrelas') {
        ctx.strokeStyle = acabamento; ctx.lineWidth = 3;
        for (const [sx, sy] of [[-65, -54], [67, -35], [-55, 49], [57, 66]]) {
          ctx.beginPath();
          ctx.moveTo(sx, sy - 9); ctx.lineTo(sx, sy + 9);
          ctx.moveTo(sx - 9, sy); ctx.lineTo(sx + 9, sy);
          ctx.stroke();
        }
      }
    } else {
    // White shirt V-neck + bold tie (Ref 01 Boss)
    ctx.fillStyle = '#F7F7FA';
    ctx.beginPath();
    ctx.moveTo(-36, -h / 2 - 4);
    ctx.lineTo(36, -h / 2 - 4);
    ctx.lineTo(0, 12);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();

    ctx.fillStyle = corDetalhe;
    ctx.beginPath();
    ctx.moveTo(-12, -h / 2 + 10);
    ctx.lineTo(12, -h / 2 + 10);
    ctx.lineTo(16, 46);
    ctx.lineTo(0, 68);
    ctx.lineTo(-16, 46);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Pocket square
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(32, -8); ctx.lineTo(58, -14); ctx.lineTo(54, 4); ctx.lineTo(32, 4);
    ctx.closePath(); ctx.fill();
    }
  } else if (estiloRoupa === 'camisa_xadrez') {
    // Plaid pattern (Ref 01 Tiozinho)
    ctx.strokeStyle = 'rgba(25, 15, 20, 0.38)';
    ctx.lineWidth = 10;
    for (let x = -w; x <= w; x += 34) {
      ctx.beginPath(); ctx.moveTo(x, -h); ctx.lineTo(x, h); ctx.stroke();
    }
    for (let y = -h; y <= h; y += 34) {
      ctx.beginPath(); ctx.moveTo(-w, y); ctx.lineTo(w, y); ctx.stroke();
    }
    // Center buttons
    ctx.fillStyle = '#F8F2E4';
    for (let y = -50; y <= 70; y += 36) {
      ctx.beginPath(); ctx.arc(0, y, 5, 0, Math.PI * 2); ctx.fill();
    }
  } else if (estiloRoupa === 'jaleco_cientista') {
    // White lab coat over shirt + tie (Ref 01 frame_1980)
    ctx.fillStyle = corDetalhe;
    ctx.fillRect(-30, -h / 2, 60, h);
    ctx.fillStyle = '#F2F5F8';
    ctx.beginPath();
    ctx.moveTo(-w / 2, -h / 2); ctx.lineTo(-14, -h / 2); ctx.lineTo(-24, h / 2); ctx.lineTo(-w / 2, h / 2);
    ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(w / 2, -h / 2); ctx.lineTo(14, -h / 2); ctx.lineTo(24, h / 2); ctx.lineTo(w / 2, h / 2);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-14, -h / 2); ctx.lineTo(-24, h / 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(14, -h / 2); ctx.lineTo(24, h / 2); ctx.stroke();
  } else if (estiloRoupa === 'uniforme_futebol') {
    // Vertical sports stripes + bold jersey number
    ctx.fillStyle = corDetalhe;
    ctx.fillRect(-w / 2, -h / 2, w, 28);
    ctx.fillRect(-w / 2, h / 2 - 22, w, 24);
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6;
    ctx.font = '900 72px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.strokeText(String(numero), 0, 10);
    ctx.fillText(String(numero), 0, 10);
  } else if (estiloRoupa === 'avental_trabalho') {
    // Apron over shirt (Ref 02 frame_1670!)
    ctx.fillStyle = corDetalhe;
    ctx.fillRect(-w * 0.36, -h * 0.22, w * 0.72, h * 0.75);
    ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ctx.strokeRect(-w * 0.36, -h * 0.22, w * 0.72, h * 0.75);
    // Apron straps
    ctx.beginPath();
    ctx.moveTo(-w * 0.28, -h * 0.22); ctx.lineTo(-w * 0.2, -h * 0.5);
    ctx.moveTo(w * 0.28, -h * 0.22); ctx.lineTo(w * 0.2, -h * 0.5);
    ctx.stroke();
  } else if (estiloRoupa === 'casaco_historico') {
    // Double-breasted vintage coat with brass buttons
    ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-26, -h / 2); ctx.lineTo(0, -10); ctx.lineTo(26, -h / 2); ctx.stroke();
    ctx.fillStyle = '#E8C547';
    for (const bx of [-22, 22]) {
      for (const by of [-18, 20, 58]) {
        ctx.beginPath(); ctx.arc(bx, by, 7, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
      }
    }
  } else if (estiloRoupa === 'macacao_agricola') {
    ctx.fillStyle = corDetalhe;
    ctx.fillRect(-w * 0.42, -8, w * 0.84, h * 0.6);
    ctx.fillRect(-w * 0.32, -h * 0.5, 22, h * 0.55);
    ctx.fillRect(w * 0.32 - 22, -h * 0.5, 22, h * 0.55);
    ctx.fillStyle = '#F5C542';
    ctx.beginPath(); ctx.arc(-w * 0.32 + 11, 2, 7, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(w * 0.32 - 11, 2, 7, 0, Math.PI * 2); ctx.fill();
  }

  // Rim highlight on left side of torso
  if (perfil) ctx.translate(-26, 0);
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.beginPath();
  ctx.ellipse(-w * 0.33, -h * 0.1, w * 0.12, h * 0.35, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();

  // Crisp outer ink outline
  drawPillPath();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 9;
  ctx.stroke();

  ctx.restore();
}

export function desenharCabeca2D(ctx, cx, cy, raio, cfg, exprOpts = {}) {
  const {
    corPele = '#F3C7A4',
    corCabelo = '#4A2C1D',
    cabelo = 'curto_classico',
    acessorio = 'nenhum',
    barba = 'nenhuma',
    corDetalhe = '#D94E4E',
  } = cfg;
  const perfil = exprOpts.perfil || 0;

  ctx.save();
  ctx.translate(cx, cy);
  const headPath = () => {
    ctx.beginPath();
    // Clean round/oval 2D head silhouette in BOTH frontal and 3/4 profile views (ZERO pointy nose beak!)
    ctx.ellipse(0, 0, raio * (perfil ? 1.01 : 1.04), raio * 0.96, 0, 0, Math.PI * 2);
  };

  // Back hair layer for curly afro or bun
  if (cabelo === 'afro_cachos') {
    ctx.fillStyle = corCabelo;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 8;
    const puffs = [
      [-115, -95, 52], [-65, -145, 58], [0, -162, 62], [65, -145, 58], [115, -95, 52],
      [-135, -35, 44], [135, -35, 44],
    ];
    for (const [px, py, pr] of puffs) {
      ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
  } else if (cabelo === 'coque_elegante') {
    ctx.fillStyle = corCabelo; ctx.strokeStyle = INK; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(0, -raio - 26, 48, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else if (cabelo === 'longo_prateado' || cabelo === 'ondulado_longo') {
    ctx.fillStyle = shadeColor(corCabelo, -25);
    ctx.strokeStyle = INK; ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(-raio * 0.8, -raio * 0.72);
    ctx.quadraticCurveTo(-raio * 1.3, -raio * 0.1, -raio * 1.04, raio * 0.7);
    ctx.quadraticCurveTo(-raio * 1.15, raio * 1.02, -raio * 0.75, raio * 1.22);
    ctx.quadraticCurveTo(-raio * 0.45, raio * 0.98, 0, raio * 0.99);
    ctx.quadraticCurveTo(raio * 0.45, raio * 0.98, raio * 0.75, raio * 1.22);
    ctx.quadraticCurveTo(raio * 1.15, raio * 1.02, raio * 1.04, raio * 0.7);
    ctx.quadraticCurveTo(raio * 1.3, -raio * 0.1, raio * 0.8, -raio * 0.72);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }

  // Main head sphere with rich 3-tone directional 2D cel shading
  const hGrad = ctx.createRadialGradient(-raio * 0.32, -raio * 0.34, raio * 0.12, 0, 0, raio * 1.15);
  hGrad.addColorStop(0, shadeColor(corPele, 26));
  hGrad.addColorStop(0.62, corPele);
  hGrad.addColorStop(1, shadeColor(corPele, -42));

  headPath();
  ctx.fillStyle = hGrad;
  ctx.fill();

  // Clip front hair cap to head shape
  ctx.save();
  headPath();
  ctx.clip();

  if (cabelo === 'curto_classico') {
    ctx.fillStyle = corCabelo;
    ctx.beginPath();
    ctx.moveTo(-raio * 1.1, -raio * 0.25);
    ctx.quadraticCurveTo(-raio * 0.85, -raio * 0.72, 0, -raio * 0.68);
    ctx.quadraticCurveTo(raio * 0.85, -raio * 0.72, raio * 1.1, -raio * 0.25);
    ctx.lineTo(raio * 1.1, -raio * 1.2);
    ctx.lineTo(-raio * 1.1, -raio * 1.2);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.stroke();
  } else if (cabelo === 'executivo_penteado') {
    ctx.fillStyle = corCabelo;
    ctx.beginPath();
    ctx.moveTo(-raio * 1.1, -raio * 0.18);
    ctx.lineTo(-raio * 0.68, -raio * 0.65);
    ctx.lineTo(-raio * 0.4, -raio * 0.5);
    ctx.quadraticCurveTo(raio * 0.25, -raio * 0.8, raio * 1.1, -raio * 0.22);
    ctx.lineTo(raio * 1.1, -raio * 1.2);
    ctx.lineTo(-raio * 1.1, -raio * 1.2);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.stroke();
  } else if (cabelo === 'franja_lateral' || cabelo === 'grisalho_topete') {
    ctx.fillStyle = corCabelo;
    ctx.beginPath();
    ctx.moveTo(-raio * 1.1, -raio * 0.15);
    ctx.quadraticCurveTo(-raio * 0.35, -raio * 0.55, raio * 0.2, -raio * 0.68);
    ctx.quadraticCurveTo(raio * 0.75, -raio * 0.52, raio * 1.1, -raio * 0.2);
    ctx.lineTo(raio * 1.1, -raio * 1.2);
    ctx.lineTo(-raio * 1.1, -raio * 1.2);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.stroke();
  } else if (cabelo === 'espetado_rebelde') {
    ctx.fillStyle = corCabelo;
    ctx.beginPath();
    ctx.moveTo(-raio * 1.1, -raio * 0.25);
    ctx.lineTo(-raio * 0.72, -raio * 0.7);
    ctx.lineTo(-raio * 0.38, -raio * 0.48);
    ctx.lineTo(0, -raio * 0.76);
    ctx.lineTo(raio * 0.36, -raio * 0.48);
    ctx.lineTo(raio * 0.72, -raio * 0.7);
    ctx.lineTo(raio * 1.1, -raio * 0.25);
    ctx.lineTo(raio * 1.1, -raio * 1.2);
    ctx.lineTo(-raio * 1.1, -raio * 1.2);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.stroke();
  } else if (cabelo === 'afro_cachos') {
    ctx.fillStyle = corCabelo;
    ctx.beginPath();
    ctx.arc(0, -raio * 1.18, raio * 0.85, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.stroke();
  } else if (cabelo === 'coque_elegante') {
    ctx.fillStyle = corCabelo;
    ctx.beginPath();
    ctx.moveTo(-raio * 1.1, -raio * 0.25);
    ctx.quadraticCurveTo(0, -raio * 0.78, raio * 1.1, -raio * 0.25);
    ctx.lineTo(raio * 1.1, -raio * 1.2);
    ctx.lineTo(-raio * 1.1, -raio * 1.2);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.stroke();
  } else if (cabelo === 'longo_prateado' || cabelo === 'ondulado_longo') {
    ctx.fillStyle = corCabelo;
    ctx.beginPath();
    ctx.moveTo(-raio * 1.1, -raio * 0.15);
    ctx.quadraticCurveTo(-raio * 0.86, -raio * 0.78, -raio * 0.2, -raio * 0.66);
    ctx.quadraticCurveTo(raio * 0.18, -raio * 0.94, raio * 0.54, -raio * 0.61);
    ctx.quadraticCurveTo(raio * 0.84, -raio * 0.55, raio * 1.1, -raio * 0.18);
    ctx.lineTo(raio * 1.1, -raio * 1.2);
    ctx.lineTo(-raio * 1.1, -raio * 1.2);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.stroke();
  } else if (cabelo === 'penteado_para_tras') {
    ctx.fillStyle = corCabelo;
    ctx.beginPath();
    ctx.moveTo(-raio * 1.1, -raio * 0.28);
    ctx.bezierCurveTo(-raio * 0.9, -raio * 0.77, -raio * 0.34, -raio * 0.9, raio * 0.18, -raio * 0.77);
    ctx.quadraticCurveTo(raio * 0.8, -raio * 0.66, raio * 1.1, -raio * 0.26);
    ctx.lineTo(raio * 1.1, -raio * 1.2);
    ctx.lineTo(-raio * 1.1, -raio * 1.2);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.stroke();
  } else if (cabelo === 'careca_brilho') {
    // Cute specular shine on bald forehead
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath();
    ctx.ellipse(-raio * 0.36, -raio * 0.56, 32, 16, -0.45, 0, Math.PI * 2);
    ctx.fill();
  }

  // Hair specular highlight sheen
  if (cabelo !== 'careca_brilho') {
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.beginPath();
    ctx.ellipse(-raio * 0.26, -raio * 0.76, raio * 0.34, raio * 0.1, -0.15, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();

  // Crisp outer head outline
  headPath();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 9;
  ctx.stroke();

  // Hats on top of head
  if (cabelo === 'chapeu_explorador') {
    ctx.fillStyle = '#D8BA7E'; ctx.strokeStyle = INK; ctx.lineWidth = 8;
    // Crown
    ctx.beginPath();
    ctx.ellipse(0, -raio * 0.85, raio * 0.74, raio * 0.42, 0, Math.PI, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    // Band
    ctx.fillStyle = '#6B4C35';
    ctx.fillRect(-raio * 0.72, -raio * 0.92, raio * 1.44, 22);
    // Brim
    ctx.fillStyle = '#E6CA8E';
    ctx.beginPath();
    ctx.ellipse(0, -raio * 0.78, raio * 1.26, 28, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
  } else if (cabelo === 'bone_esportivo') {
    ctx.fillStyle = corDetalhe; ctx.strokeStyle = INK; ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(0, -raio * 0.58, raio * 0.92, Math.PI, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(raio * 0.35, -raio * 0.62, raio * 0.86, 22, 0.08, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
  }

  // Headband accessory (Ref 02 Group 3 leader!)
  if (acessorio === 'faixa_testa') {
    ctx.fillStyle = '#A3E635';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(-raio * 0.95, -raio * 0.68, raio * 1.9, 26, 12);
    ctx.fill();
    ctx.stroke();
  }

  // Facial Expression (2D crisp vector face!)
  desenharExpressao2D(ctx, 0, 12, exprOpts.expressao || 'neutro', {
    ...exprOpts,
    skinColor: corPele,
  });

  // Glasses / Mustache / Beard overlays
  if (perfil) {
    ctx.save();
    ctx.translate(34, 0);
  }
  if (acessorio === 'oculos_redondos') {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 7;
    ctx.fillStyle = 'rgba(220, 245, 255, 0.22)';
    ctx.beginPath(); ctx.arc(-48, 2, 42, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(48, 2, 42, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-6, 2); ctx.lineTo(6, 2); ctx.stroke();
  } else if (acessorio === 'oculos_escuros') {
    ctx.fillStyle = '#1B1A26'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.roundRect(-94, -26, 82, 50, 14); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(12, -26, 82, 50, 14); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-12, -6); ctx.lineTo(12, -6); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.fillRect(-80, -18, 22, 10); ctx.fillRect(26, -18, 22, 10);
  } else if (acessorio === 'bigode') {
    ctx.fillStyle = corCabelo; ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, 44);
    ctx.quadraticCurveTo(-28, 34, -44, 52);
    ctx.quadraticCurveTo(-18, 60, 0, 50);
    ctx.quadraticCurveTo(18, 60, 44, 52);
    ctx.quadraticCurveTo(28, 34, 0, 44);
    ctx.fill(); ctx.stroke();
  }
  if (barba === 'longa') {
    ctx.fillStyle = shadeColor(corCabelo, -8);
    ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-raio * 0.72, 48);
    ctx.quadraticCurveTo(-raio * 0.85, raio * 0.65, -raio * 0.48, raio * 0.83);
    ctx.quadraticCurveTo(-raio * 0.34, raio * 1.13, 0, raio * 1.34);
    ctx.quadraticCurveTo(raio * 0.34, raio * 1.13, raio * 0.48, raio * 0.83);
    ctx.quadraticCurveTo(raio * 0.85, raio * 0.65, raio * 0.72, 48);
    ctx.quadraticCurveTo(raio * 0.31, 72, 0, 59);
    ctx.quadraticCurveTo(-raio * 0.31, 72, -raio * 0.72, 48);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = shadeColor(corCabelo, 22); ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-raio * 0.32, 90); ctx.quadraticCurveTo(-raio * 0.22, raio * 0.96, -8, raio * 1.13);
    ctx.moveTo(raio * 0.32, 90); ctx.quadraticCurveTo(raio * 0.22, raio * 0.96, 8, raio * 1.13);
    ctx.stroke();
  }
  if (perfil) ctx.restore();

  ctx.restore();
}

export function desenharItemMao2D(ctx, x, y, item = 'nenhum') {
  if (!item || item === 'nenhum') return;
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 6;

  if (item === 'caneca') {
    ctx.fillStyle = '#2563EB';
    ctx.beginPath(); ctx.roundRect(-24, -26, 48, 52, 10); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(24, 0, 14, -Math.PI * 0.5, Math.PI * 0.5); ctx.stroke();
  } else if (item === 'celular') {
    ctx.fillStyle = '#1F2937';
    ctx.beginPath(); ctx.roundRect(-20, -34, 40, 68, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#93C5FD';
    ctx.fillRect(-14, -26, 28, 50);
  } else if (item === 'dinheiro') {
    ctx.rotate(-0.2);
    ctx.fillStyle = '#4ADE80';
    ctx.beginPath(); ctx.roundRect(-36, -22, 72, 44, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#166534';
    ctx.font = '900 28px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('$', 0, 2);
  } else if (item === 'lupa') {
    ctx.strokeStyle = '#78350F'; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 48); ctx.stroke();
    ctx.fillStyle = 'rgba(186, 230, 253, 0.55)'; ctx.strokeStyle = '#D97706'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(0, -28, 32, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else if (item === 'microfone') {
    ctx.fillStyle = '#374151';
    ctx.beginPath(); ctx.roundRect(-10, -6, 20, 56, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#9CA3AF';
    ctx.beginPath(); ctx.arc(0, -18, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else if (item === 'pergaminho') {
    ctx.fillStyle = '#FEF3C7';
    ctx.beginPath(); ctx.roundRect(-30, -38, 60, 76, 8); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#92400E'; ctx.lineWidth = 4;
    for (let ly = -20; ly <= 20; ly += 14) {
      ctx.beginPath(); ctx.moveTo(-18, ly); ctx.lineTo(18, ly); ctx.stroke();
    }
  } else if (item === 'bola') {
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); ctx.arc(0, 0, 32, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1F2937';
    ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI * 2); ctx.fill();
  } else if (item === 'cartao_vermelho') {
    ctx.fillStyle = '#EF4444';
    ctx.beginPath(); ctx.roundRect(-22, -34, 44, 68, 6); ctx.fill(); ctx.stroke();
  } else if (item === 'lanterna') {
    ctx.fillStyle = '#374151';
    ctx.beginPath(); ctx.roundRect(-14, -22, 28, 56, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FDE047';
    ctx.beginPath(); ctx.moveTo(-16, -22); ctx.lineTo(-42, -96); ctx.lineTo(42, -96); ctx.lineTo(16, -22); ctx.closePath();
    ctx.fillStyle = 'rgba(253, 224, 71, 0.32)'; ctx.fill();
    ctx.fillStyle = '#FACC15';
    ctx.beginPath(); ctx.ellipse(0, -22, 18, 8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else if (item === 'frasco_cura') {
    ctx.fillStyle = 'rgba(220, 248, 255, 0.7)';
    ctx.beginPath(); ctx.roundRect(-16, -34, 32, 62, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#22D3EE';
    ctx.beginPath(); ctx.roundRect(-12, -8, 24, 32, 8); ctx.fill();
    ctx.fillStyle = '#94A3B8';
    ctx.fillRect(-10, -44, 20, 12); ctx.strokeRect(-10, -44, 20, 12);
  } else if (item === 'radio') {
    ctx.fillStyle = '#1F2937';
    ctx.beginPath(); ctx.roundRect(-22, -30, 44, 64, 8); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#1F2937'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(12, -30); ctx.lineTo(12, -68); ctx.stroke();
    ctx.fillStyle = '#22C55E';
    ctx.beginPath(); ctx.arc(-6, -12, 6, 0, Math.PI * 2); ctx.fill();
  } else if (item === 'papel_higienico') {
    // Hilarious stack of 2 white toilet paper rolls!
    for (const dy of [12, -36]) {
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.roundRect(-28, dy - 22, 56, 44, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#D1D5DB';
      ctx.beginPath(); ctx.ellipse(0, dy - 22, 26, 9, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#6B7280';
      ctx.beginPath(); ctx.ellipse(0, dy - 22, 9, 3.5, 0, 0, Math.PI * 2); ctx.fill();
    }
  } else if (item === 'cafeteira') {
    ctx.fillStyle = '#334155';
    ctx.beginPath(); ctx.roundRect(-24, -22, 48, 46, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#5C3A21';
    ctx.fillRect(-18, -2, 36, 20);
    ctx.strokeStyle = '#1F1829'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(24, 0, 14, -Math.PI * 0.5, Math.PI * 0.5); ctx.stroke();
  } else if (item === 'controle_tv') {
    ctx.fillStyle = '#1E293B';
    ctx.beginPath(); ctx.roundRect(-14, -36, 28, 72, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#EF4444';
    ctx.beginPath(); ctx.arc(0, -22, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#94A3B8';
    ctx.fillRect(-8, -8, 16, 24);
  } else if (item === 'chave_bunker') {
    ctx.fillStyle = '#FACC15';
    ctx.beginPath(); ctx.arc(0, -24, 18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillRect(-5, -6, 10, 44); ctx.strokeRect(-5, -6, 10, 44);
    ctx.fillRect(5, 14, 14, 7); ctx.fillRect(5, 26, 12, 7);
  } else if (item === 'varinha_magica') {
    ctx.rotate(0.3);
    ctx.fillStyle = '#4A2C1D';
    ctx.beginPath();
    ctx.moveTo(-8, 39); ctx.lineTo(-4, -46);
    ctx.lineTo(4, -46); ctx.lineTo(8, 39);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#9A6B3F'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-2, 27); ctx.lineTo(-1, -35); ctx.stroke();
    ctx.fillStyle = 'rgba(34,211,238,0.24)';
    ctx.beginPath(); ctx.arc(0, -57, 24, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.moveTo(0, -77); ctx.lineTo(5, -63); ctx.lineTo(19, -57);
    ctx.lineTo(5, -52); ctx.lineTo(0, -37); ctx.lineTo(-5, -52);
    ctx.lineTo(-19, -57); ctx.lineTo(-5, -63);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#22D3EE'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); ctx.arc(0, -57, 4, 0, Math.PI * 2); ctx.fill();
  } else if (item === 'carta_selo') {
    ctx.fillStyle = '#FEF3C7';
    ctx.beginPath(); ctx.roundRect(-38, -27, 76, 54, 5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#F8E7AA';
    ctx.beginPath();
    ctx.moveTo(-35, -24); ctx.lineTo(0, 5); ctx.lineTo(35, -24);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-35, 24); ctx.lineTo(-12, 4);
    ctx.moveTo(35, 24); ctx.lineTo(12, 4);
    ctx.stroke();
    ctx.fillStyle = '#DC2626';
    ctx.beginPath(); ctx.arc(0, 5, 12, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#FCA5A5';
    ctx.beginPath(); ctx.arc(-3, 1, 3, 0, Math.PI * 2); ctx.fill();
  } else if (item === 'chapeu_seletor') {
    ctx.fillStyle = '#6B442C';
    ctx.beginPath();
    ctx.moveTo(-26, 15);
    ctx.quadraticCurveTo(-26, -3, -15, -29);
    ctx.quadraticCurveTo(-8, -48, 4, -69);
    ctx.quadraticCurveTo(6, -43, 18, -39);
    ctx.quadraticCurveTo(27, -26, 25, 15);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#8B5E3C';
    ctx.beginPath();
    ctx.moveTo(-23, 4); ctx.quadraticCurveTo(-3, -8, 22, 1);
    ctx.lineTo(25, 15); ctx.lineTo(-26, 15); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-13, -30); ctx.quadraticCurveTo(3, -22, 13, -35);
    ctx.moveTo(-16, 3); ctx.quadraticCurveTo(-1, -5, 16, 2);
    ctx.stroke();
    ctx.fillStyle = '#5A3826';
    ctx.beginPath(); ctx.ellipse(0, 18, 42, 11, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke();
    ctx.fillStyle = '#9B6A45';
    ctx.beginPath(); ctx.ellipse(0, 15, 27, 5, 0, 0, Math.PI * 2); ctx.fill();
  }

  ctx.restore();
}
