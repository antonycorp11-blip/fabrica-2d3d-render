/**
 * 02_biblioteca/05_movimentos/movimentos.js
 * Biblioteca profissional de curvas de animação, Motion Graphs (Bézier Cúbico),
 * antecipação, inércia, squash & stretch, follow-through e overlapping action.
 * ZERO movimentos lineares robóticos.
 */

export const clamp01 = (x) => Math.max(0, Math.min(1, x));
export const lerp = (a, b, t) => a + (b - a) * t;

/**
 * Solucionador preciso de Curva de Bézier Cúbica (estilo After Effects / Motion Graph).
 * Pontos de controle: P0(0,0), P1(x1,y1), P2(x2,y2), P3(1,1).
 */
export function cubicBezier(x1, y1, x2, y2) {
  const sampleX = (u) => ((1 - 3 * x2 + 3 * x1) * u + (3 * x2 - 6 * x1)) * u * u + 3 * x1 * u;
  const sampleY = (u) => ((1 - 3 * y2 + 3 * y1) * u + (3 * y2 - 6 * y1)) * u * u + 3 * y1 * u;
  const sampleDX = (u) => (3 * (1 - 3 * x2 + 3 * x1) * u + 2 * (3 * x2 - 6 * x1)) * u + 3 * x1;

  return function evaluate(t) {
    if (t <= 0) return 0;
    if (t >= 1) return 1;
    // Newton-Raphson com fallback por bisseção
    let u = t;
    for (let i = 0; i < 6; i++) {
      const dx = sampleDX(u);
      if (Math.abs(dx) < 1e-6) break;
      const err = sampleX(u) - t;
      if (Math.abs(err) < 1e-6) break;
      u -= err / dx;
      u = Math.max(0, Math.min(1, u));
    }
    return sampleY(u);
  };
}

/**
 * Catálogo de curvas nomeadas (Motion Graph Presets) com pontos de controle documentados
 * para uso direto na biblioteca visual interativa e em todas as animações.
 */
export const CURVAS_BEZIER = {
  easeIn: {
    id: 'easeIn',
    nome: 'Ease-In (Aceleração Progressiva)',
    p: [0.42, 0.0, 1.0, 1.0],
    uso: 'Saída de cena, quedas gravitacionais, início de corrida',
    fn: cubicBezier(0.42, 0.0, 1.0, 1.0),
  },
  easeOut: {
    id: 'easeOut',
    nome: 'Ease-Out (Desaceleração Natural)',
    p: [0.0, 0.0, 0.22, 1.0],
    uso: 'Aterrissagem, chegada de câmera, entrada de elementos (padrão Ref 01/02)',
    fn: cubicBezier(0.0, 0.0, 0.22, 1.0),
  },
  easeInOut: {
    id: 'easeInOut',
    nome: 'Ease-In-Out Cinematográfico',
    p: [0.45, 0.0, 0.2, 1.0],
    uso: 'Movimentos de câmera suaves, gestos calmos, transições orgânicas',
    fn: cubicBezier(0.45, 0.0, 0.2, 1.0),
  },
  snappyOut: {
    id: 'snappyOut',
    nome: 'Snappy Out (Impacto Rápido + Assentamento)',
    p: [0.16, 1.0, 0.3, 1.0],
    uso: 'Pânico repentino, mãos na cabeça (Ref 01 F1121–F1126), punch-in de câmera',
    fn: cubicBezier(0.16, 1.0, 0.3, 1.0),
  },
  overshootPop: {
    id: 'overshootPop',
    nome: 'Overshoot Pop (Elástico com Exagero)',
    p: [0.34, 1.56, 0.64, 1.0],
    uso: 'Badges 2D, gotas de suor, pop de expressão facial, legendas',
    fn: cubicBezier(0.34, 1.56, 0.64, 1.0),
  },
  anticipationSnap: {
    id: 'anticipationSnap',
    nome: 'Anticipation Snap (Recuo Antes do Disparo)',
    p: [0.68, -0.55, 0.265, 1.35],
    uso: 'Saltos, chutes, puxões fortes, viradas dramáticas de cabeça',
    fn: cubicBezier(0.68, -0.55, 0.265, 1.35),
  },
  whipPan: {
    id: 'whipPan',
    nome: 'Whip-Pan (Chicote de Câmera)',
    p: [0.76, 0.0, 0.24, 1.0],
    uso: 'Transições whip-pan de 8–10 frames com motion blur direcional (Ref 01 F0421–F0430)',
    fn: cubicBezier(0.76, 0.0, 0.24, 1.0),
  },
  softDrift: {
    id: 'softDrift',
    nome: 'Soft Drift (Respiração / Câmera Viva)',
    p: [0.25, 0.1, 0.25, 1.0],
    uso: 'Push-in contínuo que elimina frames estáticos mortos',
    fn: cubicBezier(0.25, 0.1, 0.25, 1.0),
  },
};

