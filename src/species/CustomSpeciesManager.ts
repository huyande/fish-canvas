import { SPECIES_REGISTRY, type SpeciesDefinition } from './SpeciesRegistry';
import { WanderBehavior } from '../strategies/behaviors/WanderBehavior';
import { BottomCrawlBehavior } from '../strategies/behaviors/BottomCrawlBehavior';
import { SpriteSheetShape } from '../strategies/shapes/SpriteSheetShape';
import { loadImage } from '../utils/imageLoader';

export interface CustomSpeciesConfig {
  id: string;
  name: string;
  imageSrc: string;
  frameWidth: number;
  frameHeight: number;
  frameCount: number;
  framesPerSecond: number;
  behaviorType: 'wander' | 'bottomCrawl';
  sizeRange: [number, number];
  speedRange: [number, number];
  zIndex: number;
}

export interface CustomSpeciesInfo {
  key: string;
  name: string;
  imageSrc: string;
  frameWidth: number;
  frameHeight: number;
  frameCount: number;
  framesPerSecond: number;
  behaviorType: 'wander' | 'bottomCrawl';
}

const customSpeciesList: CustomSpeciesInfo[] = [];

export function registerCustomSpecies(config: CustomSpeciesConfig): string {
  const key = `custom_${config.id}`;

  if (SPECIES_REGISTRY[key]) return key;

  loadImage(config.imageSrc);

  const definition: SpeciesDefinition = {
    config: {
      name: config.name,
      sizeRange: config.sizeRange,
      speedRange: config.speedRange,
      zIndex: config.zIndex,
    },
    createBehavior: (_size: number, speed: number) => {
      if (config.behaviorType === 'bottomCrawl') {
        return new BottomCrawlBehavior({ speed, sandHeight: 80 });
      }
      return new WanderBehavior({ maxSpeed: speed });
    },
    createShape: () => new SpriteSheetShape({
      src: config.imageSrc,
      frameWidth: config.frameWidth,
      frameHeight: config.frameHeight,
      frameCount: config.frameCount,
      framesPerSecond: config.framesPerSecond,
      layout: 'horizontal',
    }),
  };

  SPECIES_REGISTRY[key] = definition;

  customSpeciesList.push({
    key,
    name: config.name,
    imageSrc: config.imageSrc,
    frameWidth: config.frameWidth,
    frameHeight: config.frameHeight,
    frameCount: config.frameCount,
    framesPerSecond: config.framesPerSecond,
    behaviorType: config.behaviorType,
  });

  return key;
}

export function removeCustomSpecies(id: string): void {
  const key = `custom_${id}`;
  delete SPECIES_REGISTRY[key];
  const idx = customSpeciesList.findIndex((s) => s.key === key);
  if (idx >= 0) customSpeciesList.splice(idx, 1);
}

export function getCustomSpeciesList(): CustomSpeciesInfo[] {
  return [...customSpeciesList];
}
