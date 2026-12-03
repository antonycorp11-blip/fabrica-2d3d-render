/**
 * 02_biblioteca/06_animacoes/animacoes.js
 * Controlador completo de animações corporais aplicando todos os princípios
 * profissionais da Etapa 4: Antecipação, Squash & Stretch, Follow-Through,
 * Overlapping Action, Timing/Spacing e Movimento Secundário Contínuo.
 */

import {
  ease,
  curvaAntecipacao,
  squashStretch,
  overlappingTime,
  respiracaoOrganica,
  tremorTensao,
  springOvershoot,
  lerp,
} from '../05_movimentos/movimentos.js';
import { getPose } from '../04_poses/poses.js';

export const ANIMACOES_CATALOGO = [
  { id: 'respiracao_viva', nome: 'Respiração Viva + Olhar Atento', uso: 'Base padrão que garante vida constante (zero frames mortos)' },
  { id: 'entrada_pop_elastico', nome: 'Entrada Pop Elástico (Antecipação + Overshoot)', uso: 'Aparição energética de personagens em cena' },
  { id: 'susto_panico_impacto', nome: 'Susto / Pânico com Impacto (Ref 01 F1121–F1130)', uso: 'Mãos batem na cabeça com squash + pop das gotas de suor + tremor' },
  { id: 'esforco_ritmico', nome: 'Ciclo de Esforço Rítmico (Ref 02 F0001–F0017)', uso: 'Esfregar, remar, puxar, cavar, trabalhar duro (ciclo ~0,22s)' },
  { id: 'comemoracao_salto', nome: 'Salto de Vitória (Antecipação + Stretch + Pouso)', uso: 'Gols, descobertas, dinheiro, sucesso' },
  { id: 'tremor_raiva', nome: 'Tremor de Raiva / Tensão Máxima (Ref 01 C01)', uso: 'Chefe furioso, esforço extremo, frustração' },
  { id: 'caminhada_alegre', nome: 'Caminhada / Corrida Cíclica com Bounce', uso: 'Deslocamento pelo cenário 3D com sobreposição de cabeça' },
  { id: 'apontar_enfase', nome: 'Gesto de Ênfase / Explicação (Antecipação + Apontar)', uso: 'Narrador ou personagem destacando um dado ou objeto' },
  { id: 'chute_gol', nome: 'Chute / Golpe com Antecipação e Follow-Through', uso: 'Futebol, ação física, quebra de recordes' },
  { id: 'boiar_flutuar', nome: 'Flutuação Suave (Ondas / Rede / Gravidade)', uso: 'Naufrágio, rede na praia, espaço, relaxamento' },
  { id: 'desolacao_cabeca_baixa', nome: 'Desolação / Suspiro Pesado (Ref 01 C17)', uso: 'Derrota, solidão, nuvem de chuva pessoal' },
  { id: 'aceno_energetico', nome: 'Aceno Energético / Chamado', uso: 'Saudação, multidão, apresentação de personagem' },
];

/**
 * Calcula o estado completo de pose/transformação do personagem 2D no tempo local `t` (segundos).
 * Retorna offsets de corpo, cabeça, braços, pernas, squash/stretch e pop de overlay.
 */
