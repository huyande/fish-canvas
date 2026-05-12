import { Entity, type EntityConfig } from './Entity';
import type { BehaviorStrategy, ShapeStrategy, WorldContext } from '../strategies/interfaces';
export interface SpeciesConfig {
  name: string;
  sizeRange: [number, number];
  speedRange: [number, number];
  zIndex: number;
}

/**
 * 通用生物实体。
 * 行为由 BehaviorStrategy 决定，外形由 ShapeStrategy 决定。
 * 加一个新物种 = 在 SpeciesRegistry 加一条配置，自动组装行为和体型。
 */
export class Creature extends Entity {
  readonly speciesConfig: SpeciesConfig;
  heading: number;
  facingRight: boolean;
  animationPhase = 0;

  private behavior: BehaviorStrategy;
  private shape: ShapeStrategy;
  private getContext: () => WorldContext;

  constructor(
    config: EntityConfig,
    speciesConfig: SpeciesConfig,
    behavior: BehaviorStrategy,
    shape: ShapeStrategy,
    getContext: () => WorldContext,
    initialHeading?: number,
  ) {
    super({
      ...config,
      zIndex: config.zIndex ?? speciesConfig.zIndex,
    });

    this.speciesConfig = speciesConfig;
    this.heading = initialHeading ?? 0;
    this.facingRight = Math.cos(this.heading) >= 0;
    this.behavior = behavior;
    this.shape = shape;
    this.getContext = getContext;
  }

  update(deltaTime: number): void {
    this.behavior.update(this, deltaTime, this.getContext());
  }

  render(ctx: CanvasRenderingContext2D): void {
    this.shape.render(ctx, this);
  }
}
