import type { Vector2D } from '../utils/math';

export interface EntityConfig {
  position: Vector2D;
  velocity?: Vector2D;
  size?: { width: number; height: number };
  opacity?: number;
  zIndex?: number;
}

export abstract class Entity {
  id: string;
  position: Vector2D;
  velocity: Vector2D;
  size: { width: number; height: number };
  opacity: number;
  zIndex: number;
  alive = true;

  private static nextId = 0;

  constructor(config: EntityConfig) {
    this.id = `entity_${Entity.nextId++}`;
    this.position = { ...config.position };
    this.velocity = config.velocity ?? { x: 0, y: 0 };
    this.size = config.size ?? { width: 30, height: 20 };
    this.opacity = config.opacity ?? 1;
    this.zIndex = config.zIndex ?? 0;
  }

  abstract update(deltaTime: number): void;
  abstract render(ctx: CanvasRenderingContext2D): void;

  destroy(): void {
    this.alive = false;
  }
}
