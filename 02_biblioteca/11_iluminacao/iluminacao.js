/**
 * 02_biblioteca/11_iluminacao/iluminacao.js
 * Rigs de iluminação 3-pontos calibrados para integração perfeita
 * entre personagens 2D e dioramas 3D com sombras reais.
 */

import * as THREE from '../../node_modules/three/build/three.module.js';

export const RIGS_ILUMINACAO = {
  rig_quente_comedia: {
    id: 'rig_quente_comedia',
    nome: 'Quente Escritório (Comédia)',
    hemiSky: '#FFF5E1',
    hemiGround: '#5C4E42',
    hemiIntensity: 0.95,
    keyColor: '#FFE8C2',
    keyIntensity: 1.55,
    keyPos: [6, 10, 7],
    rimColor: '#B8D4F0',
    rimIntensity: 0.45,
    rimPos: [-6, 6, -5],
    exposure: 1.08,
  },
  rig_frio_solidao: {
    id: 'rig_frio_solidao',
    nome: 'Frio Ardósia (Solidão / Twist)',
    hemiSky: '#8DA3AD',
    hemiGround: '#242F33',
    hemiIntensity: 0.72,
    keyColor: '#C5D8E3',
    keyIntensity: 1.15,
    keyPos: [3, 9, 5],
    rimColor: '#5B7C8D',
    rimIntensity: 0.55,
    rimPos: [-5, 5, -4],
    exposure: 0.92,
  },
  rig_sol_tropical: {
    id: 'rig_sol_tropical',
    nome: 'Sol Tropical Vibrante',
    hemiSky: '#BEE9FF',
    hemiGround: '#D6B882',
    hemiIntensity: 1.05,
    keyColor: '#FFF7DF',
    keyIntensity: 1.85,
    keyPos: [8, 14, 6],
    rimColor: '#72D5FF',
    rimIntensity: 0.4,
    rimPos: [-7, 5, -6],
    exposure: 1.12,
  },
  rig_por_do_sol_epico: {
    id: 'rig_por_do_sol_epico',
    nome: 'Pôr do Sol Épico',
    hemiSky: '#D59BF6',
    hemiGround: '#8E5338',
    hemiIntensity: 0.95,
    keyColor: '#FFBA7A',
    keyIntensity: 1.9,
    keyPos: [-8, 7, 5],
    rimColor: '#FFD166',
    rimIntensity: 0.65,
    rimPos: [7, 5, -7],
    exposure: 1.1,
  },
  rig_tempestade: {
    id: 'rig_tempestade',
    nome: 'Tempestade Noturna Dramática',
    hemiSky: '#2E4E7E',
    hemiGround: '#0D1726',
    hemiIntensity: 0.65,
    keyColor: '#90B8E8',
    keyIntensity: 1.1,
    keyPos: [5, 11, 6],
    rimColor: '#66A3FF',
    rimIntensity: 0.7,
    rimPos: [-6, 7, -5],
    exposure: 0.95,
  },
  rig_estadio_holofote: {
    id: 'rig_estadio_holofote',
    nome: 'Holofotes de Estádio / Palco',
    hemiSky: '#CFE7FF',
    hemiGround: '#2A5C38',
    hemiIntensity: 0.95,
    keyColor: '#FFFDF0',
    keyIntensity: 1.85,
    keyPos: [7, 13, 8],
    rimColor: '#FFE08A',
    rimIntensity: 0.6,
    rimPos: [-8, 9, -6],
    exposure: 1.1,
  },
};

export function aplicarIluminacao(scene, rigId = 'rig_quente_comedia', renderer = null) {
  const cfg = RIGS_ILUMINACAO[rigId] || RIGS_ILUMINACAO.rig_quente_comedia;
  const group = new THREE.Group();
  group.name = `iluminacao_${cfg.id}`;

  const hemi = new THREE.HemisphereLight(cfg.hemiSky, cfg.hemiGround, cfg.hemiIntensity);
  group.add(hemi);

  const key = new THREE.DirectionalLight(cfg.keyColor, cfg.keyIntensity);
  key.position.set(...cfg.keyPos);
  key.castShadow = true;
  key.shadow.mapSize.width = 1024;
  key.shadow.mapSize.height = 1024;
  key.shadow.camera.near = 0.5;
  key.shadow.camera.far = 45;
  const d = 12;
  key.shadow.camera.left = -d;
  key.shadow.camera.right = d;
  key.shadow.camera.top = d;
  key.shadow.camera.bottom = -d;
  key.shadow.bias = -0.0005;
  key.shadow.normalBias = 0.025;
  group.add(key);

  const rim = new THREE.DirectionalLight(cfg.rimColor, cfg.rimIntensity);
  rim.position.set(...cfg.rimPos);
  group.add(rim);

  scene.add(group);
  if (renderer) {
    renderer.toneMappingExposure = cfg.exposure;
  }

  return { group, hemi, key, rim, cfg };
}
