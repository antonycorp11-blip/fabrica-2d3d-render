/** Quatro dioramas mágicos originais, com fundo, área de ação e primeiro plano. */
import * as THREE from '../../node_modules/three/build/three.module.js';
import { criarTextura } from '../10_texturas/texturas.js';
import { adicionarContorno3D } from '../12_sombras/sombras.js';

export const CENARIOS_MUNDO_BRUXO_META = [
  { id: 'bruxo_quarto_cartas', nome: 'Quarto das Cartas Flutuantes 3D', ambiente: 'escritorio_quente', uso: 'Manhã de Tony, chegada de cartas e convite mágico' },
  { id: 'bruxo_plataforma_trem', nome: 'Plataforma do Trem a Vapor 3D', ambiente: 'dia_ensolarado', uso: 'Partida para a escola de magia e despedida na estação' },
  { id: 'bruxo_grande_salao', nome: 'Grande Salão Encantado 3D', ambiente: 'noite_urbana_misterio', uso: 'Banquete, cerimônia e encontro sob o teto estrelado' },
  { id: 'bruxo_corredor_proibido', nome: 'Corredor Proibido do Castelo 3D', ambiente: 'noite_urbana_misterio', uso: 'Exploração do terceiro andar e porta trancada' },
];

const mat = (cor) => new THREE.MeshLambertMaterial({ color: cor });
const glow = (cor, opacity = 1) => new THREE.MeshBasicMaterial({ color: cor, fog: false, transparent: opacity < 1, opacity, depthWrite: opacity === 1, side: THREE.DoubleSide });

function prop(parent, geo, material, pos = [0, 0, 0], opts = {}) {
  const mesh = new THREE.Mesh(geo, material);
  mesh.position.set(...pos);
  if (opts.rot) mesh.rotation.set(...opts.rot);
  if (opts.scale) mesh.scale.set(...opts.scale);
  mesh.castShadow = opts.cast !== false;
  mesh.receiveShadow = opts.recv !== false;
  if (opts.outline) adicionarContorno3D(mesh, 1.025);
  if (opts.fg) mesh.userData.isForeground = true;
  parent.add(mesh);
  return mesh;
}
const box = (p, size, m, at, o) => prop(p, new THREE.BoxGeometry(...size), m, at, o);
const cyl = (p, top, bottom, height, m, at, o) => prop(p, new THREE.CylinderGeometry(top, bottom, height, 12), m, at, o);
const ball = (p, radius, m, at, o) => prop(p, new THREE.SphereGeometry(radius, 12, 10), m, at, o);
const plane = (p, size, m, at, o) => prop(p, new THREE.PlaneGeometry(...size), m, at, o);

