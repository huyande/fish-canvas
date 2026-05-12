import type { ShapeStrategy, CreatureState } from '../interfaces';

interface AngelFishColors {
  body: string;
  stripe: string;
  fin: string;
  eye: string;
}

/**
 * 神仙鱼体型：高菱形身体 + 长拖尾鳍 + 竖条纹
 * 适用于天使鱼、神仙鱼等侧扁体型鱼类。
 */
export class AngelFishShape implements ShapeStrategy {
  constructor(private colors: AngelFishColors) {}

  render(ctx: CanvasRenderingContext2D, state: CreatureState): void {
    const { position, heading, animationPhase, size, facingRight } = state;
    const tailSwing = Math.sin(animationPhase) * 0.2;

    ctx.save();
    ctx.translate(position.x, position.y);
    ctx.rotate(heading);
    if (!facingRight) ctx.scale(1, -1);

    const s = size.width;

    // Long dorsal fin (top)
    ctx.beginPath();
    ctx.moveTo(-s * 0.2, -s * 0.3);
    ctx.quadraticCurveTo(-s * 0.1, -s * 0.7, s * 0.15, -s * 0.35);
    ctx.quadraticCurveTo(s * 0.1, -s * 0.55 + tailSwing * s, -s * 0.3, -s * 0.4 + tailSwing * s * 0.5);
    ctx.closePath();
    ctx.fillStyle = this.colors.fin;
    ctx.fill();

    // Long anal fin (bottom)
    ctx.beginPath();
    ctx.moveTo(-s * 0.2, s * 0.3);
    ctx.quadraticCurveTo(-s * 0.1, s * 0.7, s * 0.15, s * 0.35);
    ctx.quadraticCurveTo(s * 0.1, s * 0.55 + tailSwing * s, -s * 0.3, s * 0.4 + tailSwing * s * 0.5);
    ctx.closePath();
    ctx.fillStyle = this.colors.fin;
    ctx.fill();

    // Diamond body (taller than standard fish)
    ctx.beginPath();
    ctx.moveTo(s * 0.35, 0);
    ctx.quadraticCurveTo(s * 0.15, -s * 0.35, -s * 0.15, -s * 0.25);
    ctx.quadraticCurveTo(-s * 0.35, 0, -s * 0.15, s * 0.25);
    ctx.quadraticCurveTo(s * 0.15, s * 0.35, s * 0.35, 0);
    ctx.fillStyle = this.colors.body;
    ctx.fill();

    // Vertical stripes
    for (let i = 0; i < 3; i++) {
      const sx = -s * 0.05 + i * s * 0.12;
      ctx.beginPath();
      ctx.moveTo(sx, -s * 0.2);
      ctx.quadraticCurveTo(sx + s * 0.01, 0, sx, s * 0.2);
      ctx.strokeStyle = this.colors.stripe;
      ctx.lineWidth = s * 0.03;
      ctx.stroke();
    }

    // Caudal fin (tail)
    ctx.beginPath();
    ctx.moveTo(-s * 0.3, 0);
    ctx.lineTo(-s * 0.55, -s * 0.15 + tailSwing * s);
    ctx.lineTo(-s * 0.45, 0);
    ctx.lineTo(-s * 0.55, s * 0.15 + tailSwing * s);
    ctx.closePath();
    ctx.fillStyle = this.colors.fin;
    ctx.fill();

    // Eye
    ctx.beginPath();
    ctx.arc(s * 0.18, -s * 0.03, s * 0.04, 0, Math.PI * 2);
    ctx.fillStyle = '#fff';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(s * 0.19, -s * 0.03, s * 0.025, 0, Math.PI * 2);
    ctx.fillStyle = this.colors.eye;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(s * 0.195, -s * 0.03, s * 0.01, 0, Math.PI * 2);
    ctx.fillStyle = '#000';
    ctx.fill();

    ctx.restore();
  }
}
