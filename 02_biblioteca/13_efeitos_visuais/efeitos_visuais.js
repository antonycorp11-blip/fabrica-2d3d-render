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

/** Gráficos de cena em coordenadas de tela, sempre contidos na área acima da legenda. */
export function desenharGraficoExplicativo2D(ctx, W, H, grafico, localT = 0) {
  if (!grafico || !['card_regras', 'mapa_bunker', 'medidor_status', 'dossie_pista'].includes(grafico.tipo)) return;
  const s = Math.min(W, H) / 1080;
  const gs = s * (W > H ? 0.68 : 0.78);
  // Portrait subtitles sit at 74%; reserve extra space around their outline.
  const limiteY = W > H ? H * 0.76 : H * 0.66;
  const margem = 26 * s;
  const posicao = (v, tamanho, padrao) => v == null ? tamanho * padrao : (Math.abs(v) <= 1 ? tamanho * v : v * s);
  const itens = Array.isArray(grafico.itens) ? grafico.itens : [];
  const barras = Array.isArray(grafico.barras) ? grafico.barras : [];
  const linhas = Array.isArray(grafico.linhas) ? grafico.linhas : [];
  const alturaIdeal = grafico.tipo === 'card_regras' ? Math.max(220, 122 + itens.length * 76)
    : grafico.tipo === 'medidor_status' ? Math.max(230, 123 + barras.length * 96)
    : grafico.tipo === 'dossie_pista' ? Math.max(275, 205 + linhas.length * 45) : 450;
  const larguraDesejada = grafico.largura == null ? 680 * gs
    : (Math.abs(grafico.largura) <= 1 ? W * grafico.largura : grafico.largura * gs);
  const largura = Math.min(larguraDesejada, W - 2 * margem);
  const altura = Math.min(alturaIdeal * gs, limiteY - 2 * margem);
  // Treat normalized x,y (0..1) as clean card center so 0.19 hugs left and 0.81 hugs right!
  const rawCx = posicao(grafico.x, W, 0.81);
  const rawCy = posicao(grafico.y, H, 0.30);
  const x = Math.max(margem, Math.min(W - margem - largura, rawCx - largura / 2));
  const y = Math.max(margem + (W > H ? 64 * s : 0), Math.min(limiteY - margem - altura, rawCy - altura / 2));
  if (largura <= 0 || altura <= 0) return;
  const w = largura / gs;
  const h = altura / gs;
  const entrada = ease('overshootPop', Math.max(0, Math.min(1, localT / 0.42)));
  if (entrada <= 0.01) return;
  const alphaEntrada = ease('easeOut', Math.max(0, Math.min(1, localT / 0.28)));
  const cor = grafico.cor || '#65DDF2';

  ctx.save();
  ctx.beginPath();
  ctx.rect(margem, margem, W - margem * 2, limiteY - margem * 2);
  ctx.clip();
  ctx.globalAlpha = alphaEntrada;
  ctx.translate(x + largura / 2, y + altura / 2);
  ctx.scale(gs * entrada, gs * entrada);
  ctx.translate(-w / 2, -h / 2);
  ctx.beginPath();
  ctx.roundRect(0, 0, w, h, 26);
  ctx.fillStyle = 'rgba(13,17,26,0.9)';
  ctx.shadowColor = cor;
  ctx.shadowBlur = 22;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.lineWidth = 5;
  ctx.strokeStyle = cor;
  ctx.stroke();
  ctx.beginPath();
  ctx.roundRect(10, 10, w - 20, h - 20, 20);
  ctx.strokeStyle = 'rgba(255,255,255,0.15)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.beginPath();
  ctx.rect(18, 18, w - 36, h - 36);
  ctx.clip();
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#F8FAFC';
  ctx.font = '900 42px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText(String(grafico.titulo || ''), 38, 57, w - 76);
  ctx.fillStyle = cor;
  ctx.fillRect(38, 88, Math.min(185, w - 76), 5);

  // Fit long lists without letting rows enter the subtitle area.
  const conteudoEscala = Math.min(1, Math.max(0.1, (h - 112) / Math.max(1, alturaIdeal - 112)));
  ctx.save();
  ctx.translate(0, 112);
  ctx.scale(1, conteudoEscala);
  ctx.translate(0, -112);

  if (grafico.tipo === 'card_regras') {
    itens.forEach((item, i) => {
      const k = ease('easeOut', Math.max(0, Math.min(1, (localT - 0.2 - i * 0.35) / 0.35)));
      if (k <= 0) return;
      const iy = 114 + i * 76;
      ctx.save();
      ctx.globalAlpha *= k;
      ctx.translate((1 - k) * 38, 0);
      ctx.fillStyle = 'rgba(255,255,255,0.075)';
      ctx.beginPath(); ctx.roundRect(38, iy, w - 76, 64, 12); ctx.fill();
      ctx.fillStyle = item.destaque ? cor : 'rgba(255,255,255,0.5)';
      ctx.fillRect(38, iy, 7, 64);
      ctx.font = '800 30px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
      ctx.fillStyle = '#F8FAFC';
      ctx.fillText(`${item.icone || '•'}  ${item.texto || ''}`, 60, iy + 33, w - 116);
      ctx.restore();
    });
  } else if (grafico.tipo === 'mapa_bunker') {
    const nomes = ['QUINTAL (0)', 'NÍVEL -1 · BUNKER', 'NÍVEL -2 · PROJETO LÁZARO', 'NÍVEL -3 · ???'];
    const rotulos = grafico.rotulos;
    const atual = Math.max(0, Math.min(3, Math.abs(Number(grafico.nivelAtual) || 0)));
    const alerta = Math.max(0, Math.min(3, Math.abs(Number(grafico.alertaNivel) || 0)));
    const topo = 115;
    const passo = Math.min(83, (h - topo - 24) / 4);
    ctx.strokeStyle = 'rgba(125,211,252,0.55)';
    ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(88, topo + 30); ctx.lineTo(88, topo + 3 * passo + 30); ctx.stroke();
    nomes.forEach((nome, i) => {
      const iy = topo + i * passo;
      const rotulo = Array.isArray(rotulos) ? rotulos[i] : (rotulos && (rotulos[i] || rotulos[-i]));
      const perigo = i === alerta;
      ctx.fillStyle = perigo ? (Math.sin(localT * 9) > 0 ? 'rgba(239,68,68,0.34)' : 'rgba(34,197,94,0.22)') : 'rgba(255,255,255,0.07)';
      ctx.beginPath(); ctx.roundRect(125, iy, w - 166, passo - 9, 9); ctx.fill();
      ctx.strokeStyle = perigo ? '#EF4444' : 'rgba(255,255,255,0.35)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#F8FAFC';
      ctx.font = '800 27px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
      ctx.fillText(String(rotulo || nome), 145, iy + (passo - 9) / 2, w - 202);
      ctx.beginPath(); ctx.arc(88, iy + (passo - 9) / 2, i === atual ? 13 + Math.sin(localT * 7) * 3 : 6, 0, Math.PI * 2);
      ctx.fillStyle = i === atual ? '#65DDF2' : '#64748B'; ctx.fill();
    });
    const scan = topo + ((localT * 82) % (passo * 4));
    ctx.fillStyle = 'rgba(101,221,242,0.38)';
    ctx.fillRect(125, scan, w - 166, 3);
  } else if (grafico.tipo === 'medidor_status') {
    barras.forEach((barra, i) => {
      const iy = 117 + i * 96;
      const k = ease('easeOut', Math.max(0, Math.min(1, (localT - 0.15) / 1.8)));
      const de = Number(barra.de) || 0;
      const para = Number(barra.para) || 0;
      const valor = de + (para - de) * k;
      const bw = w - 205;
      const bc = barra.cor || cor;
      ctx.fillStyle = '#E2E8F0';
      ctx.font = '800 27px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
      ctx.fillText(String(barra.label || ''), 40, iy + 8, bw);
      ctx.fillStyle = 'rgba(255,255,255,0.13)';
      ctx.beginPath(); ctx.roundRect(40, iy + 36, bw, 25, 12); ctx.fill();
      const fill = Math.max(0, Math.min(1, valor / 100)) * bw;
      if (fill > 0) {
        ctx.fillStyle = bc;
        ctx.beginPath(); ctx.roundRect(40, iy + 36, fill, 25, Math.min(12, fill / 2)); ctx.fill();
      }
      ctx.fillStyle = bc;
      ctx.font = '900 43px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(`${Math.round(valor)}${barra.sufixo ?? '%'}`, w - 40, iy + 38, 135);
      ctx.textAlign = 'left';
    });
  } else if (grafico.tipo === 'dossie_pista') {
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.beginPath(); ctx.roundRect(38, 112, w - 76, h - 142, 12); ctx.fill();
    ctx.fillStyle = '#94A3B8';
    ctx.font = '800 25px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.fillText(String(grafico.subtitulo || ''), 57, 137, w - 114);
    linhas.forEach((linha, i) => {
      ctx.fillStyle = '#F8FAFC';
      ctx.font = '700 25px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
      ctx.fillText(String(linha), 57, 183 + i * 45, w - 114);
    });
    if (grafico.selo && localT >= 0.4) {
      const batida = ease('overshootPop', Math.min(1, (localT - 0.4) / 0.34));
      ctx.save();
      ctx.translate(w - 155, h - 95);
      ctx.rotate(-0.16);
      ctx.scale(batida, batida);
      ctx.strokeStyle = grafico.corSelo || '#EF4444';
      ctx.fillStyle = 'rgba(239,68,68,0.12)';
      ctx.lineWidth = 6;
      ctx.beginPath(); ctx.roundRect(-112, -34, 224, 68, 8); ctx.fill(); ctx.stroke();
      ctx.font = '900 27px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = grafico.corSelo || '#EF4444';
      ctx.fillText(String(grafico.selo), 0, 0, 204);
      ctx.restore();
    }
  }
  ctx.restore();
  ctx.restore();
}
