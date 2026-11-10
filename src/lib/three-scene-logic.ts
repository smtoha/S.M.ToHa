export type CameraPresetId = 'isometric' | 'mcu' | 'nilm' | 'blueprint';
export type FinishPresetId = 'copper' | 'titanium' | 'gold';

export interface Vec3Tuple {
  x: number;
  y: number;
  z: number;
}

export interface CameraPresetConfig {
  id: CameraPresetId;
  label: string;
  position: Vec3Tuple;
  target: Vec3Tuple;
}

export interface FinishPresetConfig {
  id: FinishPresetId;
  label: string;
  primaryMetalHex: number;
  secondaryMetalHex: number;
  pcbHex: number;
  chassisHex: number;
  roughnessDelta: number;
}

export const CAMERA_PRESETS: Record<CameraPresetId, CameraPresetConfig> = {
  isometric: {
    id: 'isometric',
    label: 'Studio Orbit',
    position: { x: 4.8, y: 3.6, z: 5.2 },
    target: { x: 0, y: 0.75, z: 0 },
  },
  mcu: {
    id: 'mcu',
    label: 'ESP32 Core',
    position: { x: -1.6, y: 2.3, z: 2.9 },
    target: { x: -0.4, y: 0.9, z: 0.1 },
  },
  nilm: {
    id: 'nilm',
    label: 'NILM Coil',
    position: { x: 2.6, y: 2.1, z: 2.8 },
    target: { x: 0.95, y: 0.85, z: 0.15 },
  },
  blueprint: {
    id: 'blueprint',
    label: 'Top PCB',
    position: { x: 0.01, y: 6.4, z: 0.8 },
    target: { x: 0, y: 0.5, z: 0 },
  },
};

export const FINISH_PRESETS: Record<FinishPresetId, FinishPresetConfig> = {
  copper: {
    id: 'copper',
    label: 'Editorial Copper',
    primaryMetalHex: 0xbd875d,
    secondaryMetalHex: 0xd8c8b8,
    pcbHex: 0x1e3528,
    chassisHex: 0x211b17,
    roughnessDelta: 0,
  },
  titanium: {
    id: 'titanium',
    label: 'Brushed Titanium',
    primaryMetalHex: 0x9ca3af,
    secondaryMetalHex: 0xe5e7eb,
    pcbHex: 0x17253b,
    chassisHex: 0x18181b,
    roughnessDelta: -0.05,
  },
  gold: {
    id: 'gold',
    label: 'Obsidian Gold',
    primaryMetalHex: 0xd99b26,
    secondaryMetalHex: 0xf3e5ab,
    pcbHex: 0x191716,
    chassisHex: 0x12100e,
    roughnessDelta: -0.08,
  },
};

/**
 * Frame-rate independent exponential damping.
 */
export function expDamp(
  current: number,
  target: number,
  lambda: number,
  dt: number
): number {
  if (dt <= 0) return current;
  const factor = 1 - Math.exp(-lambda * dt);
  return current + (target - current) * factor;
}

/**
 * Computes the vertical and radial exploded-view offset for each of the 10
 * composite hardware parts given an explosion factor in [0, 1].
 */
export function computeExplodedOffset(
  partIndex: number,
  explosionFactor: number
): Vec3Tuple {
  const clamped = Math.max(0, Math.min(1, explosionFactor));
  // Layer heights from base chassis (0) up to optical sensor dome (9)
  const verticalSteps = [0, 0.22, 0.52, 0.68, 0.85, 1.05, 0.38, 0.64, 0.48, 1.42];
  const radialX = [0, 0, -0.18, 0.28, -0.22, 0.0, -0.35, -0.3, 0.22, 0];
  const radialZ = [0, 0, -0.08, 0.12, 0.16, -0.12, 0.0, -0.24, -0.18, 0];

  const idx = Math.max(0, Math.min(verticalSteps.length - 1, partIndex));
  return {
    x: radialX[idx] * clamped,
    y: verticalSteps[idx] * clamped,
    z: radialZ[idx] * clamped,
  };
}

/**
 * Generates deterministic coordinates for the 40-pin dual-row GPIO header
 * InstancedMesh (2 rows of 20 pins along the PCB edges).
 */
export function generateGpioPinPositions(): Vec3Tuple[] {
  const pins: Vec3Tuple[] = [];
  const pinsPerSide = 20;
  const spacing = 0.14;
  const startX = -((pinsPerSide - 1) * spacing) / 2;

  for (let side = 0; side < 2; side++) {
    const z = side === 0 ? -0.92 : 0.92;
    for (let i = 0; i < pinsPerSide; i++) {
      pins.push({
        x: Number((startX + i * spacing).toFixed(4)),
        y: 0.42,
        z,
      });
    }
  }
  return pins;
}
