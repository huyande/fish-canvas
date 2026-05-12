import type { Vector2D } from '../utils/math';

/** 世界上下文，每帧传给行为策略 */
export interface WorldContext {
  bounds: { width: number; height: number };
  mousePosition?: Vector2D;
  foodPositions: Vector2D[];
}

/** 实体可变状态 — 行为策略和体型策略通过此接口读写实体 */
export interface CreatureState {
  position: Vector2D;
  velocity: Vector2D;
  heading: number;
  facingRight: boolean;
  animationPhase: number;
  size: { width: number; height: number };
  opacity: number;
}

/** 行为策略接口 — 控制生物如何移动 */
export interface BehaviorStrategy {
  update(state: CreatureState, deltaTime: number, context: WorldContext): void;
}

/** 体型策略接口 — 控制生物如何绘制 */
export interface ShapeStrategy {
  render(ctx: CanvasRenderingContext2D, state: CreatureState): void;
}
