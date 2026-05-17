import type { BehaviorStrategy, ShapeStrategy } from '../strategies/interfaces';
import type { SpeciesConfig } from '../entities/Creature';
import { WanderBehavior } from '../strategies/behaviors/WanderBehavior';
import { BottomCrawlBehavior } from '../strategies/behaviors/BottomCrawlBehavior';
import { StandardFishShape } from '../strategies/shapes/StandardFishShape';
import { AngelFishShape } from '../strategies/shapes/AngelFishShape';
import { PufferFishShape } from '../strategies/shapes/PufferFishShape';
import { ShrimpShape } from '../strategies/shapes/ShrimpShape';
import { ImageShape } from '../strategies/shapes/ImageShape';
import { createPixelFish } from '../strategies/shapes/pixels/PixelFish';
import { createPixelShrimp } from '../strategies/shapes/pixels/PixelShrimp';
import { createPixelJellyfish } from '../strategies/shapes/pixels/PixelJellyfish';
import { createPixelCrab } from '../strategies/shapes/pixels/PixelCrab';
import { createPixelSeahorse } from '../strategies/shapes/pixels/PixelSeahorse';
import { randomRange } from '../utils/random';

export interface SpeciesDefinition {
  config: SpeciesConfig;
  createBehavior: (size: number, speed: number) => BehaviorStrategy;
  createShape: () => ShapeStrategy;
}

/**
 * 物种注册表。
 *
 * 加新物种 = 加一个条目，选择 Behavior + Shape 的组合。
 * 不需要改任何其他文件。
 */
