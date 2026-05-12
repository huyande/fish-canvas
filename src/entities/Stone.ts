import { Entity, type EntityConfig } from './Entity';
import { randomRange } from '../utils/random';

export class Stone extends Entity {
  private points: { x: number; y: number }[];
  private color: string;
  private highlightColor: string;

  constructor(config: EntityConfig) {
    const w = randomRange(20, 60);
    const h = randomRange(15, 35);
    super({
      ...config,
      size: { width: w, height: h },
      zIndex: 2,
    });

    this.color = `hsl(${randomRange(20, 40)}, ${randomRange(5, 20)}%, ${randomRange(35, 55)}%)`;
    this.highlightColor = `hsl(${randomRange(20, 40)}, ${randomRange(5, 20)}%, ${randomRange(55, 70)}%)`;

    const numPoints = Math.floor(randomRange(6, 10));
    this.points = [];
    for (let i = 0; i < numPoints; i++) {
      const angle = (i / numPoints) * Math.PI * 2;
      const rx = (w / 2) * randomRange(0.7, 1);
      const ry = (h / 2) * randomRange(0.6, 1);
      this.points.push({
        x: Math.cos(angle) * rx,
        y: Math.sin(angle) * ry,
      });
    }
  }

  update(): void {
    // Static element
  }

  render(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    ctx.translate(this.position.x, this.position.y);

    ctx.beginPath();
    ctx.moveTo(this.points[0]!.x, this.points[0]!.y);
    for (let i = 1; i < this.points.length; i++) {
      const prev = this.points[i - 1]!;
      const curr = this.points[i]!;
      const cpx = (prev.x + curr.x) / 2;
      const cpy = (prev.y + curr.y) / 2;
      ctx.quadraticCurveTo(prev.x, prev.y, cpx, cpy);
    }
    ctx.closePath();
    ctx.fillStyle = this.color;
    ctx.fill();

    // Highlight
    ctx.beginPath();
    ctx.ellipse(
      -this.size.width * 0.1,
      -this.size.height * 0.15,
      this.size.width * 0.15,
      this.size.height * 0.1,
      -0.3, 0, Math.PI * 2,
    );
    ctx.fillStyle = this.highlightColor;
    ctx.globalAlpha = 0.4;
    ctx.fill();

    ctx.restore();
  }
}
