/**
 * 02_biblioteca/09_objetos/objetos.js
 * Catálogo de 16 objetos 3D estilizados (diorama NPR com contorno sutil e
 * suporte a textos diegéticos) reutilizáveis em qualquer história.
 */

import * as THREE from '../../node_modules/three/build/three.module.js';
import { criarTextura, criarTexturaPlaca } from '../10_texturas/texturas.js';
import { adicionarContorno3D } from '../12_sombras/sombras.js';

export const OBJETOS_CATALOGO = [
  { id: 'mesa_escritorio', nome: 'Mesa de Escritório 3D', uso: 'Escritórios, tribunais, entrevistas, laboratórios' },
  { id: 'cadeira_escritorio', nome: 'Cadeira Giratória', uso: 'Acompanha mesas de trabalho' },
  { id: 'caneca', nome: 'Caneca Personalizada (ex: BOSS?)', uso: 'Micro-piada diegética em mesas (Ref 01)' },
  { id: 'relogio_parede', nome: 'Relógio de Parede Animado', uso: 'Passagem do tempo, tédio, tic-tac (Ref 01)' },
  { id: 'vaso_planta', nome: 'Vaso com Cacto/Planta', uso: 'Decoração de escritório ou sala' },
  { id: 'caixa_papelao', nome: 'Caixa de Papelão com Rótulo', uso: 'Demissão, mudança, entregas (Ref 01 frame_1980)' },
  { id: 'bandeira_grupo', nome: 'Bandeira de Grupo/Time', uso: 'Divisão visual imediata de facções (Ref 02)' },
  { id: 'placa_parede', nome: 'Placa / Quadro Diegético', uso: 'Nomes de salas, listas de tarefas, leis' },
  { id: 'palmeira_3d', nome: 'Palmeira Tropical 3D', uso: 'Ilhas, praias, cenários tropicais (Ref 02)' },
  { id: 'rocha_estilizada', nome: 'Rocha / Pedra Estilizada', uso: 'Praias, cercas de pedra, montanhas, cavernas' },
  { id: 'fogueira_acesa', nome: 'Fogueira com Chamas Animadas', uso: 'Sobrevivência, acampamento, noite (Ref 02 C16)' },
  { id: 'trave_futebol', nome: 'Trave de Futebol com Rede', uso: 'Estádios, partidas, esportes' },
  { id: 'bola_futebol_3d', nome: 'Bola de Futebol 3D', uso: 'Esportes, recordes, ação dinâmica' },
  { id: 'trofeu_ouro', nome: 'Troféu Dourado Estilizado', uso: 'Vitória, recorde, premiação' },
  { id: 'nuvem_pessoal', nome: 'Nuvem de Tempestade Pessoal', uso: 'Tristeza/má sorte cômica sobre personagem (Ref 01 C16–17)' },
  { id: 'pulpito_tribunal', nome: 'Bancada / Púlpito com Livro', uso: 'Tribunal, conferência, anúncio histórico (Ref 01 C14)' },
  { id: 'navio_barco', nome: 'Navio / Barco Estilizado', uso: 'Viagens marítimas, naufrágios, descobertas (Ref 02)' },
  { id: 'poste_luz', nome: 'Poste de Luz Urbano', uso: 'Ruas noturnas, cidades, mistérios' },
  { id: 'porta_bunker_aco', nome: 'Porta Blindada de Bunker 3D', uso: 'Bunkers subterrâneos, abrigos nucleares' },
  { id: 'prateleira_mercado', nome: 'Prateleira de Supermercado com Latas', uso: 'Supermercados abandonados / saqueados' },
  { id: 'carro_abandonado', nome: 'Carro Abandonado 3D', uso: 'Estradas vazias, cidades em quarentena' },
  { id: 'helicoptero_resgate', nome: 'Helicóptero de Resgate 3D', uso: 'Telhados, evacuação, clímax apocalíptico' },
  { id: 'barricada_madeira', nome: 'Barricada de Madeira e Arame', uso: 'Defesa contra zumbis, estradas bloqueadas' },
  { id: 'console_radio', nome: 'Console de Rádio / Monitor Emergência', uso: 'Bunkers, bases militares, sinais misteriosos' },
];

