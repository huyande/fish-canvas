import type { ShapeStrategy, CreatureState } from '../interfaces';

interface ShrimpColors {
  body: string;
  segment: string;
  antennae: string;
}

/**
 * 虾体型：弧线身体 + 节段 + 触须 + 小腿
 * 适用于樱花虾、水晶虾、幽灵虾等。
 */
export class ShrimpShape implements ShapeStrategy {
  constructor(private colors: ShrimpColors) {}

  render(ctx: CanvasRenderingContext2D, state: CreatureState): void {
    const { position, facingRight, animationPhase, size } = state;
    const curl = Math.sin(animationPhase) * 0.15;
    const legPhase = animationPhase * 1.5;

    ctx.save();
    ctx.translate(position.x, position.y);
    if (!facingRight) ctx.scale(-1, 1);

    const s = size.width;

    // Body (curved)
    ctx.beginPath();
    ctx.moveTo(s * 0.4, 0);
    for (let i = 0; i <= 6; i++) {
      const t = i / 6;
      const bx = s * 0.4 - t * s * 0.8;
      const by = Math.sin(t * Math.PI) * s * 0.1 + curl * t * s;
      ctx.lineTo(bx, by);
    }
    ctx.strokeStyle = this.colors.body;
    ctx.lineWidth = s * 0.15;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Body segments
    for (let i = 1; i <= 4; i++) {
      const t = i / 5;
      const sx = s * 0.4 - t * s * 0.7;
      const sy = Math.sin(t * Math.PI) * s * 0.1 + curl * t * s;
      ctx.beginPath();
      ctx.arc(sx, sy, s * 0.08, 0, Math.PI * 2);
      ctx.fillStyle = this.colors.segment;
      ctx.fill();
    }

    // Tail
    const tailX = -s * 0.4;
    const tailY = curl * s * 0.8;
    ctx.beginPath();
    ctx.moveTo(tailX, tailY);
    ctx.lineTo(tailX - s * 0.2, tailY - s * 0.12);
    ctx.lineTo(tailX - s * 0.15, tailY);
    ctx.lineTo(tailX - s * 0.2, tailY + s * 0.12);
    ctx.closePath();
    ctx.fillStyle = this.colors.body;
    ctx.fill();

    // Head
    ctx.beginPath();
    ctx.ellipse(s * 0.4, 0, s * 0.12, s * 0.1, 0, 0, Math.PI * 2);
    ctx.fillStyle = this.colors.body;
    ctx.fill();

    // Eye
    ctx.beginPath();
    ctx.arc(s * 0.48, -s * 0.04, s * 0.025, 0, Math.PI * 2);
    ctx.fillStyle = '#000';
    ctx.fill();

    // Antennae
    ctx.lineWidth = 0.5;
    ctx.strokeStyle = this.colors.antennae;
    ctx.beginPath();
    ctx.moveTo(s * 0.5, -s * 0.02);
    ctx.quadraticCurveTo(s * 0.7, -s * 0.2, s * 0.8, -s * 0.15 + Math.sin(legPhase) * s * 0.03);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(s * 0.5, 0);
    ctx.quadraticCurveTo(s * 0.7, -s * 0.12, s * 0.85, -s * 0.05 + Math.sin(legPhase + 1) * s * 0.03);
    ctx.stroke();

    // Legs
    for (let i = 1; i <= 3; i++) {
      const t = i / 4;
      const lx = s * 0.3 - t * s * 0.5;
      const ly = Math.sin(t * Math.PI) * s * 0.1 + curl * t * s;
      const legSwing = Math.sin(legPhase + i) * s * 0.04;
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      ctx.lineTo(lx + legSwing, ly + s * 0.08);
      ctx.stroke();
    }

    ctx.restore();
  }
}
