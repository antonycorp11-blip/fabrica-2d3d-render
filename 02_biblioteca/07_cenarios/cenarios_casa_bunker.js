/**
 * 02_biblioteca/07_cenarios/cenarios_casa_bunker.js
 * 5 Dioramas 3D Arquitetônicos Ricos (25–35 elementos cada, paredes em L, teto/vigas,
 * contraste cinematográfico luz quente vs luar frio, ZERO placas gigantes batendo na legenda).
 *
 * Cenários incluídos:
 *   1. quarto_tony_noite      — Quarto em L 3D, cama, abajur quente, relógio 03:17, janela com lua e árvores lá fora
 *   2. sala_tv_tony           — Sala em L 3D, TV gigante com Plantão Zumbi gráfico, sofá, estante de livros, pizza
 *   3. cozinha_preparo_tony   — Cozinha 3D, geladeira com ímãs, armários, balcão com pirâmide de papel higiênico e café
 *   4. quintal_bunker_noite   — Quintal ao luar, casa com varanda quente, cerca de madeira, árvores e alçapão blindado 3D
 *   5. bunker_tony_interior   — Bunker aconchegante 3D, paredes de concreto, tubulações no teto, escada, prateleiras e poltrona
 */

import * as THREE from '../../node_modules/three/build/three.module.js';
import { criarTextura } from '../10_texturas/texturas.js';
import { adicionarContorno3D } from '../12_sombras/sombras.js';

export const CENARIOS_CASA_BUNKER_META = [
  { id: 'quarto_tony_noite', nome: 'Quarto do Tony à Noite (3D Arquitetônico)', ambiente: 'noite_urbana_misterio', uso: 'Abertura noturna, zumbi na janela, despertador 03:17' },
  { id: 'sala_tv_tony', nome: 'Sala de TV do Tony (Plantão Zumbi 3D)', ambiente: 'noite_urbana_misterio', uso: 'Noticiário caótico, sofá, contraste luz azul da TV vs abajur' },
  { id: 'cozinha_preparo_tony', nome: 'Cozinha / Preparo de Sobrevivência 3D', ambiente: 'escritorio_quente', uso: 'Humor ácido, pirâmide de papel higiênico, cafeteira e mochila' },
  { id: 'quintal_bunker_noite', nome: 'Quintal ao Luar com Alçapão do Bunker 3D', ambiente: 'noite_urbana_misterio', uso: 'Fuga pelo quintal, cerca, entrada subterrânea, plano aéreo' },
  { id: 'bunker_tony_interior', nome: 'Interior do Bunker do Tony (3D Detalhado)', ambiente: 'escritorio_quente', uso: 'Abrigo completo com tubulações, escada, estoque e reviravolta' },
];

function mLamb(cor) {
  return new THREE.MeshLambertMaterial({ color: cor });
}

function addProp(root, geo, mat, pos = [0, 0, 0], opts = {}) {
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(...pos);
  if (opts.rot) mesh.rotation.set(...opts.rot);
  if (opts.scale) mesh.scale.set(...opts.scale);
  mesh.castShadow = opts.cast !== false;
  mesh.receiveShadow = opts.recv !== false;
  if (opts.outline) adicionarContorno3D(mesh, opts.outlineScale || 1.03);
  if (opts.fg) mesh.userData.isForeground = true;
  root.add(mesh);
  return mesh;
}