function texture(w, h, paint) {
  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  paint(canvas.getContext('2d'), w, h);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function sign(title, bg = '#382B27', ink = '#FDE68A') {
  return texture(1024, 256, (ctx, w, h) => {
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = ink; ctx.lineWidth = 16; ctx.strokeRect(13, 13, w - 26, h - 26);
    ctx.fillStyle = ink; ctx.font = '900 75px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(title, w / 2, h / 2, w - 70);
  });
}

function portrait(seed) {
  return texture(256, 384, (ctx, w, h) => {
    ctx.fillStyle = ['#354154', '#473A51', '#365349', '#514735'][seed]; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#9F947F'; ctx.beginPath(); ctx.ellipse(128, 155, 45, 63, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#202A39'; ctx.beginPath(); ctx.ellipse(128, 315, 89, 105, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#D9C592'; ctx.beginPath(); ctx.moveTo(55, 111); ctx.lineTo(128, 47); ctx.lineTo(205, 111); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#D6BA74'; ctx.lineWidth = 9; ctx.strokeRect(7, 7, w - 14, h - 14);
  });
}

function floorAndWalls(root, floorType, floorColor, wallColor, back = -7.5, ceiling = true) {
  plane(root, [22, 22], new THREE.MeshLambertMaterial({ map: criarTextura(floorType, { cor: floorColor, repeatX: 8, repeatY: 8 }) }),
    [0, 0, 0], { rot: [-Math.PI / 2, 0, 0], cast: false });
  const wall = new THREE.MeshLambertMaterial({ map: criarTextura('parede_estilizada', { cor: wallColor }) });
  box(root, [22, 8, 0.45], wall, [0, 4, back], { cast: false });
  box(root, [0.45, 8, 22], wall, [-7.5, 4, 0], { cast: false });
  box(root, [0.45, 8, 22], wall, [7.5, 4, 0], { cast: false });
  if (ceiling) plane(root, [22, 22], mat(wallColor), [0, 7.85, 0], { rot: [Math.PI / 2, 0, 0], cast: false });
}

function light(root, warm, cool, ambient = '#A8B8C7') {
  root.add(new THREE.AmbientLight(ambient, 1.05));
  const a = new THREE.PointLight(warm, 3.3, 19); a.position.set(3.8, 5.8, 0.8); root.add(a);
  const b = new THREE.PointLight(cool, 2.3, 20); b.position.set(-4.8, 5.1, -5.2); root.add(b);
}

function envelope(root, x, y, z, i, fg = false) {
  const g = new THREE.Group(); g.position.set(x, y, z);
  g.rotation.set((i % 5 - 2) * 0.17, i * 0.43, (i % 7 - 3) * 0.14);
  const cream = mat('#FEF3C7');
  box(g, [0.72, 0.045, 0.46], cream, [0, 0, 0], { fg });
  const flap = prop(g, new THREE.ConeGeometry(0.37, 0.32, 3), cream, [0, 0.042, 0.08], { rot: [-Math.PI / 2, 0, 0], fg });
  flap.scale.set(1, 1, 0.08);
  cyl(g, 0.085, 0.085, 0.015, glow('#DC2626'), [0, 0.072, 0.13], { fg, cast: false });
  root.add(g); return g;
}

function room(root) {
  light(root, '#FFD18B', '#8DD3FF', '#C7B6A0');
  floorAndWalls(root, 'madeira_tabuas', '#845B37', '#B79A7C', -7.2);
  // Morning sky, open shutters and a translucent wedge of sunlight.
  box(root, [3.95, 3.7, 0.17], mat('#5B3D28'), [-3.85, 4.65, -6.92], { outline: true });
  plane(root, [3.62, 3.35], glow('#A6DAFF'), [-3.85, 4.65, -6.81], { cast: false });
  box(root, [0.17, 3.35, 0.16], mat('#F6D8A4'), [-3.85, 4.65, -6.69]);
  box(root, [1.18, 3.48, 0.13], mat('#7A4F2E'), [-1.38, 4.65, -6.45], { rot: [0, -0.8, 0] });
  prop(root, new THREE.ConeGeometry(1.7, 5.4, 4), glow('#FFE8A0', 0.11),
    [-2.6, 3.0, -4.65], { rot: [0.45, 0, -0.52], cast: false });
  plane(root, [4.1, 5.5], glow('#FFE8A0', 0.14), [-1.95, 2.75, -3.95], { rot: [-Math.PI / 2, 0, -0.43], cast: false });
  plane(root, [4.3, 3.1], mat('#234E81'), [0.3, 0.025, 1.1], { rot: [-Math.PI / 2, 0, 0], cast: false });
  // Bed, pillow and folded blanket occupy the action plane.
  box(root, [3.55, 0.42, 2.38], mat('#6C422A'), [3.4, 0.72, -3.9], { outline: true });
  box(root, [3.7, 1.35, 0.2], mat('#724A2D'), [3.4, 1.47, -5.12], { outline: true });
  box(root, [3.26, 0.22, 2.0], mat('#DDD0AC'), [3.4, 1.02, -3.87]);
  box(root, [1.18, 0.19, 0.68], mat('#FFF8E7'), [2.4, 1.2, -4.62]);
  box(root, [3.2, 0.09, 0.9], mat('#2F5D89'), [3.4, 1.16, -2.94]);
  // Bookshelf and hearth form a warm corner.
  box(root, [1.45, 4.1, 0.9], mat('#513720'), [6.25, 2.08, -5.7], { outline: true });
  for (const y of [1.1, 2.1, 3.1]) box(root, [1.3, 0.12, 0.88], mat('#A9773E'), [6.25, y, -5.2]);
  for (let i = 0; i < 7; i++) box(root, [0.12, 0.57 + i % 3 * 0.13, 0.35], mat(['#1F526A', '#B65539', '#D8B464'][i % 3]), [5.74 + i * 0.16, 1.47, -5.05]);
  box(root, [2.15, 1.65, 0.75], mat('#8A6B50'), [-6.0, 0.83, -4.65], { outline: true });
  box(root, [1.55, 0.95, 0.05], mat('#302B2A'), [-6.0, 0.8, -4.21]);
  ball(root, 0.29, glow('#FFAF45'), [-6.0, 0.66, -4.11], { cast: false });
  box(root, [2.4, 0.21, 0.9], mat('#6A442A'), [-2.6, 1.1, 2.1], { outline: true, fg: true });
  for (const x of [-3.5, -1.7]) box(root, [0.16, 1.0, 0.16], mat('#513720'), [x, 0.55, 2.1], { fg: true });
  // Ten landed letters and sixteen letters in a rising arc. A few cross the camera plane.
  const flying = [];
  for (let i = 0; i < 26; i++) {
    const landed = i < 10;
    const a = (i - 10) / 15;
    const x = landed ? -5.5 + (i % 5) * 2.3 : -5.0 + a * 10.0;
    const y = landed ? 0.1 : 2.05 + 2.5 * Math.sin(Math.PI * a) + (i % 3) * 0.23;
    const z = landed ? 0.65 + Math.floor(i / 5) * 1.3 : -3.8 + a * 6.4;
    const letter = envelope(root, x, y, z, i, z > 2.0);
    if (!landed) flying.push({ letter, y, phase: i * 0.74 });
  }
  root.userData.update = (t) => { for (const f of flying) f.letter.position.y = f.y + Math.sin(t * 1.8 + f.phase) * 0.12; };
}

function platform(root) {
  light(root, '#FFCE73', '#8EC5F4', '#C5CBD0');
  floorAndWalls(root, 'piso_azulejo', '#938D7D', '#8C654B', -8.2, false);
  // Masonry arcade and its original station sign.
  const brick = new THREE.MeshLambertMaterial({ map: criarTextura('tijolo_estilizado', { cor: '#955C43', repeatX: 3, repeatY: 3 }) });
  for (const x of [-6.1, -2.1, 2.1, 6.1]) {
    box(root, [0.75, 7.0, 0.8], brick, [x, 3.5, -7.55], { outline: true });
    box(root, [1.08, 0.35, 1.1], mat('#B38C70'), [x, 7.05, -7.55]);
  }
  for (const x of [-4.1, 0, 4.1]) prop(root, new THREE.TorusGeometry(2.05, 0.28, 8, 20, Math.PI), brick,
    [x, 5.66, -7.38], { cast: false });
  plane(root, [4.7, 1.12], new THREE.MeshBasicMaterial({ map: sign('PLATAFORMA 9 ¾', '#332A27', '#F7D58C') }), [0, 6.72, -7.06], { cast: false });
  // Iron canopy, Victorian posts and rails along the right.
  for (const z of [-5.2, -1.5, 2.2]) {
    cyl(root, 0.15, 0.19, 6.5, mat('#2C3540'), [-5.95, 3.25, z], { outline: true });
    ball(root, 0.23, mat('#B38745'), [-5.95, 6.55, z]);
    box(root, [11.2, 0.18, 0.2], mat('#2C3540'), [0, 6.45, z]);
  }
  box(root, [12.5, 0.18, 8.8], mat('#4B555B'), [0, 6.75, -1.5]);
  for (const x of [3.9, 5.2]) box(root, [0.12, 0.08, 14], mat('#48505A'), [x, 0.08, -1.3]);
  for (const z of [-6.5, -3.7, -0.9, 1.9, 4.7]) box(root, [2.2, 0.13, 0.22], mat('#5B4739'), [4.55, 0.035, z]);
  // Red and black locomotive: boiler, cabin, smokestack, lamp and six puffs.
  const red = mat('#A82728'), black = mat('#1A2028'), gold = mat('#CE9B4B');
  const engine = new THREE.Group(); engine.position.set(4.25, 0, -3.35); root.add(engine);
  box(engine, [3.4, 0.4, 1.38], black, [0, 1.05, 0], { outline: true });
  cyl(engine, 0.88, 0.88, 2.75, red, [0.55, 2.0, 0], { rot: [0, 0, Math.PI / 2], outline: true });
  box(engine, [1.2, 2.3, 1.55], red, [-1.68, 2.14, 0], { outline: true });
  box(engine, [0.72, 0.72, 0.06], glow('#8DC7EC'), [-1.69, 2.5, 0.81]);
  cyl(engine, 0.2, 0.27, 0.9, black, [1.2, 3.18, 0]);
  cyl(engine, 0.37, 0.2, 0.24, gold, [1.2, 3.66, 0]);
  cyl(engine, 0.25, 0.25, 0.12, glow('#FFE887'), [2.02, 2.1, 0], { rot: [0, 0, Math.PI / 2], cast: false });
  for (const x of [-1.25, 0, 1.25]) for (const z of [-0.78, 0.78]) {
    cyl(engine, 0.42, 0.42, 0.12, black, [x, 0.65, z], { rot: [Math.PI / 2, 0, 0], outline: true });
    cyl(engine, 0.18, 0.18, 0.13, gold, [x, 0.65, z * 1.09], { rot: [Math.PI / 2, 0, 0] });
  }
  const steam = [];
  for (let i = 0; i < 6; i++) {
    const puff = ball(root, 0.35 + i * 0.09, glow('#F5F7F9', 0.85), [5.45 + Math.sin(i * 1.3) * 0.45, 4.0 + i * 0.55, -3.35 - i * 0.16], { cast: false });
    steam.push({ puff, y: puff.position.y, phase: i });
  }
  // Luggage cart and open cage in the foreground.
  box(root, [2.0, 0.16, 1.0], mat('#8A5633'), [-3.8, 0.93, 3.3], { outline: true, fg: true });
  for (const x of [-4.55, -3.05]) cyl(root, 0.27, 0.27, 0.14, black, [x, 0.46, 3.75], { rot: [Math.PI / 2, 0, 0], fg: true });
  box(root, [1.25, 0.83, 0.68], mat('#67472E'), [-4.18, 1.42, 3.3], { outline: true, fg: true });
  for (const x of [-4.75, -3.61]) box(root, [0.06, 0.85, 0.75], gold, [x, 1.43, 3.3], { fg: true });
  cyl(root, 0.39, 0.39, 0.14, gold, [-3.25, 1.12, 3.25], { fg: true });
  for (const x of [-3.55, -3.25, -2.95]) cyl(root, 0.027, 0.027, 0.72, gold, [x, 1.52, 3.25], { fg: true });
  ball(root, 0.42, gold, [-3.25, 1.91, 3.25], { scale: [1, 0.22, 1], fg: true });
  root.userData.update = (t) => { for (const s of steam) s.puff.position.y = s.y + Math.sin(t * 1.2 + s.phase) * 0.13; };
}

function candle(root, x, y, z, i, fg = false) {
  const g = new THREE.Group(); g.position.set(x, y, z); root.add(g);
  cyl(g, 0.085, 0.085, 0.64, mat('#FFF8E9'), [0, 0, 0], { fg });
  cyl(g, 0.012, 0.012, 0.12, mat('#3A3129'), [0, 0.37, 0], { fg });
  prop(g, new THREE.ConeGeometry(0.115, 0.32, 8), glow('#FFC952'), [0, 0.58, 0], { fg, cast: false });
  return { g, y, phase: i * 0.67 };
}

function hall(root) {
  light(root, '#FFC36B', '#6CA8FF', '#8392B8');
  floorAndWalls(root, 'piso_azulejo', '#687280', '#586170', -8.2, false);
  // Stone ribs, original stained glass and a roof of stars.
  for (const x of [-6.6, -3.3, 0, 3.3, 6.6]) box(root, [0.35, 7.5, 0.55], mat('#89919A'), [x, 3.75, -7.65], { outline: true });
  for (const x of [-4.95, -1.65, 1.65, 4.95]) {
    box(root, [1.64, 4.3, 0.07], glow('#174C84'), [x, 4.15, -7.36]);
    prop(root, new THREE.ConeGeometry(0.82, 1.1, 4), glow('#E2BA69'), [x, 6.18, -7.26], { rot: [0, 0, Math.PI / 4], cast: false });
    box(root, [0.09, 4.3, 0.08], glow('#EBC771'), [x, 4.15, -7.23]);
    for (const y of [3.25, 4.85]) box(root, [1.64, 0.08, 0.08], glow('#EBC771'), [x, y, -7.22]);
  }
  plane(root, [22, 22], glow('#0C1D41'), [0, 7.8, 0], { rot: [Math.PI / 2, 0, 0], cast: false });
  ball(root, 0.53, glow('#F4E9B0'), [-3.5, 7.39, -4.3], { scale: [1, 0.2, 1], cast: false });
  for (let i = 0; i < 38; i++) {
    ball(root, 0.025 + i % 3 * 0.012, glow(i % 4 ? '#FFF0BC' : '#A8D9FF'),
      [-6.5 + (i * 3.71 % 13), 7.52, -7 + (i * 2.57 % 12)], { cast: false });
  }
  const colors = [['#A5272B', '#EBC56E'], ['#1D684B', '#D9E3E9'], ['#235A91', '#AD7B4F'], ['#D8B842', '#222734']];
  colors.forEach(([base, stripe], i) => {
    const x = -5.7 + i * 3.8;
    box(root, [1.25, 2.8, 0.05], mat(base), [x, 5.75, -7.04]);
    box(root, [0.21, 2.65, 0.055], mat(stripe), [x, 5.75, -7.0]);
    box(root, [1.1, 0.18, 0.055], mat(stripe), [x, 5.65, -6.99]);
  });
  // Two banquet tables flanking a wide clear central aisle (-2.3..+2.3), plus stone dais & foreground corner pillars.
  for (const x of [-3.45, 3.45]) {
    box(root, [1.85, 0.22, 5.6], mat('#6B442D'), [x, 1.02, -2.2], { outline: true });
    for (const z of [-4.45, 0.15]) for (const dx of [-0.72, 0.72]) box(root, [0.2, 0.96, 0.2], mat('#4E3425'), [x + dx, 0.5, z]);
    for (const z of [-3.8, -2.1, -0.4]) {
      cyl(root, 0.12, 0.07, 0.27, mat('#D7AA50'), [x - 0.38, 1.28, z]);
      cyl(root, 0.12, 0.07, 0.27, mat('#D7AA50'), [x + 0.38, 1.28, z]);
    }
  }
  for (const x of [-5.55, 5.55]) {
    box(root, [0.52, 7.2, 0.6], mat('#737C88'), [x, 3.6, 2.55], { outline: true, fg: true });
  }
  const hallGlow = new THREE.PointLight('#FFC966', 1.1, 14);
  hallGlow.position.set(0, 4.2, -1.5); root.add(hallGlow);
  box(root, [3.7, 0.65, 1.6], mat('#8C949C'), [0, 0.33, -6.14], { outline: true });
  box(root, [1.35, 1.5, 0.9], mat('#687683'), [0, 1.4, -6.4], { outline: true });
  cyl(root, 0.37, 0.37, 0.15, mat('#67452D'), [1.2, 1.12, -5.8]);
  for (const x of [0.95, 1.45]) box(root, [0.09, 0.85, 0.09], mat('#67452D'), [x, 0.67, -5.8]);
  const floating = [];
  for (let i = 0; i < 24; i++) {
    const x = -5.75 + (i % 8) * 1.64;
    const z = -5.7 + Math.floor(i / 8) * 3.45;
    const y = 3.35 + (i * 5 % 6) * 0.45;
    floating.push(candle(root, x, y, z, i, z > 1.0));
  }
  root.userData.update = (t) => { for (const c of floating) c.g.position.y = c.y + Math.sin(t * 1.6 + c.phase) * 0.1; };
}

function corridor(root) {
  light(root, '#F49A49', '#6F9DE6', '#7C8DAE');
  floorAndWalls(root, 'piso_azulejo', '#68717C', '#606B78', -8.2);
  const stone = mat('#7C8791'), dark = mat('#28343E'), gold = mat('#C9A55F');
  for (const z of [2.9, 0.1, -2.7, -5.5]) {
    for (const x of [-5.7, 5.7]) box(root, [0.48, 6.65, 0.66], stone, [x, 3.33, z], { outline: true, fg: z > 2 });
    box(root, [11.9, 0.38, 0.66], stone, [0, 6.65, z], { outline: true, fg: z > 2 });
    for (const x of [-3.1, 3.1]) box(root, [0.32, 0.32, 0.8], stone, [x, 6.48, z], { rot: [0, 0, x < 0 ? -0.45 : 0.45], fg: z > 2 });
  }
  // Six sconces, each with warm local light against the blue stone ambient.
  for (const z of [1.65, -1.1, -3.85]) for (const x of [-7.16, 7.16]) {
    box(root, [0.6, 0.12, 0.18], dark, [x, 3.42, z], { fg: z > 1 });
    cyl(root, 0.12, 0.19, 0.31, gold, [x > 0 ? x - 0.2 : x + 0.2, 3.75, z], { fg: z > 1 });
    prop(root, new THREE.ConeGeometry(0.16, 0.48, 8), glow('#FF9E36'), [x > 0 ? x - 0.2 : x + 0.2, 4.13, z], { fg: z > 1, cast: false });
    const torch = new THREE.PointLight('#FF9A3D', 1.15, 4.2);
    torch.position.set(x > 0 ? x - 0.7 : x + 0.7, 4.0, z); root.add(torch);
  }
  // Abstract portraits, painted solely with canvas primitives.
  for (let i = 0; i < 4; i++) {
    const x = i % 2 ? 3.45 : -3.45;
    const z = i < 2 ? -7.86 : -7.78;
    box(root, [1.45, 2.15, 0.17], gold, [x + (i < 2 ? 0 : (i % 2 ? 2.05 : -2.05)), 4.2, z], { outline: true });
    plane(root, [1.24, 1.91], new THREE.MeshBasicMaterial({ map: portrait(i) }),
      [x + (i < 2 ? 0 : (i % 2 ? 2.05 : -2.05)), 4.2, z + 0.1], { cast: false });
  }
  // Stone stair rises along the left side without blocking the central aisle.
  for (let i = 0; i < 5; i++) box(root, [2.2, 0.25 + i * 0.34, 0.68], stone, [-5.98, (0.25 + i * 0.34) / 2, -1.4 - i * 0.72], { outline: true });
  // Oak door, metal braces, chains and luminous lock at the vanishing point.
  box(root, [3.15, 5.18, 0.36], dark, [0, 2.59, -7.9], { outline: true });
  box(root, [2.7, 4.82, 0.24], mat('#6E482B'), [0, 2.43, -7.64], { outline: true });
  for (const x of [-0.76, 0, 0.76]) box(root, [0.09, 4.66, 0.08], mat('#8C5F37'), [x, 2.43, -7.47]);
  for (const y of [1.2, 3.65]) box(root, [2.65, 0.13, 0.14], dark, [0, y, -7.43]);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 5; i++) prop(root, new THREE.TorusGeometry(0.16, 0.045, 6, 10), gold,
      [side * (0.7 - i * 0.16), 3.2 - i * 0.35, -7.34], { rot: [0, 0, side * 0.25] });
  }
  box(root, [0.58, 0.68, 0.18], glow('#FBE08B'), [0, 1.78, -7.27], { cast: false, outline: true });
  plane(root, [4.5, 0.86], new THREE.MeshBasicMaterial({ map: sign('3º ANDAR · PROIBIDO', '#2B2830', '#F7CC82') }),
    [0, 6.52, -7.82], { cast: false });
}

export function construirCenarioMundoBruxo(scene, root, cenarioId, opts = {}) {
  if (cenarioId === 'bruxo_quarto_cartas') room(root);
  else if (cenarioId === 'bruxo_plataforma_trem') platform(root);
  else if (cenarioId === 'bruxo_grande_salao') hall(root);
  else if (cenarioId === 'bruxo_corredor_proibido') corridor(root);
  else return false;
  return true;
}
