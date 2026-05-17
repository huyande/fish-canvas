import type { TankEcosystemConfig } from './ConfigTypes';
import { SPECIES_REGISTRY, getRandomSize, getRandomSpeed } from '../species/SpeciesRegistry';
import { Creature } from '../entities/Creature';
import { Plant } from '../entities/Plant';
import { Stone } from '../entities/Stone';
import { Tank } from '../tank/Tank';
import { randomRange } from '../utils/random';
import { preloadImages } from '../utils/imageLoader';

const IMAGE_SPECIES_SOURCES: Record<string, string> = {
  koi: '/creatures/koi.svg',
  turtle: '/creatures/turtle.svg',
};

function collectImageSources(config: TankEcosystemConfig): string[] {
  const sources: string[] = [];
  for (const entry of config.creatures) {
    const src = IMAGE_SPECIES_SOURCES[entry.species];
    if (src) sources.push(src);
  }
  if (config.environment.stoneImage?.src) sources.push(config.environment.stoneImage.src);
  if (config.environment.plantImage?.src) sources.push(config.environment.plantImage.src);
  return sources;
}

function createCreature(
  key: string,
  position: { x: number; y: number },
  tank: Tank,
  initialHeading?: number,
): Creature | null {
  const species = SPECIES_REGISTRY[key];
  if (!species) return null;

  const size = getRandomSize(key as keyof typeof SPECIES_REGISTRY);
  const speed = getRandomSpeed(key as keyof typeof SPECIES_REGISTRY);

  return new Creature(
    {
      position,
      size: { width: size, height: size * 0.5 },
      velocity: {
        x: Math.cos(initialHeading ?? 0) * speed,
        y: Math.sin(initialHeading ?? 0) * speed,
      },
    },
    species.config,
    species.createBehavior(size, speed),
    species.createShape(),
    () => tank.getWorldContext(),
    initialHeading,
  );
}

function populateTank(tank: Tank, config: TankEcosystemConfig): void {
  const w = tank.config.width;
  const h = tank.config.height;

  // Stones
  for (let i = 0; i < config.environment.stoneCount; i++) {
    tank.addEntity(new Stone({
      position: { x: randomRange(50, w - 50), y: h - randomRange(75, 95) },
      imageSrc: config.environment.stoneImage?.src,
      imageWidth: config.environment.stoneImage?.width,
      imageHeight: config.environment.stoneImage?.height,
    }));
  }

  // Plants
  for (let i = 0; i < config.environment.plantCount; i++) {
    tank.addEntity(new Plant({
      position: { x: randomRange(30, w - 30), y: h - config.tank.sandHeight },
      imageSrc: config.environment.plantImage?.src,
      imageWidth: config.environment.plantImage?.width,
      imageHeight: config.environment.plantImage?.height,
    }));
  }

  // Creatures
  for (const entry of config.creatures) {
    const speciesDef = SPECIES_REGISTRY[entry.species];
    if (!speciesDef) continue;

    const isBottomDweller = speciesDef.config.zIndex <= 5;

    for (let i = 0; i < entry.count; i++) {
      const position = isBottomDweller
        ? { x: randomRange(50, w - 50), y: h - config.tank.sandHeight }
        : { x: randomRange(100, w - 100), y: randomRange(50, h - config.tank.sandHeight - 50) };

      const creature = createCreature(entry.species, position, tank, randomRange(-0.5, 0.5));
      if (creature) tank.addEntity(creature);
    }
  }
}

export async function loadConfig(config: TankEcosystemConfig, canvas: HTMLCanvasElement): Promise<Tank> {
  const images = collectImageSources(config);
  if (images.length > 0) await preloadImages(images);

  const tank = new Tank(canvas, {
    sandHeight: config.tank.sandHeight,
    waterColor: config.tank.waterColor,
    sandColor: config.tank.sandColor,
  });

  tank.bubbleRate = config.environment.bubbleRate;
  tank.lightEnabled = config.environment.lightEnabled;
  tank.pixelMode = config.pixelMode ?? false;

  populateTank(tank, config);
  return tank;
}

export function rebuildTank(tank: Tank, config: TankEcosystemConfig): void {
  tank.stop();
  tank.clearEntities();

  tank.config.sandHeight = config.tank.sandHeight;
  tank.config.waterColor = config.tank.waterColor;
  tank.config.sandColor = config.tank.sandColor;
  tank.bubbleRate = config.environment.bubbleRate;
  tank.lightEnabled = config.environment.lightEnabled;
  tank.pixelMode = config.pixelMode ?? false;
  tank.bgDirty = true;

  populateTank(tank, config);
  tank.start();
}

export function validateConfig(data: unknown): TankEcosystemConfig | null {
  if (!data || typeof data !== 'object') return null;
  const cfg = data as TankEcosystemConfig;

  if (cfg.version !== 1) return null;
  if (!cfg.tank || typeof cfg.tank.sandHeight !== 'number') return null;
  if (!cfg.environment || typeof cfg.environment.plantCount !== 'number') return null;
  if (!Array.isArray(cfg.creatures)) return null;

  for (const entry of cfg.creatures) {
    if (!entry.species || typeof entry.count !== 'number' || entry.count < 1) return null;
    if (!SPECIES_REGISTRY[entry.species]) return null;
  }

  return cfg;
}
