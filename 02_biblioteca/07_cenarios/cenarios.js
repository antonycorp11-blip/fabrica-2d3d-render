/**
 * 02_biblioteca/07_cenarios/cenarios.js
 * Catálogo de 10 cenários 3D diorama reutilizáveis com profundidade obrigatória em 3 camadas
 * (Foreground + Midground + Background), sombras reais e suporte temático universal.
 */

import * as THREE from '../../node_modules/three/build/three.module.js';
import { criarTextura, criarTexturaPlaca } from '../10_texturas/texturas.js';
import { criarObjeto3D } from '../09_objetos/objetos.js';
import { aplicarAmbiente } from '../08_ambientes/ambientes.js';
import { aplicarIluminacao } from '../11_iluminacao/iluminacao.js';
import { CENARIOS_CASA_BUNKER_META, construirCenarioCasaBunker } from './cenarios_casa_bunker.js';
import { CENARIOS_SAGA_TONY_META, construirCenarioSagaTony } from './cenarios_saga_tony.js';
import { CENARIOS_NIVEL2_LAZARO_META, construirCenarioNivel2Lazaro } from './cenarios_nivel2_lazaro.js';
import { CENARIOS_MUNDO_BRUXO_META, construirCenarioMundoBruxo } from './cenarios_mundo_bruxo.js';

export const CENARIOS_CATALOGO = [
  { id: 'escritorio_moderno', nome: 'Escritório Japonês/Corporativo (DNA Ref 01)', ambiente: 'escritorio_quente', uso: 'Trabalho, negócios, burocracia, comédia cotidiana' },
  { id: 'sala_vazia_carreira', nome: 'Sala Vazia Fria (DNA Ref 01 Twist)', ambiente: 'escritorio_frio_depressao', uso: 'Isolamento, punição, virada emocional sombria' },
  { id: 'corredor_institucional', nome: 'Corredor com Ponto de Fuga Central', ambiente: 'escritorio_quente', uso: 'Olhares tortos, tensão, revelação, escolas/hospitais' },
  { id: 'ilha_praia_tropical', nome: 'Ilha & Praia Tropical (DNA Ref 02)', ambiente: 'dia_ensolarado', uso: 'Sobrevivência, economia, parábolas, aventuras' },
  { id: 'oceano_tempestade', nome: 'Oceano em Tempestade Noturna (DNA Ref 02)', ambiente: 'tempestade_noturna', uso: 'Naufrágio, perigo, crise extrema' },
  { id: 'estadio_futebol', nome: 'Estádio de Futebol 3D com Arquibancada', ambiente: 'estadio_tarde', uso: 'Histórias de futebol, recordes absurdos, esportes' },
  { id: 'tribunal_historico', nome: 'Tribunal / Salão Histórico com Estantes', ambiente: 'historico_sepia', uso: 'Leis absurdas, fatos históricos, julgamentos' },
  { id: 'laboratorio_cientifico', nome: 'Laboratório Científico / Tecnologia', ambiente: 'noite_urbana_misterio', uso: 'Descobertas, experimentos, invenções, mistérios' },
  { id: 'campo_rural_agricultura', nome: 'Campo Rural / Fazenda & Plantação', ambiente: 'por_do_sol_dourado', uso: 'Agricultura, natureza, guerras rurais, sobrevivência' },
  { id: 'cidade_noite_chuvosa', nome: 'Rua Urbana Noturna Cinematográfica', ambiente: 'noite_urbana_misterio', uso: 'Mistérios urbanos, crimes curiosos, tecnologia' },
  { id: 'bunker_subterraneo', nome: 'Bunker Subterrâneo Blindado 3D', ambiente: 'escritorio_frio_depressao', uso: 'Apocalipse, abrigo nuclear, sobrevivência, mistério' },
  { id: 'supermercado_saqueado', nome: 'Supermercado Abandonado 3D', ambiente: 'escritorio_frio_depressao', uso: 'Apocalipse zumbi, escassez, armadilha urbana' },
  { id: 'estrada_apocalipse', nome: 'Estrada do Apocalipse ao Pôr do Sol', ambiente: 'por_do_sol_dourado', uso: 'Fuga, quarentena, carros abandonados, zumbis' },
  { id: 'telhado_resgate', nome: 'Telhado Heliponto (Resgate Noturno)', ambiente: 'tempestade_noturna', uso: 'Evacuação de helicóptero, clímax em cidade destruída' },
  { id: 'hospital_quarentena', nome: 'Hospital de Quarentena / Contenção', ambiente: 'noite_urbana_misterio', uso: 'Vírus, cura, laboratório médico, tensão biológica' },
  { id: 'floresta_neblina_refugio', nome: 'Floresta com Neblina e Fogueira', ambiente: 'noite_urbana_misterio', uso: 'Refúgio noturno, sobrevivência, zumbis na mata' },
  ...CENARIOS_CASA_BUNKER_META,
  ...CENARIOS_SAGA_TONY_META,
  ...CENARIOS_NIVEL2_LAZARO_META,
  ...CENARIOS_MUNDO_BRUXO_META,
];

