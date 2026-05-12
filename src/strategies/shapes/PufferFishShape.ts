import type { ShapeStrategy, CreatureState } from '../interfaces';

interface PufferColors {
  body: string;
  belly: string;
  spot: string;
  fin: string;
  eye: string;
}

/**
 * 河豚体型：圆球身体 + 小鳍 + 斑点 + 嘴巴
 * 适用于河豚、球鱼等圆胖体型鱼类。
 */
export class PufferFishShape implements ShapeStrategy {
  constructor(private colors: PufferColors) {}

  render(ctx: CanvasRenderingContext2D, state: CreatureState): void {
    const { position, heading, animationPhase, size, facingRight } = state;
    const breathe = Math.sin(animationPhase * 0.5) * 0.05;

    ctx.save();
    ctx.translate(position.x, position.y);
    ctx.rotate(heading);
    if (!facingRight) ctx.scale(1, -1);

    const s = size.width;
    const bodyRadius = s * (0.35 + breathe);

    // Tail (small)
    const tailSwing = Math.sin(animationPhase) * 0.15;
    ctx.beginPath();
    ctx.moveTo(-bodyRadius * 0.8, 0);
    ctx.lineTo(-bodyRadius * 1.3, -s * 0.1 + tailSwing * s);
    ctx.lineTo(-bodyRadius * 1.1, 0);
    ctx.lineTo(-bodyRadius * 1.3, s * 0.1 + tailSwing * s);
    ctx.closePath();
    ctx.fillStyle = this.colors.fin;
    ctx.fill();

    // Body (round)
    ctx.beginPath();
    ctx.arc(0, 0, bodyRadius, 0, Math.PI * 2);
    ctx.fillStyle = this.colors.body;
    ctx.fill();

    // Belly (lower half)
    ctx.beginPath();
    ctx.ellipse(0, bodyRadius * 0.15, bodyRadius * 0.75, bodyRadius * 0.5, 0, 0, Math.PI);
    ctx.fillStyle = this.colors.belly;
    ctx.fill();

    // Spots
    const spots = [
      { x: -bodyRadius * 0.2, y: -bodyRadius * 0.3, r: bodyRadius * 0.08 },
      { x: bodyRadius * 0.15, y: -bodyRadius * 0.15, r: bodyRadius * 0.06 },
      { x: -bodyRadius * 0.1, y: bodyRadius * 0.05, r: bodyRadius * 0.07 },
      { x: bodyRadius * 0.3, y: bodyRadius * 0.1, r: bodyRadius * 0.05 },
      { x: -bodyRadius * 0.35, y: -bodyRadius * 0.05, r: bodyRadius * 0.06 },
    ];
    for (const spot of spots) {
      ctx.beginPath();
      ctx.arc(spot.x, spot.y, spot.r, 0, Math.PI * 2);
      ctx.fillStyle = this.colors.spot;
      ctx.fill();
    }

    // Pectoral fin (small side fin)
    ctx.beginPath();
    ctx.ellipse(bodyRadius * 0.2, bodyRadius * 0.3, s * 0.1, s * 0.04, 0.3, 0, Math.PI * 2);
    ctx.fillStyle = this.colors.fin;
    ctx.fill();

    // Eye (big, cute)
    ctx.beginPath();
    ctx.arc(bodyRadius * 0.45, -bodyRadius * 0.15, bodyRadius * 0.15, 0, Math.PI * 2);
    ctx.fillStyle = '#fff';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(bodyRadius * 0.48, -bodyRadius * 0.13, bodyRadius * 0.1, 0, Math.PI * 2);
    ctx.fillStyle = this.colors.eye;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(bodyRadius * 0.5, -bodyRadius * 0.12, bodyRadius * 0.05, 0, Math.PI * 2);
    ctx.fillStyle = '#000';
    ctx.fill();
    // Eye highlight
    ctx.beginPath();
    ctx.arc(bodyRadius * 0.44, -bodyRadius * 0.2, bodyRadius * 0.04, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.fill();

    // Mouth
    ctx.beginPath();
    ctx.arc(bodyRadius * 0.8, bodyRadius * 0.05, bodyRadius * 0.06, 0, Math.PI);
    ctx.strokeStyle = this.colors.eye;
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.restore();
  }
}
