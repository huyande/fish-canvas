export class Background {
  render(ctx: CanvasRenderingContext2D, width: number, height: number, sandHeight: number): void {
    // Water gradient
    const waterGradient = ctx.createLinearGradient(0, 0, 0, height - sandHeight);
    waterGradient.addColorStop(0, '#0d2847');
    waterGradient.addColorStop(0.3, '#1a3a5c');
    waterGradient.addColorStop(0.7, '#15304d');
    waterGradient.addColorStop(1, '#0f2238');
    ctx.fillStyle = waterGradient;
    ctx.fillRect(0, 0, width, height);

    // Sand gradient
    const sandGradient = ctx.createLinearGradient(0, height - sandHeight, 0, height);
    sandGradient.addColorStop(0, '#c2a366');
    sandGradient.addColorStop(0.3, '#b89550');
    sandGradient.addColorStop(1, '#a68545');
    ctx.fillStyle = sandGradient;
    ctx.fillRect(0, height - sandHeight, width, sandHeight);

    // Sand top transition
    ctx.beginPath();
    ctx.moveTo(0, height - sandHeight);
    for (let x = 0; x <= width; x += 40) {
      const y = height - sandHeight + Math.sin(x * 0.02) * 3 + Math.sin(x * 0.05) * 2;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.closePath();
    ctx.fillStyle = '#b89550';
    ctx.fill();
  }
}