function mat(cor, rough = 0.78, metal = 0.05) {
  return new THREE.MeshLambertMaterial({ color: cor, roughness: rough, metalness: metal });
}

export function criarObjeto3D(tipo, opts = {}) {
  const g = new THREE.Group();
  g.name = `obj_${tipo}`;
  const outline = opts.contorno !== false;

  const addMesh = (geo, material, pos = [0, 0, 0], cast = true, recv = true, addOut = outline) => {
    const m = new THREE.Mesh(geo, material);
    m.position.set(...pos);
    m.castShadow = cast;
    m.receiveShadow = recv;
    if (addOut) adicionarContorno3D(m, opts.espessuraContorno || 1.03);
    g.add(m);
    return m;
  };

  switch (tipo) {
    case 'mesa_escritorio': {
      const topMat = new THREE.MeshLambertMaterial({
        map: criarTextura('madeira_tabuas', { cor: opts.cor || '#B68352', repeatX: 2, repeatY: 1 }),
        roughness: 0.75,
      });
      addMesh(new THREE.BoxGeometry(3.2, 0.18, 1.5), topMat, [0, 1.12, 0]);
      const legMat = mat(opts.corBase || '#6D7A7D', 0.8);
      addMesh(new THREE.BoxGeometry(0.95, 1.05, 1.35), legMat, [1.0, 0.525, 0]);
      addMesh(new THREE.BoxGeometry(0.16, 1.05, 1.35), legMat, [-1.42, 0.525, 0]);
      addMesh(new THREE.BoxGeometry(2.3, 0.92, 0.1), legMat, [-0.25, 0.55, -0.58]);
      break;
    }

    case 'cadeira_escritorio': {
      const m = mat(opts.cor || '#3B4248', 0.82);
      addMesh(new THREE.BoxGeometry(0.9, 0.14, 0.85), m, [0, 0.72, 0]);
      addMesh(new THREE.BoxGeometry(0.86, 1.15, 0.14), m, [0, 1.35, -0.36]);
      addMesh(new THREE.CylinderGeometry(0.08, 0.08, 0.65, 10), mat('#24272B', 0.5), [0, 0.36, 0]);
      addMesh(new THREE.CylinderGeometry(0.42, 0.42, 0.08, 12), mat('#24272B', 0.5), [0, 0.06, 0]);
      break;
    }

    case 'caneca': {
      const m = mat(opts.cor || '#E0568A', 0.45);
      addMesh(new THREE.CylinderGeometry(0.16, 0.15, 0.34, 16), m, [0, 0.17, 0]);
      const handle = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.028, 8, 14, Math.PI), m);
      handle.position.set(0.15, 0.18, 0);
      handle.rotation.z = -Math.PI / 2;
      g.add(handle);
      break;
    }

    case 'relogio_parede': {
      const faceTex = criarTexturaPlaca({
        largura: 256, altura: 256, fundo: '#F8F6EE', borda: '#1E1724', titulo: '12', subtitulo: '6',
      });
      const body = addMesh(new THREE.CylinderGeometry(0.62, 0.62, 0.14, 24), mat('#232026', 0.6), [0, 0, 0]);
      body.rotation.x = Math.PI / 2;
      const face = new THREE.Mesh(new THREE.CircleGeometry(0.54, 24), new THREE.MeshBasicMaterial({ map: faceTex }));
      face.position.z = 0.075;
      g.add(face);
      // Animated clock hands
      const hourHand = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.28, 0.02), mat('#1E1724'));
      hourHand.position.set(0, 0.1, 0.09);
      const minPivot = new THREE.Group();
      minPivot.position.z = 0.1;
      const minHand = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.4, 0.02), mat('#D62828'));
      minHand.position.y = 0.16;
      minPivot.add(minHand);
      g.add(hourHand, minPivot);
      g.userData.update = (t) => {
        minPivot.rotation.z = -t * (opts.velocidade || 1.6);
      };
      break;
    }

    case 'vaso_planta': {
      addMesh(new THREE.CylinderGeometry(0.26, 0.2, 0.44, 14), mat(opts.corVaso || '#C47D34', 0.8), [0, 0.22, 0]);
      const green = mat(opts.murcha ? '#6E7A4B' : '#3C9E54', 0.78);
      const leaves = [
        [0, 0.64, 0, 0.12, 0.48, 0],
        [-0.14, 0.56, 0.04, 0.09, 0.36, 0.35],
        [0.14, 0.56, -0.04, 0.09, 0.36, -0.35],
      ];
      for (const [x, y, z, r, h, rz] of leaves) {
        const l = addMesh(new THREE.CapsuleGeometry(r, h * 0.5, 6, 10), green, [x, y, z]);
        l.rotation.z = opts.murcha ? rz * 2.4 : rz;
      }
      break;
    }

    case 'caixa_papelao': {
      const boxTex = criarTextura('papelao_caixa', { texto: opts.texto || 'ARQUIVO' });
      addMesh(new THREE.BoxGeometry(0.95, 0.72, 0.78), new THREE.MeshLambertMaterial({ map: boxTex, roughness: 0.9 }), [0, 0.36, 0]);
      break;
    }

    case 'bandeira_grupo': {
      addMesh(new THREE.CylinderGeometry(0.045, 0.055, 2.8, 10), mat('#6E4C2E', 0.85), [0, 1.4, 0]);
      const flagTex = criarTexturaPlaca({
        largura: 256, altura: 160,
        fundo: opts.cor || '#E63946',
        borda: '#1E1724',
        corTexto: '#FFFFFF',
        titulo: opts.texto || '1',
        subtitulo: opts.subtitulo || 'GRUPO',
      });
      const flag = addMesh(
        new THREE.BoxGeometry(1.15, 0.72, 0.04),
        new THREE.MeshLambertMaterial({ map: flagTex, roughness: 0.75 }),
        [0.6, 2.38, 0]
      );
      g.userData.update = (t) => {
        flag.rotation.y = Math.sin(t * 4.2) * 0.12;
      };
      break;
    }

    case 'placa_parede': {
      const tex = criarTexturaPlaca({
        largura: 512, altura: 256,
        fundo: opts.fundo || '#F3ECD8',
        corTexto: opts.corTexto || '#1E1724',
        titulo: opts.titulo || 'AVISO',
        subtitulo: opts.subtitulo || '',
      });
      addMesh(
        new THREE.BoxGeometry(opts.largura || 2.2, opts.altura || 1.1, 0.08),
        new THREE.MeshLambertMaterial({ map: tex, roughness: 0.8 }),
        [0, 0, 0]
      );
      break;
    }

    case 'palmeira_3d': {
      const trunkMat = mat('#8E5D38', 0.9);
      for (let i = 0; i < 6; i++) {
        const seg = addMesh(
          new THREE.CylinderGeometry(0.18 - i * 0.015, 0.21 - i * 0.015, 0.75, 10),
          trunkMat,
          [Math.sin(i * 0.25) * 0.35, 0.35 + i * 0.68, 0],
          true, true, false
        );
        seg.rotation.z = -0.06 * i;
      }
      const crown = new THREE.Group();
      crown.position.set(0.32, 4.35, 0);
      const leafMat = mat('#2CA048', 0.75);
      for (let k = 0; k < 6; k++) {
        const ang = (k / 6) * Math.PI * 2;
        const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.45, 2.1, 6), leafMat);
        leaf.rotation.z = Math.PI * 0.62;
        leaf.rotation.y = ang;
        leaf.position.set(Math.cos(ang) * 0.85, -0.1, Math.sin(ang) * 0.85);
        leaf.castShadow = true;
        crown.add(leaf);
      }
      g.add(crown);
      g.userData.update = (t) => {
        crown.rotation.z = Math.sin(t * 1.8) * 0.05;
      };
      break;
    }

    case 'rocha_estilizada': {
      const r = opts.raio || 0.7;
      const m = addMesh(new THREE.DodecahedronGeometry(r, 1), mat(opts.cor || '#7D848B', 0.92), [0, r * 0.55, 0]);
      m.scale.set(1.25, 0.75, 1.05);
      break;
    }

    case 'fogueira_acesa': {
      const rockMat = mat('#5A6068', 0.9);
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2;
        addMesh(new THREE.DodecahedronGeometry(0.18, 0), rockMat, [Math.cos(a) * 0.52, 0.12, Math.sin(a) * 0.52], true, true, false);
      }
      const flame1 = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.9, 8), new THREE.MeshBasicMaterial({ color: '#FF6B35' }));
      flame1.position.y = 0.5;
      const flame2 = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.62, 8), new THREE.MeshBasicMaterial({ color: '#FFD166' }));
      flame2.position.y = 0.42;
      const glow = new THREE.PointLight('#FF7A2F', 2.4, 7);
      glow.position.y = 0.7;
      g.add(flame1, flame2, glow);
      g.userData.update = (t) => {
        const s = 1 + Math.sin(t * 18) * 0.14;
        flame1.scale.set(1, s, 1);
        flame2.scale.set(1, 1 + Math.cos(t * 23) * 0.18, 1);
        glow.intensity = 2.2 + Math.sin(t * 21) * 0.5;
      };
      break;
    }

    case 'trave_futebol': {
      const postMat = mat('#F8FAFC', 0.45);
      addMesh(new THREE.CylinderGeometry(0.08, 0.08, 2.6, 10), postMat, [-2.4, 1.3, 0]);
      addMesh(new THREE.CylinderGeometry(0.08, 0.08, 2.6, 10), postMat, [2.4, 1.3, 0]);
      const bar = addMesh(new THREE.CylinderGeometry(0.08, 0.08, 4.96, 10), postMat, [0, 2.6, 0]);
      bar.rotation.z = Math.PI / 2;
      const net = new THREE.Mesh(
        new THREE.BoxGeometry(4.76, 2.55, 1.15),
        new THREE.MeshBasicMaterial({ color: '#FFFFFF', wireframe: true, transparent: true, opacity: 0.45 })
      );
      net.position.set(0, 1.3, -0.6);
      g.add(net);
      break;
    }

    case 'bola_futebol_3d': {
      const ball = addMesh(new THREE.IcosahedronGeometry(0.32, 1), mat('#FFFFFF', 0.45), [0, 0.32, 0]);
      g.userData.update = (t) => {
        ball.rotation.x = t * 3.5;
        ball.rotation.z = t * 2.2;
      };
      break;
    }

    case 'trofeu_ouro': {
      const gold = mat('#F5B700', 0.3, 0.65);
      addMesh(new THREE.CylinderGeometry(0.35, 0.42, 0.25, 14), mat('#2B2118', 0.6), [0, 0.125, 0]);
      addMesh(new THREE.CylinderGeometry(0.12, 0.18, 0.42, 14), gold, [0, 0.45, 0]);
      addMesh(new THREE.CylinderGeometry(0.44, 0.24, 0.68, 16), gold, [0, 0.96, 0]);
      break;
    }

    case 'nuvem_pessoal': {
      // Exact Ref 01 frame_1980 floating stormcloud over character!
      const cMat = mat('#3A434D', 0.88);
      const puffs = [[-0.65, 0, 0, 0.52], [0, 0.26, 0, 0.72], [0.68, 0.02, 0, 0.54], [0, -0.05, 0.25, 0.48]];
      for (const [x, y, z, r] of puffs) {
        addMesh(new THREE.SphereGeometry(r, 14, 12), cMat, [x, y, z], true, false, true);
      }
      g.userData.update = (t) => {
        g.position.y += Math.sin(t * 2.5) * 0.002;
      };
      break;
    }

    case 'pulpito_tribunal': {
      const wood = new THREE.MeshLambertMaterial({ map: criarTextura('madeira_tabuas', { cor: '#7D4E2A' }), roughness: 0.8 });
      addMesh(new THREE.BoxGeometry(2.6, 1.3, 0.9), wood, [0, 0.65, 0]);
      const pageTex = criarTexturaPlaca({
        largura: 512, altura: 320, fundo: '#FBF5E4',
        titulo: opts.titulo || 'LEI OFICIAL',
        subtitulo: opts.subtitulo || 'Art. 1 — Documento Verificado',
      });
      const book = addMesh(new THREE.BoxGeometry(1.5, 0.12, 0.95), new THREE.MeshLambertMaterial({ map: pageTex, roughness: 0.9 }), [0, 1.38, 0.05]);
      book.rotation.x = 0.25;
      break;
    }

    case 'navio_barco': {
      addMesh(new THREE.BoxGeometry(4.2, 1.1, 1.8), mat('#24344D', 0.7), [0, 0.55, 0]);
      addMesh(new THREE.BoxGeometry(4.3, 0.32, 1.86), mat('#B91C1C', 0.7), [0, 0.16, 0]);
      addMesh(new THREE.BoxGeometry(2.2, 0.85, 1.3), mat('#F5EFE2', 0.75), [0, 1.48, 0]);
      addMesh(new THREE.CylinderGeometry(0.28, 0.3, 1.1, 12), mat('#DC2626', 0.65), [0, 2.35, 0]);
      addMesh(new THREE.CylinderGeometry(0.29, 0.29, 0.22, 12), mat('#18181B', 0.65), [0, 2.8, 0]);
      break;
    }

    case 'poste_luz': {
      addMesh(new THREE.CylinderGeometry(0.07, 0.1, 4.2, 10), mat('#2A2E38', 0.6), [0, 2.1, 0]);
      addMesh(new THREE.SphereGeometry(0.26, 12, 10), new THREE.MeshBasicMaterial({ color: '#FFF3B0' }), [0, 4.25, 0], false, false, false);
      const pt = new THREE.PointLight('#FFE29A', 2.6, 10);
      pt.position.set(0, 4.1, 0);
      g.add(pt);
      break;
    }

    case 'porta_bunker_aco': {
      // Heavy circular vault door + concrete steel frame
      addMesh(new THREE.BoxGeometry(3.8, 4.4, 0.45), mat('#3C454D'), [0, 2.2, 0]);
      const vault = addMesh(new THREE.CylinderGeometry(1.45, 1.45, 0.55, 24), mat('#55616D'), [0, 2.15, 0.12]);
      vault.rotation.x = Math.PI / 2;
      const wheel = addMesh(new THREE.TorusGeometry(0.62, 0.08, 8, 16), mat('#F59E0B'), [0, 2.15, 0.44]);
      const redLight = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), new THREE.MeshBasicMaterial({ color: '#EF4444' }));
      redLight.position.set(0, 4.15, 0.25);
      g.add(redLight);
      const pt = new THREE.PointLight('#EF4444', 2.2, 8);
      pt.position.set(0, 4.0, 0.7);
      g.add(pt);
      break;
    }

    case 'prateleira_mercado': {
      addMesh(new THREE.BoxGeometry(2.8, 3.6, 0.7), mat('#475569'), [0, 1.8, 0]);
      const itemColors = ['#EF4444', '#FACC15', '#22C55E', '#3B82F6', '#F97316'];
      for (let row = 0; row < 4; row++) {
        const y = 0.65 + row * 0.82;
        addMesh(new THREE.BoxGeometry(2.7, 0.08, 0.76), mat('#94A3B8'), [0, y - 0.22, 0.02], false, true, false);
        for (let col = -3; col <= 3; col++) {
          if (opts.vazia && (row + col) % 2 === 0) continue;
          addMesh(
            new THREE.BoxGeometry(0.26, 0.36, 0.26),
            mat(itemColors[Math.abs(row * 5 + col * 3) % itemColors.length]),
            [col * 0.36, y, 0.18],
            true, false, false
          );
        }
      }
      break;
    }

    case 'carro_abandonado': {
      const c = opts.cor || '#8B3A3A';
      addMesh(new THREE.BoxGeometry(2.8, 0.72, 1.45), mat(c), [0, 0.62, 0]);
      addMesh(new THREE.BoxGeometry(1.5, 0.58, 1.3), mat('#64748B'), [-0.1, 1.24, 0]);
      for (const [wx, wz] of [[-0.95, 0.72], [0.95, 0.72], [-0.95, -0.72], [0.95, -0.72]]) {
        const wh = addMesh(new THREE.CylinderGeometry(0.32, 0.32, 0.2, 12), mat('#18181B'), [wx, 0.32, wz], true, false, false);
        wh.rotation.x = Math.PI / 2;
      }
      break;
    }

    case 'helicoptero_resgate': {
      addMesh(new THREE.BoxGeometry(3.4, 1.4, 1.6), mat('#334155'), [0, 1.1, 0]);
      addMesh(new THREE.BoxGeometry(1.2, 0.85, 1.45), mat('#38BDF8'), [1.25, 1.25, 0]);
      addMesh(new THREE.BoxGeometry(2.6, 0.36, 0.36), mat('#475569'), [-2.7, 1.35, 0]);
      addMesh(new THREE.BoxGeometry(0.25, 1.1, 0.15), mat('#EF4444'), [-3.9, 1.75, 0]);
      // Rotor mast + wide blades
      addMesh(new THREE.CylinderGeometry(0.12, 0.12, 0.55, 8), mat('#1E293B'), [0, 2.05, 0]);
      addMesh(new THREE.BoxGeometry(5.8, 0.08, 0.28), mat('#0F172A'), [0, 2.32, 0]);
      addMesh(new THREE.BoxGeometry(0.28, 0.08, 5.8), mat('#0F172A'), [0, 2.32, 0]);
      // Landing skids
      addMesh(new THREE.BoxGeometry(3.2, 0.1, 0.12), mat('#1E293B'), [0, 0.12, 0.85]);
      addMesh(new THREE.BoxGeometry(3.2, 0.1, 0.12), mat('#1E293B'), [0, 0.12, -0.85]);
      break;
    }

    case 'barricada_madeira': {
      const wood = new THREE.MeshLambertMaterial({ map: criarTextura('madeira_tabuas', { cor: '#8C6239' }) });
      addMesh(new THREE.BoxGeometry(3.2, 0.28, 0.16), wood, [0, 0.55, 0]);
      addMesh(new THREE.BoxGeometry(3.2, 0.28, 0.16), wood, [0, 1.15, 0]);
      addMesh(new THREE.BoxGeometry(0.22, 1.45, 0.22), mat('#4E3620'), [-1.2, 0.72, 0]);
      addMesh(new THREE.BoxGeometry(0.22, 1.45, 0.22), mat('#4E3620'), [1.2, 0.72, 0]);
      break;
    }

    case 'console_radio': {
      addMesh(new THREE.BoxGeometry(2.8, 1.05, 1.1), mat('#2B3542'), [0, 0.525, 0]);
      const screenTex = criarTexturaPlaca({
        largura: 512, altura: 256,
        fundo: '#091522', borda: '#1E293B',
        corTexto: opts.corTexto || '#22C55E',
        titulo: opts.titulo || 'FREQUÊNCIA 104.7',
        subtitulo: opts.subtitulo || 'SINAL ATIVO',
      });
      addMesh(new THREE.BoxGeometry(1.6, 0.82, 0.12), new THREE.MeshBasicMaterial({ map: screenTex }), [0, 1.42, -0.15]);
      break;
    }

    default:
      addMesh(new THREE.BoxGeometry(1, 1, 1), mat('#CCCCCC'), [0, 0.5, 0]);
  }

  return g;
}
