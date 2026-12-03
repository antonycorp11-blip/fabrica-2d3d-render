/**
 * 02_biblioteca/13_efeitos_visuais/efeitos_visuais.js
 * Biblioteca de VFX 3D + 2D inspirados diretamente nas referências:
 *   - Poeira flutuante (motes de luz Ref 01)
 *   - Chuva diagonal + relâmpago exato de 2 frames + 1 frame de afterglow (Ref 02 F0176–F0178)
 *   - Espuma/bolhas (Ref 02 F0003–F0019)
 *   - Chuva local sob nuvem pessoal + anéis de respingo (Ref 01 frame_1980)
 *   - Confete de celebração, linhas de velocidade anime, badges informativos 2D e vinheta
 */

import * as THREE from '../../node_modules/three/build/three.module.js';
import { ease } from '../05_movimentos/movimentos.js';

export const VFX_CATALOGO = [
  { id: 'poeira_flutuante', nome: 'Poeira Flutuante / Luz Ambiente (Ref 01)', camada: '3D' },
  { id: 'chuva_tempestade', nome: 'Chuva Diagonal + Relâmpago 2-Frames (Ref 02)', camada: '2D+3D' },
  { id: 'nuvem_chuva_local', nome: 'Chuva Pessoal + Respingos Concêntricos (Ref 01 C17)', camada: '2D' },
  { id: 'espuma_bolhas', nome: 'Espuma e Bolhas Dinâmicas (Ref 02 C01)', camada: '2D' },
  { id: 'confete_festa', nome: 'Chuva de Confetes Coloridos', camada: '2D' },
  { id: 'linhas_velocidade', nome: 'Linhas de Velocidade / Impacto Anime', camada: '2D' },
  { id: 'badge_2d', nome: 'Badge Informativo 2D (ex: ☀️ 10 dias / ⚽ 149)', camada: '2D HUD' },
  { id: 'vinheta_cinematografica', nome: 'Vinheta Cinematográfica Sutil', camada: '2D HUD' },
];

