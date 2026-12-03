/**
 * 02_biblioteca/10_texturas/texturas.js
 * Gerador procedural de texturas estilizadas (CanvasTexture Three.js).
 * Segue o acabamento fosco/tátil observado nos vídeos de referência:
 * superfícies limpas com variação tonal sutil, juntas definidas e zero ruído sujo.
 */

import * as THREE from '../../node_modules/three/build/three.module.js';

const textureCache = new Map();

function makeCanvas(w = 512, h = 512) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function finalizeTexture(canvas, repeatX = 1, repeatY = 1) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export const TEXTURAS_CATALOGO = [
  { id: 'madeira_tabuas', nome: 'Tábuas de Madeira (Convés / Piso)', uso: 'Navios, mesas, pisos rústicos e tribunais' },
  { id: 'piso_azulejo', nome: 'Piso Azulejo / Escritório', uso: 'Escritórios, corredores, laboratórios e hospitais' },
  { id: 'areia_praia', nome: 'Areia Estilizada', uso: 'Ilhas, desertos, praias e terrenos áridos' },
  { id: 'agua_ondulada', nome: 'Água Estilizada com Espuma', uso: 'Oceano, rios, lagos e maré' },
  { id: 'gramado_listrado', nome: 'Gramado Esportivo Listrado', uso: 'Estádios de futebol, campos rurais e parques' },
  { id: 'persiana_escritorio', nome: 'Persiana Horizontal + Cidade', uso: 'Janelas de escritório urbano (DNA Ref 01)' },
  { id: 'parede_estilizada', nome: 'Parede Fosca com Sutil Granulação', uso: 'Paredes internas de dioramas 3D' },
  { id: 'papelao_caixa', nome: 'Papelão Kraft', uso: 'Caixas de mudança, entregas e depósitos' },
  { id: 'tijolo_estilizado', nome: 'Tijolos Estilizados', uso: 'Prédios históricos, ruas, muros' },
  { id: 'asfalto_urbano', nome: 'Asfalto com Faixas', uso: 'Ruas noturnas, cidades e avenidas' },
  { id: 'terra_agricola', nome: 'Solo Agrícola / Sulcos', uso: 'Fazendas, plantações e terrenos históricos' },
];

