/**
 * 02_biblioteca/08_ambientes/ambientes.js
 * Presets atmosféricos completos (Sky Dome gradiente, Sol/Lua, nuvens estilizadas 3D,
 * neblina de profundidade e vínculo automático com iluminação e paleta).
 */

import * as THREE from '../../node_modules/three/build/three.module.js';
import { criarTexturaCeu } from '../10_texturas/texturas.js';
import { getPaleta } from '../16_paletas/paletas.js';

export const AMBIENTES = {
  dia_ensolarado: {
    id: 'dia_ensolarado',
    nome: 'Dia Ensolarado Vibrante',
    paleta: 'tropical_vibrante',
    iluminacao: 'rig_sol_tropical',
    ceuTopo: '#1A7FE0',
    ceuMeio: '#5CC3F6',
    ceuBase: '#C8F1FF',
    nevoaCor: '#BFEAF9',
    nevoaNear: 16,
    nevoaFar: 46,
    astro: 'sol',
    nuvens: true,
  },
  por_do_sol_dourado: {
    id: 'por_do_sol_dourado',
    nome: 'Pôr do Sol Dourado Épico',
    paleta: 'por_do_sol_epico',
    iluminacao: 'rig_por_do_sol_epico',
    ceuTopo: '#5F4380',
    ceuMeio: '#D87D7A',
    ceuBase: '#FFCB77',
    nevoaCor: '#E8A582',
    nevoaNear: 15,
    nevoaFar: 42,
    astro: 'sol_baixo',
    nuvens: true,
  },
  escritorio_quente: {
    id: 'escritorio_quente',
    nome: 'Interior Quente (Escritório / Tribunal)',
    paleta: 'escritorio_quente',
    iluminacao: 'rig_quente_comedia',
    ceuTopo: '#4A433B',
    ceuMeio: '#7D6F5E',
    ceuBase: '#9C8A74',
    nevoaCor: '#7F7262',
    nevoaNear: 12,
    nevoaFar: 32,
    astro: 'nenhum',
    nuvens: false,
  },
  escritorio_frio_depressao: {
    id: 'escritorio_frio_depressao',
    nome: 'Interior Frio Ardósia (Solidão / Twist)',
    paleta: 'solidao_ardosia',
    iluminacao: 'rig_frio_solidao',
    ceuTopo: '#1B2529',
    ceuMeio: '#34474A',
    ceuBase: '#495D60',
    nevoaCor: '#36484B',
    nevoaNear: 10,
    nevoaFar: 28,
    astro: 'nenhum',
    nuvens: false,
  },
  tempestade_noturna: {
    id: 'tempestade_noturna',
    nome: 'Tempestade Noturna Marinha',
    paleta: 'tempestade_marinha',
    iluminacao: 'rig_tempestade',
    ceuTopo: '#091326',
    ceuMeio: '#162C4E',
    ceuBase: '#233F66',
    nevoaCor: '#142744',
    nevoaNear: 12,
    nevoaFar: 38,
    astro: 'nenhum',
    nuvens: true,
  },
  noite_urbana_misterio: {
    id: 'noite_urbana_misterio',
    nome: 'Noite Urbana / Mistério Científico',
    paleta: 'misterio_noturno',
    iluminacao: 'rig_tempestade',
    ceuTopo: '#0B0F24',
    ceuMeio: '#1A2447',
    ceuBase: '#2C3D6B',
    nevoaCor: '#19223E',
    nevoaNear: 13,
    nevoaFar: 38,
    astro: 'lua',
    nuvens: true,
  },
  estadio_tarde: {
    id: 'estadio_tarde',
    nome: 'Estádio de Tarde Vibrante',
    paleta: 'estadio_epico',
    iluminacao: 'rig_estadio_holofote',
    ceuTopo: '#1A5BB5',
    ceuMeio: '#5FA7E8',
    ceuBase: '#BFE4FF',
    nevoaCor: '#A6D6F5',
    nevoaNear: 18,
    nevoaFar: 55,
    astro: 'sol',
    nuvens: true,
  },
  historico_sepia: {
    id: 'historico_sepia',
    nome: 'Atmosfera Histórica Sépia-Dourada',
    paleta: 'historico_sepia',
    iluminacao: 'rig_quente_comedia',
    ceuTopo: '#3D2E24',
    ceuMeio: '#7D6046',
    ceuBase: '#C4A47A',
    nevoaCor: '#8F7356',
    nevoaNear: 14,
    nevoaFar: 38,
    astro: 'sol_baixo',
    nuvens: true,
  },
};