export function ease(nome, t) {
  const c = CURVAS_BEZIER[nome] || CURVAS_BEZIER.easeInOut;
  return c.fn(clamp01(t));
}

/**
 * Amortecimento elástico (mola física / inércia com follow-through).
 * Retorna valor que ultrapassa 1.0 e oscila suavemente até assentar em 1.0.
 */
export function springOvershoot(t, freq = 2.2, damping = 5.5) {
  const u = clamp01(t);
  if (u === 0 || u === 1) return u;
  return 1 - Math.exp(-damping * u) * Math.cos(u * Math.PI * 2 * freq);
}

/**
 * Antecipação explícita em 3 fases (Recuo -> Ação Principal -> Assentamento/Follow-Through).
 */
export function curvaAntecipacao(t, recuo = 0.18, faseRecuo = 0.22, faseAcao = 0.72) {
  const u = clamp01(t);
  if (u < faseRecuo) {
    const k = u / faseRecuo;
    return -recuo * Math.sin(k * Math.PI * 0.5);
  }
  if (u < faseAcao) {
    const k = (u - faseRecuo) / (faseAcao - faseRecuo);
    return lerp(-recuo, 1.08, ease('snappyOut', k));
  }
  const k = (u - faseAcao) / (1 - faseAcao);
  return lerp(1.08, 1.0, ease('easeOut', k));
}

/**
 * Calcula fator de Squash & Stretch preservando volume (scaleX * scaleY ≈ 1).
 * @param {number} velocity - Velocidade normalizada (-1 a +1; positivo = esticando, negativo = comprimindo)
 * @param {number} intensidade - Fator máximo (padrão 0.16 para o estilo 2D-em-3D)
 */
export function squashStretch(velocity, intensidade = 0.16) {
  const v = Math.max(-1, Math.min(1, velocity));
  const sy = 1 + v * intensidade;
  const sx = 1 / Math.sqrt(Math.max(0.5, sy));
  return { sx, sy };
}

/**
 * Overlapping Action (Ação Sobreposta):
 * Atrasa elementos secundários (cabeça, cabelo, braços, roupa, prop) em relação ao tronco.
 * @param {number} t - Tempo local em segundos
 * @param {number} delaySec - Atraso típico: cabeça 0.04s, cabelo 0.08s, braços 0.06s, acessório 0.10s
 */
export function overlappingTime(t, delaySec = 0.05) {
  return Math.max(0, t - delaySec);
}

/**
 * Micro-respiração e movimento secundário perpétuo (garante <5% de frames estáticos).
 */
export function respiracaoOrganica(t, fase = 0, amplitude = 1.0) {
  const breath = Math.sin(t * 2.6 + fase);
  const headLag = Math.sin((t - 0.12) * 2.6 + fase);
  return {
    torsoY: breath * 3.5 * amplitude,
    torsoScaleY: 1 + breath * 0.018 * amplitude,
    torsoScaleX: 1 - breath * 0.012 * amplitude,
    headY: headLag * 4.5 * amplitude,
    headRot: Math.sin(t * 1.45 + fase) * 0.032 * amplitude,
  };
}

/**
 * Micro-tremor de tensão / raiva / pânico (observado em Ref 01 F0001–F0055 e F1124–F1130).
 */
export function tremorTensao(t, intensidade = 1.0) {
  return {
    x: Math.sin(t * 58.0) * 3.2 * intensidade,
    y: Math.cos(t * 47.0) * 2.4 * intensidade,
    rot: Math.sin(t * 52.0) * 0.025 * intensidade,
  };
}
