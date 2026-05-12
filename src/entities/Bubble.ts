import { Entity, type EntityConfig } from './Entity';
import { randomRange } from '../utils/random';

export class Bubble extends Entity {
  private baseX: number;
  private wobblePhase: number;
  private wobbleSpeed: number;
  private wobbleAmount: number;
  private riseSpeed: number;

  constructor(config: EntityConfig) {
    const radius = randomRange(2, 8);
    super({
      ...config,
      size: { width: radius * 2, height: radius * 2 },
      zIndex: 8,
    });

    this.baseX = config.position.x;
    this.wobblePhase = Math.random() * Math.PI * 2;
    this.wobbleSpeed = randomRange(2, 4);
    this.wobbleAmount = randomRange(5, 15);
    this.riseSpeed = randomRange(20, 60);
  }

  update(deltaTime: number): void {
    this.position.y -= this.riseSpeed * deltaTime;
    this.wobblePhase += this.wobbleSpeed * deltaTime;
    this.position.x = this.baseX + Math.sin(this.wobblePhase) * this.wobbleAmount;

    if (this.position.y < -20) {
      this.destroy();
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    const radius = this.size.width / 2;

    ctx.beginPath();
    ctx.arc(this.position.x, this.position.y, radius, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(180, 220, 255, ${0.15 + radius * 0.02})`;
    ctx.fill();
    ctx.strokeStyle = `rgba(200, 230, 255, ${0.3 + radius * 0.03})`;
    ctx.lineWidth = 0.5;
    ctx.stroke();

    // Highlight
    ctx.beginPath();
    ctx.arc(
      this.position.x - radius * 0.25,
      this.position.y - radius * 0.25,
      radius * 0.2,
      0,
      Math.PI * 2,
    );
    ctx.fillStyle = `rgba(255, 255, 255, ${0.4 + radius * 0.03})`;
    ctx.fill();
  }
}
