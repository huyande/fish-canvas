import type { TankEcosystemConfig } from './ConfigTypes';

export const DEFAULT_CONFIG: TankEcosystemConfig = {
  version: 1,
  name: '默认配置',
  tank: { sandHeight: 80, waterColor: '#1a3a5c', sandColor: '#c2a366' },
  environment: { plantCount: 8, stoneCount: 6, bubbleRate: 0.03, lightEnabled: true },
  creatures: [
    { species: 'sakuraShrimp', count: 3 },
    { species: 'crystalShrimp', count: 3 },
    { species: 'ghostShrimp', count: 2 },
    { species: 'goldfish', count: 4 },
    { species: 'tropical', count: 4 },
    { species: 'clownfish', count: 3 },
    { species: 'angelfish', count: 2 },
    { species: 'koiAngel', count: 2 },
    { species: 'pufferfish', count: 2 },
    { species: 'spottedPuffer', count: 1 },
    { species: 'koi', count: 1 },
    { species: 'turtle', count: 1 },
  ],
};

export const PRESET_CONFIGS: TankEcosystemConfig[] = [
  {
    version: 1,
    name: '热带鱼缸',
    tank: { sandHeight: 70, waterColor: '#0d3860', sandColor: '#d4b070' },
    environment: { plantCount: 12, stoneCount: 4, bubbleRate: 0.04, lightEnabled: true },
    creatures: [
      { species: 'tropical', count: 8 },
      { species: 'clownfish', count: 5 },
      { species: 'angelfish', count: 3 },
      { species: 'pufferfish', count: 2 },
      { species: 'sakuraShrimp', count: 4 },
    ],
  },
  {
    version: 1,
    name: '锦鲤池',
    tank: { sandHeight: 100, waterColor: '#0a2540', sandColor: '#b89550' },
    environment: { plantCount: 5, stoneCount: 8, bubbleRate: 0.02, lightEnabled: true },
    creatures: [
      { species: 'koi', count: 6 },
      { species: 'goldfish', count: 4 },
      { species: 'turtle', count: 2 },
      { species: 'koiAngel', count: 3 },
    ],
  },
  {
    version: 1,
    name: '迷你虾缸',
    tank: { sandHeight: 60, waterColor: '#1a4060', sandColor: '#c8b080' },
    environment: { plantCount: 15, stoneCount: 3, bubbleRate: 0.02, lightEnabled: true },
    creatures: [
      { species: 'sakuraShrimp', count: 8 },
      { species: 'crystalShrimp', count: 8 },
      { species: 'ghostShrimp', count: 6 },
      { species: 'clownfish', count: 2 },
    ],
  },
];
