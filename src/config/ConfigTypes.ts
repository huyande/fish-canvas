export interface TankEcosystemConfig {
  version: 1;
  name: string;
  pixelMode?: boolean;
  tank: {
    sandHeight: number;
    waterColor: string;
    sandColor: string;
  };
  environment: {
    plantCount: number;
    stoneCount: number;
    bubbleRate: number;
    lightEnabled: boolean;
    stoneImage?: { src: string; width: number; height: number };
    plantImage?: { src: string; width: number; height: number };
  };
  creatures: CreatureEntry[];
}

export interface CreatureEntry {
  species: string;
  count: number;
}

export interface SavedConfig {
  id: string;
  name: string;
  config: TankEcosystemConfig;
  savedAt: number;
}