export function calcularEstadoAnimacao(animId = 'respiracao_viva', poseId = 'idle_respirando', t = 0, fase = 0) {
  const base = getPose(poseId);
  const resp = respiracaoOrganica(t, fase, 1.0);

  const state = {
    offsetX: 0,
    offsetY: resp.torsoY,
    scaleX: resp.torsoScaleX,
    scaleY: resp.torsoScaleY,
    torsoLean: base.torsoLean,
    headOffsetY: resp.headY,
    headTilt: base.headTilt + resp.headRot,
    leftHand: [...base.leftHand],
    rightHand: [...base.rightHand],
    leftFoot: [...base.leftFoot],
    rightFoot: [...base.rightFoot],
    bendL: base.bendL,
    bendR: base.bendR,
    overlayPop: 1.0,
    lookX: Math.sin(t * 1.1 + fase) * 0.25,
    lookY: Math.cos(t * 0.8 + fase) * 0.12,
  };

  if (animId === 'entrada_pop_elastico') {
    const k = Math.min(1, t / 0.48);
    const pop = springOvershoot(k, 1.8, 5.2);
    const sq = squashStretch((1 - k) * 0.65, 0.2);
    state.offsetY += (1 - pop) * 180;
    state.scaleX *= pop * sq.sx;
    state.scaleY *= pop * sq.sy;
    const headK = Math.min(1, overlappingTime(t, 0.05) / 0.45);
    state.headTilt += (1 - ease('overshootPop', headK)) * 0.22;
  } else if (animId === 'susto_panico_impacto') {
    // Reproduces Ref 01 F1121-F1130 exact timing: fast snap in 0.14s -> sweat pop -> micro-tremble!
    const k = Math.min(1, t / 0.16);
    const p = ease('snappyOut', k);
    state.leftHand = [lerp(360, 356, p), lerp(680, 345, p)];
    state.rightHand = [lerp(664, 668, p), lerp(680, 345, p)];
    // Impact squash right at t ≈ 0.14s
    const impact = Math.exp(-Math.pow((t - 0.15) / 0.06, 2));
    state.scaleX *= 1 + impact * 0.11;
    state.scaleY *= 1 - impact * 0.09;
    // Sweat drops pop right after hands hit head!
    const ovK = Math.min(1, Math.max(0, (t - 0.12) / 0.12));
    state.overlayPop = ease('overshootPop', ovK);
    if (t > 0.14) {
      const tr = tremorTensao(t, 0.85);
      state.offsetX += tr.x;
      state.headOffsetY += tr.y;
      state.headTilt += tr.rot;
    }
  } else if (animId === 'esforco_ritmico') {
    // Reproduces Ref 02 F0001-F0017 rapid 0.22s scrubbing/working cycle!
    const cyc = Math.sin(t * 26.0 + fase);
    const lag = Math.sin((t - 0.04) * 26.0 + fase);
    state.torsoLean += 0.16 + cyc * 0.07;
    state.headTilt += lag * 0.09;
    state.offsetY += Math.abs(cyc) * 14;
    state.scaleX *= 1 + Math.abs(cyc) * 0.05;
    state.scaleY *= 1 - Math.abs(cyc) * 0.04;
    state.leftHand = [base.leftHand[0] + cyc * 46, base.leftHand[1] + Math.cos(t * 26 + fase) * 18];
    state.rightHand = [base.rightHand[0] + cyc * 46, base.rightHand[1] - Math.cos(t * 26 + fase) * 18];
  } else if (animId === 'comemoracao_salto') {
    // 3-phase anticipation crouch -> elastic jump stretch -> cushioned landing
    const period = 0.85;
    const u = (t % period) / period;
    if (u < 0.2) {
      // Anticipation crouch
      const c = ease('easeInOut', u / 0.2);
      state.offsetY += c * 32;
      state.scaleX *= 1 + c * 0.12;
      state.scaleY *= 1 - c * 0.12;
    } else if (u < 0.72) {
      // Airborne parabolic arc
      const air = (u - 0.2) / 0.52;
      const height = Math.sin(air * Math.PI);
      const vel = Math.cos(air * Math.PI);
      const sq = squashStretch(Math.abs(vel) * 0.9, 0.15);
      state.offsetY -= height * 110;
      state.scaleX *= sq.sx;
      state.scaleY *= sq.sy;
      state.leftHand = [305, 195 - height * 30];
      state.rightHand = [719, 195 - height * 30];
      state.leftFoot = [445, 885 - height * 25];
      state.rightFoot = [579, 885 - height * 25];
    } else {
      // Landing cushion + settle
      const land = (u - 0.72) / 0.28;
      const squash = Math.sin(land * Math.PI) * 0.14;
      state.offsetY += squash * 160;
      state.scaleX *= 1 + squash;
      state.scaleY *= 1 - squash;
    }
  } else if (animId === 'tremor_raiva') {
    const tr = tremorTensao(t, 1.35);
    state.offsetX += tr.x;
    state.offsetY += tr.y;
    state.headTilt += tr.rot * 1.4;
    state.torsoLean += Math.sin(t * 24) * 0.04;
    state.overlayPop = 1 + Math.sin(t * 20) * 0.08;
  } else if (animId === 'caminhada_alegre') {
    const w = t * 9.5 + fase;
    const step = Math.sin(w);
    const bounce = Math.abs(Math.cos(w));
    const headBounce = Math.abs(Math.cos(w - 0.35)); // overlapping action!
    state.offsetY -= bounce * 26;
    state.headOffsetY -= headBounce * 12;
    state.torsoLean += 0.08 + step * 0.04;
    state.headTilt += Math.sin(w - 0.3) * 0.06;
    state.leftFoot = [470 + step * 75, 905 - Math.max(0, Math.cos(w)) * 45];
    state.rightFoot = [554 - step * 75, 905 - Math.max(0, -Math.cos(w)) * 45];
    state.leftHand = [395 - step * 70, 650 - Math.abs(step) * 18];
    state.rightHand = [630 + step * 70, 650 - Math.abs(step) * 18];
  } else if (animId === 'apontar_enfase') {
    const k = Math.min(1, t / 0.42);
    const p = curvaAntecipacao(k, 0.2, 0.24, 0.74);
    state.rightHand = [lerp(620, 795, p), lerp(640, 495, p)];
    state.torsoLean += lerp(-0.04, 0.09, p);
    state.headTilt += lerp(0.04, -0.05, Math.min(1, overlappingTime(t, 0.05) / 0.38));
  } else if (animId === 'chute_gol') {
    const period = 1.1;
    const u = (t % period) / period;
    const p = curvaAntecipacao(u, 0.35, 0.32, 0.65);
    state.rightFoot = [lerp(560, 740, p), lerp(905, 760, Math.max(0, p))];
    state.torsoLean = lerp(0.0, -0.18, Math.max(0, p));
    state.leftHand = [320, 560];
    state.rightHand = [690, 580];
  } else if (animId === 'boiar_flutuar') {
    const bob = Math.sin(t * 2.8 + fase);
    const sway = Math.cos(t * 1.9 + fase);
    state.offsetY += bob * 24;
    state.torsoLean += sway * 0.09;
    state.headTilt += Math.cos((t - 0.14) * 1.9 + fase) * 0.08;
  } else if (animId === 'desolacao_cabeca_baixa') {
    const sigh = Math.sin(t * 1.6 + fase);
    state.torsoLean += 0.08;
    state.headOffsetY += 16 + sigh * 8;
    state.headTilt += 0.12 + sigh * 0.03;
    state.leftHand = [420, 710 + sigh * 5];
    state.rightHand = [604, 710 + sigh * 5];
  } else if (animId === 'aceno_energetico') {
    const wave = Math.sin(t * 14.0 + fase);
    state.rightHand = [725 + wave * 42, 275 + Math.abs(wave) * 16];
    state.headTilt += wave * 0.06;
    state.offsetY -= Math.abs(wave) * 8;
  }

  return state;
}
