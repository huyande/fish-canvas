import type { BehaviorStrategy, CreatureState, WorldContext } from '../interfaces';
import type { Vector2D } from '../../utils/math';
import { add, scale, normalize } from '../../utils/math';
import { flee } from '../Movement';
import { randomRange } from '../../utils/random';

interface WanderConfig {
  maxSpeed: number;
  fleeRadius?: number;
  seekFoodRange?: number;
}

/**
 * 漫游行为：随机游动 + 边界回避 + 鼠标闪避 + 寻食
 * 适用于大多数鱼类。
 */
export class WanderBehavior implements BehaviorStrategy {
  private wanderAngle: number;
  private maxSpeed: number;
  private fleeRadius: number;
  private seekFoodRange: number;

  constructor(config: WanderConfig) {
    this.wanderAngle = Math.random() * Math.PI * 2;
    this.maxSpeed = config.maxSpeed;
    this.fleeRadius = config.fleeRadius ?? 120;
    this.seekFoodRange = config.seekFoodRange ?? 200;
  }

  update(state: CreatureState, deltaTime: number, context: WorldContext): void {
    let acceleration: Vector2D = { x: 0, y: 0 };

    // Boundary avoidance
    const { width, height } = context.bounds;
    const padding = 50;
    const marginForce = 2;
    if (state.position.x < padding) acceleration.x += marginForce;
    if (state.position.x > width - padding) acceleration.x -= marginForce;
    if (state.position.y < padding) acceleration.y += marginForce;
    if (state.position.y > height - padding - 80) acceleration.y -= marginForce;

    // Wander
    this.wanderAngle += randomRange(-0.5, 0.5) * deltaTime;

    // Flee from mouse
    if (context.mousePosition) {
      const fleeForce = flee(state.position, context.mousePosition, this.maxSpeed * 1.5, this.fleeRadius);
      if (fleeForce) {
        acceleration = add(acceleration, fleeForce);
      }
    }

    // Seek food
    for (const food of context.foodPositions) {
      const dx = food.x - state.position.x;
      const dy = food.y - state.position.y;
      const d = Math.sqrt(dx * dx + dy * dy);
      if (d < this.seekFoodRange) {
        const seekDir = normalize({ x: dx, y: dy });
        acceleration = add(acceleration, scale(seekDir, this.maxSpeed * 0.8));
        break;
      }
    }

    // Apply forces
    state.velocity = add(state.velocity, scale(acceleration, deltaTime));
    const speed = Math.sqrt(state.velocity.x ** 2 + state.velocity.y ** 2);

    if (speed > this.maxSpeed) {
      state.velocity = scale(normalize(state.velocity), this.maxSpeed);
    }

    if (speed < this.maxSpeed * 0.3) {
      const h = speed > 0.01
        ? Math.atan2(state.velocity.y, state.velocity.x)
        : this.wanderAngle;
      state.velocity = add(state.velocity, {
        x: Math.cos(h) * this.maxSpeed * 0.5 * deltaTime,
        y: Math.sin(h) * this.maxSpeed * 0.5 * deltaTime,
      });
    }

    state.position = add(state.position, scale(state.velocity, deltaTime * 60));

    if (speed > 0.5) {
      state.heading = Math.atan2(state.velocity.y, state.velocity.x);
    }

    state.facingRight = Math.cos(state.heading) >= 0;
    state.animationPhase += deltaTime * (5 + speed * 3);
  }
}
