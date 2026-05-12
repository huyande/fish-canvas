import { Entity, type EntityConfig } from './Entity';

export class Food extends Entity {
  private sinkSpeed: number;
  private life: number;

  constructor(config: EntityConfig) {
    super({
      ...config,
      size: { width: 4, height: 4 },
      zIndex: 9,
    });
    this.sinkSpeed = 30;
    this.life = 10;
  }

  update(deltaTime: number): void {
    this.position.y += this.sinkSpeed * deltaTime;
    this.life -= deltaTime;
    this.position.x += Math.sin(this.life * 3) * 0.3;

    if (this.life <= 0) {
      this.destroy();
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    ctx.beginPath();
    ctx.arc(this.position.x, this.position.y, 2, 0, Math.PI * 2);
    ctx.fillStyle = '#d4a040';
    ctx.fill();
  }
}
