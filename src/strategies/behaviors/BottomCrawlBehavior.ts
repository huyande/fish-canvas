import type { BehaviorStrategy, CreatureState, WorldContext } from '../interfaces';
import { add, scale } from '../../utils/math';
import { randomRange, randomChance } from '../../utils/random';

interface BottomCrawlConfig {
  speed: number;
  sandHeight: number;
}

/**
 * 底部爬行行为：贴底爬行 + 随机弹跳 + 随机静止
 * 适用于虾、螃蟹、清道夫等底栖生物。
 */
export class BottomCrawlBehavior implements BehaviorStrategy {
  private speed: number;
  private sandHeight: number;
  private moveState: 'crawl' | 'hop' | 'idle' = 'crawl';
  private stateTimer = 0;

  constructor(config: BottomCrawlConfig) {
    this.speed = config.speed;
    this.sandHeight = config.sandHeight;
  }

  update(state: CreatureState, deltaTime: number, context: WorldContext): void {
    this.stateTimer -= deltaTime;
    const tankBottom = context.bounds.height - this.sandHeight;

    switch (this.moveState) {
      case 'idle':
        state.velocity = { x: 0, y: 0 };
        if (this.stateTimer <= 0) this.moveState = 'crawl';
        break;

      case 'crawl': {
        const crawlSpeed = this.speed * 0.3;
        state.velocity = {
          x: (state.facingRight ? 1 : -1) * crawlSpeed,
          y: 0,
        };

        if (randomChance(0.005)) {
          this.moveState = 'hop';
          this.stateTimer = 0.5;
          state.velocity = {
            x: (state.facingRight ? 1 : -1) * this.speed * 2,
            y: -this.speed * 3,
          };
        }
        if (randomChance(0.01)) {
          this.moveState = 'idle';
          this.stateTimer = randomRange(1, 3);
        }
        if (randomChance(0.005)) {
          state.facingRight = !state.facingRight;
        }
        break;
      }

      case 'hop': {
        state.velocity.y += 5 * deltaTime;
        if (state.position.y >= tankBottom - 10) {
          state.position.y = tankBottom - 10;
          state.velocity = { x: 0, y: 0 };
          this.moveState = 'crawl';
        }
        break;
      }
    }

    state.position = add(state.position, scale(state.velocity, deltaTime * 60));

    if (this.moveState !== 'hop') {
      state.position.y = tankBottom - 10;
    }

    // Boundaries
    if (state.position.x < 30) {
      state.position.x = 30;
      state.facingRight = true;
    }
    if (state.position.x > context.bounds.width - 30) {
      state.position.x = context.bounds.width - 30;
      state.facingRight = false;
    }

    state.heading = state.facingRight ? 0 : Math.PI;
    state.animationPhase += deltaTime * 4;
  }
}
