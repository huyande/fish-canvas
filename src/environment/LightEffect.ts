export class LightEffect {
  private time = 0;

  update(deltaTime: number): void {
    this.time += deltaTime;
  }

  render(ctx: CanvasRenderingContext2D, width: number, height: number): void {
    ctx.save();

    for (let i = 0; i < 5; i++) {
      const x = (Math.sin(this.time * 0.3 + i * 1.5) * 0.5 + 0.5) * width;
      const y = (Math.cos(this.time * 0.2 + i * 2) * 0.3 + 0.1) * height;
      const radius = 80 + Math.sin(this.time * 0.5 + i) * 30;

      const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
      gradient.addColorStop(0, 'rgba(150, 200, 255, 0.06)');
      gradient.addColorStop(1, 'rgba(150, 200, 255, 0)');

      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);
    }

    ctx.restore();
  }
}
