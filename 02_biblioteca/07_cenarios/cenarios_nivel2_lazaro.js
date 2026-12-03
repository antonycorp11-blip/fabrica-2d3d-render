/**
 * EP 02 — Projeto Lázaro: quatro dioramas arquitetônicos do Nível -2.
 * Cada ambiente preserva fundo, área de ação e primeiro plano para câmera 16:9/9:16.
 */

import * as THREE from '../../node_modules/three/build/three.module.js';
import { criarTextura } from '../10_texturas/texturas.js';
import { adicionarContorno3D } from '../12_sombras/sombras.js';

export const CENARIOS_NIVEL2_LAZARO_META = [
  { id: 'nivel2_corredor_contencao', nome: 'Nível -2 · Corredor de Contenção 3D', ambiente: 'noite_urbana_misterio', uso: 'Entrada no laboratório, observação dos tanques e alerta de descontaminação' },
  { id: 'nivel2_lab_tia_marlene', nome: 'Nível -2 · Laboratório da Tia Marlene 3D', ambiente: 'noite_urbana_misterio', uso: 'Amostra de Pedrinho, antídoto e revelação do Projeto Lázaro' },
  { id: 'nivel2_sala_servidores', nome: 'Nível -2 · Sala de Servidores e Vigilância 3D', ambiente: 'noite_urbana_misterio', uso: 'CFTV do bunker, rastreamento e descoberta do Nível -3' },
  { id: 'nivel2_camara_cura', nome: 'Nível -2 · Câmara Central da Cura 3D', ambiente: 'noite_urbana_misterio', uso: 'Frasco da cura e escotilha proibida para o Nível -3' },
];

function mLamb(cor) {
  return new THREE.MeshLambertMaterial({ color: cor });
}

function mBrilho(cor, opacity = 1) {
  return new THREE.MeshBasicMaterial({ color: cor, fog: false, transparent: opacity < 1, opacity, depthWrite: opacity === 1 });
}

function addProp(root, geo, mat, pos = [0, 0, 0], opts = {}) {
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(...pos);
  if (opts.rot) mesh.rotation.set(...opts.rot);
  mesh.castShadow = opts.cast !== false;
  mesh.receiveShadow = opts.recv !== false;
  if (opts.outline) adicionarContorno3D(mesh, opts.outlineScale || 1.03);
  if (opts.fg) mesh.userData.isForeground = true;
  root.add(mesh);
  return mesh;
}

