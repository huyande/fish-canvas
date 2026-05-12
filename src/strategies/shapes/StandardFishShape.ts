import type { ShapeStrategy, CreatureState } from '../interfaces';

interface FishColors {
  body: string;
  fin: string;
  belly: string;
  eye: string;
}

/**
 * 标准鱼体型：椭圆身体 + 叉形尾 + 三角背鳍
 * 适用于金鱼、热带鱼、小丑鱼等常规体型鱼类。
 */
export class StandardFishShape implements ShapeStrategy {
  constructor(private colors: FishColors) {}

  render(ctx: CanvasRenderingContext2D, state: CreatureState): void {
    const { position, heading, animationPhase, size, facingRight } = state;
    const tailSwing = Math.sin(animationPhase) * 0.3;

    ctx.save();
    ctx.translate(position.x, position.y);
    ctx.rotate(heading);
    if (!facingRight) ctx.scale(1, -1);

    const s = size.width;

    // Tail
    ctx.beginPath();
    ctx.moveTo(-s * 0.4, 0);
    ctx.quadraticCurveTo(-s * 0.7, -s * 0.3 + tailSwing * s, -s * 0.9, -s * 0.2 + tailSwing * s);
    ctx.quadraticCurveTo(-s * 0.6, tailSwing * s * 0.1, -s * 0.9, s * 0.2 + tailSwing * s);
    ctx.quadraticCurveTo(-s * 0.7, s * 0.3 + tailSwing * s, -s * 0.4, 0);
    ctx.fillStyle = this.colors.fin;
    ctx.fill();

    // Body
    ctx.beginPath();
    ctx.ellipse(0, 0, s * 0.45, s * 0.25, 0, 0, Math.PI * 2);
    ctx.fillStyle = this.colors.body;
    ctx.fill();

    // Belly
    ctx.beginPath();
    ctx.ellipse(s * 0.05, s * 0.08, s * 0.35, s * 0.12, 0, 0, Math.PI);
    ctx.fillStyle = this.colors.belly;
    ctx.fill();

    // Dorsal fin
    ctx.beginPath();
    ctx.moveTo(-s * 0.1, -s * 0.22);
    ctx.quadraticCurveTo(s * 0.05, -s * 0.42, s * 0.2, -s * 0.22);
    ctx.fillStyle = this.colors.fin;
    ctx.fill();

    // Eye
    ctx.beginPath();
    ctx.arc(s * 0.25, -s * 0.05, s * 0.06, 0, Math.PI * 2);
    ctx.fillStyle = '#fff';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(s * 0.27, -s * 0.05, s * 0.035, 0, Math.PI * 2);
    ctx.fillStyle = this.colors.eye;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(s * 0.28, -s * 0.05, s * 0.015, 0, Math.PI * 2);
    ctx.fillStyle = '#000';
    ctx.fill();

    ctx.restore();
  }
}
