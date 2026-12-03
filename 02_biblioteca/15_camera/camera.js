/**
 * 02_biblioteca/15_camera/camera.js
 * Rigs de câmera 3D cinematográficos calibrados para formato vertical 9:16 (FOV ~42–48°).
 * Garante movimento vivo contínuo em 100% das cenas com curvas Bézier (zero linearidade robótica).
 */

import { ease, lerp } from '../05_movimentos/movimentos.js';

export const CAMERAS_CATALOGO = [
  { id: 'push_in_suave', nome: 'Push-In Suave (Padrão Retenção Ref 01/02)', uso: 'Mantém atenção crescente durante explicação' },
  { id: 'pull_out_revelacao', nome: 'Pull-Out de Revelação', uso: 'Mostra o contexto maior ou multidão ao redor' },
  { id: 'close_up_reacao', nome: 'Close-Up Expressivo (Rosto em Destaque)', uso: 'Choque, pânico, ironia, virada emocional' },
  { id: 'dolly_lateral', nome: 'Dolly Lateral 3D (Paralaxe)', uso: 'Demonstra profundidade real entre foreground, personagem e fundo' },
  { id: 'orbit_epico', nome: 'Órbita Sutil 3D', uso: 'Clímax, revelação de cenário, fechamento' },
  { id: 'handheld_tensao', nome: 'Handheld Vivo + Micro-Shake', uso: 'Urgência, perigo, tempestade, ação rápida' },
  { id: 'impacto_shake', nome: 'Punch-In + Camera Shake de Impacto', uso: 'Batida, gol, susto, trovão' },
  { id: 'dutch_angle_misterio', nome: 'Ângulo Holandês (Mistério / Absurdo)', uso: 'Reviravolta bizarra, conspiração, regra maluca' },
  { id: 'plano_geral_estabelecedor', nome: 'Plano Geral Estabelecedor Elevado', uso: 'Abertura de ilha, estádio, campo ou cidade' },
  { id: 'pan_revelacao', nome: 'Pan Direcional Revelando Personagem', uso: 'Transição entre dois personagens na mesma cena' },
  { id: 'diagonal_3_4_esq', nome: 'Ângulo 3/4 Diagonal Esquerdo (Quina 3D)', uso: 'Mostra parede lateral + fundo + profundidade real do cômodo' },
  { id: 'diagonal_3_4_dir', nome: 'Ângulo 3/4 Diagonal Direito (Quina 3D)', uso: 'Contracampo 3/4 revelando o outro lado do ambiente 3D' },
  { id: 'aereo_plongee', nome: 'Plano Aéreo / Plongée (De Cima para Baixo)', uso: 'Escala real do quarto, quintal ou bunker visto de cima (DNA Ref 02 C08)' },
  { id: 'contra_plongee_epico', nome: 'Contra-Plongée (De Baixo para Cima)', uso: 'Sensação épica ou ameaçadora (zumbi na janela, porta gigante)' },
  { id: 'insert_objeto_macro', nome: 'Plano Detalhe / Insert Macro de Objeto 3D', uso: 'Close só no objeto (TV, relógio, chave, tranca) sem rosto na tela (DNA Ref 01 C04/05)' },
  { id: 'multi_plano_profundidade', nome: 'Multi-Plano Profundidade (Foreground + Fundo)', uso: 'Personagem perto da câmera olhando ameaça lá no fundo' },
];

/**
 * Atualiza posição, alvo, FOV e roll da câmera Three.js no tempo local `t` da cena (duração `dur`).
 */
