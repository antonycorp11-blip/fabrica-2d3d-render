/**
 * 02_biblioteca/14_transicoes/transicoes.js
 * Transições cinematográficas frame-accurate incluindo Whip-Pan com
 * motion blur direcional calibrado sobre Ref 01 (F0421–F0430, 8–10 frames).
 */

import { ease } from '../05_movimentos/movimentos.js';

export const TRANSICOES_CATALOGO = [
  { id: 'corte_seco', nome: 'Corte Seco Rítmico (75% das cenas)', duracao: 0.0 },
  { id: 'whip_pan_vertical', nome: 'Whip-Pan Vertical com Motion Blur (Ref 01 F0421–430)', duracao: 0.32 },
  { id: 'whip_pan_horizontal', nome: 'Whip-Pan Horizontal com Motion Blur', duracao: 0.30 },
  { id: 'zoom_punch', nome: 'Zoom Punch de Impacto', duracao: 0.24 },
  { id: 'flash_branco', nome: 'Flash Branco de Revelação / Trovão', duracao: 0.20 },
  { id: 'fade_dramatico', nome: 'Fade Escuro Dramático (Virada / Twist)', duracao: 0.38 },
  { id: 'iris_foco', nome: 'Íris Circular de Destaque', duracao: 0.36 },
  { id: 'wipe_pagina', nome: 'Virada de Página / Salto de Tempo', duracao: 0.32 },
];

/**
 * Aplica transição de entrada na cena atual (localT de 0 até duracao).
 * Atua sobre o canvas composto 2D (pós-WebGL) com verdadeira velocidade easing.
 */
export function aplicarTransicaoEntrada(ctx, W, H, tipo = 'corte_seco', localT = 0, duracao = 0.28) {
  if (!tipo || tipo === 'corte_seco' || localT >= duracao || duracao <= 0) return;
  const u = Math.max(0, Math.min(1, localT / duracao));

  if (tipo === 'whip_pan_vertical' || tipo === 'whip_pan_horizontal') {
    // Smooth 10-step directional motion blur matching Ref 01 F0421-F0430 (zero stroboscopic ghosting!)
    const p = 1 - ease('whipPan', u); // 1 -> 0
    if (p > 0.02) {
      ctx.save();
      const vertical = tipo === 'whip_pan_vertical';
      const shift = p * (vertical ? H * 0.14 : W * 0.18);
      const steps = 10;
      ctx.globalAlpha = p * 0.16;
      for (let s = 1; s <= steps; s++) {
        const off = (shift / steps) * s;
        ctx.drawImage(ctx.canvas, vertical ? 0 : off, vertical ? off : 0);
        ctx.drawImage(ctx.canvas, vertical ? 0 : -off * 0.5, vertical ? -off * 0.5 : 0);
      }
      ctx.restore();
    }
  } else if (tipo === 'zoom_punch') {
    const p = 1 - ease('snappyOut', u);
    if (p > 0.01) {
      const scale = 1 + p * 0.18;
      ctx.save();
      ctx.translate(W / 2, H / 2);
      ctx.scale(scale, scale);
      ctx.translate(-W / 2, -H / 2);
      ctx.globalAlpha = 0.35 * p;
      ctx.drawImage(ctx.canvas, 0, 0);
      ctx.restore();
    }
  } else if (tipo === 'flash_branco') {
    const alpha = (1 - ease('easeOut', u)) * 0.88;
    ctx.save();
    ctx.fillStyle = `rgba(255, 252, 240, ${alpha})`;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  } else if (tipo === 'fade_dramatico') {
    const alpha = 1 - ease('easeOut', u);
    ctx.save();
    ctx.fillStyle = `rgba(10, 12, 18, ${alpha})`;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  } else if (tipo === 'iris_foco') {
    const r = ease('easeOut', u) * Math.hypot(W, H) * 0.65;
    ctx.save();
    ctx.fillStyle = '#0D0E14';
    ctx.beginPath();
    ctx.rect(0, 0, W, H);
    ctx.arc(W / 2, H * 0.45, r, 0, Math.PI * 2, true);
    ctx.fill('evenodd');
    ctx.restore();
  } else if (tipo === 'wipe_pagina') {
    const edge = ease('easeInOut', u) * H;
    ctx.save();
    ctx.fillStyle = '#F5EFE2';
    ctx.fillRect(0, edge, W, Math.max(0, H - edge));
    ctx.fillStyle = 'rgba(20, 15, 25, 0.25)';
    ctx.fillRect(0, edge - 14, W, 14);
    ctx.restore();
  }
}
