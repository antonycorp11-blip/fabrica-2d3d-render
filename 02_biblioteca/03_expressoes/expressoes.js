/**
 * 02_biblioteca/03_expressoes/expressoes.js
 * Catálogo completo de 16 expressões faciais 2D hiper-expressivas + 7 overlays
 * estilo anime/cartoon, calibradas diretamente a partir das referências (Ref 01 e Ref 02).
 * Inclui piscada natural automática e modulação de boca para fala sincronizada.
 */

const INK = '#1F1829';

export const EXPRESSOES_CATALOGO = [
  { id: 'neutro', nome: 'Neutro Atento', uso: 'Escuta ativa, contextualização inicial' },
  { id: 'entediado', nome: 'Entediado / Indiferente', uso: 'Rotina monótona, ironia (Ref 01 C01)' },
  { id: 'sorriso_feliz', nome: 'Sorriso Feliz', uso: 'Otimismo, descoberta, acordo (Ref 02 C36)' },
  { id: 'alegria_plena', nome: 'Alegria Plena (^ ^)', uso: 'Relaxamento, vitória, férias (Ref 01 C12, Ref 02 C44)' },
  { id: 'choque', nome: 'Choque / Espanto', uso: 'Revelação súbita, absurdo (Ref 02 C09)' },
  { id: 'panico', nome: 'Pânico Absoluto', uso: 'Crise imediata, mãos na cabeça (Ref 01 F1124)' },
  { id: 'raiva_esforco', nome: 'Raiva / Esforço (> <)', uso: 'Trabalho pesado, fúria, puxão (Ref 01 F0015, Ref 02 F0005)' },
  { id: 'estresse_assimetrico', nome: 'Estresse Assimétrico (> O)', uso: 'Dor súbita, exaustão cômica (Ref 02 F0019)' },
  { id: 'triste_desolado', nome: 'Desolado / Tristeza', uso: 'Isolamento, derrota, nuvem de chuva (Ref 01 frame_1980)' },
  { id: 'malicia', nome: 'Malícia / Arrogância', uso: 'Chefe sarcástico, plano secreto (Ref 01 C07, C14)' },
  { id: 'suspeita', nome: 'Suspeita / Olhar Torto', uso: 'Desconfiança, fofoca no corredor (Ref 01 C08)' },
  { id: 'curioso', nome: 'Curioso / Intrigado', uso: 'Pergunta de gancho, análise de pista' },
  { id: 'orgulhoso', nome: 'Orgulhoso / Confiante', uso: 'Sucesso, estratégia funcionando' },
  { id: 'cansado', nome: 'Exausto / Olheiras', uso: 'Fome, esgotamento físico (Ref 02 C18)' },
  { id: 'gritando', nome: 'Gritando / Alerta', uso: 'Urgência, ordem, multidão em alvoroço' },
  { id: 'alivio', nome: 'Alívio / Suspiro', uso: 'Resolução de tensão, descanso merecido' },
  { id: 'zumbi_olhar', nome: 'Olhar Infectado / Zumbi', uso: 'Zumbis, infectados, transe apocalíptico' },
];

export const OVERLAYS_EMOCAO = [
  { id: 'nenhum', nome: 'Nenhum' },
  { id: 'suor_3gotas', nome: '3 Gotas de Suor Azul (Pop-in Ref 01 F1124)' },
  { id: 'suor_lateral', nome: 'Gota Única de Suor (Esforço Ref 02 F0005)' },
  { id: 'veia_raiva', nome: '3 Riscos Vermelhos de Tensão/Raiva (Ref 01 F0015)' },
  { id: 'linhas_depressao', nome: 'Linhas Verticais de Desolação (Ref 01 frame_1980)' },
  { id: 'brilho_olhos', nome: 'Brilhos Estrelados (Ideia / Descoberta)' },
  { id: 'interrogacao', nome: 'Ponto de Interrogação Flutuante (?)' },
  { id: 'exclamacao', nome: 'Ponto de Exclamação Impacto (!)' },
];