export function criarTextura(tipo, opts = {}) {
  const key = `${tipo}_${JSON.stringify(opts)}`;
  if (textureCache.has(key)) return textureCache.get(key);

  const repeatX = opts.repeatX ?? 1;
  const repeatY = opts.repeatY ?? 1;
  let canvas;

  if (tipo === 'madeira_tabuas') {
    canvas = makeCanvas(512, 512);
    const ctx = canvas.getContext('2d');
    const base = opts.cor || '#C47F3A';
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, 512, 512);
    const planks = 8;
    const pw = 512 / planks;
    for (let i = 0; i < planks; i++) {
      const shade = ((i * 37) % 24) - 12;
      ctx.fillStyle = `rgba(${shade > 0 ? 255 : 40}, ${shade > 0 ? 220 : 20}, 0, ${Math.abs(shade) / 140})`;
      ctx.fillRect(i * pw, 0, pw, 512);
      // subtle wood grain lines
      ctx.strokeStyle = 'rgba(65, 32, 8, 0.14)';
      ctx.lineWidth = 2;
      for (let g = 0; g < 6; g++) {
        ctx.beginPath();
        const gx = i * pw + 8 + g * (pw - 16) / 5;
        ctx.moveTo(gx, 0);
        ctx.bezierCurveTo(gx + 4, 170, gx - 4, 340, gx, 512);
        ctx.stroke();
      }
      // plank seam
      ctx.strokeStyle = 'rgba(38, 22, 12, 0.55)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(i * pw, 0);
      ctx.lineTo(i * pw, 512);
      ctx.stroke();
      // horizontal joint
      const hy = ((i * 193) % 420) + 40;
      ctx.beginPath();
      ctx.moveTo(i * pw, hy);
      ctx.lineTo((i + 1) * pw, hy);
      ctx.stroke();
    }
  } else if (tipo === 'piso_azulejo') {
    canvas = makeCanvas(512, 512);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = opts.cor || '#938C82';
    ctx.fillRect(0, 0, 512, 512);
    const grid = 4;
    const cell = 512 / grid;
    for (let y = 0; y < grid; y++) {
      for (let x = 0; x < grid; x++) {
        const delta = ((x + y) % 2 === 0) ? 10 : -8;
        ctx.fillStyle = delta > 0 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)';
        ctx.fillRect(x * cell + 2, y * cell + 2, cell - 4, cell - 4);
      }
    }
    ctx.strokeStyle = 'rgba(30, 26, 30, 0.25)';
    ctx.lineWidth = 3;
    for (let i = 0; i <= grid; i++) {
      ctx.beginPath(); ctx.moveTo(i * cell, 0); ctx.lineTo(i * cell, 512); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i * cell); ctx.lineTo(512, i * cell); ctx.stroke();
    }
  } else if (tipo === 'areia_praia') {
    canvas = makeCanvas(512, 512);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = opts.cor || '#EAD49B';
    ctx.fillRect(0, 0, 512, 512);
    // Soft dunes shading
    const grad = ctx.createLinearGradient(0, 0, 512, 512);
    grad.addColorStop(0, 'rgba(255,250,230,0.18)');
    grad.addColorStop(0.5, 'rgba(190,150,80,0.08)');
    grad.addColorStop(1, 'rgba(255,250,230,0.18)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);
    // Crisp stylized sand speckles
    for (let i = 0; i < 600; i++) {
      const rx = (Math.sin(i * 12.9898) * 43758.5453) % 1;
      const ry = (Math.sin(i * 78.233) * 43758.5453) % 1;
      const x = Math.abs(rx) * 512;
      const y = Math.abs(ry) * 512;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(165, 130, 75, 0.22)' : 'rgba(255, 252, 235, 0.28)';
      ctx.beginPath();
      ctx.arc(x, y, 1.5 + (i % 3) * 0.6, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (tipo === 'agua_ondulada') {
    canvas = makeCanvas(512, 512);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = opts.cor || '#30B8D6';
    ctx.fillRect(0, 0, 512, 512);
    for (let row = 0; row < 16; row++) {
      const y = row * 32 + 12;
      ctx.strokeStyle = row % 2 === 0 ? 'rgba(255,255,255,0.32)' : 'rgba(14,84,120,0.22)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      for (let x = 0; x <= 512; x += 16) {
        const wy = y + Math.sin((x / 512) * Math.PI * 4 + row) * 6;
        if (x === 0) ctx.moveTo(x, wy); else ctx.lineTo(x, wy);
      }
      ctx.stroke();
    }
  } else if (tipo === 'gramado_listrado') {
    canvas = makeCanvas(512, 512);
    const ctx = canvas.getContext('2d');
    const stripes = 8;
    const sh = 512 / stripes;
    for (let i = 0; i < stripes; i++) {
      ctx.fillStyle = i % 2 === 0 ? (opts.corA || '#35944E') : (opts.corB || '#2E8244');
      ctx.fillRect(0, i * sh, 512, sh);
    }
    // subtle grass blades texture
    for (let i = 0; i < 500; i++) {
      const x = Math.abs((Math.sin(i * 19.1) * 43758.5) % 1) * 512;
      const y = Math.abs((Math.sin(i * 91.7) * 43758.5) % 1) * 512;
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      ctx.fillRect(x, y, 2, 6);
    }
  } else if (tipo === 'persiana_escritorio') {
    canvas = makeCanvas(512, 512);
    const ctx = canvas.getContext('2d');
    // Night/day city skyline behind blinds
    const sky = ctx.createLinearGradient(0, 0, 0, 512);
    sky.addColorStop(0, opts.noite ? '#1C2A44' : '#7DB3D4');
    sky.addColorStop(1, opts.noite ? '#3A4E70' : '#DCECF7');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 512, 512);
    // Distant buildings
    ctx.fillStyle = opts.noite ? '#25334F' : '#6D8AA4';
    const bld = [
      [20, 220, 90, 292], [125, 160, 85, 352], [230, 120, 75, 392],
      [325, 190, 80, 322], [415, 240, 85, 272]
    ];
    for (const [bx, by, bw, bh] of bld) {
      ctx.fillRect(bx, by, bw, bh);
      // lit windows
      ctx.fillStyle = opts.noite ? 'rgba(255,240,180,0.65)' : 'rgba(255,255,255,0.35)';
      for (let wy = by + 16; wy < 490; wy += 24) {
        for (let wx = bx + 12; wx < bx + bw - 14; wx += 18) {
          if ((wx + wy) % 3 !== 0) ctx.fillRect(wx, wy, 8, 12);
        }
      }
      ctx.fillStyle = opts.noite ? '#25334F' : '#6D8AA4';
    }
    // Horizontal venetian blinds slats (signature Ref 01 look)
    const slats = 22;
    const sh = 512 / slats;
    for (let i = 0; i < slats; i++) {
      if (i > 16 && !opts.fechada) continue; // bottom gap showing city
      ctx.fillStyle = '#CFC8BA';
      ctx.fillRect(0, i * sh + 2, 512, sh * 0.62);
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.fillRect(0, i * sh + 2, 512, 3);
      ctx.fillStyle = 'rgba(20,16,24,0.45)';
      ctx.fillRect(0, i * sh + sh * 0.62, 512, 3);
    }
    // Vertical blind cords
    ctx.fillStyle = '#4A4640';
    ctx.fillRect(110, 0, 5, 420);
    ctx.fillRect(400, 0, 5, 420);
  } else if (tipo === 'papelao_caixa') {
    canvas = makeCanvas(512, 512);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = opts.cor || '#B68A57';
    ctx.fillRect(0, 0, 512, 512);
    // Tape stripe
    ctx.fillStyle = '#D6BA8A';
    ctx.fillRect(0, 0, 512, 56);
    ctx.strokeStyle = '#1E1724';
    ctx.lineWidth = 6;
    ctx.strokeRect(4, 4, 504, 504);
    // Shipping icons + custom label
    ctx.fillStyle = '#241B14';
    ctx.font = 'bold 46px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(opts.texto || 'ARQUIVO', 256, 330);
    // Arrows up
    ctx.font = 'bold 54px sans-serif';
    ctx.fillText('↑ ↑', 110, 210);
  } else if (tipo === 'tijolo_estilizado') {
    canvas = makeCanvas(512, 512);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = opts.rejunte || '#B5A899';
    ctx.fillRect(0, 0, 512, 512);
    const rows = 8, cols = 4;
    const bh = 512 / rows, bw = 512 / cols;
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * (bw / 2);
      for (let c = -1; c <= cols; c++) {
        const shade = ((r * 7 + c * 13) % 3) * 10;
        ctx.fillStyle = opts.cor || `rgb(${164 + shade}, ${92 + shade / 2}, ${72 + shade / 2})`;
        ctx.fillRect(c * bw + off + 4, r * bh + 4, bw - 8, bh - 8);
      }
    }
  } else if (tipo === 'asfalto_urbano') {
    canvas = makeCanvas(512, 512);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#363A45';
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 400; i++) {
      const x = Math.abs((Math.sin(i * 41.3) * 43758.5) % 1) * 512;
      const y = Math.abs((Math.sin(i * 17.9) * 43758.5) % 1) * 512;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.12)';
      ctx.fillRect(x, y, 3, 3);
    }
    ctx.fillStyle = '#E8C547';
    ctx.fillRect(246, 30, 20, 160);
    ctx.fillRect(246, 280, 20, 160);
  } else if (tipo === 'terra_agricola') {
    canvas = makeCanvas(512, 512);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = opts.cor || '#7D5A3B';
    ctx.fillRect(0, 0, 512, 512);
    for (let r = 0; r < 12; r++) {
      ctx.fillStyle = r % 2 === 0 ? 'rgba(42,26,12,0.28)' : 'rgba(180,140,95,0.16)';
      ctx.fillRect(0, r * (512 / 12), 512, 512 / 24);
    }
  } else {
    // parede_estilizada default
    canvas = makeCanvas(512, 512);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = opts.cor || '#A8967E';
    ctx.fillRect(0, 0, 512, 512);
    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, 'rgba(255,255,255,0.07)');
    grad.addColorStop(1, 'rgba(0,0,0,0.10)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);
  }

  const tex = finalizeTexture(canvas, repeatX, repeatY);
  textureCache.set(key, tex);
  return tex;
}

