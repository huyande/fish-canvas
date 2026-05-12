export interface TankEcosystemConfig {
  version: 1;
  name: string;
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
