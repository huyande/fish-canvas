export interface Ripple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  opacity: number;
}

export class WaterEffect {
  ripples: Ripple[] = [];

  addRipple(x: number, y: number): void {
    this.ripples.push({
      x,
      y,
      radius: 0,
      maxRadius: 40 + Math.random() * 20,
      opacity: 0.6,
    });
  }

  update(deltaTime: number): void {
    for (const ripple of this.ripples) {
      ripple.radius += 50 * deltaTime;
      ripple.opacity -= deltaTime * 0.8;
    }
    this.ripples = this.ripples.filter((r) => r.opacity > 0);
  }

  render(ctx: CanvasRenderingContext2D): void {
    for (const ripple of this.ripples) {
      ctx.beginPath();
      ctx.arc(ripple.x, ripple.y, ripple.radius, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(180, 220, 255, ${ripple.opacity})`;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  }
}
