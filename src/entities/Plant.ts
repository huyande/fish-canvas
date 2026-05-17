import { Entity, type EntityConfig } from './Entity';
import { randomRange } from '../utils/random';
import { loadImage } from '../utils/imageLoader';

export interface PlantConfig extends EntityConfig {
  segments?: number;
  color?: string;
  leafColor?: string;
  imageSrc?: string;
  imageWidth?: number;
  imageHeight?: number;
}

export class Plant extends Entity {
  private segments: number;
  private color: string;
  private leafColor: string;
  private phase: number;
  private swaySpeed: number;
  private imageSrc?: string;
  private imageWidth: number;
  private imageHeight: number;
  private image: HTMLImageElement | null = null;

  constructor(config: PlantConfig) {
    super({
      ...config,
      size: config.size ?? { width: 15, height: randomRange(60, 140) },
      zIndex: 3,
    });

    this.segments = config.segments ?? Math.floor(randomRange(5, 10));
    this.color = config.color ?? `hsl(${randomRange(100, 140)}, ${randomRange(40, 70)}%, ${randomRange(25, 40)}%)`;
    this.leafColor = config.leafColor ?? `hsl(${randomRange(100, 140)}, ${randomRange(40, 70)}%, ${randomRange(35, 50)}%)`;
    this.phase = Math.random() * Math.PI * 2;
    this.swaySpeed = randomRange(0.8, 1.5);

    this.imageSrc = config.imageSrc;
    this.imageWidth = config.imageWidth ?? this.size.width;
    this.imageHeight = config.imageHeight ?? this.size.height;

    if (this.imageSrc) {
      loadImage(this.imageSrc).then((img) => { this.image = img; });
    }
  }

  update(deltaTime: number): void {
    this.phase += this.swaySpeed * deltaTime;
  }

  render(ctx: CanvasRenderingContext2D): void {
    if (this.image && this.image.complete) {
      this.renderImage(ctx);
    } else {
      this.renderPath(ctx);
    }
  }

  private renderImage(ctx: CanvasRenderingContext2D): void {
    const sway = Math.sin(this.phase) * 0.06;

    ctx.save();
    ctx.translate(this.position.x, this.position.y);
    ctx.rotate(sway);

    const scale = this.size.height / this.imageHeight;
    const drawW = this.imageWidth * scale;
    const drawH = this.imageHeight * scale;

    ctx.drawImage(this.image!, -drawW / 2, -drawH, drawW, drawH);
    ctx.restore();
  }

  private renderPath(ctx: CanvasRenderingContext2D): void {
    const segHeight = this.size.height / this.segments;
    let x = this.position.x;
    let y = this.position.y;

    ctx.save();
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';

    for (let i = 0; i < this.segments; i++) {
      const progress = (i + 1) / this.segments;
      const sway = Math.sin(this.phase + i * 0.5) * progress * 12;

      const nextX = this.position.x + sway;
      const nextY = y - segHeight;

      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + sway * 0.5, (y + nextY) / 2, nextX, nextY);
      ctx.strokeStyle = this.color;
      ctx.stroke();

      if (i > 1 && i % 2 === 0) {
        const leafDir = i % 4 === 0 ? 1 : -1;
        ctx.beginPath();
        ctx.ellipse(
          nextX + leafDir * 8,
          nextY,
          10 * progress,
          3,
          leafDir * 0.3,
          0,
          Math.PI * 2,
        );
        ctx.fillStyle = this.leafColor;
        ctx.fill();
      }

      x = nextX;
      y = nextY;
    }

    ctx.restore();
  }
}
