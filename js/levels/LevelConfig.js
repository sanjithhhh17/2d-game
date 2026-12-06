/**
 * Data-driven level definitions for Level 1 (Tutorial Conservatory)
 * and Level 2 (High-Pressure Finale).
 */
export const LEVELS = {
  1: {
    id: 1,
    name: 'Level 1 — Tutorial Conservatory',
    subtitle: 'Calm Botanical Greenhouse',
    dawnSeconds: 135,
    initialRingAngles: [0.55, 2.45, 4.35],
    triangulation: {
      targetAngles: [5.25, 0.85, 3.65],
      tolerance: 0.14,
      lockRate: 1.45,
      decayRate: 0.5,
    },
    resources: {
      maxEnergy: 100,
      startEnergy: 100,
      regenRate: 5.8,
      maxCharges: 3,
      startCharges: 3,
      chargeRestoreAmount: 40,
      rotationCostPerRad: 5.5,
    },
    beam: {
      initialAngle: 0.02,
      initialOffset: 0.03,
      instability: 0.16,
      gravitySlide: 1.45,
      weightTorque: 1.35,
      playerTorque: 2.45,
    },
    spores: {
      spawnInterval: 4.0,
      maxSpores: 6,
      baseSpeed: 36,
      contaminationPerHit: 11,
      passiveDecay: 1.8,
      advancedAI: false,
    },
    ringTorqueFactor: 0.12,
  },

  2: {
    id: 2,
    name: 'Level 2 — High-Pressure Finale',
    subtitle: 'Storm-Lit Celestial Dome',
    dawnSeconds: 78,
    initialRingAngles: [1.15, 3.85, 5.45],
    triangulation: {
      targetAngles: [4.85, 1.45, 2.75],
      tolerance: 0.085,
      lockRate: 1.05,
      decayRate: 0.85,
    },
    resources: {
      maxEnergy: 78,
      startEnergy: 72,
      regenRate: 3.1,
      maxCharges: 2,
      startCharges: 2,
      chargeRestoreAmount: 35,
      rotationCostPerRad: 9.0,
    },
    beam: {
      initialAngle: -0.06,
      initialOffset: -0.10,
      instability: 0.54,
      gravitySlide: 2.25,
      weightTorque: 1.75,
      playerTorque: 2.55,
    },
    spores: {
      spawnInterval: 2.0,
      maxSpores: 12,
      baseSpeed: 56,
      contaminationPerHit: 16,
      passiveDecay: 1.0,
      advancedAI: true,
    },
    ringTorqueFactor: 0.28,
  },
};
