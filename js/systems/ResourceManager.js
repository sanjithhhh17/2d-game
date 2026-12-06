import { clamp } from '../utils/math.js';

/**
 * Manages Botanical Energy and Botanical Charges (nectar vials) used to
 * rotate astrolabe rings, purge spores, and stabilize the crystal beam.
 */
export class ResourceManager {
  constructor() {
    this.reset();
  }

  reset(options = {}) {
    this.maxEnergy = options.maxEnergy ?? 100;
    this.energy = options.startEnergy ?? this.maxEnergy;
    this.regenRate = options.regenRate ?? 4.2;

    this.maxCharges = options.maxCharges ?? 3;
    this.charges = options.startCharges ?? this.maxCharges;
    this.chargeRestoreAmount = options.chargeRestoreAmount ?? 38;
    this.chargeRegenTimer = 0;
    this.chargeRegenInterval = options.chargeRegenInterval ?? 24;

    this.rotationCostPerRad = options.rotationCostPerRad ?? 7.5;
    this.purgeCost = options.purgeCost ?? 10;
    this.stabilizeCostPerSec = options.stabilizeCostPerSec ?? 4.5;

    this.totalEnergySpent = 0;
    this.chargesUsed = 0;
    this.lowEnergyFlash = 0;
  }

  update(dt, contaminationRatio = 0) {
    // Contamination slows natural botanical regeneration
    const effectiveRegen = this.regenRate * Math.max(0.25, 1 - contaminationRatio * 0.65);
    this.energy = clamp(this.energy + effectiveRegen * dt, 0, this.maxEnergy);

    if (this.charges < this.maxCharges) {
      this.chargeRegenTimer += dt;
      if (this.chargeRegenTimer >= this.chargeRegenInterval) {
        this.chargeRegenTimer = 0;
        this.charges = Math.min(this.maxCharges, this.charges + 1);
      }
    } else {
      this.chargeRegenTimer = 0;
    }

    if (this.lowEnergyFlash > 0) {
      this.lowEnergyFlash = Math.max(0, this.lowEnergyFlash - dt);
    }
  }

  canAfford(amount) {
    return this.energy >= amount;
  }

  consume(amount) {
    if (amount <= 0) return true;
    if (this.energy < amount) {
      this.lowEnergyFlash = 0.35;
      return false;
    }
    this.energy = Math.max(0, this.energy - amount);
    this.totalEnergySpent += amount;
    return true;
  }

  consumeRotation(radians) {
    if (radians <= 0) return true;
    const cost = radians * this.rotationCostPerRad;
    const actual = Math.min(this.energy, cost);
    this.energy = Math.max(0, this.energy - actual);
    this.totalEnergySpent += actual;
    if (this.energy <= 0.5) {
      this.lowEnergyFlash = 0.35;
    }
    return this.energy > 0.5;
  }

  /**
   * Spend 1 Botanical Charge to burst-restore energy.
   */
  useCharge() {
    if (this.charges <= 0 || this.energy >= this.maxEnergy - 1) {
      return false;
    }
    this.charges -= 1;
    this.chargesUsed += 1;
    this.energy = clamp(this.energy + this.chargeRestoreAmount, 0, this.maxEnergy);
    return true;
  }

  grantCharge(amount = 1) {
    this.charges = Math.min(this.maxCharges, this.charges + amount);
  }

  getEnergyRatio() {
    return this.maxEnergy > 0 ? this.energy / this.maxEnergy : 0;
  }

  isLow() {
    return this.getEnergyRatio() < 0.22;
  }
}