function drawEyebrow(ctx, x, y, w, angle, curve = 0, lw = 8) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.strokeStyle = INK;
  ctx.lineWidth = lw;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-w / 2, 0);
  ctx.quadraticCurveTo(0, curve, w / 2, 0);
  ctx.stroke();
  ctx.restore();
}

function drawStandardEye(ctx, x, y, rx, ry, opts = {}) {
  const {
    pupilX = 0,
    pupilY = 0,
    pupilR = rx * 0.42,
    lidTop = 0,     // 0 = open, 1 = fully closed
    lidBottom = 0,
    sparkle = true,
    skinColor = '#F3C7A4',
    underBag = false,
  } = opts;

  ctx.save();
  ctx.translate(x, y);

  if (underBag) {
    ctx.strokeStyle = 'rgba(72, 46, 68, 0.45)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 8, rx * 0.85, 0.25 * Math.PI, 0.75 * Math.PI);
    ctx.stroke();
  }

  // Sclera clip
  ctx.beginPath();
  ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();

  ctx.save();
  ctx.clip();

  // Pupil
  ctx.beginPath();
  ctx.arc(pupilX, pupilY, pupilR, 0, Math.PI * 2);
  ctx.fillStyle = INK;
  ctx.fill();

  if (sparkle && pupilR > 7) {
    ctx.beginPath();
    ctx.arc(pupilX - pupilR * 0.3, pupilY - pupilR * 0.3, Math.max(3, pupilR * 0.26), 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
  }

  // Upper eyelid
  if (lidTop > 0.01) {
    const h = ry * 2 * lidTop;
    ctx.fillStyle = skinColor;
    ctx.fillRect(-rx - 4, -ry - 4, rx * 2 + 8, h + 4);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-rx - 4, -ry + h);
    ctx.lineTo(rx + 4, -ry + h);
    ctx.stroke();
  }

  // Lower eyelid
  if (lidBottom > 0.01) {
    const h = ry * 2 * lidBottom;
    ctx.fillStyle = skinColor;
    ctx.fillRect(-rx - 4, ry - h, rx * 2 + 8, h + 4);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-rx - 4, ry - h);
    ctx.lineTo(rx + 4, ry - h);
    ctx.stroke();
  }

  ctx.restore();

  // Outer crisp outline
  ctx.beginPath();
  ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 7;
  ctx.stroke();

  ctx.restore();
}

function drawHappyArcEye(ctx, x, y, r, inverted = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  if (!inverted) {
    ctx.arc(0, 6, r, Math.PI * 1.15, Math.PI * 1.85);
  } else {
    ctx.arc(0, -6, r, Math.PI * 0.15, Math.PI * 0.85);
  }
  ctx.stroke();
  ctx.restore();
}

function drawSqueezeEye(ctx, x, y, dir = 1, size = 24) {
  // dir=1 => ">", dir=-1 => "<"
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-size * dir, -size * 0.65);
  ctx.lineTo(size * 0.55 * dir, 0);
  ctx.lineTo(-size * dir, size * 0.65);
  ctx.stroke();
  ctx.restore();
}

function drawGrittedTeethMouth(ctx, x, y, w = 84, h = 34) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, h * 0.45);
  ctx.fill();
  ctx.stroke();

  // Horizontal middle teeth seam
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-w / 2 + 4, 0);
  ctx.lineTo(w / 2 - 4, 0);
  ctx.stroke();
  // Vertical teeth dividers
  for (let i = -2; i <= 2; i++) {
    const tx = i * (w / 6.2);
    ctx.beginPath();
    ctx.moveTo(tx, -h / 2 + 3);
    ctx.lineTo(tx, h / 2 - 3);
    ctx.stroke();
  }
  ctx.restore();
}