export function criarPoeira3D(scene, qtd = 65, cor = '#FFF8DC') {
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(qtd * 3);
  for (let i = 0; i < qtd; i++) {
    pos[i * 3] = (Math.sin(i * 12.7) * 5.5);
    pos[i * 3 + 1] = 0.5 + Math.abs(Math.cos(i * 7.3)) * 5.2;
    pos[i * 3 + 2] = -3 + Math.sin(i * 19.1) * 4.5;
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({
    color: cor,
    size: 0.085,
    transparent: true,
    opacity: 0.52,
    depthWrite: false,
  });
  const pts = new THREE.Points(geo, mat);
  scene.add(pts);
  return {
    mesh: pts,
    update(t) {
      const arr = geo.attributes.position.array;
      for (let i = 0; i < qtd; i++) {
        arr[i * 3 + 1] += Math.sin(t * 1.1 + i) * 0.0025;
        arr[i * 3] += Math.cos(t * 0.7 + i * 1.3) * 0.0018;
      }
      geo.attributes.position.needsUpdate = true;
    },
  };
}

/**
 * Desenha efeitos 2D sobrepostos ao canvas final (1080x1920).
 */
export function desenharVFX2D(ctx, W, H, vfxList = [], t = 0) {
  for (const fx of vfxList) {
    const tipo = typeof fx === 'string' ? fx : fx.tipo;

    if (tipo === 'chuva_tempestade') {
      ctx.save();
      ctx.strokeStyle = 'rgba(200, 226, 255, 0.45)';
      ctx.lineWidth = 2.4;
      for (let i = 0; i < 95; i++) {
        const rx = ((i * 137.5 + t * 240) % (W + 200)) - 100;
        const ry = ((i * 97.3 + t * 1850) % (H + 200)) - 100;
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 22, ry + 76);
        ctx.stroke();
      }
      // Exact Ref 02 F0176-F0178 2-frame lightning flash + 1-frame afterglow!
      const cyc = (t % 2.6);
      if (cyc > 1.2 && cyc < 1.31) {
        const peak = cyc < 1.27;
        ctx.fillStyle = peak ? 'rgba(220, 238, 255, 0.32)' : 'rgba(200, 224, 255, 0.14)';
        ctx.fillRect(0, 0, W, H);
        if (peak) {
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 7;
          ctx.shadowColor = '#7DD3FC';
          ctx.shadowBlur = 24;
          ctx.beginPath();
          ctx.moveTo(W * 0.24, 0);
          ctx.lineTo(W * 0.28, H * 0.14);
          ctx.lineTo(W * 0.21, H * 0.26);
          ctx.lineTo(W * 0.26, H * 0.42);
          ctx.stroke();
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(W * 0.28, H * 0.14);
          ctx.lineTo(W * 0.36, H * 0.25);
          ctx.stroke();
        }
      }
      ctx.restore();
    } else if (tipo === 'nuvem_chuva_local') {
      const cx = W * (fx.x ?? 0.5);
      const topY = H * (fx.topY ?? 0.19);
      const botY = H * (fx.botY ?? 0.62);
      ctx.save();
      ctx.strokeStyle = 'rgba(210, 232, 245, 0.65)';
      ctx.lineWidth = 3.2;
      for (let i = 0; i < 24; i++) {
        const dx = cx + ((i % 7) - 3) * 42 + Math.sin(i * 4.1) * 12;
        const prog = ((t * 2.1 + i * 0.17) % 1);
        const y = topY + prog * (botY - topY);
        ctx.beginPath();
        ctx.moveTo(dx, y);
        ctx.lineTo(dx, y + 48);
        ctx.stroke();
      }
      // Expanding splash rings on desk (Ref 01 frame_1980!)
      for (let k = 0; k < 5; k++) {
        const p = (t * 2.4 + k * 0.21) % 1;
        const rx = cx + (k - 2) * 58;
        ctx.strokeStyle = `rgba(230, 245, 255, ${(1 - p) * 0.72})`;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.ellipse(rx, botY + (k % 2) * 14, 14 + p * 54, 5 + p * 16, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    } else if (tipo === 'espuma_bolhas') {
      const cx = W * (fx.x ?? 0.52);
      const cy = H * (fx.y ?? 0.67);
      ctx.save();
      for (let i = 0; i < 16; i++) {
        const p = (t * 1.9 + i * 0.13) % 1;
        const ang = (i / 16) * Math.PI * 2 + Math.sin(i) * 0.4;
        const dist = p * 190;
        const bx = cx + Math.cos(ang) * dist;
        const by = cy + Math.sin(ang) * dist * 0.55 - p * 40;
        const r = (1 - p * 0.65) * (14 + (i % 4) * 7);
        ctx.fillStyle = `rgba(255, 255, 255, ${(1 - p) * 0.85})`;
        ctx.beginPath(); ctx.arc(bx, by, r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    } else if (tipo === 'confete_festa') {
      const colors = ['#EF4444', '#F59E0B', '#10B981', '#3B82F6', '#EC4899', '#FACC15'];
      ctx.save();
      for (let i = 0; i < 45; i++) {
        const x = ((i * 89.3 + Math.sin(t * 2.5 + i) * 45) % W + W) % W;
        const y = ((i * 63.7 + t * (280 + (i % 5) * 60)) % (H + 100)) - 50;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(t * (3 + (i % 4)) + i);
        ctx.fillStyle = colors[i % colors.length];
        ctx.fillRect(-10, -5, 20, 10);
        ctx.restore();
      }
      ctx.restore();
    } else if (tipo === 'linhas_velocidade') {
      ctx.save();
      ctx.translate(W / 2, H / 2);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
      ctx.lineWidth = 4;
      for (let i = 0; i < 36; i++) {
        const a = (i / 36) * Math.PI * 2 + Math.sin(t * 18 + i) * 0.02;
        const r1 = Math.min(W, H) * 0.34 + ((i * 37 + Math.floor(t * 30) * 19) % 140);
        const r2 = Math.max(W, H);
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * r1, Math.sin(a) * r1);
        ctx.lineTo(Math.cos(a) * r2, Math.sin(a) * r2);
        ctx.stroke();
      }
      ctx.restore();
    } else if (tipo === 'vinheta_cinematografica') {
      const g = ctx.createRadialGradient(W / 2, H * 0.48, Math.min(W, H) * 0.32, W / 2, H * 0.5, Math.max(W, H) * 0.65);
      g.addColorStop(0, 'rgba(0,0,0,0)');
      g.addColorStop(1, `rgba(12, 10, 18, ${fx.opacidade ?? 0.34})`);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    }
  }
}

/**
 * Desenha Badge Informativo 2D estilo Ref 02 (pílula creme com borda preta grossa, ícone + número/texto)
 * com entrada elástica (overshootPop). Escala proporcional para 9:16 e 16:9!
 */
export function desenharBadge2D(ctx, W, H, badge, localT = 0) {
  if (!badge || !badge.texto) return;
  const k = Math.min(1, localT / 0.32);
  const scale = ease('overshootPop', k);
  if (scale <= 0.01) return;

  const resScale = Math.min(W, H) / 1080;
  const x = W * (badge.x ?? 0.5);
  const y = H * (badge.y ?? 0.14);
  const texto = `${badge.icone ? badge.icone + ' ' : ''}${badge.texto}`;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * resScale, scale * resScale);

  ctx.font = `900 ${badge.tamanho || 54}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
  const tw = ctx.measureText(texto).width;
  const padX = 46;
  const bw = tw + padX * 2;
  const bh = (badge.tamanho || 54) * 1.95;

  // Drop shadow
  ctx.fillStyle = 'rgba(20, 15, 28, 0.32)';
  ctx.beginPath();
  ctx.roundRect(-bw / 2 + 6, -bh / 2 + 10, bw, bh, bh / 2);
  ctx.fill();

  // Pill background
  ctx.fillStyle = badge.fundo || '#FFF9ED';
  ctx.strokeStyle = '#1F1829';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.roundRect(-bw / 2, -bh / 2, bw, bh, bh / 2);
  ctx.fill();
  ctx.stroke();

  // Text
  ctx.fillStyle = badge.corTexto || '#1F1829';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(texto, 0, 3);

  ctx.restore();
}