function canvasTexture(width, height, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  draw(ctx, width, height);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function placaTexture(titulo, subtitulo = '', cor = '#FACC15') {
  return canvasTexture(1024, 256, (ctx, w, h) => {
    ctx.fillStyle = '#111B27'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = cor; ctx.lineWidth = 16; ctx.strokeRect(12, 12, w - 24, h - 24);
    ctx.fillStyle = cor; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '900 74px sans-serif'; ctx.fillText(titulo, w / 2, subtitulo ? 106 : 130, w - 65);
    if (subtitulo) {
      ctx.fillStyle = '#CBD5E1'; ctx.font = '700 38px monospace';
      ctx.fillText(subtitulo, w / 2, 202, w - 70);
    }
  });
}

function faixaTexture() {
  return canvasTexture(512, 128, (ctx, w, h) => {
    ctx.fillStyle = '#FACC15'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#171A20';
    for (let x = -100; x < w + 100; x += 88) {
      ctx.beginPath(); ctx.moveTo(x, h); ctx.lineTo(x + 40, h);
      ctx.lineTo(x + 112, 0); ctx.lineTo(x + 72, 0); ctx.closePath(); ctx.fill();
    }
  });
}

function telaTexture(titulo, detalhe, cor = '#67E8F9') {
  return canvasTexture(768, 384, (ctx, w, h) => {
    ctx.fillStyle = '#07151E'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = cor; ctx.lineWidth = 10; ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.fillStyle = '#163847';
    for (let y = 74; y < 318; y += 32) ctx.fillRect(32, y, w - 64, 2);
    ctx.fillStyle = cor; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '900 52px monospace'; ctx.fillText(titulo, w / 2, 130, w - 64);
    ctx.fillStyle = '#D1FAE5'; ctx.font = '700 39px monospace';
    ctx.fillText(detalhe, w / 2, 268, w - 64);
  });
}

function quadroTexture() {
  return canvasTexture(1024, 512, (ctx, w, h) => {
    ctx.fillStyle = '#E5F0ED'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#334155'; ctx.lineWidth = 16; ctx.strokeRect(8, 8, w - 16, h - 16);
    ctx.fillStyle = '#0F766E'; ctx.textAlign = 'center'; ctx.font = '900 53px sans-serif';
    ctx.fillText('PROJETO LÁZARO', w / 2, 96);
    const labels = ['TORRE D\'ÁGUA', 'VÍRUS', 'LÁZARO'];
    const xs = [190, 510, 830];
    for (let i = 0; i < labels.length; i++) {
      ctx.fillStyle = i === 1 ? '#FECACA' : '#A7F3D0'; ctx.fillRect(xs[i] - 145, 188, 290, 148);
      ctx.strokeStyle = '#334155'; ctx.lineWidth = 6; ctx.strokeRect(xs[i] - 145, 188, 290, 148);
      ctx.fillStyle = '#172A38'; ctx.font = '900 34px sans-serif'; ctx.fillText(labels[i], xs[i], 273, 272);
      if (i < 2) {
        ctx.strokeStyle = '#B45309'; ctx.lineWidth = 15;
        ctx.beginPath(); ctx.moveTo(xs[i] + 155, 260); ctx.lineTo(xs[i + 1] - 164, 260); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(xs[i + 1] - 178, 245); ctx.lineTo(xs[i + 1] - 158, 260);
        ctx.lineTo(xs[i + 1] - 178, 275); ctx.stroke();
      }
    }
    ctx.fillStyle = '#475569'; ctx.font = '700 30px monospace';
    ctx.fillText('ANTÍDOTO / AMOSTRA 00', w / 2, 428);
  });
}

function cftvTexture(nome, indice) {
  return canvasTexture(512, 288, (ctx, w, h) => {
    ctx.fillStyle = '#081416'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#44616A'; ctx.lineWidth = 6; ctx.strokeRect(4, 4, w - 8, h - 8);
    ctx.strokeStyle = '#29464A'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(0, 215); ctx.lineTo(250, 115 + indice * 8);
    ctx.lineTo(w, 215); ctx.stroke();
    for (let i = 0; i < 6; i++) {
      ctx.strokeStyle = '#183238'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, 30 + i * 35); ctx.lineTo(w, 30 + i * 35); ctx.stroke();
    }
    ctx.fillStyle = indice === 5 ? '#F87171' : '#67E8F9';
    ctx.font = '900 37px monospace'; ctx.textAlign = 'left';
    ctx.fillText(nome, 24, 58, w - 48);
    ctx.fillStyle = '#F87171'; ctx.beginPath(); ctx.arc(465, 43, 12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#A7C6C4'; ctx.font = '700 21px monospace';
    ctx.fillText(`CAM 0${indice + 1}   REC`, 24, 263);
  });
}

function rackTexture(seed) {
  const tex = canvasTexture(256, 1024, () => {});
  const ctx = tex.image.getContext('2d');
  let last = -1;
  function update(t) {
    const phase = Math.floor(t * 3 + seed);
    if (phase === last) return;
    last = phase;
    ctx.fillStyle = '#090E16'; ctx.fillRect(0, 0, 256, 1024);
    for (let row = 0; row < 13; row++) {
      const y = 32 + row * 75;
      ctx.fillStyle = '#1E293B'; ctx.fillRect(12, y, 232, 58);
      ctx.fillStyle = '#334155'; ctx.fillRect(24, y + 15, 128, 12);
      ctx.fillStyle = (row + phase + seed) % 5 === 0 ? '#EF4444' : '#22C55E';
      ctx.fillRect(182, y + 17, 18, 18);
      ctx.fillStyle = (row + phase) % 3 === 0 ? '#F87171' : '#86EFAC';
      ctx.fillRect(211, y + 17, 17, 18);
    }
    tex.needsUpdate = true;
  }
  update(0);
  return { tex, update };
}

function pisoEP(root, cor = '#475569') {
  addProp(root, new THREE.PlaneGeometry(22, 22),
    new THREE.MeshLambertMaterial({ map: criarTextura('piso_azulejo', { cor, repeatX: 8, repeatY: 8 }) }),
    [0, 0, 0], { rot: [-Math.PI / 2, 0, 0], cast: false });
}

function paredesEP(root, cor = '#5B6B78', fundo = -6.1) {
  const mat = new THREE.MeshLambertMaterial({ map: criarTextura('parede_estilizada', { cor }) });
  addProp(root, new THREE.BoxGeometry(22, 8, 0.4), mat, [0, 4, fundo], { cast: false });
  addProp(root, new THREE.BoxGeometry(0.45, 8, 22), mat, [-7.5, 4, 0], { cast: false });
  addProp(root, new THREE.BoxGeometry(0.45, 8, 22), mat, [7.5, 4, 0], { cast: false });
  addProp(root, new THREE.PlaneGeometry(22, 22), mLamb('#253441'), [0, 7.7, 0], { rot: [Math.PI / 2, 0, 0], cast: false });
}

function iluminar(root, quente = '#FBBF24', frio = '#67E8F9') {
  root.add(new THREE.AmbientLight('#A5B4C5', 0.95));
  const cold = new THREE.PointLight(frio, 2.8, 19);
  cold.position.set(-3.8, 5.6, -3.4); root.add(cold);
  const warm = new THREE.PointLight(quente, 3.1, 17);
  warm.position.set(3.2, 5.0, 0.8); root.add(warm);
}

export function construirCenarioNivel2Lazaro(scene, root, cenarioId, opts = {}) {
  if (cenarioId === 'nivel2_corredor_contencao') {
    const alerta = Boolean(opts.alertaVermelho);
    iluminar(root, alerta ? '#EF4444' : '#FBBF24', '#7DD3FC');
    pisoEP(root, '#667580'); paredesEP(root, '#778692', -8.2);
    const metal = mLamb('#334155');
    // Faixa axial e quatro arcos: repetição em Z cria a perspectiva do túnel.
    addProp(root, new THREE.PlaneGeometry(1.2, 17), new THREE.MeshBasicMaterial({ map: faixaTexture() }),
      [0, 0.025, -1.6], { rot: [-Math.PI / 2, 0, 0], cast: false });
    for (const z of [2.0, -1.0, -4.0, -7.0]) {
      addProp(root, new THREE.BoxGeometry(0.3, 6.4, 0.46), metal, [-5.7, 3.2, z], { outline: true });
      addProp(root, new THREE.BoxGeometry(0.3, 6.4, 0.46), metal, [5.7, 3.2, z], { outline: true });
      addProp(root, new THREE.BoxGeometry(11.7, 0.35, 0.46), metal, [0, 6.45, z], { outline: true });
    }
    // Vidro lateral voltado para a câmera e tanques visíveis em silhueta.
    addProp(root, new THREE.BoxGeometry(4.1, 3.0, 0.18), metal, [-4.3, 3.7, -4.75], { outline: true });
    addProp(root, new THREE.PlaneGeometry(3.8, 2.7),
      new THREE.MeshPhongMaterial({ color: '#7DD3FC', transparent: true, opacity: 0.34, shininess: 110, depthWrite: false, side: THREE.DoubleSide }),
      [-4.3, 3.7, -4.62], { cast: false });
    for (const x of [-5.2, -3.5]) {
      addProp(root, new THREE.CylinderGeometry(0.47, 0.47, 2.25, 16), mLamb('#1E4051'), [x, 3.4, -5.1], { cast: false });
    }
    addProp(root, new THREE.PlaneGeometry(5.1, 1.05),
      new THREE.MeshBasicMaterial({ map: placaTexture('NÍVEL -2 · CONTENÇÃO', 'ACESSO BIOLÓGICO') }),
      [0, 6.75, -7.95], { cast: false });
    addProp(root, new THREE.BoxGeometry(3.6, 5.0, 0.35), metal, [0, 2.5, -7.85], { outline: true });
    addProp(root, new THREE.BoxGeometry(2.9, 4.45, 0.13), mLamb('#6B7F8E'), [0, 2.45, -7.62], { outline: true });
    addProp(root, new THREE.BoxGeometry(0.16, 3.8, 0.16), mBrilho(alerta ? '#EF4444' : '#4ADE80'),
      [1.23, 2.5, -7.52], { cast: false });
    for (const x of [-3.1, 3.1]) {
      addProp(root, new THREE.CylinderGeometry(0.13, 0.13, 16, 10), mLamb('#64748B'),
        [x, 7.12, -1], { rot: [Math.PI / 2, 0, 0] });
    }
    for (const x of [-5.5, 5.5]) {
      addProp(root, new THREE.BoxGeometry(0.46, 6.8, 0.46), mLamb('#475569'),
        [x, 3.4, 4.1], { outline: true, fg: true });
    }
    return true;
  }

  if (cenarioId === 'nivel2_lab_tia_marlene') {
    iluminar(root, '#FDBA74', '#22D3EE');
    pisoEP(root, '#536D79'); paredesEP(root, '#617587');
    for (const x of [-3.5, 3.5]) {
      addProp(root, new THREE.BoxGeometry(2.7, 0.12, 0.28), mBrilho('#D9F8FF'), [x, 7.52, -1.8], { cast: false });
    }
    // Três cápsulas com líquido ciano, bolhas e invólucro de vidro.
    for (const x of [-4.2, 0, 4.2]) {
      addProp(root, new THREE.CylinderGeometry(1.02, 1.02, 0.28, 20), mLamb('#344957'), [x, 0.72, -4.65], { outline: true });
      addProp(root, new THREE.CylinderGeometry(0.78, 0.78, 3.5, 20), mBrilho('#0891B2', 0.5), [x, 2.6, -4.65], { cast: false });
      addProp(root, new THREE.CylinderGeometry(0.98, 0.98, 3.95, 24),
        new THREE.MeshPhongMaterial({ color: '#BDF4FF', transparent: true, opacity: 0.28, shininess: 120, depthWrite: false, side: THREE.DoubleSide }),
        [x, 2.65, -4.65], { cast: false });
      addProp(root, new THREE.SphereGeometry(0.18, 12, 10), mBrilho('#D9FFFF', 0.75),
        [x + 0.27, 3.2, -3.98], { cast: false });
    }
    addProp(root, new THREE.BoxGeometry(5.7, 0.28, 1.7), mLamb('#9CAEB9'), [0, 1.55, 0.4], { outline: true });
    for (const x of [-2.55, 2.55]) addProp(root, new THREE.BoxGeometry(0.3, 1.45, 1.4), mLamb('#334155'), [x, 0.75, 0.4]);
    for (const [x, title, detail] of [[-1.38, 'AMOSTRA 00', 'PEDRINHO'], [1.38, 'ANTÍDOTO: 87%', 'SÍNTESE ATIVA']]) {
      addProp(root, new THREE.BoxGeometry(2.45, 1.38, 0.16), mLamb('#192D37'), [x, 2.55, -0.08], { outline: true });
      addProp(root, new THREE.PlaneGeometry(2.28, 1.2), new THREE.MeshBasicMaterial({ map: telaTexture(title, detail) }),
        [x, 2.55, 0.015], { cast: false });
    }
    addProp(root, new THREE.BoxGeometry(0.35, 3.8, 1.3), mLamb('#334155'), [-6.7, 2.1, -2.8], { outline: true });
    addProp(root, new THREE.BoxGeometry(1.5, 0.18, 1.3), mLamb('#475569'), [-6.1, 2.1, -2.8]);
    for (const x of [-6.4, -5.9, -5.4]) {
      addProp(root, new THREE.CylinderGeometry(0.13, 0.16, 0.6, 10), mBrilho('#4ADE80'), [x, 2.5, -2.8], { cast: false });
    }
    addProp(root, new THREE.PlaneGeometry(3.3, 1.65), new THREE.MeshBasicMaterial({ map: quadroTexture() }),
      [5.35, 4.95, -5.86], { cast: false });
    addProp(root, new THREE.CylinderGeometry(0.18, 0.24, 0.42, 10), mBrilho('#FDE68A'),
      [2.25, 1.91, 1.05], { cast: false });
    addProp(root, new THREE.BoxGeometry(1.5, 0.9, 1.05), mLamb('#475569'), [-5.3, 0.45, 3.2], { outline: true, fg: true });
    return true;
  }

  if (cenarioId === 'nivel2_sala_servidores') {
    iluminar(root, '#F87171', '#60A5FA');
    pisoEP(root, '#394C5A'); paredesEP(root, '#526578');
    const rackUpdates = [];
    for (const [x, z] of [[-5.8, -3.6], [-5.8, 0.15], [5.8, -3.6], [5.8, 0.15]]) {
      addProp(root, new THREE.BoxGeometry(1.55, 5.25, 1.35), mLamb('#101820'), [x, 2.68, z], { outline: true });
      const rack = rackTexture(rackUpdates.length);
      addProp(root, new THREE.PlaneGeometry(1.34, 4.9), new THREE.MeshBasicMaterial({ map: rack.tex }),
        [x, 2.68, z + 0.69], { cast: false });
      rackUpdates.push(rack.update);
    }
    // Seis monitores independentes de CFTV na parede frontal.
    const cameras = ['RUA', 'QUINTAL', 'NÍVEL -1', 'CORREDOR', 'LAB', 'NÍVEL -3: ALERTA'];
    cameras.forEach((name, i) => {
      const x = (i % 3 - 1) * 2.85;
      const y = i < 3 ? 5.42 : 3.55;
      addProp(root, new THREE.BoxGeometry(2.65, 1.65, 0.18), mLamb('#111827'), [x, y, -5.75], { outline: true });
      addProp(root, new THREE.PlaneGeometry(2.47, 1.48), new THREE.MeshBasicMaterial({ map: cftvTexture(name, i) }),
        [x, y, -5.64], { cast: false });
    });
    addProp(root, new THREE.BoxGeometry(4.8, 0.24, 1.55), mLamb('#475569'), [0, 1.27, 1.5], { outline: true });
    addProp(root, new THREE.BoxGeometry(4.35, 1.1, 1.2), mLamb('#1E293B'), [0, 0.61, 1.5], { outline: true });
    addProp(root, new THREE.BoxGeometry(1.65, 0.06, 0.52), mLamb('#9CA3AF'), [-0.7, 1.43, 1.55], { outline: true });
    addProp(root, new THREE.CylinderGeometry(0.045, 0.045, 0.85, 8), mLamb('#334155'), [1.35, 1.85, 1.35], { rot: [0, 0, -0.36] });
    addProp(root, new THREE.SphereGeometry(0.12, 10, 8), mLamb('#111827'), [1.49, 2.25, 1.35]);
    addProp(root, new THREE.CylinderGeometry(0.29, 0.36, 0.42, 14), mBrilho('#EF4444'), [0, 7.35, 0.3], { cast: false });
    for (const x of [-4.6, 4.6]) {
      addProp(root, new THREE.BoxGeometry(0.14, 3.4, 0.14), mLamb('#94A3B8'), [x, 1.7, 3.7], { outline: true, fg: true });
    }
    for (const y of [0.72, 2.52]) {
      addProp(root, new THREE.BoxGeometry(9.35, 0.12, 0.14), mLamb('#64748B'),
        [0, y, 3.7], { outline: true, fg: true });
    }
    // O construtor principal incorpora esta atualização ao update(t) do cenário.
    root.userData.update = (t) => { for (const update of rackUpdates) update(t); };
    return true;
  }

  if (cenarioId === 'nivel2_camara_cura') {
    iluminar(root, '#FBBF24', '#34D399');
    const floorMat = new THREE.MeshLambertMaterial({ map: criarTextura('piso_azulejo', { cor: '#334155', repeatX: 8, repeatY: 8 }) });
    addProp(root, new THREE.CylinderGeometry(6.55, 6.55, 0.16, 8), floorMat, [0, -0.06, -0.7], { cast: false });
    paredesEP(root, '#506271', -6.5);
    // Facetas reforçadas sugerem a câmara circular além do piso octogonal.
    for (const [x, a] of [[-5.9, -0.32], [-3.5, -0.14], [3.5, 0.14], [5.9, 0.32]]) {
      addProp(root, new THREE.BoxGeometry(0.33, 7.1, 0.58), mLamb('#758699'), [x, 3.55, -6.04], { rot: [0, a, 0], outline: true });
    }
    const ringTex = canvasTexture(1024, 1024, (ctx, w, h) => {
      const cx = w / 2, cy = h / 2;
      for (let i = 0; i < 16; i++) {
        const a = i * Math.PI / 8, b = (i + 1) * Math.PI / 8;
        ctx.fillStyle = i % 2 ? '#1A1C20' : '#FACC15';
        ctx.beginPath(); ctx.arc(cx, cy, 405, a, b); ctx.arc(cx, cy, 325, b, a, true);
        ctx.closePath(); ctx.fill();
      }
    });
    addProp(root, new THREE.PlaneGeometry(8.1, 8.1), new THREE.MeshBasicMaterial({ map: ringTex, transparent: true, depthWrite: false }),
      [0, 0.035, -0.7], { rot: [-Math.PI / 2, 0, 0], cast: false });
    addProp(root, new THREE.CylinderGeometry(1.33, 1.5, 0.9, 8), mLamb('#52677A'), [0, 0.47, -0.7], { outline: true });
    addProp(root, new THREE.CylinderGeometry(1.12, 1.12, 0.18, 20), mBrilho('#34D399'), [0, 0.99, -0.7], { cast: false });
    addProp(root, new THREE.CylinderGeometry(0.69, 0.69, 2.65, 20),
      new THREE.MeshPhongMaterial({ color: '#CFFAFE', transparent: true, opacity: 0.32, shininess: 120, depthWrite: false, side: THREE.DoubleSide }),
      [0, 2.4, -0.7], { cast: false });
    for (const y of [1.1, 3.76]) {
      addProp(root, new THREE.CylinderGeometry(0.79, 0.79, 0.17, 20), mLamb('#64748B'), [0, y, -0.7], { outline: true });
    }
    // Frasco da cura suspenso no centro do cilindro blindado.
    addProp(root, new THREE.CylinderGeometry(0.23, 0.23, 0.68, 14), mBrilho('#4ADE80'), [0, 2.15, -0.7], { cast: false });
    addProp(root, new THREE.CylinderGeometry(0.29, 0.29, 0.14, 12), mLamb('#FDE68A'), [0, 2.57, -0.7]);
    addProp(root, new THREE.SphereGeometry(0.24, 14, 10), mBrilho('#A7F3D0', 0.65), [0, 2.17, -0.7], { cast: false });
    const spot = new THREE.SpotLight('#FDE68A', 5, 13, Math.PI / 7, 0.55);
    spot.position.set(0, 7.1, -0.7); spot.target.position.set(0, 1.5, -0.7);
    root.add(spot, spot.target);
    addProp(root, new THREE.ConeGeometry(1.55, 4.9, 20), mBrilho('#FDE68A', 0.1),
      [0, 4.7, -0.7], { cast: false });
    addProp(root, new THREE.PlaneGeometry(6.1, 0.95),
      new THREE.MeshBasicMaterial({ map: placaTexture('PROJETO LÁZARO', 'CÂMARA CENTRAL', '#A7F3D0') }),
      [0, 6.7, -6.24], { cast: false });
    // Escotilha selada, fresta vermelha e aviso no piso à direita/frente.
    addProp(root, new THREE.CylinderGeometry(1.35, 1.35, 0.13, 8), mLamb('#17212B'), [4.55, 0.055, 1.95], { outline: true });
    addProp(root, new THREE.CylinderGeometry(1.17, 1.17, 0.17, 8), mLamb('#718092'), [4.55, 0.14, 1.95], { outline: true });
    addProp(root, new THREE.BoxGeometry(1.75, 0.045, 0.11), mBrilho('#EF4444'), [4.55, 0.24, 1.94], { cast: false });
    addProp(root, new THREE.TorusGeometry(0.37, 0.07, 8, 16), mLamb('#1E293B'),
      [4.55, 0.28, 1.95], { rot: [-Math.PI / 2, 0, 0], outline: true });
    addProp(root, new THREE.PlaneGeometry(2.35, 0.58),
      new THREE.MeshBasicMaterial({ map: placaTexture('NÍVEL -3 · NÃO ABRIR', '', '#F87171') }),
      [4.55, 0.245, 3.05], { rot: [-Math.PI / 2, 0, 0], cast: false });
    for (const x of [-5.4, 5.4]) {
      addProp(root, new THREE.CylinderGeometry(0.37, 0.43, 6.7, 10), mLamb('#475569'),
        [x, 3.35, 3.7], { outline: true, fg: true });
    }
    return true;
  }

  return false;
}