function criarNuvem3D(cor = '#FFFFFF', escala = 1) {
  const g = new THREE.Group();
  const mat = new THREE.MeshLambertMaterial({ color: cor, roughness: 0.9, metalness: 0.0 });
  const blobs = [
    [-0.85, 0, 0, 0.72],
    [0, 0.35, 0, 0.98],
    [0.88, 0.05, 0, 0.76],
    [0.32, -0.1, 0.25, 0.65],
    [-0.35, -0.1, -0.2, 0.62],
  ];
  for (const [x, y, z, r] of blobs) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 12), mat);
    m.position.set(x, y, z);
    g.add(m);
  }
  g.scale.setScalar(escala);
  return g;
}

export function aplicarAmbiente(scene, ambienteId = 'dia_ensolarado') {
  const cfg = AMBIENTES[ambienteId] || AMBIENTES.dia_ensolarado;
  const group = new THREE.Group();
  group.name = `ambiente_${cfg.id}`;

  // Sky Dome
  const skyGeo = new THREE.SphereGeometry(48, 24, 16);
  const skyTex = criarTexturaCeu(cfg.ceuTopo, cfg.ceuMeio, cfg.ceuBase);
  const skyMat = new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false });
  const skyMesh = new THREE.Mesh(skyGeo, skyMat);
  group.add(skyMesh);

  scene.background = new THREE.Color(cfg.ceuMeio);
  scene.fog = new THREE.Fog(cfg.nevoaCor, cfg.nevoaNear, cfg.nevoaFar);

  // Sun or Moon
  if (cfg.astro === 'sol' || cfg.astro === 'sol_baixo') {
    const sunY = cfg.astro === 'sol' ? 14 : 6.5;
    const sun = new THREE.Mesh(
      new THREE.CircleGeometry(cfg.astro === 'sol' ? 2.4 : 3.2, 24),
      new THREE.MeshBasicMaterial({ color: cfg.astro === 'sol' ? '#FFF8D6' : '#FFE08A', fog: false })
    );
    sun.position.set(-4, sunY, -28);
    group.add(sun);

    const halo = new THREE.Mesh(
      new THREE.CircleGeometry(cfg.astro === 'sol' ? 4.4 : 5.6, 24),
      new THREE.MeshBasicMaterial({ color: '#FFE8A3', transparent: true, opacity: 0.25, fog: false })
    );
    halo.position.set(-4, sunY, -28.2);
    group.add(halo);
  } else if (cfg.astro === 'lua') {
    const moon = new THREE.Mesh(
      new THREE.CircleGeometry(1.9, 24),
      new THREE.MeshBasicMaterial({ color: '#FFF6D8', fog: false })
    );
    moon.position.set(4.5, 11.5, -26);
    group.add(moon);
  }

  // Stylized floating 3D clouds
  const nuvensRefs = [];
  if (cfg.nuvens) {
    const corNuvem = cfg.id === 'tempestade_noturna' ? '#2A3F60' : (cfg.id === 'por_do_sol_dourado' ? '#FFD7B5' : '#F8FCFF');
    const coords = [
      [-9, 9.5, -18, 1.35],
      [7, 11.0, -21, 1.5],
      [-2, 12.2, -24, 1.2],
      [11, 8.2, -16, 1.05],
    ];
    for (const [x, y, z, s] of coords) {
      const c = criarNuvem3D(corNuvem, s);
      c.position.set(x, y, z);
      c.userData.baseX = x;
      group.add(c);
      nuvensRefs.push(c);
    }
  }

  scene.add(group);
  return {
    group,
    cfg,
    paleta: getPaleta(cfg.paleta),
    update(t) {
      for (let i = 0; i < nuvensRefs.length; i++) {
        const c = nuvensRefs[i];
        c.position.x = c.userData.baseX + Math.sin(t * 0.22 + i * 1.7) * 1.2;
      }
    },
  };
}