export function atualizarCamera3D(camera, presetId = 'push_in_suave', localT = 0, dur = 1.5, custom = {}) {
  const u = dur > 0 ? Math.max(0, Math.min(1, localT / dur)) : 0;
  const targetBase = custom.alvo || [0, 1.85, 0];

  // Organic living micro-drift so no frame is ever dead static
  const driftX = Math.sin(localT * 1.35) * 0.045;
  const driftY = Math.cos(localT * 1.1) * 0.032;

  let pos = [0, 2.25, 6.2];
  let look = [...targetBase];
  let fov = custom.fov || 44;
  let roll = 0;

  switch (presetId) {
    case 'push_in_suave': {
      const k = ease('easeOut', u);
      pos = [lerp(0.15, -0.05, k) + driftX, lerp(2.25, 2.15, k) + driftY, lerp(7.8, 6.6, k)];
      break;
    }
    case 'pull_out_revelacao': {
      const k = ease('easeInOut', u);
      pos = [driftX, lerp(2.1, 2.75, k) + driftY, lerp(5.6, 8.6, k)];
      break;
    }
    case 'close_up_reacao': {
      const k = ease('snappyOut', Math.min(1, u * 1.6));
      pos = [lerp(0.0, 0.08, k) + driftX * 0.5, lerp(2.45, 2.38, k) + driftY * 0.5, lerp(5.2, 4.4, k)];
      look = [targetBase[0], targetBase[1] + 0.35, targetBase[2]];
      fov = 42;
      break;
    }
    case 'dolly_lateral': {
      const k = ease('easeInOut', u);
      pos = [lerp(-1.45, 1.45, k), 2.35 + driftY, 7.6];
      break;
    }
    case 'orbit_epico': {
      const k = ease('easeInOut', u);
      const ang = lerp(-0.34, 0.34, k);
      const r = lerp(6.7, 5.9, k);
      pos = [Math.sin(ang) * r, 2.35 + driftY, Math.cos(ang) * r];
      break;
    }
    case 'handheld_tensao': {
      const k = ease('softDrift', u);
      const sx = Math.sin(localT * 11.5) * 0.09 + Math.cos(localT * 17.3) * 0.04;
      const sy = Math.cos(localT * 13.1) * 0.08;
      pos = [sx, 2.2 + sy, lerp(6.1, 5.3, k)];
      roll = Math.sin(localT * 7.2) * 0.025;
      break;
    }
    case 'impacto_shake': {
      const k = ease('snappyOut', Math.min(1, u * 2.2));
      const decay = Math.exp(-localT * 6.5);
      const sx = Math.sin(localT * 54) * 0.22 * decay;
      const sy = Math.cos(localT * 48) * 0.18 * decay;
      pos = [sx, 2.15 + sy, lerp(6.3, 4.75, k)];
      roll = Math.sin(localT * 42) * 0.04 * decay;
      break;
    }
    case 'dutch_angle_misterio': {
      const k = ease('easeOut', u);
      pos = [lerp(-0.4, 0.35, k), 2.15 + driftY, lerp(5.9, 5.0, k)];
      roll = lerp(-0.09, -0.05, k);
      break;
    }
    case 'plano_geral_estabelecedor': {
      const k = ease('easeOut', u);
      pos = [lerp(-0.9, 0.9, k), lerp(4.8, 3.9, k), lerp(10.8, 9.2, k)];
      look = [0, 1.3, -1.0];
      fov = 48;
      break;
    }
    case 'pan_revelacao': {
      const k = ease('easeInOut', u);
      pos = [lerp(-1.2, 1.2, k), 2.2 + driftY, 5.8];
      look = [lerp(-1.4, 1.4, k), targetBase[1], targetBase[2]];
      break;
    }
    case 'diagonal_3_4_esq': {
      const k = ease('easeOut', u);
      pos = [lerp(-3.8, -3.2, k), lerp(2.75, 2.55, k) + driftY, lerp(6.8, 6.0, k)];
      look = [0.35, 1.75, -1.1];
      fov = custom.fov || 46;
      break;
    }
    case 'diagonal_3_4_dir': {
      const k = ease('easeOut', u);
      pos = [lerp(3.8, 3.2, k), lerp(2.65, 2.5, k) + driftY, lerp(6.8, 6.0, k)];
      look = [-0.35, 1.75, -1.1];
      fov = custom.fov || 46;
      break;
    }
    case 'aereo_plongee': {
      const k = ease('easeInOut', u);
      pos = [lerp(1.4, 0.4, k), lerp(7.4, 6.6, k), lerp(6.6, 5.8, k)];
      look = [0, 0.9, -0.6];
      fov = custom.fov || 48;
      break;
    }
    case 'contra_plongee_epico': {
      const k = ease('easeOut', u);
      pos = [lerp(-0.6, 0.3, k), lerp(0.95, 1.1, k), lerp(5.8, 5.0, k)];
      look = [0, 2.55, -1.5];
      fov = custom.fov || 47;
      break;
    }
    case 'insert_objeto_macro': {
      const k = ease('easeOut', u);
      const bp = custom.pos || [0, 2.2, 3.2];
      pos = [bp[0] + driftX * 0.4, bp[1] + driftY * 0.4, lerp(bp[2], bp[2] - 0.35, k)];
      look = custom.alvo || [0, 2.0, -2.0];
      fov = custom.fov || 38;
      break;
    }
    case 'multi_plano_profundidade': {
      const k = ease('easeOut', u);
      pos = [lerp(-2.2, -1.5, k), 2.15 + driftY, lerp(7.2, 6.5, k)];
      look = [0.3, 1.9, -1.8];
      fov = custom.fov || 48;
      break;
    }
    default:
      pos = [driftX, 2.2 + driftY, 6.0];
  }

  if (custom.pos && presetId !== 'insert_objeto_macro') {
    pos = [...custom.pos];
  }
  if (custom.alvo) {
    look = [...custom.alvo];
  }
  if (custom.posOffset) {
    pos[0] += custom.posOffset[0] || 0;
    pos[1] += custom.posOffset[1] || 0;
    pos[2] += custom.posOffset[2] || 0;
  }

  camera.fov = fov;
  camera.updateProjectionMatrix();
  camera.position.set(pos[0], pos[1], pos[2]);
  camera.lookAt(look[0], look[1], look[2]);
  if (roll !== 0) {
    camera.rotation.z += roll;
  }
}