/**
 * Cria textura de documento/placa diegética com texto nítido em 3D.
 */
export function criarTexturaPlaca({
  largura = 512,
  altura = 256,
  fundo = '#F5EFE0',
  borda = '#1E1724',
  corTexto = '#1E1724',
  titulo = 'PLACA',
  subtitulo = '',
  alinhamento = 'center',
} = {}) {
  const canvas = makeCanvas(largura, altura);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = fundo;
  ctx.fillRect(0, 0, largura, altura);
  ctx.strokeStyle = borda;
  ctx.lineWidth = Math.max(8, Math.round(altura * 0.04));
  ctx.strokeRect(ctx.lineWidth / 2, ctx.lineWidth / 2, largura - ctx.lineWidth, altura - ctx.lineWidth);

  ctx.fillStyle = corTexto;
  ctx.textAlign = alinhamento;
  ctx.textBaseline = 'middle';
  const tx = alinhamento === 'center' ? largura / 2 : 36;
  const fontSize = subtitulo ? Math.round(altura * 0.28) : Math.round(altura * 0.34);
  ctx.font = `900 ${fontSize}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
  ctx.fillText(titulo, tx, subtitulo ? altura * 0.38 : altura * 0.52, largura - 48);

  if (subtitulo) {
    ctx.font = `700 ${Math.round(altura * 0.16)}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
    ctx.fillText(subtitulo, tx, altura * 0.72, largura - 48);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Cria textura de Sky Dome com gradiente vertical suave (pôr do sol, dia, noite, tempestade).
 */
export function criarTexturaCeu(corTopo, corMeio, corBase) {
  const canvas = makeCanvas(64, 512);
  const ctx = canvas.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, corTopo);
  grad.addColorStop(0.55, corMeio || corBase);
  grad.addColorStop(1, corBase);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 512);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
