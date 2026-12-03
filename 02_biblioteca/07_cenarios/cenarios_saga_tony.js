/**
 * 02_biblioteca/07_cenarios/cenarios_saga_tony.js
 * 4 Novos Dioramas 3D Arquitetônicos Ricos (25–35 elementos cada, preparados para Cinema 16:9 e Shorts 9:16!)
 * Expandindo o universo "Trancado no Bunker com o Vizinho Pedrinho" para episódios longos de 8–12 minutos
 * sem NENHUMA repetição visual!
 *
 * Cenários incluídos:
 *   1. bunker_gerador_tunel   — Sala do gerador subterrâneo, painel de energia (18% / 100%), arcos de concreto e tubulações
 *   2. rua_bairro_apocalipse  — Rua brasileira noturna ao luar, poste com cone quente, carros abandonados com faróis, casas e neblina
 *   3. mercadinho_noite       — Mercadinho/farmácia de esquina 24h saqueado, corredores 3D com prateleiras, café e caixa
 *   4. bunker_porta_nivel2    — Escotilha secreta blindada do Nível -2 atrás da estante (LED verde, volante de aço, Projeto Lázaro)
 */

import * as THREE from '../../node_modules/three/build/three.module.js';
import { criarTextura } from '../10_texturas/texturas.js';
import { adicionarContorno3D } from '../12_sombras/sombras.js';