export const SPECIES_REGISTRY: Record<string, SpeciesDefinition> = {
  // ──── 鱼类：WanderBehavior + 各种 Shape ────

  goldfish: {
    config: { name: '金鱼', sizeRange: [25, 40], speedRange: [0.8, 1.5], zIndex: 10 },
    createBehavior: (_size, speed) => new WanderBehavior({ maxSpeed: speed }),
    createShape: () => new StandardFishShape({
      body: '#f4a020', fin: '#e07020', belly: '#fcd883', eye: '#1a1a1a',
    }),
  },

  tropical: {
    config: { name: '热带鱼', sizeRange: [18, 28], speedRange: [1.2, 2.0], zIndex: 10 },
    createBehavior: (_size, speed) => new WanderBehavior({ maxSpeed: speed }),
    createShape: () => new StandardFishShape({
      body: '#20a0f4', fin: '#1060d0', belly: '#80d0ff', eye: '#1a1a1a',
    }),
  },

  clownfish: {
    config: { name: '小丑鱼', sizeRange: [15, 22], speedRange: [1.0, 1.8], zIndex: 10 },
    createBehavior: (_size, speed) => new WanderBehavior({ maxSpeed: speed }),
    createShape: () => new StandardFishShape({
      body: '#f06030', fin: '#d04020', belly: '#ffa080', eye: '#1a1a1a',
    }),
  },

  angelfish: {
    config: { name: '神仙鱼', sizeRange: [22, 35], speedRange: [0.5, 1.0], zIndex: 10 },
    createBehavior: (_size, speed) => new WanderBehavior({ maxSpeed: speed, fleeRadius: 80 }),
    createShape: () => new AngelFishShape({
      body: '#e0e8f0', stripe: '#404060', fin: '#b0b8d0', eye: '#202040',
    }),
  },

  koiAngel: {
    config: { name: '锦鲤神仙', sizeRange: [25, 38], speedRange: [0.4, 0.9], zIndex: 10 },
    createBehavior: (_size, speed) => new WanderBehavior({ maxSpeed: speed }),
    createShape: () => new AngelFishShape({
      body: '#f0d040', stripe: '#d04020', fin: '#f0a030', eye: '#1a1a1a',
    }),
  },

  pufferfish: {
    config: { name: '河豚', sizeRange: [18, 28], speedRange: [0.6, 1.2], zIndex: 10 },
    createBehavior: (_size, speed) => new WanderBehavior({ maxSpeed: speed, fleeRadius: 60 }),
    createShape: () => new PufferFishShape({
      body: '#c8d8a0', belly: '#e8f0d0', spot: '#809060', fin: '#a0b080', eye: '#303020',
    }),
  },

  spottedPuffer: {
    config: { name: '斑点河豚', sizeRange: [20, 30], speedRange: [0.5, 1.0], zIndex: 10 },
    createBehavior: (_size, speed) => new WanderBehavior({ maxSpeed: speed }),
    createShape: () => new PufferFishShape({
      body: '#f0e0c0', belly: '#fff8e8', spot: '#604020', fin: '#d0c0a0', eye: '#302010',
    }),
  },

  // ──── 虾类：BottomCrawlBehavior + ShrimpShape ────

  sakuraShrimp: {
    config: { name: '樱花虾', sizeRange: [14, 22], speedRange: [0.3, 0.6], zIndex: 5 },
    createBehavior: (_size, speed) => new BottomCrawlBehavior({ speed, sandHeight: 80 }),
    createShape: () => new ShrimpShape({
      body: '#e04060', segment: '#ff6080', antennae: '#c03050',
    }),
  },

  crystalShrimp: {
    config: { name: '水晶虾', sizeRange: [12, 18], speedRange: [0.2, 0.5], zIndex: 5 },
    createBehavior: (_size, speed) => new BottomCrawlBehavior({ speed, sandHeight: 80 }),
    createShape: () => new ShrimpShape({
      body: '#e8e8f0', segment: '#d0d0e0', antennae: '#b0b0c0',
    }),
  },

  ghostShrimp: {
    config: { name: '幽灵虾', sizeRange: [16, 24], speedRange: [0.25, 0.5], zIndex: 5 },
    createBehavior: (_size, speed) => new BottomCrawlBehavior({ speed, sandHeight: 80 }),
    createShape: () => new ShrimpShape({
      body: 'rgba(200, 220, 240, 0.5)', segment: 'rgba(180, 200, 220, 0.4)', antennae: 'rgba(160, 180, 200, 0.5)',
    }),
  },

  // ──── 图片素材生物：ImageShape / SpriteSheetShape ────

  koi: {
    config: { name: '锦鲤(图片)', sizeRange: [35, 55], speedRange: [0.6, 1.2], zIndex: 9 },
    createBehavior: (_size, speed) => new WanderBehavior({ maxSpeed: speed }),
    createShape: () => new ImageShape({
      src: '/creatures/koi.svg',
      naturalWidth: 120,
      naturalHeight: 60,
      scale: 0.8,
    }),
  },

  turtle: {
    config: { name: '海龟(图片)', sizeRange: [30, 45], speedRange: [0.3, 0.7], zIndex: 7 },
    createBehavior: (_size, speed) => new WanderBehavior({ maxSpeed: speed, fleeRadius: 60 }),
    createShape: () => new ImageShape({
      src: '/creatures/turtle.svg',
      naturalWidth: 80,
      naturalHeight: 70,
      scale: 0.9,
    }),
  },

  // ──── 精灵图动画示例（需要 sprite sheet PNG）───
  // 取消注释即可使用，将 sprite sheet 放到 public/creatures/ 目录
  //
  // animatedFish: {
  //   config: { name: '动画鱼', sizeRange: [20, 35], speedRange: [0.8, 1.5], zIndex: 10 },
  //   createBehavior: (_size, speed) => new WanderBehavior({ maxSpeed: speed }),
  //   createShape: () => new SpriteSheetShape({
  //     src: '/creatures/fish-sprite.png',
  //     frameWidth: 64,
  //     frameHeight: 32,
  //     frameCount: 6,
  //     framesPerSecond: 8,
  //     layout: 'horizontal',
  //   }),
  // },
  //
  // gridAnimatedCrab: {
  //   config: { name: '动画螃蟹', sizeRange: [18, 28], speedRange: [0.2, 0.4], zIndex: 5 },
  //   createBehavior: (_size, speed) => new BottomCrawlBehavior({ speed, sandHeight: 80 }),
  //   createShape: () => new SpriteSheetShape({
  //     src: '/creatures/crab-sprite.png',
  //     frameWidth: 48,
  //     frameHeight: 40,
  //     frameCount: 8,
  //     framesPerSecond: 6,
  //     layout: 'grid',
  //     columns: 4,
  //   }),
  // },

  // ──── 像素风生物：PixelShape ────

  pixelFish: {
    config: { name: '像素鱼', sizeRange: [24, 40], speedRange: [0.8, 1.5], zIndex: 10 },
    createBehavior: (_size, speed) => new WanderBehavior({ maxSpeed: speed }),
    createShape: createPixelFish,
  },

  pixelShrimp: {
    config: { name: '像素虾', sizeRange: [14, 22], speedRange: [0.2, 0.5], zIndex: 5 },
    createBehavior: (_size, speed) => new BottomCrawlBehavior({ speed, sandHeight: 80 }),
    createShape: createPixelShrimp,
  },

  pixelJellyfish: {
    config: { name: '像素水母', sizeRange: [20, 32], speedRange: [0.3, 0.6], zIndex: 8 },
    createBehavior: (_size, speed) => new WanderBehavior({ maxSpeed: speed }),
    createShape: createPixelJellyfish,
  },

  pixelCrab: {
    config: { name: '像素螃蟹', sizeRange: [16, 26], speedRange: [0.2, 0.4], zIndex: 4 },
    createBehavior: (_size, speed) => new BottomCrawlBehavior({ speed, sandHeight: 80 }),
    createShape: createPixelCrab,
  },

  pixelSeahorse: {
    config: { name: '像素海马', sizeRange: [16, 28], speedRange: [0.4, 0.8], zIndex: 9 },
    createBehavior: (_size, speed) => new WanderBehavior({ maxSpeed: speed }),
    createShape: createPixelSeahorse,
  },
};

export type SpeciesKey = keyof typeof SPECIES_REGISTRY;

export const ALL_SPECIES_KEYS = Object.keys(SPECIES_REGISTRY) as SpeciesKey[];

/** 便捷函数：根据物种 key 创建随机个体大小的 speed */
export function getRandomSpeed(key: SpeciesKey): number {
  const { speedRange } = SPECIES_REGISTRY[key]!.config;
  return randomRange(speedRange[0], speedRange[1]);
}

/** 便捷函数：根据物种 key 创建随机个体大小 */
export function getRandomSize(key: SpeciesKey): number {
  const { sizeRange } = SPECIES_REGISTRY[key]!.config;
  return randomRange(sizeRange[0], sizeRange[1]);
}
