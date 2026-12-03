/**
 * 02_biblioteca/12_sombras/sombras.js
 * Sistema de ancoragem visual de personagens 2D em cenários 3D:
 * combina sombras projetadas PCFSoft + sombra de contato radial sob os pés
 * garantindo que nenhum personagem 2D pareça "flutuar" no espaço 3D.
 */

import * as THREE from '../../node_modules/three/build/three.module.js';

let contactShadowTex = null;

function getContactShadowTexture() {
  if (contactShadowTex) return contactShadowTex;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(128, 128, 12, 128, 128, 120);
  g.addColorStop(0, 'rgba(18, 14, 24, 0.56)');
  g.addColorStop(0.55, 'rgba(18, 14, 24, 0.26)');
  g.addColorStop(1, 'rgba(18, 14, 24, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  contactShadowTex = new THREE.CanvasTexture(c);
  contactShadowTex.needsUpdate = true;
  return contactShadowTex;
}

export function configurarSombrasRenderer(renderer) {
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
}

/**
 * Cria um decal de sombra de contato 3D (oval suave no plano XZ).
 * Escala e opacidade respondem automaticamente à altura Y (quando o personagem pula!).
 */
export function criarSombraContato(raioX = 0.75, raioZ = 0.45, opacidade = 0.85) {
  const geo = new THREE.PlaneGeometry(raioX * 2, raioZ * 2);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.MeshBasicMaterial({
    map: getContactShadowTexture(),
    transparent: true,
    opacity: opacidade,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.y = 0.015;
  mesh.userData.baseOpacity = opacidade;
  return mesh;
}

export function atualizarSombraPorAltura(shadowMesh, alturaY = 0) {
  const h = Math.max(0, alturaY);
  const scale = Math.max(0.45, 1 - h * 0.18);
  shadowMesh.scale.set(scale, 1, scale);
  shadowMesh.material.opacity = (shadowMesh.userData.baseOpacity || 0.85) * Math.max(0.2, 1 - h * 0.28);
}

/**
 * Helper para adicionar contorno estilo NPR/Toon (inverted hull) em objetos 3D estilizados,
 * mantendo harmonia visual com o traço escuro dos personagens 2D.
 */
export function adicionarContorno3D(mesh, espessura = 1.035, cor = '#1E1724') {
  const outlineMat = new THREE.MeshBasicMaterial({
    color: cor,
    side: THREE.BackSide,
  });
  const outline = new THREE.Mesh(mesh.geometry, outlineMat);
  outline.scale.multiplyScalar(espessura);
  outline.castShadow = false;
  outline.receiveShadow = false;
  mesh.add(outline);
  return outline;
}