export const CENARIOS_SAGA_TONY_META = [
  { id: 'bunker_gerador_tunel', nome: 'Sala do Gerador & Túnel do Bunker 3D', ambiente: 'escritorio_frio_depressao', uso: 'Queda de energia (18%), conserto do gerador, tensão claustrofóbica' },
  { id: 'rua_bairro_apocalipse', nome: 'Rua do Bairro Abandonada ao Luar 3D', ambiente: 'noite_urbana_misterio', uso: 'Expedição noturna, carros com farol, camuflagem entre zumbis' },
  { id: 'mercadinho_noite', nome: 'Mercadinho 24h Abandonado à Noite 3D', ambiente: 'noite_urbana_misterio', uso: 'Busca por café/fusível, emboscada no corredor, tensão estilo Léo' },
  { id: 'bunker_porta_nivel2', nome: 'Porta Secreta Nível -2 (Projeto Lázaro) 3D', ambiente: 'noite_urbana_misterio', uso: 'Grande reviravolta do bunker, escotilha blindada e gancho EP 02' },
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

function criarTexturaPainelEnergia(pct = 18, alerta = true) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 160;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#0B1218'; ctx.fillRect(0, 0, 256, 160);
  ctx.strokeStyle = alerta ? '#EF4444' : '#22C55E';
  ctx.lineWidth = 8; ctx.strokeRect(6, 6, 244, 148);
  ctx.fillStyle = alerta ? '#FCA5A5' : '#86EFAC';
  ctx.font = '900 24px monospace'; ctx.textAlign = 'center';
  ctx.fillText(alerta ? 'ENERGIA CRÍTICA' : 'GERADOR ATIVO', 128, 40);
  ctx.fillStyle = alerta ? '#EF4444' : '#4ADE80';
  ctx.font = '900 66px monospace';
  ctx.fillText(`${pct}%`, 128, 108);
  // Progress bar
  ctx.fillStyle = '#1E293B'; ctx.fillRect(28, 126, 200, 16);
  ctx.fillStyle = alerta ? '#EF4444' : '#22C55E';
  ctx.fillRect(28, 126, Math.round(200 * (pct / 100)), 16);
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

function criarTexturaLetreiro(titulo, fundo = '#1D4ED8', textoCor = '#FACC15') {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = fundo; ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = '#111827'; ctx.lineWidth = 10; ctx.strokeRect(6, 6, 500, 116);
  ctx.fillStyle = textoCor;
  ctx.font = '900 54px sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(titulo, 256, 66);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function criarTexturaPlacaNivel2() {
  const c = document.createElement('canvas');
  c.width = 384; c.height = 192;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#18181B'; ctx.fillRect(0, 0, 384, 192);
  ctx.fillStyle = '#FACC15'; ctx.fillRect(0, 0, 384, 42);
  ctx.fillStyle = '#18181B'; ctx.font = '900 26px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('ACESSO RESTRITO · NÍVEL -2', 192, 30);
  ctx.fillStyle = '#4ADE80'; ctx.font = '900 40px monospace';
  ctx.fillText('PROJETO LÁZARO', 192, 108);
  ctx.fillStyle = '#94A3B8'; ctx.font = '700 22px monospace';
  ctx.fillText('SETOR 01 — AUTORIZADO', 192, 156);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function criarCarro3D(root, pos, rotY, cor = '#DC2626', farois = true) {
  const g = new THREE.Group();
  g.position.set(...pos);
  g.rotation.y = rotY;
  const bodyMat = mLamb(cor);
  const glassMat = mLamb('#1E293B');
  const wheelMat = mLamb('#111827');
  addProp(g, new THREE.BoxGeometry(3.8, 0.9, 1.75), bodyMat, [0, 0.72, 0], { outline: true });
  addProp(g, new THREE.BoxGeometry(2.05, 0.72, 1.56), bodyMat, [-0.2, 1.48, 0], { outline: true });
  addProp(g, new THREE.BoxGeometry(1.75, 0.56, 1.6), glassMat, [-0.2, 1.48, 0], { cast: false });
  for (const [wx, wz] of [[-1.15, 0.88], [1.15, 0.88], [-1.15, -0.88], [1.15, -0.88]]) {
    addProp(g, new THREE.CylinderGeometry(0.38, 0.38, 0.24, 12), wheelMat, [wx, 0.38, wz], { rot: [Math.PI / 2, 0, 0] });
  }
  if (farois) {
    const hlMat = new THREE.MeshBasicMaterial({ color: '#FEF08A', fog: false });
    addProp(g, new THREE.BoxGeometry(0.12, 0.24, 0.32), hlMat, [1.92, 0.78, 0.54], { cast: false });
    addProp(g, new THREE.BoxGeometry(0.12, 0.24, 0.32), hlMat, [1.92, 0.78, -0.54], { cast: false });
    // Soft headlight glow cone on asphalt
    const coneMat = new THREE.MeshBasicMaterial({ color: '#FEF9C3', transparent: true, opacity: 0.14, depthWrite: false });
    addProp(g, new THREE.ConeGeometry(1.4, 5.2, 12), coneMat, [4.4, 0.65, 0], { rot: [0, 0, Math.PI / 2], cast: false });
  }
  root.add(g);
  return g;
}

export function construirCenarioSagaTony(scene, root, cenarioId, opts = {}) {
  // =========================================================================
  // 1. SALA DO GERADOR & TÚNEL SUBTERRÂNEO DO BUNKER
  // =========================================================================
  if (cenarioId === 'bunker_gerador_tunel') {
    const alerta = opts.alerta !== false;
    const pct = opts.energia ?? (alerta ? 18 : 100);

    // Dramatic warm amber/red emergency vs cool concrete bounce + readable ambient fill!
    root.add(new THREE.AmbientLight('#94A3B8', 0.85));
    const mainLight = new THREE.PointLight(alerta ? '#FF5A36' : '#4ADE80', alerta ? 3.8 : 3.4, 18);
    mainLight.position.set(0.2, 4.4, -1.2);
    root.add(mainLight);
    const workLight = new THREE.PointLight('#FDE68A', 3.4, 16);
    workLight.position.set(-2.6, 3.8, 2.2);
    root.add(workLight);

    // Concrete floor with hazard lines
    addProp(root, new THREE.PlaneGeometry(22, 22),
      new THREE.MeshLambertMaterial({ map: criarTextura('piso_azulejo', { cor: '#475569', repeatX: 7, repeatY: 7 }) }),
      [0, 0, 0], { rot: [-Math.PI / 2, 0, 0], cast: false });

    // Thick concrete walls & arched ribs (extra wide for 16:9!)
    const wallMat = new THREE.MeshLambertMaterial({ map: criarTextura('parede_estilizada', { cor: '#525B66' }) });
    addProp(root, new THREE.BoxGeometry(22, 8, 0.4), wallMat, [0, 4, -5.2], { cast: false });
    addProp(root, new THREE.BoxGeometry(0.4, 8, 20), wallMat, [-7.2, 4, 0], { cast: false });
    addProp(root, new THREE.BoxGeometry(0.4, 8, 20), wallMat, [7.2, 4, 0], { cast: false });
    addProp(root, new THREE.PlaneGeometry(22, 20), mLamb('#333B44'), [0, 7.2, 0], { rot: [Math.PI / 2, 0, 0], cast: false });

    // Concrete structural pillars / tunnel ribs along back & sides
    const ribMat = mLamb('#3F4852');
    for (const rx of [-5.8, -2.6, 2.6, 5.8]) {
      addProp(root, new THREE.BoxGeometry(0.48, 7.2, 0.6), ribMat, [rx, 3.6, -4.9], { outline: true });
    }
    // Overhead steel & copper pipes
    const pipeSteel = mLamb('#64748B');
    const pipeCopper = mLamb('#B45309');
    addProp(root, new THREE.CylinderGeometry(0.18, 0.18, 16, 10), pipeSteel, [0, 6.2, -4.5], { rot: [0, 0, Math.PI / 2] });
    addProp(root, new THREE.CylinderGeometry(0.13, 0.13, 16, 10), pipeCopper, [0, 5.65, -4.4], { rot: [0, 0, Math.PI / 2] });
    addProp(root, new THREE.CylinderGeometry(0.15, 0.15, 14, 10), pipeSteel, [-6.5, 5.5, 0], { rot: [Math.PI / 2, 0, 0] });

    // HERO PROP: Industrial Red Diesel Generator on concrete plinth!
    const hazardMat = new THREE.MeshLambertMaterial({ map: criarTexturaFaixaAlerta() });
    addProp(root, new THREE.BoxGeometry(3.8, 0.28, 2.2), hazardMat, [2.2, 0.14, -2.8], { outline: true });
    addProp(root, new THREE.BoxGeometry(3.1, 1.85, 1.55), mLamb('#B91C1C'), [2.2, 1.2, -2.8], { outline: true });
    addProp(root, new THREE.BoxGeometry(2.6, 0.42, 1.62), mLamb('#1E293B'), [2.2, 1.45, -2.76], { cast: false });
    // Exhaust pipe going up into ceiling
    addProp(root, new THREE.CylinderGeometry(0.14, 0.14, 4.8, 10), mLamb('#475569'), [3.3, 4.4, -3.1], { outline: true });
    // Glowing Digital Energy Screen on generator/wall
    const panelTex = criarTexturaPainelEnergia(pct, alerta);
    addProp(root, new THREE.BoxGeometry(1.9, 1.25, 0.18), mLamb('#1E293B'), [-1.4, 3.3, -4.88], { outline: true });
    addProp(root, new THREE.PlaneGeometry(1.72, 1.08), new THREE.MeshBasicMaterial({ map: panelTex }), [-1.4, 3.3, -4.77], { cast: false });

    // Emergency siren beacon on wall
    addProp(root, new THREE.CylinderGeometry(0.22, 0.28, 0.35, 12),
      new THREE.MeshBasicMaterial({ color: alerta ? '#EF4444' : '#22C55E', fog: false }),
      [-1.4, 4.4, -4.85], { cast: false });

    // Jerrycans & tool workbench on left
    addProp(root, new THREE.BoxGeometry(2.6, 1.1, 1.15), mLamb('#6B4F3A'), [-4.2, 0.55, -3.6], { outline: true });
    addProp(root, new THREE.BoxGeometry(0.42, 0.58, 0.26), mLamb('#DC2626'), [-4.7, 1.39, -3.5], { outline: true });
    addProp(root, new THREE.BoxGeometry(0.42, 0.58, 0.26), mLamb('#EAB308'), [-4.1, 1.39, -3.5], { outline: true });
    addProp(root, new THREE.BoxGeometry(0.85, 0.45, 0.45), mLamb('#2563EB'), [-3.3, 1.32, -3.4], { outline: true });

    // Foreground framing crates/pipe for cinema depth!
    addProp(root, new THREE.BoxGeometry(1.3, 1.2, 1.1), mLamb('#475569'), [-4.8, 0.6, 2.5], { outline: true, fg: true });
    addProp(root, new THREE.CylinderGeometry(0.22, 0.22, 6.5, 10), pipeSteel, [5.1, 3.25, 2.2], { outline: true, fg: true });
    return true;
  }

  // =========================================================================
  // 2. RUA DO BAIRRO ABANDONADA AO LUAR (EXPEDIÇÃO NOTURNA 16:9!)
  // =========================================================================
  if (cenarioId === 'rua_bairro_apocalipse') {
    // Warm amber streetlamp vs cool moonlight contrast!
    const lampGlow = new THREE.PointLight('#FBBF24', 4.2, 18);
    lampGlow.position.set(-4.2, 5.2, -1.8);
    root.add(lampGlow);
    const moonFill = new THREE.PointLight('#60A5FA', 2.1, 24);
    moonFill.position.set(4.5, 6.5, -5.0);
    root.add(moonFill);

    // Asphalt road + sidewalks
    addProp(root, new THREE.PlaneGeometry(34, 28), mLamb('#272E3B'), [0, 0, -2], { rot: [-Math.PI / 2, 0, 0], cast: false });
    // Yellow dashed center lane lines
    const laneMat = mLamb('#FACC15');
    for (let lx = -12; lx <= 12; lx += 3.6) {
      addProp(root, new THREE.BoxGeometry(1.8, 0.03, 0.22), laneMat, [lx, 0.02, -1.6], { cast: false });
    }
    // Sidewalks (back & front)
    addProp(root, new THREE.BoxGeometry(34, 0.24, 4.2), mLamb('#64748B'), [0, 0.12, -6.2], { cast: false });
    addProp(root, new THREE.BoxGeometry(34, 0.24, 3.4), mLamb('#475569'), [0, 0.12, 4.4], { cast: false });

    // Brazilian residential walls & silhouette houses across the street
    const houseColors = ['#4B5563', '#57534E', '#374151', '#475569'];
    const houseX = [-9.5, -3.5, 2.8, 9.2];
    for (let i = 0; i < houseX.length; i++) {
      const hx = houseX[i];
      // Wall + iron gate
      addProp(root, new THREE.BoxGeometry(5.6, 2.2, 0.35), mLamb('#6B7280'), [hx, 1.2, -7.8], { outline: true });
      // House body behind wall
      addProp(root, new THREE.BoxGeometry(4.8, 4.2, 3.8), mLamb(houseColors[i]), [hx, 2.2, -10.5], { outline: true });
      addProp(root, new THREE.ConeGeometry(3.6, 1.6, 4), mLamb('#7C2D12'), [hx, 5.1, -10.5], { rot: [0, Math.PI / 4, 0] });
      // Dark/dim windows
      const winColor = i === 1 ? '#FDE047' : '#1E293B';
      addProp(root, new THREE.BoxGeometry(0.95, 0.95, 0.1), new THREE.MeshBasicMaterial({ color: winColor }), [hx - 1.1, 2.8, -8.55], { cast: false });
      addProp(root, new THREE.BoxGeometry(0.95, 0.95, 0.1), mLamb('#1E293B'), [hx + 1.1, 2.8, -8.55], { cast: false });
    }

    // Hero Streetlamp with glowing bulb & volumetric light cone
    addProp(root, new THREE.CylinderGeometry(0.14, 0.2, 6.2, 10), mLamb('#334155'), [-4.8, 3.1, -4.6], { outline: true });
    addProp(root, new THREE.BoxGeometry(1.6, 0.14, 0.18), mLamb('#334155'), [-4.1, 6.0, -4.6]);
    addProp(root, new THREE.SphereGeometry(0.28, 12, 12), new THREE.MeshBasicMaterial({ color: '#FEF08A', fog: false }), [-3.4, 5.85, -4.6], { cast: false });
    const lightCone = new THREE.MeshBasicMaterial({ color: '#FDE68A', transparent: true, opacity: 0.11, depthWrite: false });
    addProp(root, new THREE.ConeGeometry(2.6, 5.8, 16), lightCone, [-3.4, 2.95, -4.6], { cast: false });

    // Second streetlamp further right (off/broken)
    addProp(root, new THREE.CylinderGeometry(0.14, 0.2, 6.2, 10), mLamb('#1E293B'), [6.4, 3.1, -4.6], { outline: true });

    // Two Abandoned Cars (one angled with headlights ON, one dark parked)
    criarCarro3D(root, [-3.2, 0, -2.4], -0.22, '#B91C1C', true);
    criarCarro3D(root, [4.8, 0, -4.2], 0.15, '#1D4ED8', false);

    // Trash can + road cones + foreground mailbox/hydrant for 3-layer depth
    addProp(root, new THREE.CylinderGeometry(0.32, 0.28, 0.95, 10), mLamb('#166534'), [1.2, 0.6, -4.8], { outline: true });
    addProp(root, new THREE.ConeGeometry(0.24, 0.68, 8), mLamb('#F97316'), [-0.4, 0.34, -0.5], { outline: true });
    addProp(root, new THREE.BoxGeometry(0.7, 1.35, 0.6), mLamb('#334155'), [-5.6, 0.75, 2.8], { outline: true, fg: true });
    return true;
  }

  // =========================================================================
  // 3. MERCADINHO 24H ABANDONADO À NOITE (PRATELEIRAS, CAFÉ E EMBOSCADA!)
  // =========================================================================
  if (cenarioId === 'mercadinho_noite') {
    const fluor = new THREE.PointLight('#BAE6FD', 2.8, 16);
    fluor.position.set(0, 5.2, -1.5);
    root.add(fluor);
    const cashLight = new THREE.PointLight('#FDBA74', 2.5, 12);
    cashLight.position.set(-4.2, 3.2, 0.5);
    root.add(cashLight);

    // Checkered market tile floor
    addProp(root, new THREE.PlaneGeometry(22, 22),
      new THREE.MeshLambertMaterial({ map: criarTextura('piso_azulejo', { cor: '#94A3B8', repeatX: 9, repeatY: 9 }) }),
      [0, 0, 0], { rot: [-Math.PI / 2, 0, 0], cast: false });

    // Walls + ceiling
    const wallMat = new THREE.MeshLambertMaterial({ map: criarTextura('parede_estilizada', { cor: '#64748B' }) });
    addProp(root, new THREE.BoxGeometry(22, 7.6, 0.3), wallMat, [0, 3.8, -5.8], { cast: false });
    addProp(root, new THREE.BoxGeometry(0.3, 7.6, 20), wallMat, [-7.4, 3.8, 0], { cast: false });
    addProp(root, new THREE.BoxGeometry(0.3, 7.6, 20), wallMat, [7.4, 3.8, 0], { cast: false });
    addProp(root, new THREE.PlaneGeometry(22, 20), mLamb('#334155'), [0, 7.2, 0], { rot: [Math.PI / 2, 0, 0], cast: false });

    // Overhead Market Sign ("MERCADO 24H")
    const signTex = criarTexturaLetreiro('MERCADO 24H', '#1E3A8A', '#FACC15');
    addProp(root, new THREE.BoxGeometry(4.4, 1.0, 0.18), new THREE.MeshBasicMaterial({ map: signTex }), [0, 5.1, -5.55], { cast: false });

    // Glowing fluorescent ceiling tubes
    for (const fx of [-3.2, 3.2]) {
      addProp(root, new THREE.BoxGeometry(2.6, 0.12, 0.24), new THREE.MeshBasicMaterial({ color: '#E0F2FE', fog: false }), [fx, 6.8, -2.0], { cast: false });
    }

    // 3 Stocked Market Shelves with colorful boxes & coffee packs!
    const shelfMat = mLamb('#334155');
    const packColors = ['#EF4444', '#F59E0B', '#22C55E', '#3B82F6', '#78350F', '#F8FAFC'];
    for (const [sx, sz, rotY] of [[-4.2, -3.2, 0], [0.4, -3.6, 0], [4.5, -2.6, -0.18]]) {
      addProp(root, new THREE.BoxGeometry(3.2, 3.3, 0.9), shelfMat, [sx, 1.65, sz], { rot: [0, rotY, 0], outline: true });
      for (let row = 0; row < 3; row++) {
        for (let col = -2; col <= 2; col++) {
          if ((row + col + Math.round(sx)) % 4 === 0) continue; // Some gaps from looters!
          const c = packColors[Math.abs(row * 3 + col + Math.round(sx)) % packColors.length];
          addProp(root, new THREE.BoxGeometry(0.42, 0.52, 0.36), mLamb(c),
            [sx + col * 0.55, 0.72 + row * 0.96, sz + 0.36], { rot: [0, rotY, 0], outline: true });
        }
      }
    }

    // Knocked-over cans & boxes on the aisle floor (environmental storytelling!)
    addProp(root, new THREE.BoxGeometry(0.45, 0.28, 0.35), mLamb('#78350F'), [-0.8, 0.14, -0.8], { rot: [0, 0.5, 0], outline: true });
    addProp(root, new THREE.CylinderGeometry(0.14, 0.14, 0.32, 10), mLamb('#EF4444'), [1.2, 0.14, -0.4], { rot: [0, 0.4, Math.PI / 2], outline: true });
    addProp(root, new THREE.CylinderGeometry(0.14, 0.14, 0.32, 10), mLamb('#FACC15'), [1.6, 0.14, -0.9], { rot: [0, -0.7, Math.PI / 2], outline: true });

    // Checkout counter on foreground left + shopping basket on foreground right
    addProp(root, new THREE.BoxGeometry(2.8, 1.25, 1.25), mLamb('#B45309'), [-4.4, 0.62, 2.2], { outline: true, fg: true });
    addProp(root, new THREE.BoxGeometry(0.75, 0.52, 0.65), mLamb('#1E293B'), [-4.0, 1.5, 2.2], { outline: true, fg: true });
    addProp(root, new THREE.BoxGeometry(1.1, 0.72, 0.85), mLamb('#DC2626'), [4.6, 0.36, 2.6], { rot: [0, -0.35, 0], outline: true, fg: true });
    return true;
  }

  // =========================================================================
  // 4. PORTA SECRETA DO NÍVEL -2 (GRANDE REVIRAVOLTA — PROJETO LÁZARO!)
  // =========================================================================
  if (cenarioId === 'bunker_porta_nivel2') {
    // Dramatic emerald & warm overhead spotlight on the secret blast door + clear concrete readability!
    root.add(new THREE.AmbientLight('#94A3B8', 0.95));
    const emeraldGlow = new THREE.PointLight('#22C55E', 4.4, 18);
    emeraldGlow.position.set(0, 2.8, -2.0);
    root.add(emeraldGlow);
    const spotWarm = new THREE.PointLight('#FDE68A', 3.8, 18);
    spotWarm.position.set(-2.2, 4.8, 2.6);
    root.add(spotWarm);

    // Concrete floor & walls
    addProp(root, new THREE.PlaneGeometry(22, 22),
      new THREE.MeshLambertMaterial({ map: criarTextura('piso_azulejo', { cor: '#3F4754', repeatX: 8, repeatY: 8 }) }),
      [0, 0, 0], { rot: [-Math.PI / 2, 0, 0], cast: false });
    const wallMat = new THREE.MeshLambertMaterial({ map: criarTextura('parede_estilizada', { cor: '#47505C' }) });
    addProp(root, new THREE.BoxGeometry(22, 8, 0.4), wallMat, [0, 4, -4.6], { cast: false });
    addProp(root, new THREE.BoxGeometry(0.4, 8, 20), wallMat, [-7.2, 4, 0], { cast: false });
    addProp(root, new THREE.BoxGeometry(0.4, 8, 20), wallMat, [7.2, 4, 0], { cast: false });
    addProp(root, new THREE.PlaneGeometry(22, 20), mLamb('#272D36'), [0, 7.2, 0], { rot: [Math.PI / 2, 0, 0], cast: false });

    // Pushed-aside heavy supply shelf on the right (proves it was HIDDEN behind the shelf!)
    addProp(root, new THREE.BoxGeometry(2.8, 3.8, 1.1), mLamb('#334155'), [4.4, 1.9, -2.6], { rot: [0, -0.45, 0], outline: true });
    addProp(root, new THREE.BoxGeometry(0.65, 0.55, 0.55), mLamb('#D97706'), [4.1, 2.4, -2.3], { rot: [0, -0.45, 0], outline: true });
    addProp(root, new THREE.BoxGeometry(0.55, 0.45, 0.55), mLamb('#22C55E'), [4.8, 1.3, -2.2], { rot: [0, -0.45, 0], outline: true });

    // HERO PROP: Massive Circular Reinforced Steel Vault Door ("NÍVEL -2 · PROJETO LÁZARO")!
    const hazardMat = new THREE.MeshLambertMaterial({ map: criarTexturaFaixaAlerta() });
    addProp(root, new THREE.BoxGeometry(4.4, 4.4, 0.35), mLamb('#1E293B'), [0, 2.35, -4.35], { outline: true });
    addProp(root, new THREE.BoxGeometry(4.5, 0.28, 0.42), hazardMat, [0, 0.16, -4.3], { outline: true });
    // Glowing emerald status ring around circular door
    addProp(root, new THREE.TorusGeometry(1.75, 0.09, 10, 28),
      new THREE.MeshBasicMaterial({ color: '#4ADE80', fog: false }), [0, 2.35, -4.1], { cast: false });
    // Heavy circular steel blast door disc
    addProp(root, new THREE.CylinderGeometry(1.65, 1.65, 0.36, 24), mLamb('#64748B'), [0, 2.35, -4.15], { rot: [Math.PI / 2, 0, 0], outline: true });
    // Central submarine-style wheel lock
    addProp(root, new THREE.TorusGeometry(0.58, 0.08, 8, 16), mLamb('#FACC15'), [0, 2.35, -3.9], { outline: true });
    addProp(root, new THREE.BoxGeometry(1.16, 0.1, 0.1), mLamb('#FACC15'), [0, 2.35, -3.9]);
    addProp(root, new THREE.BoxGeometry(0.1, 1.16, 0.1), mLamb('#FACC15'), [0, 2.35, -3.9]);
    // Overhead plaque "ACESSO RESTRITO · NÍVEL -2 · PROJETO LÁZARO"
    const placaTex = criarTexturaPlacaNivel2();
    addProp(root, new THREE.BoxGeometry(3.4, 1.4, 0.16), new THREE.MeshBasicMaterial({ map: placaTex }), [0, 5.2, -4.3], { cast: false });

    // Blinking security camera on upper-left corner
    addProp(root, new THREE.BoxGeometry(0.65, 0.38, 0.45), mLamb('#1E293B'), [-3.4, 5.4, -3.9], { rot: [0.35, 0.45, 0], outline: true });
    addProp(root, new THREE.SphereGeometry(0.11, 10, 10), new THREE.MeshBasicMaterial({ color: '#EF4444', fog: false }), [-3.15, 5.32, -3.68], { cast: false });

    // Foreground wooden crate & cable roll for cinema depth
    addProp(root, new THREE.BoxGeometry(1.3, 1.0, 1.1), mLamb('#78350F'), [-5.0, 0.5, 2.3], { rot: [0, 0.25, 0], outline: true, fg: true });
    return true;
  }

  return false;
}
