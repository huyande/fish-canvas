import { Entity, type EntityConfig } from './Entity';
import { randomRange } from '../utils/random';
import { loadImage } from '../utils/imageLoader';

export interface StoneConfig extends EntityConfig {
  imageSrc?: string;
  imageWidth?: number;
  imageHeight?: number;
}

export class Stone extends Entity {
  private points: { x: number; y: number }[];
  private color: string;
  private highlightColor: string;
  private imageSrc?: string;
  private imageWidth: number;
  private imageHeight: number;
  private image: HTMLImageElement | null = null;

  constructor(config: StoneConfig) {
    const w = randomRange(20, 60);
    const h = randomRange(15, 35);
    super({
      ...config,
      size: { width: w, height: h },
      zIndex: 2,
    });

    this.imageSrc = config.imageSrc;
    this.imageWidth = config.imageWidth ?? w;
    this.imageHeight = config.imageHeight ?? h;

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

    if (this.imageSrc) {
      loadImage(this.imageSrc).then((img) => { this.image = img; });
    }
  }

  update(): void {}

  render(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    ctx.translate(this.position.x, this.position.y);

    if (this.image) {
      const scale = this.size.width / this.imageWidth;
      const drawW = this.imageWidth * scale;
      const drawH = this.imageHeight * scale;
      ctx.drawImage(this.image, -drawW / 2, -drawH / 2, drawW, drawH);
    } else {
      this.renderPath(ctx);
    }

    ctx.restore();
  }

  private renderPath(ctx: CanvasRenderingContext2D): void {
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
  }
}