export function construirCenario3D(scene, cenarioId = 'escritorio_moderno', opts = {}, renderer = null) {
  const def = CENARIOS_CATALOGO.find((c) => c.id === cenarioId) || CENARIOS_CATALOGO[0];
  const ambienteId = opts.ambiente || def.ambiente;
  const amb = aplicarAmbiente(scene, ambienteId);
  const ilum = aplicarIluminacao(scene, opts.iluminacao || amb.cfg.iluminacao, renderer);

  const root = new THREE.Group();
  root.name = `cenario_${cenarioId}`;
  const updaters = [amb.update];

  const register = (obj) => {
    root.add(obj);
    if (obj.userData && typeof obj.userData.update === 'function') {
      updaters.push(obj.userData.update);
    }
    return obj;
  };

  if (cenarioId === 'escritorio_moderno' || cenarioId === 'sala_vazia_carreira') {
    const frio = cenarioId === 'sala_vazia_carreira';
    // Floor
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(24, 24),
      new THREE.MeshLambertMaterial({
        map: criarTextura('piso_azulejo', { cor: frio ? '#5A676A' : '#857A6E', repeatX: 6, repeatY: 6 }),
        roughness: 0.88,
      })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    root.add(floor);

    // Back & side walls
    const wallMat = new THREE.MeshLambertMaterial({
      map: criarTextura('parede_estilizada', { cor: frio ? '#5A6C6E' : '#A9967D' }),
      roughness: 0.92,
    });
    const backWall = new THREE.Mesh(new THREE.PlaneGeometry(18, 10), wallMat);
    backWall.position.set(0, 5, -4.5);
    backWall.receiveShadow = true;
    root.add(backWall);

    // Venetian blind window (Ref 01 signature!)
    const winTex = criarTextura('persiana_escritorio', { noite: true, fechada: frio });
    const win = new THREE.Mesh(
      new THREE.BoxGeometry(4.4, 3.8, 0.16),
      new THREE.MeshLambertMaterial({ map: winTex, roughness: 0.5 })
    );
    win.position.set(0, 3.6, -4.42);
    root.add(win);

    // Wall clock
    const clk = register(criarObjeto3D('relogio_parede', { velocidade: frio ? 0.6 : 2.2 }));
    clk.position.set(-3.1, 4.4, -4.35);

    // Diegetic wall sign
    const placa = register(criarObjeto3D('placa_parede', {
      titulo: opts.textoPlaca || (frio ? 'TAREFAS: 0' : 'META DO MÊS'),
      subtitulo: opts.subtituloPlaca || (frio ? 'Apenas espere até às 18h' : 'Produtividade 100%'),
      largura: 2.0, altura: 1.0,
    }));
    placa.position.set(3.1, 4.1, -4.38);

    // Foreground desk + props (3-layer depth — tagged as foreground so 2D characters sit physically BEHIND the desk!)
    const mesa = register(criarObjeto3D('mesa_escritorio', { cor: frio ? '#7D827E' : '#B57E4A' }));
    mesa.position.set(0, 0, 1.55);
    mesa.userData.isForeground = true;

    const caneca = register(criarObjeto3D('caneca', { cor: '#E0568A' }));
    caneca.position.set(-1.15, 1.22, 1.55);
    caneca.userData.isForeground = true;

    const planta = register(criarObjeto3D('vaso_planta', { murcha: frio }));
    planta.position.set(1.18, 1.22, 1.45);
    planta.userData.isForeground = true;

    if (frio) {
      const caixa = register(criarObjeto3D('caixa_papelao', { texto: opts.textoCaixa || 'PAPÉIS' }));
      caixa.position.set(-1.05, 1.22, 1.35);
      caixa.scale.setScalar(0.8);
      caixa.userData.isForeground = true;
    }
  } else if (cenarioId === 'corredor_institucional') {
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(7, 30),
      new THREE.MeshLambertMaterial({ map: criarTextura('piso_azulejo', { cor: '#8E8A7E', repeatX: 2, repeatY: 10 }), roughness: 0.85 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    root.add(floor);

    const wallMat = new THREE.MeshLambertMaterial({ map: criarTextura('parede_estilizada', { cor: '#9F9785' }), roughness: 0.9 });
    const leftW = new THREE.Mesh(new THREE.PlaneGeometry(30, 8), wallMat);
    leftW.rotation.y = Math.PI / 2; leftW.position.set(-3.4, 4, -4); leftW.receiveShadow = true;
    const rightW = new THREE.Mesh(new THREE.PlaneGeometry(30, 8), wallMat);
    rightW.rotation.y = -Math.PI / 2; rightW.position.set(3.4, 4, -4); rightW.receiveShadow = true;
    const ceil = new THREE.Mesh(new THREE.PlaneGeometry(7, 30), new THREE.MeshLambertMaterial({ color: '#6E6B64', roughness: 0.9 }));
    ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 7.2, -4);
    root.add(leftW, rightW, ceil);

    // Fluorescent ceiling lights leading into vanishing point (Ref 01 C08!)
    for (let z = 2; z >= -14; z -= 4) {
      const tube = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.08, 1.8), new THREE.MeshBasicMaterial({ color: '#FFFCEB' }));
      tube.position.set(0, 7.12, z);
      root.add(tube);
    }
    // Glowing green exit sign
    const saida = register(criarObjeto3D('placa_parede', {
      titulo: opts.textoPlaca || 'SAÍDA →', fundo: '#22C55E', corTexto: '#FFFFFF', largura: 1.4, altura: 0.55,
    }));
    saida.position.set(0, 5.4, -12);
  } else if (cenarioId === 'ilha_praia_tropical') {
    // Sand beach
    const sand = new THREE.Mesh(
      new THREE.PlaneGeometry(40, 22),
      new THREE.MeshLambertMaterial({ map: criarTextura('areia_praia', { repeatX: 8, repeatY: 4 }), roughness: 0.92 })
    );
    sand.rotation.x = -Math.PI / 2;
    sand.position.set(0, 0, 3);
    sand.receiveShadow = true;
    root.add(sand);

    // Animated turquoise ocean
    const waterTex = criarTextura('agua_ondulada', { cor: '#2AB8D9', repeatX: 10, repeatY: 6 });
    const water = new THREE.Mesh(
      new THREE.PlaneGeometry(60, 40),
      new THREE.MeshLambertMaterial({ map: waterTex, roughness: 0.35, metalness: 0.08 })
    );
    water.rotation.x = -Math.PI / 2;
    water.position.set(0, -0.08, -20);
    root.add(water);
    updaters.push((t) => { waterTex.offset.y = t * 0.12; waterTex.offset.x = Math.sin(t * 0.6) * 0.05; });

    // Tropical lush hill in background
    const hillMat = new THREE.MeshLambertMaterial({ color: '#2FA34B', roughness: 0.85 });
    for (const [hx, hy, hz, hr] of [[-5.5, 0.5, -6, 3.2], [5.8, 0.8, -7, 3.8], [0.5, 0.3, -9, 4.2]]) {
      const h = new THREE.Mesh(new THREE.SphereGeometry(hr, 16, 12), hillMat);
      h.position.set(hx, hy, hz);
      h.scale.set(1.4, 0.65, 1.0);
      root.add(h);
    }

    // Palm trees & rocks
    for (const [px, pz, sc] of [[-3.8, -3.5, 1.0], [3.6, -4.2, 1.15], [-5.2, -6.5, 0.9]]) {
      const palm = register(criarObjeto3D('palmeira_3d'));
      palm.position.set(px, 0, pz);
      palm.scale.setScalar(sc);
    }
    const r1 = register(criarObjeto3D('rocha_estilizada', { raio: 0.75 }));
    r1.position.set(-2.6, 0, 1.8);
    const r2 = register(criarObjeto3D('rocha_estilizada', { raio: 0.55 }));
    r2.position.set(2.8, 0, 1.5);
  } else if (cenarioId === 'oceano_tempestade') {
    const seaTex = criarTextura('agua_ondulada', { cor: '#102A4C', repeatX: 12, repeatY: 12 });
    const sea = new THREE.Mesh(
      new THREE.PlaneGeometry(70, 70),
      new THREE.MeshLambertMaterial({ map: seaTex, roughness: 0.35 })
    );
    sea.rotation.x = -Math.PI / 2;
    sea.receiveShadow = true;
    root.add(sea);
    updaters.push((t) => {
      seaTex.offset.y = t * 0.28;
      sea.position.y = Math.sin(t * 3.0) * 0.14;
    });

    const navio = register(criarObjeto3D('navio_barco'));
    navio.position.set(0, 0.1, -6.5);
    navio.rotation.y = 0.25;
    updaters.push((t) => {
      navio.rotation.z = Math.sin(t * 2.2) * 0.18;
      navio.position.y = Math.sin(t * 2.6) * 0.25;
    });
  } else if (cenarioId === 'estadio_futebol') {
    // Striped football pitch
    const pitch = new THREE.Mesh(
      new THREE.PlaneGeometry(36, 44),
      new THREE.MeshLambertMaterial({ map: criarTextura('gramado_listrado', { repeatX: 6, repeatY: 8 }), roughness: 0.88 })
    );
    pitch.rotation.x = -Math.PI / 2;
    pitch.receiveShadow = true;
    root.add(pitch);

    // Crisp white pitch lines
    const lineMat = new THREE.MeshBasicMaterial({ color: '#FFFFFF' });
    const boxLine = new THREE.Mesh(new THREE.PlaneGeometry(9.0, 0.14), lineMat);
    boxLine.rotation.x = -Math.PI / 2; boxLine.position.set(0, 0.02, -3.5);
    const midCircle = new THREE.Mesh(new THREE.RingGeometry(1.9, 2.05, 32), lineMat);
    midCircle.rotation.x = -Math.PI / 2; midCircle.position.set(0, 0.02, 2.2);
    root.add(boxLine, midCircle);

    // Goal post
    const trave = register(criarObjeto3D('trave_futebol'));
    trave.position.set(0, 0, -5.8);

    // Stylized stadium bleachers + colorful crowd dots!
    const standMat = new THREE.MeshLambertMaterial({ color: '#394552', roughness: 0.85 });
    const stand = new THREE.Mesh(new THREE.BoxGeometry(28, 7.5, 4), standMat);
    stand.position.set(0, 3.2, -13.5);
    root.add(stand);

    const crowdColors = ['#EF4444', '#F59E0B', '#3B82F6', '#10B981', '#F8FAFC'];
    const crowdGroup = new THREE.Group();
    for (let row = 0; row < 4; row++) {
      for (let col = -9; col <= 9; col++) {
        const dot = new THREE.Mesh(
          new THREE.SphereGeometry(0.24, 8, 8),
          new THREE.MeshBasicMaterial({ color: crowdColors[Math.abs(row * 7 + col * 3) % crowdColors.length] })
        );
        dot.position.set(col * 0.95, 1.8 + row * 1.15, -11.3 + row * 0.25);
        crowdGroup.add(dot);
      }
    }
    root.add(crowdGroup);
    updaters.push((t) => {
      crowdGroup.position.y = Math.abs(Math.sin(t * 6.5)) * 0.16;
    });

    // Stadium scoreboard!
    const placar = register(criarObjeto3D('placa_parede', {
      titulo: opts.placar || '149  ×  0',
      subtitulo: opts.subtituloPlaca || 'CAMPEONATO OFICIAL',
      fundo: '#111827',
      corTexto: '#FACC15',
      largura: 4.8,
      altura: 1.8,
    }));
    placar.position.set(0, 6.9, -11.0);
  } else if (cenarioId === 'tribunal_historico') {
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(24, 24),
      new THREE.MeshLambertMaterial({ map: criarTextura('madeira_tabuas', { cor: '#6E4627', repeatX: 5, repeatY: 5 }), roughness: 0.82 })
    );
    floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true;
    root.add(floor);

    const wall = new THREE.Mesh(
      new THREE.PlaneGeometry(20, 11),
      new THREE.MeshLambertMaterial({ map: criarTextura('parede_estilizada', { cor: '#8F6C4B' }), roughness: 0.88 })
    );
    wall.position.set(0, 5.2, -5.0); wall.receiveShadow = true;
    root.add(wall);

    // Wooden columns
    const colMat = new THREE.MeshLambertMaterial({ color: '#5A381E', roughness: 0.8 });
    for (const cx of [-4.2, 4.2]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 9, 12), colMat);
      col.position.set(cx, 4.5, -4.6); col.castShadow = true;
      root.add(col);
    }

    const pulpito = register(criarObjeto3D('pulpito_tribunal', {
      titulo: opts.textoPlaca || 'DECRETO OFICIAL',
      subtitulo: opts.subtituloPlaca || 'Registro Histórico Verificado',
    }));
    pulpito.position.set(0, 0, 1.45);
    pulpito.userData.isForeground = true;

    const quadro = register(criarObjeto3D('placa_parede', {
      titulo: opts.quadroTitulo || 'REGISTRO HISTÓRICO',
      fundo: '#EAD9B7',
      largura: 3.4, altura: 1.4,
    }));
    quadro.position.set(0, 4.6, -4.85);
  } else if (cenarioId === 'laboratorio_cientifico') {
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(24, 24),
      new THREE.MeshLambertMaterial({ map: criarTextura('piso_azulejo', { cor: '#2E3A52', repeatX: 6, repeatY: 6 }), roughness: 0.7 })
    );
    floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true;
    root.add(floor);

    const wall = new THREE.Mesh(
      new THREE.PlaneGeometry(20, 10),
      new THREE.MeshLambertMaterial({ map: criarTextura('parede_estilizada', { cor: '#24304A' }), roughness: 0.8 })
    );
    wall.position.set(0, 5, -4.8);
    root.add(wall);

    // Glowing holographic monitor wall
    const tela = register(criarObjeto3D('placa_parede', {
      titulo: opts.textoPlaca || 'ANÁLISE 99.8%',
      subtitulo: opts.subtituloPlaca || 'SISTEMA ATIVO',
      fundo: '#0F172A',
      corTexto: '#38BDF8',
      largura: 4.2, altura: 2.1,
    }));
    tela.position.set(0, 4.2, -4.65);

    const mesa = register(criarObjeto3D('mesa_escritorio', { cor: '#475569', corBase: '#1E293B' }));
    mesa.position.set(0, 0, 1.5);
    mesa.userData.isForeground = true;
  } else if (cenarioId === 'campo_rural_agricultura') {
    const soil = new THREE.Mesh(
      new THREE.PlaneGeometry(50, 44),
      new THREE.MeshLambertMaterial({ map: criarTextura('terra_agricola', { cor: '#967048', repeatX: 8, repeatY: 8 }), roughness: 0.94 })
    );
    soil.rotation.x = -Math.PI / 2; soil.receiveShadow = true;
    root.add(soil);

    // Rolling countryside hills
    const hillMat = new THREE.MeshLambertMaterial({ color: '#708C45', roughness: 0.9 });
    for (const [hx, hy, hz, hr] of [[-7, 0.5, -12, 5.5], [6, 0.8, -14, 6.2], [0, 0.2, -16, 7.0]]) {
      const h = new THREE.Mesh(new THREE.SphereGeometry(hr, 16, 12), hillMat);
      h.position.set(hx, hy, hz); h.scale.set(1.8, 0.45, 1.0);
      root.add(h);
    }

    // Wooden fence posts
    const fenceMat = new THREE.MeshLambertMaterial({ color: '#6E4728', roughness: 0.88 });
    for (let x = -5; x <= 5; x += 2) {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.25, 0.18), fenceMat);
      p.position.set(x, 0.62, -4.2); p.castShadow = true;
      root.add(p);
    }
    const rail = new THREE.Mesh(new THREE.BoxGeometry(11, 0.12, 0.1), fenceMat);
    rail.position.set(0, 0.95, -4.2);
    root.add(rail);
  } else if (cenarioId === 'cidade_noite_chuvosa') {
    const road = new THREE.Mesh(
      new THREE.PlaneGeometry(14, 44),
      new THREE.MeshLambertMaterial({ map: criarTextura('asfalto_urbano', { repeatX: 2, repeatY: 8 }), roughness: 0.6 })
    );
    road.rotation.x = -Math.PI / 2; road.receiveShadow = true;
    root.add(road);

    // Stylized city buildings flanking the street
    const bColors = ['#1E293B', '#28354D', '#1A2438', '#334155'];
    for (let i = 0; i < 6; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const bh = 6 + (i % 3) * 3;
      const b = new THREE.Mesh(
        new THREE.BoxGeometry(4.5, bh, 4.5),
        new THREE.MeshLambertMaterial({ color: bColors[i % bColors.length], roughness: 0.85 })
      );
      b.position.set(side * 6.8, bh / 2, -2 - Math.floor(i / 2) * 6.5);
      b.castShadow = true;
      root.add(b);
    }

    const poste = register(criarObjeto3D('poste_luz'));
    poste.position.set(-3.2, 0, -2.5);
    const poste2 = register(criarObjeto3D('poste_luz'));
    poste2.position.set(3.2, 0, -7.5);
  } else if (cenarioId === 'bunker_subterraneo') {
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(24, 24),
      new THREE.MeshLambertMaterial({ map: criarTextura('piso_azulejo', { cor: '#3B464B', repeatX: 6, repeatY: 6 }) })
    );
    floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; root.add(floor);
    const wall = new THREE.Mesh(
      new THREE.PlaneGeometry(18, 10),
      new THREE.MeshLambertMaterial({ map: criarTextura('parede_estilizada', { cor: '#455157' }) })
    );
    wall.position.set(0, 5, -4.6); root.add(wall);

    const porta = register(criarObjeto3D('porta_bunker_aco'));
    porta.position.set(0, 0, -4.45);
    const placa = register(criarObjeto3D('placa_parede', {
      titulo: opts.textoPlaca || 'BUNKER 07',
      subtitulo: opts.subtituloPlaca || 'PORTA BLINDADA',
      fundo: '#1E293B', corTexto: '#FACC15', largura: 3.4, altura: 1.0,
    }));
    placa.position.set(0, 5.1, -4.4);
    const consoleObj = register(criarObjeto3D('console_radio', {
      titulo: opts.radioTitulo || 'OXIGÊNIO 12%',
      subtitulo: opts.radioSub || 'ALERTA SETOR 07',
      corTexto: opts.corRadio || '#EF4444',
    }));
    consoleObj.position.set(0, 0, 1.8);
    consoleObj.userData.isForeground = true;
  } else if (cenarioId === 'supermercado_saqueado') {
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(24, 28),
      new THREE.MeshLambertMaterial({ map: criarTextura('piso_azulejo', { cor: '#6E7878', repeatX: 8, repeatY: 8 }) })
    );
    floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; root.add(floor);
    const backWall = new THREE.Mesh(
      new THREE.PlaneGeometry(22, 10),
      new THREE.MeshLambertMaterial({ map: criarTextura('parede_estilizada', { cor: '#515E63' }) })
    );
    backWall.position.set(0, 5, -6.5); root.add(backWall);

    // Supermarket shelves flanking the aisle (3D perspective!)
    const sL = register(criarObjeto3D('prateleira_mercado', { vazia: Boolean(opts.saqueado) }));
    sL.position.set(-2.6, 0, -2.5); sL.rotation.y = 0.25;
    const sR = register(criarObjeto3D('prateleira_mercado', { vazia: Boolean(opts.saqueado) }));
    sR.position.set(2.6, 0, -2.5); sR.rotation.y = -0.25;
    const sBack = register(criarObjeto3D('prateleira_mercado', { vazia: Boolean(opts.saqueado) }));
    sBack.position.set(0, 0, -5.8);

    const placa = register(criarObjeto3D('placa_parede', {
      titulo: opts.textoPlaca || 'CORREDOR 04',
      subtitulo: opts.subtituloPlaca || 'SAIA ANTES DAS 18H',
      fundo: '#FACC15', corTexto: '#111827', largura: 3.8, altura: 1.25,
    }));
    placa.position.set(0, 4.9, -5.5);

    const caixa = register(criarObjeto3D('caixa_papelao', { texto: opts.textoCaixa || 'ESTOQUE' }));
    caixa.position.set(-1.3, 0, 2.0); caixa.userData.isForeground = true;
  } else if (cenarioId === 'estrada_apocalipse') {
    const road = new THREE.Mesh(
      new THREE.PlaneGeometry(16, 52),
      new THREE.MeshLambertMaterial({ map: criarTextura('asfalto_urbano', { repeatX: 2, repeatY: 10 }) })
    );
    road.rotation.x = -Math.PI / 2; road.receiveShadow = true; root.add(road);
    // Dry apocalyptic shoulders
    const dirt = new THREE.Mesh(
      new THREE.PlaneGeometry(60, 52),
      new THREE.MeshLambertMaterial({ map: criarTextura('terra_agricola', { cor: '#6E5A45', repeatX: 8, repeatY: 8 }) })
    );
    dirt.rotation.x = -Math.PI / 2; dirt.position.y = -0.04; root.add(dirt);

    // Abandoned cars & roadblock
    const car1 = register(criarObjeto3D('carro_abandonado', { cor: '#993D3D' }));
    car1.position.set(-2.4, 0, -4.5); car1.rotation.y = 0.4;
    const car2 = register(criarObjeto3D('carro_abandonado', { cor: '#475569' }));
    car2.position.set(2.6, 0, -8.5); car2.rotation.y = -0.55;
    const bar = register(criarObjeto3D('barricada_madeira'));
    bar.position.set(0, 0, -3.2);

    const placa = register(criarObjeto3D('placa_parede', {
      titulo: opts.textoPlaca || 'QUARENTENA',
      subtitulo: opts.subtituloPlaca || 'ZONA DE RISCO',
      fundo: '#DC2626', corTexto: '#FFFFFF', largura: 3.4, altura: 1.2,
    }));
    placa.position.set(0, 3.8, -5.5);
  } else if (cenarioId === 'telhado_resgate') {
    // Rooftop concrete helipad with giant yellow H!
    const roof = new THREE.Mesh(
      new THREE.PlaneGeometry(16, 16),
      new THREE.MeshLambertMaterial({ map: criarTextura('piso_azulejo', { cor: '#475569', repeatX: 5, repeatY: 5 }) })
    );
    roof.rotation.x = -Math.PI / 2; roof.receiveShadow = true; root.add(roof);
    const ring = new THREE.Mesh(new THREE.RingGeometry(2.3, 2.65, 32), new THREE.MeshBasicMaterial({ color: '#FACC15' }));
    ring.rotation.x = -Math.PI / 2; ring.position.set(0, 0.03, -0.5); root.add(ring);
    // Distant dark city towers below rooftop
    for (let i = -3; i <= 3; i++) {
      const bh = 6 + Math.abs(i * 3) % 5;
      const b = new THREE.Mesh(new THREE.BoxGeometry(2.6, bh, 2.6), new THREE.MeshLambertMaterial({ color: '#1E293B' }));
      b.position.set(i * 3.4, bh / 2 - 4.5, -13 - (i % 2) * 2);
      root.add(b);
    }
    if (opts.comHelicoptero !== false) {
      const heli = register(criarObjeto3D('helicoptero_resgate'));
      heli.position.set(0.3, 0.05, -4.8);
      heli.rotation.y = -0.35;
    }
    const placa = register(criarObjeto3D('placa_parede', {
      titulo: opts.textoPlaca || 'HELIPONTO H',
      subtitulo: opts.subtituloPlaca || 'EVACUAÇÃO',
      fundo: '#0F172A', corTexto: '#FACC15', largura: 3.4, altura: 1.1,
    }));
    placa.position.set(0, 5.2, -9.0);
  } else if (cenarioId === 'hospital_quarentena') {
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(20, 26),
      new THREE.MeshLambertMaterial({ map: criarTextura('piso_azulejo', { cor: '#7F9694', repeatX: 6, repeatY: 8 }) })
    );
    floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; root.add(floor);
    const wall = new THREE.Mesh(
      new THREE.PlaneGeometry(18, 10),
      new THREE.MeshLambertMaterial({ map: criarTextura('parede_estilizada', { cor: '#58706F' }) })
    );
    wall.position.set(0, 5, -4.8); root.add(wall);
    const placa = register(criarObjeto3D('placa_parede', {
      titulo: opts.textoPlaca || 'ALA DE CONTENÇÃO',
      subtitulo: opts.subtituloPlaca || 'RISCO BIOLÓGICO NÍVEL 4',
      fundo: '#14532D', corTexto: '#4ADE80', largura: 4.2, altura: 1.35,
    }));
    placa.position.set(0, 4.5, -4.6);
    const mesa = register(criarObjeto3D('mesa_escritorio', { cor: '#CBD5E1', corBase: '#475569' }));
    mesa.position.set(0, 0, 1.7); mesa.userData.isForeground = true;
  } else if (cenarioId === 'floresta_neblina_refugio') {
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(50, 50),
      new THREE.MeshLambertMaterial({ map: criarTextura('terra_agricola', { cor: '#2E3B2B', repeatX: 10, repeatY: 10 }) })
    );
    ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; root.add(ground);
    // Stylized twilight pine trees
    const trunkMat = new THREE.MeshLambertMaterial({ color: '#3E2B1E' });
    const pineMat = new THREE.MeshLambertMaterial({ color: '#1E3A2A' });
    for (const [tx, tz, sc] of [[-4.2, -3.5, 1.1], [4.0, -4.0, 1.2], [-2.2, -7.5, 1.35], [2.5, -8.2, 1.25], [-5.8, -8.5, 1.4], [5.5, -9.0, 1.3]]) {
      const tree = new THREE.Group();
      const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 2.2, 8), trunkMat);
      tr.position.y = 1.1; tree.add(tr);
      const c1 = new THREE.Mesh(new THREE.ConeGeometry(1.4, 3.0, 8), pineMat);
      c1.position.y = 3.1; tree.add(c1);
      const c2 = new THREE.Mesh(new THREE.ConeGeometry(1.05, 2.4, 8), pineMat);
      c2.position.y = 4.6; tree.add(c2);
      tree.position.set(tx, 0, tz); tree.scale.setScalar(sc);
      root.add(tree);
    }
    const fire = register(criarObjeto3D('fogueira_acesa'));
    fire.position.set(0, 0, 1.6); fire.userData.isForeground = true;
  } else {
    const handled = construirCenarioSagaTony(scene, root, cenarioId, opts)
      || construirCenarioNivel2Lazaro(scene, root, cenarioId, opts)
      || construirCenarioMundoBruxo(scene, root, cenarioId, opts);
    if (root.userData.update) updaters.push(root.userData.update);
    if (!handled) {
      construirCenarioCasaBunker(scene, root, cenarioId, opts);
    }
  }

  scene.add(root);
  return {
    root,
    ambiente: amb,
    iluminacao: ilum,
    update(t) {
      for (const fn of updaters) fn(t);
    },
  };
}