function drawOpenMouth(ctx, x, y, w = 70, h = 48, happy = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#4A1826';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 6;
  ctx.beginPath();
  if (happy) {
    ctx.moveTo(-w / 2, -h * 0.25);
    ctx.quadraticCurveTo(0, -h * 0.08, w / 2, -h * 0.25);
    ctx.quadraticCurveTo(w * 0.42, h * 0.72, 0, h * 0.72);
    ctx.quadraticCurveTo(-w * 0.42, h * 0.72, -w / 2, -h * 0.25);
  } else {
    ctx.ellipse(0, 0, w / 2, h / 2, 0, 0, Math.PI * 2);
  }
  ctx.fill();
  ctx.save();
  ctx.clip();
  // Teeth bar on top if happy
  if (happy) {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(-w / 2, -h * 0.35, w, h * 0.34);
  }
  // Tongue at bottom
  ctx.fillStyle = '#D95B7A';
  ctx.beginPath();
  ctx.ellipse(0, h * 0.48, w * 0.34, h * 0.28, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.stroke();
  ctx.restore();
}

/**
 * Desenha a expressão facial 2D completa centrada em (cx, cy) sobre a cabeça.
 */
export function desenharExpressao2D(ctx, cx, cy, expressaoId = 'neutro', opts = {}) {
  const {
    t = 0,
    skinColor = '#F3C7A4',
    lookX = 0,
    lookY = 0,
    falando = false,
    overlay = 'nenhum',
    overlayPop = 1.0,
    olhosEscala = 1.0,
    perfil = 0,
  } = opts;

  // Natural automatic blink every ~3.4s (unless eyes are squeezed or arched)
  const blinkCycle = (t + 0.7) % 3.4;
  let blinkAmt = 0;
  if (blinkCycle > 3.24) {
    const k = (blinkCycle - 3.24) / 0.16; // 0..1
    blinkAmt = Math.sin(k * Math.PI);
  }

  // Talking mouth openness (organic syllable oscillation)
  const talkOpen = falando ? Math.max(0, Math.sin(t * 21.0) * 0.55 + Math.sin(t * 33.0) * 0.35 + 0.2) : 0;

  ctx.save();
  ctx.translate(cx + (perfil ? 36 : 0), cy);
  const desenharOlhoPerfil = (desenhar, eyeCtx, x, ...args) => {
    if (perfil) {
      eyeCtx.save();
      eyeCtx.translate(-2, 0);
      if (x > 0) {
        eyeCtx.translate(x, 0);
        eyeCtx.scale(0.84, 1);
        eyeCtx.translate(-x, 0);
      }
      desenhar(eyeCtx, x, ...args);
      eyeCtx.restore();
    } else {
      desenhar(eyeCtx, x, ...args);
    }
  };
  const drawProfileEye = (...args) => desenharOlhoPerfil(drawStandardEye, ...args);
  const drawProfileHappyEye = (...args) => desenharOlhoPerfil(drawHappyArcEye, ...args);
  const drawProfileSqueezeEye = (...args) => desenharOlhoPerfil(drawSqueezeEye, ...args);

  // Soft cheek blush (signature warmth from Ref 02 frame_1670)
  const blushAlpha = ['alegria_plena', 'sorriso_feliz', 'alivio', 'orgulhoso'].includes(expressaoId) ? 0.34 : 0.16;
  ctx.fillStyle = `rgba(235, 112, 128, ${blushAlpha})`;
  ctx.beginPath(); ctx.ellipse(-74, 34, 24, 13, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(74, 34, 24, 13, 0, 0, Math.PI * 2); ctx.fill();

  const eyeX = 48;
  const eyeY = -10;
  const px = lookX * 9;
  const py = lookY * 7;

  // Draw depression vertical lines BEFORE eyes so eyes stay crystal readable (Ref 01 frame_1980)
  if (overlay === 'linhas_depressao' || expressaoId === 'triste_desolado') {
    ctx.save();
    const grad = ctx.createLinearGradient(0, -110, 0, 15);
    grad.addColorStop(0, 'rgba(34, 26, 66, 0.72)');
    grad.addColorStop(1, 'rgba(34, 26, 66, 0.0)');
    ctx.strokeStyle = grad;
    ctx.lineWidth = 5;
    for (let lx = -84; lx <= 84; lx += 14) {
      ctx.beginPath();
      ctx.moveTo(lx, -108 + Math.abs(lx) * 0.25);
      ctx.lineTo(lx, 12 + (lx % 28) * 0.3);
      ctx.stroke();
    }
    ctx.restore();
  }

  switch (expressaoId) {
    case 'entediado': {
      drawProfileEye(ctx, -eyeX, eyeY, 29, 31, { pupilX: px, pupilY: py + 4, lidTop: Math.max(0.46, blinkAmt), skinColor });
      drawProfileEye(ctx, eyeX, eyeY, 29, 31, { pupilX: px, pupilY: py + 4, lidTop: Math.max(0.46, blinkAmt), skinColor });
      drawEyebrow(ctx, -eyeX, eyeY - 46, 48, 0.05, -8);
      drawEyebrow(ctx, eyeX, eyeY - 46, 48, -0.05, -8);
      // Smug flat/slight smirk
      ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-26, 56);
      ctx.quadraticCurveTo(4, 66 + talkOpen * 12, 32, 48);
      ctx.stroke();
      break;
    }

    case 'sorriso_feliz': {
      drawProfileEye(ctx, -eyeX, eyeY, 31 * olhosEscala, 34 * olhosEscala, { pupilX: px, pupilY: py, lidTop: blinkAmt, skinColor });
      drawProfileEye(ctx, eyeX, eyeY, 31 * olhosEscala, 34 * olhosEscala, { pupilX: px, pupilY: py, lidTop: blinkAmt, skinColor });
      drawEyebrow(ctx, -eyeX, eyeY - 52, 46, -0.08, -10);
      drawEyebrow(ctx, eyeX, eyeY - 52, 46, 0.08, -10);
      drawOpenMouth(ctx, 0, 56, 78, 36 + talkOpen * 16, true);
      break;
    }

    case 'alegria_plena': {
      drawProfileHappyEye(ctx, -eyeX, eyeY + 4, 26);
      drawProfileHappyEye(ctx, eyeX, eyeY + 4, 26);
      drawEyebrow(ctx, -eyeX, eyeY - 42, 42, -0.1, -8);
      drawEyebrow(ctx, eyeX, eyeY - 42, 42, 0.1, -8);
      if (talkOpen > 0.25) {
        drawOpenMouth(ctx, 0, 54, 72, 32 + talkOpen * 14, true);
      } else {
        ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.arc(0, 38, 36, 0.18 * Math.PI, 0.82 * Math.PI); ctx.stroke();
      }
      break;
    }

    case 'choque': {
      drawProfileEye(ctx, -eyeX, eyeY, 37, 42, { pupilX: px * 0.4, pupilY: py * 0.4, pupilR: 11, skinColor });
      drawProfileEye(ctx, eyeX, eyeY, 37, 42, { pupilX: px * 0.4, pupilY: py * 0.4, pupilR: 11, skinColor });
      drawEyebrow(ctx, -eyeX, eyeY - 62, 48, -0.22, -12);
      drawEyebrow(ctx, eyeX, eyeY - 62, 48, 0.22, -12);
      drawOpenMouth(ctx, 0, 62, 64, 52 + talkOpen * 14, false);
      break;
    }

    case 'panico': {
      const vib = Math.sin(t * 50) * 2.5;
      drawProfileEye(ctx, -eyeX, eyeY, 38, 44, { pupilX: vib, pupilY: 0, pupilR: 9, skinColor });
      drawProfileEye(ctx, eyeX, eyeY, 38, 44, { pupilX: -vib, pupilY: 0, pupilR: 9, skinColor });
      drawEyebrow(ctx, -eyeX, eyeY - 64, 48, -0.35, -14);
      drawEyebrow(ctx, eyeX, eyeY - 64, 48, 0.35, -14);
      // Inverted D panic scream mouth (Ref 01 F1124)
      ctx.save();
      ctx.translate(0, 62);
      ctx.fillStyle = '#3B111C';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(-42, 20);
      ctx.quadraticCurveTo(0, -34, 42, 20);
      ctx.quadraticCurveTo(0, 34, -42, 20);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      break;
    }

    case 'raiva_esforco': {
      drawProfileSqueezeEye(ctx, -eyeX, eyeY, 1, 24);
      drawProfileSqueezeEye(ctx, eyeX, eyeY, -1, 24);
      drawEyebrow(ctx, -eyeX, eyeY - 40, 50, 0.36, 4, 9);
      drawEyebrow(ctx, eyeX, eyeY - 40, 50, -0.36, 4, 9);
      drawGrittedTeethMouth(ctx, 0, 56, 86, 34 + talkOpen * 6);
      break;
    }

    case 'estresse_assimetrico': {
      // Exact Ref 02 F0019 comedic snap! One eye squeezed ">", one giant stressed "O"
      drawProfileSqueezeEye(ctx, -eyeX, eyeY, 1, 24);
      drawProfileEye(ctx, eyeX, eyeY, 37, 39, { pupilX: 0, pupilY: 0, pupilR: 11, skinColor });
      drawEyebrow(ctx, -eyeX, eyeY - 44, 46, 0.25, 0);
      drawEyebrow(ctx, eyeX, eyeY - 56, 48, 0.18, -12);
      drawGrittedTeethMouth(ctx, 0, 58, 76, 30);
      break;
    }

    case 'triste_desolado': {
      drawProfileEye(ctx, -eyeX, eyeY + 6, 26, 28, { pupilX: 0, pupilY: 8, pupilR: 12, lidTop: 0.25, skinColor, underBag: true });
      drawProfileEye(ctx, eyeX, eyeY + 6, 26, 28, { pupilX: 0, pupilY: 8, pupilR: 12, lidTop: 0.25, skinColor, underBag: true });
      drawEyebrow(ctx, -eyeX, eyeY - 34, 48, -0.34, 6);
      drawEyebrow(ctx, eyeX, eyeY - 34, 48, 0.34, 6);
      // Sad quivering frown
      ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, 76, 26, Math.PI * 1.18, Math.PI * 1.82);
      ctx.stroke();
      break;
    }

    case 'malicia': {
      drawProfileEye(ctx, -eyeX, eyeY, 30, 26, { pupilX: px + 4, pupilY: py, lidTop: 0.34, lidBottom: 0.18, skinColor });
      drawProfileEye(ctx, eyeX, eyeY, 30, 26, { pupilX: px + 4, pupilY: py, lidTop: 0.34, lidBottom: 0.18, skinColor });
      drawEyebrow(ctx, -eyeX, eyeY - 42, 52, 0.32, 6, 9);
      drawEyebrow(ctx, eyeX, eyeY - 42, 52, -0.32, 6, 9);
      drawOpenMouth(ctx, 0, 56, 86, 34 + talkOpen * 12, true);
      break;
    }

    case 'suspeita': {
      drawProfileEye(ctx, -eyeX, eyeY, 29, 26, { pupilX: 11, pupilY: 0, lidTop: 0.38, lidBottom: 0.22, skinColor });
      drawProfileEye(ctx, eyeX, eyeY, 29, 26, { pupilX: 11, pupilY: 0, lidTop: 0.38, lidBottom: 0.22, skinColor });
      drawEyebrow(ctx, -eyeX, eyeY - 40, 48, 0.16, 0);
      drawEyebrow(ctx, eyeX, eyeY - 44, 48, -0.06, -8);
      ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-24, 58);
      ctx.lineTo(24, 54);
      ctx.stroke();
      break;
    }

    case 'curioso': {
      drawProfileEye(ctx, -eyeX, eyeY, 31, 34, { pupilX: px, pupilY: py - 3, lidTop: blinkAmt, skinColor });
      drawProfileEye(ctx, eyeX, eyeY, 35, 38, { pupilX: px, pupilY: py - 3, lidTop: blinkAmt, skinColor });
      drawEyebrow(ctx, -eyeX, eyeY - 46, 46, 0.08, -4);
      drawEyebrow(ctx, eyeX, eyeY - 58, 46, 0.16, -14);
      ctx.fillStyle = '#4A1826'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.ellipse(0, 58, 16 + talkOpen * 8, 14 + talkOpen * 10, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      break;
    }

    case 'orgulhoso': {
      drawProfileEye(ctx, -eyeX, eyeY, 29, 28, { pupilX: px, pupilY: 2, lidTop: 0.3, skinColor });
      drawProfileEye(ctx, eyeX, eyeY, 29, 28, { pupilX: px, pupilY: 2, lidTop: 0.3, skinColor });
      drawEyebrow(ctx, -eyeX, eyeY - 48, 48, -0.14, -10);
      drawEyebrow(ctx, eyeX, eyeY - 48, 48, 0.14, -10);
      ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-34, 52);
      ctx.quadraticCurveTo(0, 74 + talkOpen * 12, 38, 44);
      ctx.stroke();
      break;
    }

    case 'cansado': {
      drawProfileEye(ctx, -eyeX, eyeY + 4, 29, 28, { pupilX: px, pupilY: 4, lidTop: Math.max(0.54, blinkAmt), skinColor, underBag: true });
      drawProfileEye(ctx, eyeX, eyeY + 4, 29, 28, { pupilX: px, pupilY: 4, lidTop: Math.max(0.54, blinkAmt), skinColor, underBag: true });
      drawEyebrow(ctx, -eyeX, eyeY - 38, 46, -0.22, 4);
      drawEyebrow(ctx, eyeX, eyeY - 38, 46, 0.22, 4);
      ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-24, 62);
      ctx.bezierCurveTo(-8, 52, 8, 68, 24, 58);
      ctx.stroke();
      break;
    }

    case 'gritando': {
      drawProfileEye(ctx, -eyeX, eyeY, 34, 38, { pupilX: px, pupilY: py, pupilR: 13, skinColor });
      drawProfileEye(ctx, eyeX, eyeY, 34, 38, { pupilX: px, pupilY: py, pupilR: 13, skinColor });
      drawEyebrow(ctx, -eyeX, eyeY - 56, 52, 0.34, 6, 9);
      drawEyebrow(ctx, eyeX, eyeY - 56, 52, -0.34, 6, 9);
      drawOpenMouth(ctx, 0, 60, 82, 56 + talkOpen * 14, false);
      break;
    }

    case 'alivio': {
      drawProfileHappyEye(ctx, -eyeX, eyeY + 2, 24, true);
      drawProfileHappyEye(ctx, eyeX, eyeY + 2, 24, true);
      drawEyebrow(ctx, -eyeX, eyeY - 40, 44, -0.2, -6);
      drawEyebrow(ctx, eyeX, eyeY - 40, 44, 0.2, -6);
      ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(0, 46, 24, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
      break;
    }

    case 'zumbi_olhar': {
      // Eerie asymmetric zombie eyes with dark sunken bags & open eerie jaw
      drawProfileEye(ctx, -eyeX, eyeY + 2, 33, 35, { pupilX: 3, pupilY: -4, pupilR: 7, lidTop: 0.22, skinColor, underBag: true, sparkle: false });
      drawProfileEye(ctx, eyeX, eyeY - 4, 25, 27, { pupilX: -2, pupilY: 5, pupilR: 6, lidTop: 0.35, skinColor, underBag: true, sparkle: false });
      drawEyebrow(ctx, -eyeX, eyeY - 40, 46, -0.22, 6);
      drawEyebrow(ctx, eyeX, eyeY - 36, 46, 0.28, -4);
      // Hollow eerie mouth with uneven teeth
      ctx.save();
      ctx.translate(0, 58);
      ctx.fillStyle = '#2B1620';
      ctx.strokeStyle = INK; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.ellipse(0, 0, 38, 22 + talkOpen * 12, 0.06, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#DCE3C6';
      ctx.fillRect(-20, -18, 12, 11);
      ctx.fillRect(6, -17, 11, 10);
      ctx.restore();
      break;
    }

    case 'neutro':
    default: {
      drawProfileEye(ctx, -eyeX, eyeY, 30, 33, { pupilX: px, pupilY: py, lidTop: blinkAmt, skinColor });
      drawProfileEye(ctx, eyeX, eyeY, 30, 33, { pupilX: px, pupilY: py, lidTop: blinkAmt, skinColor });
      drawEyebrow(ctx, -eyeX, eyeY - 48, 46, -0.04, -7);
      drawEyebrow(ctx, eyeX, eyeY - 48, 46, 0.04, -7);
      if (talkOpen > 0.2) {
        drawOpenMouth(ctx, 0, 56, 56, 22 + talkOpen * 16, true);
      } else {
        ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.arc(0, 44, 24, 0.18 * Math.PI, 0.82 * Math.PI); ctx.stroke();
      }
      break;
    }
  }

  // --- ANIME/CARTOON EMOTION OVERLAYS (Ref 01 & Ref 02 signature details) ---
  if (overlay && overlay !== 'nenhum' && overlayPop > 0.01) {
    ctx.save();
    ctx.scale(overlayPop, overlayPop);

    if (overlay === 'suor_3gotas') {
      const drops = [[-62, -64, 0.9], [0, -86, 1.05], [62, -64, 0.9]];
      for (const [dx, dy, sc] of drops) {
        const bob = Math.sin(t * 9 + dx) * 3;
        drawSweatDrop(ctx, dx, dy + bob, 16 * sc);
      }
    } else if (overlay === 'suor_lateral') {
      const bob = Math.sin(t * 8) * 4;
      drawSweatDrop(ctx, 98, -56 + bob, 18);
    } else if (overlay === 'veia_raiva') {
      // Exact Ref 01 F0015 3 red anger/effort streaks on temple!
      ctx.strokeStyle = '#E03131';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      const pulse = 1 + Math.sin(t * 28) * 0.08;
      ctx.save();
      ctx.translate(82, -62);
      ctx.scale(pulse, pulse);
      ctx.beginPath(); ctx.moveTo(-18, -14); ctx.lineTo(14, -28); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(22, -6); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-16, 14); ctx.lineTo(18, 18); ctx.stroke();
      ctx.restore();
    } else if (overlay === 'brilho_olhos') {
      drawStarSparkle(ctx, -96, -82, 22, '#FFD43B');
      drawStarSparkle(ctx, 96, -74, 18, '#FFE066');
    } else if (overlay === 'interrogacao') {
      const bob = Math.sin(t * 6) * 6;
      ctx.font = '900 72px sans-serif';
      ctx.textAlign = 'center';
      ctx.strokeStyle = INK; ctx.lineWidth = 12;
      ctx.strokeText('?', 108, -104 + bob);
      ctx.fillStyle = '#FFD43B';
      ctx.fillText('?', 108, -104 + bob);
    } else if (overlay === 'exclamacao') {
      const bob = Math.sin(t * 14) * 5;
      ctx.font = '900 78px sans-serif';
      ctx.textAlign = 'center';
      ctx.strokeStyle = INK; ctx.lineWidth = 12;
      ctx.strokeText('!', 108, -104 + bob);
      ctx.fillStyle = '#FF4D4F';
      ctx.fillText('!', 108, -104 + bob);
    }

    ctx.restore();
  }

  ctx.restore();
}

function drawSweatDrop(ctx, x, y, r) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#7CE0FF';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, -r * 1.35);
  ctx.quadraticCurveTo(r * 0.95, 0, r * 0.72, r * 0.65);
  ctx.arc(0, r * 0.6, r * 0.72, 0, Math.PI);
  ctx.quadraticCurveTo(-r * 0.95, 0, 0, -r * 1.35);
  ctx.fill();
  ctx.stroke();
  // Specular highlight
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(-r * 0.22, r * 0.42, r * 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawStarSparkle(ctx, x, y, r, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const ang = (i * Math.PI) / 4;
    const rad = i % 2 === 0 ? r : r * 0.34;
    if (i === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
    else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}