function criarTexturaRelogioDigital(hora = '03:17') {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#0F131A';
  ctx.fillRect(0, 0, 256, 128);
  ctx.strokeStyle = '#334155'; ctx.lineWidth = 8; ctx.strokeRect(4, 4, 248, 120);
  ctx.fillStyle = '#FF3B30';
  ctx.shadowColor = '#FF3B30'; ctx.shadowBlur = 16;
  ctx.font = '900 72px monospace';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(hora, 128, 68);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function criarTexturaPlantaoTV(headline = 'URGENTE') {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 320;
  const ctx = c.getContext('2d');
  // Studio blue newsroom backdrop
  const g = ctx.createLinearGradient(0, 0, 512, 320);
  g.addColorStop(0, '#0F2A5F'); g.addColorStop(1, '#1E40AF');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 512, 320);
  // World map warning dots on right
  ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
  ctx.beginPath(); ctx.ellipse(360, 130, 115, 72, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#EF4444';
  for (const [rx, ry] of [[310, 110], [365, 135], [410, 100], [345, 155], [395, 150]]) {
    ctx.beginPath(); ctx.arc(rx, ry, 10, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#FCA5A5'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(rx, ry, 18, 0, Math.PI * 2); ctx.stroke();
  }
  // Stylized cartoon news anchor in panic on left!
  ctx.fillStyle = '#1E293B';
  ctx.beginPath(); ctx.roundRect(75, 165, 110, 110, 26); ctx.fill();
  ctx.fillStyle = '#EF4444';
  ctx.beginPath(); ctx.moveTo(122, 175); ctx.lineTo(138, 175); ctx.lineTo(135, 225); ctx.lineTo(125, 225); ctx.fill();
  ctx.fillStyle = '#F5CBA7'; ctx.strokeStyle = '#1F1829'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(130, 118, 46, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  // Shocked anchor eyes & mouth
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath(); ctx.arc(114, 112, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(146, 112, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#111827';
  ctx.beginPath(); ctx.arc(114, 112, 4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(146, 112, 4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#4A1826';
  ctx.beginPath(); ctx.ellipse(130, 138, 14, 11, 0, 0, Math.PI * 2); ctx.fill();
  // Red Breaking News banner at bottom of TV screen
  ctx.fillStyle = '#DC2626'; ctx.fillRect(0, 250, 512, 70);
  ctx.fillStyle = '#FACC15'; ctx.fillRect(16, 20, 135, 36);
  ctx.fillStyle = '#111827'; ctx.font = '900 24px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('AO VIVO', 83, 46);
  ctx.fillStyle = '#FFFFFF'; ctx.font = '900 34px sans-serif';
  ctx.fillText(headline, 256, 296);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function criarTexturaQuadroAbstrato() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 192;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#F4EFE6'; ctx.fillRect(0, 0, 256, 192);
  ctx.fillStyle = '#E07A5F'; ctx.beginPath(); ctx.arc(90, 95, 52, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3D5A80'; ctx.fillRect(130, 42, 84, 110);
  ctx.fillStyle = '#F2CC8F'; ctx.beginPath(); ctx.moveTo(40, 165); ctx.lineTo(130, 50); ctx.lineTo(210, 165); ctx.fill();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function criarTexturaRadioOsciloscopio() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#0B1A16'; ctx.fillRect(0, 0, 256, 128);
  ctx.strokeStyle = 'rgba(34, 197, 94, 0.25)'; ctx.lineWidth = 2;
  for (let x = 0; x < 256; x += 32) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 128); ctx.stroke(); }
  ctx.strokeStyle = '#4ADE80'; ctx.lineWidth = 5;
  ctx.beginPath();
  for (let x = 0; x <= 256; x += 8) {
    const y = 64 + Math.sin(x * 0.14) * 32 * Math.sin(x * 0.03);
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function criarTexturaFaixaAlerta() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 64;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#FACC15'; ctx.fillRect(0, 0, 256, 64);
  ctx.fillStyle = '#18181B';
  for (let x = -64; x < 320; x += 44) {
    ctx.beginPath();
    ctx.moveTo(x, 64); ctx.lineTo(x + 22, 64); ctx.lineTo(x + 48, 0); ctx.lineTo(x + 26, 0);
    ctx.closePath(); ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping; tex.repeat.set(3, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function addPilhaPapelHigienico(root, x, y, z, fg = false) {
  const white = mLamb('#F8FAFC');
  const core = mLamb('#94A3B8');
  const rolls = [
    [0, 0, 0], [0.42, 0, 0], [-0.42, 0, 0],
    [0.21, 0.36, 0], [-0.21, 0.36, 0],
    [0, 0.72, 0],
  ];
  for (const [dx, dy, dz] of rolls) {
    addProp(root, new THREE.CylinderGeometry(0.18, 0.18, 0.34, 12), white, [x + dx, y + dy + 0.17, z + dz], { outline: true, fg });
    addProp(root, new THREE.CylinderGeometry(0.055, 0.055, 0.35, 8), core, [x + dx, y + dy + 0.17, z + dz], { cast: false, fg });
  }
}

export function construirCenarioCasaBunker(scene, root, cenarioId, opts = {}) {
  // =========================================================================
  // 1. QUARTO DO TONY À NOITE (L-corner 3D + cama + abajur quente + janela luar + 03:17)
  // =========================================================================
  if (cenarioId === 'quarto_tony_noite') {
    // Rich warm-vs-cool cinema lighting (moonlight blue from window + warm orange lamp!)
    const lampLight = new THREE.PointLight('#FFB357', 3.4, 13);
    lampLight.position.set(1.9, 2.2, -1.6);
    root.add(lampLight);
    const moonLight = new THREE.PointLight('#7DD3FC', 2.4, 15);
    moonLight.position.set(0.2, 3.6, -3.5);
    root.add(moonLight);

    // Hardwood floor + cozy rug
    const floor = addProp(root, new THREE.PlaneGeometry(16, 16),
      new THREE.MeshLambertMaterial({ map: criarTextura('madeira_tabuas', { cor: '#8C5B38', repeatX: 5, repeatY: 5 }) }),
      [0, 0, 0], { rot: [-Math.PI / 2, 0, 0], cast: false });
    addProp(root, new THREE.BoxGeometry(5.6, 0.04, 4.2), mLamb('#3B6978'), [-0.4, 0.02, 0.5], { cast: false });

    // L-shaped architectural walls (back wall has a REAL CUTOUT WINDOW!)
    // When opts.janelaCamadaReal is true, interior wall/window frame/crossbars/bed render in foreground plate
    // so any actor marked behindWindow: true stands PHYSICALLY OUTSIDE behind the glass & crossbars!
    const roomFg = Boolean(opts.janelaCamadaReal);
    const wallMat = new THREE.MeshLambertMaterial({ map: criarTextura('parede_estilizada', { cor: '#53687E' }) });
    // Back wall built around window opening (window from x=-1.7..1.7, y=1.9..4.6)
    addProp(root, new THREE.BoxGeometry(16, 1.9, 0.25), wallMat, [0, 0.95, -4.5], { cast: false, fg: roomFg });
    addProp(root, new THREE.BoxGeometry(16, 3.2, 0.25), wallMat, [0, 6.2, -4.5], { cast: false, fg: roomFg });
    addProp(root, new THREE.BoxGeometry(6.3, 2.7, 0.25), wallMat, [-4.85, 3.25, -4.5], { cast: false, fg: roomFg });
    addProp(root, new THREE.BoxGeometry(6.3, 2.7, 0.25), wallMat, [4.85, 3.25, -4.5], { cast: false, fg: roomFg });
    // Left & right architectural corner walls + ceiling with wood beams!
    addProp(root, new THREE.BoxGeometry(0.25, 8, 16), wallMat, [-5.4, 4, 0], { cast: false, fg: roomFg });
    addProp(root, new THREE.BoxGeometry(0.25, 8, 16), wallMat, [5.4, 4, 0], { cast: false, fg: roomFg });
    addProp(root, new THREE.PlaneGeometry(16, 16), mLamb('#3B4958'), [0, 7.6, 0], { rot: [Math.PI / 2, 0, 0], cast: false, fg: roomFg });
    // Baseboards
    addProp(root, new THREE.BoxGeometry(11, 0.24, 0.08), mLamb('#D6CFC2'), [0, 0.12, -4.35], { cast: false, fg: roomFg });
    addProp(root, new THREE.BoxGeometry(0.08, 0.24, 12), mLamb('#D6CFC2'), [-5.25, 0.12, 0], { cast: false, fg: roomFg });

    // Real 3D Window Frame + Sill + Crossbars + Curtains + Subtle Translucent Glass Glare!
    const frameMat = mLamb('#E5DFD3');
    addProp(root, new THREE.BoxGeometry(3.8, 0.18, 0.42), frameMat, [0, 1.88, -4.42], { outline: true, fg: roomFg });
    addProp(root, new THREE.BoxGeometry(3.8, 0.16, 0.34), frameMat, [0, 4.62, -4.45], { fg: roomFg });
    addProp(root, new THREE.BoxGeometry(0.16, 2.8, 0.34), frameMat, [-1.78, 3.25, -4.45], { fg: roomFg });
    addProp(root, new THREE.BoxGeometry(0.16, 2.8, 0.34), frameMat, [1.78, 3.25, -4.45], { fg: roomFg });
    // Center crossbars physically overlapping anyone outside the window!
    addProp(root, new THREE.BoxGeometry(0.11, 2.72, 0.14), frameMat, [0, 3.25, -4.42], { fg: roomFg });
    addProp(root, new THREE.BoxGeometry(3.52, 0.11, 0.14), frameMat, [0, 3.25, -4.42], { fg: roomFg });
    // Subtle translucent moonlit glass pane + diagonal glare streak
    const glassMat = new THREE.MeshBasicMaterial({ color: '#93C5FD', transparent: true, opacity: 0.16, depthWrite: false });
    addProp(root, new THREE.PlaneGeometry(3.46, 2.66), glassMat, [0, 3.25, -4.44], { cast: false, fg: roomFg });
    const glareMat = new THREE.MeshBasicMaterial({ color: '#E0F2FE', transparent: true, opacity: 0.18, depthWrite: false });
    addProp(root, new THREE.PlaneGeometry(0.42, 3.1), glareMat, [-0.65, 3.25, -4.43], { rot: [0, 0, -0.45], cast: false, fg: roomFg });
    // Drapes flanking window
    const curtainMat = mLamb('#2A4B6C');
    addProp(root, new THREE.CylinderGeometry(0.32, 0.42, 3.3, 10), curtainMat, [-2.05, 3.15, -4.15], { outline: true, fg: roomFg });
    addProp(root, new THREE.CylinderGeometry(0.32, 0.42, 3.3, 10), curtainMat, [2.05, 3.15, -4.15], { outline: true, fg: roomFg });

    // Exterior moonlit yard visible THROUGH the open window! (Moon comes from noite_urbana_misterio sky)
    // Add subtle outer dark pine silhouettes framing the moonlit window glass
    for (const [tx, tz] of [[-2.4, -7.8], [2.6, -8.5], [-0.8, -9.8]]) {
      addProp(root, new THREE.ConeGeometry(1.1, 3.4, 8), mLamb('#1B3630'), [tx, 2.6, tz], { cast: false });
    }

    // 3D Wooden Bed (left-center) with blue duvet + fluffy white pillow!
    const wood = mLamb('#7D4F2D');
    addProp(root, new THREE.BoxGeometry(2.6, 1.85, 0.2), wood, [-2.0, 0.92, -3.55], { outline: true, fg: roomFg });
    addProp(root, new THREE.BoxGeometry(2.6, 0.55, 3.6), wood, [-2.0, 0.42, -1.7], { outline: true, fg: roomFg });
    addProp(root, new THREE.BoxGeometry(2.42, 0.42, 3.4), mLamb('#F1F5F9'), [-2.0, 0.85, -1.7], { outline: true, fg: roomFg });
    addProp(root, new THREE.BoxGeometry(2.48, 0.46, 2.35), mLamb('#2B6CB0'), [-2.0, 0.92, -1.15], { outline: true, fg: roomFg });
    addProp(root, new THREE.BoxGeometry(1.8, 0.28, 0.72), mLamb('#FFFFFF'), [-2.0, 1.18, -2.95], { outline: true, fg: roomFg });

    // Nightstand + Glowing Warm Lamp + 03:17 Digital Alarm Clock (for macro insert!)
    addProp(root, new THREE.BoxGeometry(1.15, 1.05, 1.05), wood, [1.8, 0.525, -2.4], { outline: true, fg: roomFg });
    // Lamp base & glowing warm shade
    addProp(root, new THREE.CylinderGeometry(0.14, 0.2, 0.45, 10), mLamb('#C89B3C'), [1.95, 1.28, -2.55], { fg: roomFg });
    addProp(root, new THREE.CylinderGeometry(0.24, 0.42, 0.48, 14), new THREE.MeshBasicMaterial({ color: '#FFE09A' }), [1.95, 1.66, -2.55], { outline: true, fg: roomFg });
    // Red glowing digital alarm clock 03:17
    addProp(root, new THREE.BoxGeometry(0.62, 0.32, 0.34), mLamb('#1E293B'), [1.42, 1.22, -2.1], { outline: true, fg: roomFg });
    addProp(root, new THREE.PlaneGeometry(0.54, 0.24), new THREE.MeshBasicMaterial({ map: criarTexturaRelogioDigital(opts.hora || '03:17') }),
      [1.42, 1.22, -1.92], { cast: false, fg: roomFg });

    // Left wall dresser + framed abstract art
    addProp(root, new THREE.BoxGeometry(1.1, 1.65, 2.4), wood, [-4.7, 0.825, 0.6], { outline: true, fg: roomFg });
    addProp(root, new THREE.BoxGeometry(0.08, 1.35, 1.75), new THREE.MeshBasicMaterial({ map: criarTexturaQuadroAbstrato() }), [-5.22, 3.3, 0.6], { outline: true, fg: roomFg });
    // Cozy slippers on floor
    addProp(root, new THREE.BoxGeometry(0.28, 0.12, 0.48), mLamb('#E07A5F'), [-0.45, 0.08, -1.2], { fg: roomFg });
    addProp(root, new THREE.BoxGeometry(0.28, 0.12, 0.48), mLamb('#E07A5F'), [-0.08, 0.08, -1.35], { rot: [0, 0.3, 0], fg: roomFg });
    return true;
  }

  // =========================================================================
  // 2. SALA DE TV DO TONY (3D L-corner + TV Plantão Zumbi + Sofá + Estante + Pizza)
  // =========================================================================
  if (cenarioId === 'sala_tv_tony') {
    const tvGlow = new THREE.PointLight('#38BDF8', 3.4, 14);
    tvGlow.position.set(0.6, 2.4, -2.6);
    root.add(tvGlow);
    const warmLamp = new THREE.PointLight('#FFB75E', 2.6, 13);
    warmLamp.position.set(-3.6, 3.4, -2.8);
    root.add(warmLamp);

    addProp(root, new THREE.PlaneGeometry(16, 16),
      new THREE.MeshLambertMaterial({ map: criarTextura('madeira_tabuas', { cor: '#9A6B44', repeatX: 5, repeatY: 5 }) }),
      [0, 0, 0], { rot: [-Math.PI / 2, 0, 0], cast: false });
    addProp(root, new THREE.BoxGeometry(6.2, 0.04, 4.4), mLamb('#9E3A3A'), [0, 0.02, 0.2], { cast: false });

    const wallMat = new THREE.MeshLambertMaterial({ map: criarTextura('parede_estilizada', { cor: '#5E6B7A' }) });
    addProp(root, new THREE.BoxGeometry(16, 8, 0.25), wallMat, [0, 4, -4.5], { cast: false });
    addProp(root, new THREE.BoxGeometry(0.25, 8, 16), wallMat, [-5.4, 4, 0], { cast: false });
    addProp(root, new THREE.BoxGeometry(0.25, 8, 16), wallMat, [5.4, 4, 0], { cast: false });
    addProp(root, new THREE.PlaneGeometry(16, 16), mLamb('#404A56'), [0, 7.6, 0], { rot: [Math.PI / 2, 0, 0], cast: false });

    // Hero 3D TV Stand + Giant Flat-Screen TV showing Breaking News!
    const wood = mLamb('#6E472B');
    addProp(root, new THREE.BoxGeometry(3.8, 0.95, 1.1), wood, [0.5, 0.475, -3.7], { outline: true });
    addProp(root, new THREE.BoxGeometry(3.4, 2.15, 0.16), mLamb('#18181B'), [0.5, 2.25, -3.8], { outline: true });
    addProp(root, new THREE.PlaneGeometry(3.16, 1.92),
      new THREE.MeshBasicMaterial({ map: criarTexturaPlantaoTV(opts.manchete || 'PLANTÃO ZUMBI') }),
      [0.5, 2.25, -3.71], { cast: false });

    // Floor lamp in left corner
    addProp(root, new THREE.CylinderGeometry(0.06, 0.08, 3.2, 8), mLamb('#334155'), [-3.6, 1.6, -3.4]);
    addProp(root, new THREE.CylinderGeometry(0.32, 0.55, 0.65, 14), new THREE.MeshBasicMaterial({ color: '#FFE4A3' }), [-3.6, 3.35, -3.4], { outline: true });

    // Tall bookshelf on left wall filled with colorful books
    addProp(root, new THREE.BoxGeometry(1.0, 3.6, 2.6), wood, [-4.8, 1.8, -0.4], { outline: true });
    const bookColors = ['#EF4444', '#FACC15', '#22C55E', '#3B82F6', '#EC4899'];
    for (let r = 0; r < 3; r++) {
      for (let b = 0; b < 5; b++) {
        addProp(root, new THREE.BoxGeometry(0.55, 0.48, 0.24), mLamb(bookColors[(r * 3 + b) % bookColors.length]),
          [-4.55, 0.9 + r * 0.95, -1.2 + b * 0.42]);
      }
    }

    // Plush 3D Sofa on right + Foreground Coffee Table with pizza box!
    const sofaMat = mLamb('#475569');
    addProp(root, new THREE.BoxGeometry(1.5, 0.65, 3.6), sofaMat, [3.4, 0.38, -0.3], { outline: true });
    addProp(root, new THREE.BoxGeometry(0.38, 1.4, 3.6), sofaMat, [4.05, 0.95, -0.3], { outline: true });
    // Coffee table in foreground
    addProp(root, new THREE.BoxGeometry(2.4, 0.14, 1.2), wood, [0, 0.72, 2.05], { outline: true, fg: true });
    addProp(root, new THREE.BoxGeometry(0.14, 0.7, 0.14), wood, [-1.0, 0.35, 2.05], { fg: true });
    addProp(root, new THREE.BoxGeometry(0.14, 0.7, 0.14), wood, [1.0, 0.35, 2.05], { fg: true });
    addProp(root, new THREE.BoxGeometry(0.85, 0.12, 0.85), mLamb('#E6C999'), [-0.4, 0.85, 2.05], { outline: true, fg: true });
    addProp(root, new THREE.CylinderGeometry(0.09, 0.09, 0.28, 10), mLamb('#EF4444'), [0.55, 0.93, 2.0], { outline: true, fg: true });
    return true;
  }

  // =========================================================================
  // 3. COZINHA / PREPARO DE SOBREVIVÊNCIA 3D (Papel Higiênico + Cafeteira + Mochila)
  // =========================================================================
  if (cenarioId === 'cozinha_preparo_tony') {
    const warm = new THREE.PointLight('#FFF0D4', 3.0, 15);
    warm.position.set(0, 5.2, 0);
    root.add(warm);

    addProp(root, new THREE.PlaneGeometry(16, 16),
      new THREE.MeshLambertMaterial({ map: criarTextura('piso_azulejo', { cor: '#C5C0B2', repeatX: 6, repeatY: 6 }) }),
      [0, 0, 0], { rot: [-Math.PI / 2, 0, 0], cast: false });

    const wallMat = new THREE.MeshLambertMaterial({ map: criarTextura('parede_estilizada', { cor: '#D7CBB4' }) });
    addProp(root, new THREE.BoxGeometry(16, 8, 0.25), wallMat, [0, 4, -4.5], { cast: false });
    addProp(root, new THREE.BoxGeometry(0.25, 8, 16), wallMat, [-5.4, 4, 0], { cast: false });
    addProp(root, new THREE.BoxGeometry(0.25, 8, 16), wallMat, [5.4, 4, 0], { cast: false });

    // Tall silver refrigerator with colorful magnets
    addProp(root, new THREE.BoxGeometry(1.75, 3.65, 1.4), mLamb('#CBD5E1'), [-3.2, 1.825, -3.65], { outline: true });
    addProp(root, new THREE.BoxGeometry(1.78, 0.06, 1.44), mLamb('#475569'), [-3.2, 2.35, -3.65]);
    for (const [mx, my, col] of [[-3.5, 2.8, '#EF4444'], [-2.9, 3.0, '#FACC15'], [-3.2, 2.6, '#3B82F6']]) {
      addProp(root, new THREE.BoxGeometry(0.18, 0.18, 0.06), mLamb(col), [mx, my, -2.93]);
    }

    // Back cabinets + moonlit kitchen window
    const cab = mLamb('#5E8B7E');
    addProp(root, new THREE.BoxGeometry(5.6, 1.35, 1.25), cab, [1.2, 0.675, -3.8], { outline: true });
    addProp(root, new THREE.BoxGeometry(5.8, 0.14, 1.35), mLamb('#E2E8F0'), [1.2, 1.4, -3.8], { outline: true });
    addProp(root, new THREE.BoxGeometry(2.6, 1.8, 0.16), mLamb('#1E3A5F'), [1.2, 3.3, -4.35], { outline: true });
    addProp(root, new THREE.CircleGeometry(0.35, 14), new THREE.MeshBasicMaterial({ color: '#FFF6C8' }), [1.8, 3.7, -4.24], { cast: false });

    // Foreground Kitchen Island loaded with hilarious Survival Gear!
    addProp(root, new THREE.BoxGeometry(4.2, 1.18, 1.35), mLamb('#8D6542'), [0, 0.59, 1.85], { outline: true, fg: true });
    addProp(root, new THREE.BoxGeometry(4.4, 0.14, 1.5), mLamb('#F1ECE1'), [0, 1.24, 1.85], { outline: true, fg: true });
    // Giant pyramid of white toilet paper rolls on left of counter!
    addPilhaPapelHigienico(root, -1.15, 1.31, 1.85, true);
    // Yellow survival backpack on right of counter!
    addProp(root, new THREE.BoxGeometry(0.75, 0.92, 0.48), mLamb('#EAB308'), [1.25, 1.75, 1.8], { outline: true, fg: true });
    addProp(root, new THREE.BoxGeometry(0.55, 0.36, 0.18), mLamb('#CA8A04'), [1.25, 1.55, 2.08], { outline: true, fg: true });
    // Coffee pot in center!
    addProp(root, new THREE.CylinderGeometry(0.18, 0.22, 0.42, 12), mLamb('#334155'), [0.15, 1.52, 1.85], { outline: true, fg: true });
    return true;
  }

  // =========================================================================
  // 4. QUINTAL AO LUAR COM ALÇAPÃO DO BUNKER 3D (Ideal p/ Aéreo & Multi-Plano!)
  // =========================================================================
  if (cenarioId === 'quintal_bunker_noite') {
    const moon = new THREE.PointLight('#93C5FD', 2.8, 28);
    moon.position.set(4, 11, -5);
    root.add(moon);
    const porchGlow = new THREE.PointLight('#FFAE42', 3.4, 14);
    porchGlow.position.set(-4.2, 3.4, 0.2);
    root.add(porchGlow);

    // Moonlit grass yard + stone stepping path
    addProp(root, new THREE.PlaneGeometry(34, 34),
      new THREE.MeshLambertMaterial({ map: criarTextura('gramado_listrado', { corA: '#244A3A', corB: '#1E3F31', repeatX: 7, repeatY: 7 }) }),
      [0, 0, 0], { rot: [-Math.PI / 2, 0, 0], cast: false });
    for (let i = 0; i < 6; i++) {
      addProp(root, new THREE.BoxGeometry(1.15, 0.08, 0.65), mLamb('#8B95A2'), [-2.6 + i * 0.65, 0.04, 1.5 - i * 0.55], { cast: false });
    }

    // House exterior wall & warm porch lantern on the left
    addProp(root, new THREE.BoxGeometry(3.2, 6.2, 8.5), mLamb('#5E6B7B'), [-6.4, 3.1, -0.5], { outline: true });
    addProp(root, new THREE.BoxGeometry(0.35, 0.45, 0.35), new THREE.MeshBasicMaterial({ color: '#FFE49E' }), [-4.72, 3.6, 0.4], { outline: true });
    addProp(root, new THREE.BoxGeometry(0.16, 2.4, 1.3), mLamb('#6E472B'), [-4.76, 1.2, 1.4], { outline: true });

    // Wooden backyard fence wrapping around back & right
    const fenceWood = new THREE.MeshLambertMaterial({ map: criarTextura('madeira_tabuas', { cor: '#6B4C35', repeatX: 6, repeatY: 1 }) });
    addProp(root, new THREE.BoxGeometry(18, 2.4, 0.22), fenceWood, [0.5, 1.2, -5.8], { outline: true });
    addProp(root, new THREE.BoxGeometry(0.22, 2.4, 16), fenceWood, [6.5, 1.2, 0.5], { outline: true });

    // Pine trees & bushes framing the yard
    for (const [tx, tz, sc] of [[-2.5, -7.8, 1.25], [2.4, -8.2, 1.4], [5.8, -6.8, 1.2], [7.2, -2.5, 1.1]]) {
      addProp(root, new THREE.CylinderGeometry(0.22, 0.3, 2.0, 8), mLamb('#3D2B1F'), [tx, 1.0, tz]);
      addProp(root, new THREE.ConeGeometry(1.35, 3.2, 8), mLamb('#1B4332'), [tx, 3.1, tz], { scale: [sc, sc, sc] });
    }

    // Hero Raised 3D Concrete & Steel Underground Bunker Hatch in the Yard!
    addProp(root, new THREE.BoxGeometry(3.2, 0.65, 2.4), mLamb('#64748B'), [0.9, 0.325, -1.6], { outline: true });
    // Hazard yellow/black stripes along concrete lip (pure visual storytelling, zero cluttering words!)
    addProp(root, new THREE.BoxGeometry(3.26, 0.22, 2.46), new THREE.MeshBasicMaterial({ map: criarTexturaFaixaAlerta() }), [0.9, 0.56, -1.6]);
    // Heavy tilted steel hatch door + orange locking wheel + golden padlock!
    addProp(root, new THREE.BoxGeometry(2.6, 0.18, 1.9), mLamb('#334155'), [0.9, 0.74, -1.6], { rot: [opts.aberto ? -0.95 : 0, 0, 0], outline: true });
    const wheel = addProp(root, new THREE.TorusGeometry(0.38, 0.07, 8, 16), mLamb('#F59E0B'), [0.9, 0.88, -1.6], { rot: [Math.PI / 2, 0, 0], outline: true });
    return true;
  }

  // =========================================================================
  // 5. INTERIOR DO BUNKER DO TONY (Concreto + Tubos Teto + Escada + Estoque + Poltrona)
  // =========================================================================
  if (cenarioId === 'bunker_tony_interior') {
    const cageGlow = new THREE.PointLight('#FFD384', 3.6, 16);
    cageGlow.position.set(0, 5.2, 0);
    root.add(cageGlow);
    const fill = new THREE.PointLight('#60A5FA', 1.2, 14);
    fill.position.set(-3.5, 2.5, 2.5);
    root.add(fill);

    addProp(root, new THREE.PlaneGeometry(16, 16),
      new THREE.MeshLambertMaterial({ map: criarTextura('piso_azulejo', { cor: '#5C666B', repeatX: 5, repeatY: 5 }) }),
      [0, 0, 0], { rot: [-Math.PI / 2, 0, 0], cast: false });

    const conc = new THREE.MeshLambertMaterial({ map: criarTextura('parede_estilizada', { cor: '#647075' }) });
    addProp(root, new THREE.BoxGeometry(14, 7.5, 0.3), conc, [0, 3.75, -4.4], { cast: false });
    addProp(root, new THREE.BoxGeometry(0.3, 7.5, 14), conc, [-5.0, 3.75, 0], { cast: false });
    addProp(root, new THREE.BoxGeometry(0.3, 7.5, 14), conc, [5.0, 3.75, 0], { cast: false });
    addProp(root, new THREE.PlaneGeometry(14, 14), mLamb('#475257'), [0, 7.2, 0], { rot: [Math.PI / 2, 0, 0], cast: false });

    // Industrial ceiling pipes + hanging glowing cage lamp!
    for (const [py, pz, col] of [[6.6, -2.5, '#C2410C'], [6.3, -1.2, '#475569'], [6.7, 0.5, '#CA8A04']]) {
      addProp(root, new THREE.CylinderGeometry(0.14, 0.14, 10, 10), mLamb(col), [0, py, pz], { rot: [0, 0, Math.PI / 2] });
    }
    addProp(root, new THREE.SphereGeometry(0.32, 12, 10), new THREE.MeshBasicMaterial({ color: '#FFF0B8' }), [0, 5.7, -0.5]);

    // Steel Wall Ladder climbing up to the hatch
    addProp(root, new THREE.CylinderGeometry(0.06, 0.06, 6.8, 8), mLamb('#94A3B8'), [-2.6, 3.4, -4.1]);
    addProp(root, new THREE.CylinderGeometry(0.06, 0.06, 6.8, 8), mLamb('#94A3B8'), [-1.7, 3.4, -4.1]);
    for (let r = 0; r < 9; r++) {
      addProp(root, new THREE.CylinderGeometry(0.04, 0.04, 0.9, 6), mLamb('#CBD5E1'), [-2.15, 0.6 + r * 0.72, -4.1], { rot: [0, 0, Math.PI / 2] });
    }

    // Tall Metal Supply Shelves stacked with cans + giant Toilet Paper Pyramid!
    addProp(root, new THREE.BoxGeometry(2.6, 3.8, 0.85), mLamb('#334155'), [2.4, 1.9, -3.75], { outline: true });
    const canCols = ['#EF4444', '#F59E0B', '#22C55E', '#3B82F6'];
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 5; col++) {
        addProp(root, new THREE.CylinderGeometry(0.14, 0.14, 0.32, 10), mLamb(canCols[(row + col) % 4]),
          [1.5 + col * 0.44, 0.72 + row * 0.92, -3.55]);
      }
    }
    addPilhaPapelHigienico(root, 2.4, 3.0, -3.55, false);

    // Cozy Red Armchair on the left + Retro Radio Oscilloscope table in foreground!
    addProp(root, new THREE.BoxGeometry(1.5, 0.75, 1.4), mLamb('#B91C1C'), [-3.4, 0.42, 0.4], { outline: true });
    addProp(root, new THREE.BoxGeometry(1.5, 1.35, 0.35), mLamb('#991B1B'), [-3.4, 1.05, -0.15], { outline: true });
    // Foreground console with pure green waveform graphic (NO competing text!)
    addProp(root, new THREE.BoxGeometry(2.4, 0.95, 0.9), mLamb('#334155'), [0, 0.475, 1.95], { outline: true, fg: true });
    addProp(root, new THREE.PlaneGeometry(1.2, 0.56), new THREE.MeshBasicMaterial({ map: criarTexturaRadioOsciloscopio() }),
      [-0.25, 1.28, 1.95], { fg: true, cast: false });
    addProp(root, new THREE.CylinderGeometry(0.14, 0.13, 0.3, 12), mLamb('#F59E0B'), [0.78, 1.1, 1.95], { outline: true, fg: true });
    return true;
  }

  return false;
}
