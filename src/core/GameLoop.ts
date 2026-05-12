export class GameLoop {
  private lastTime = 0;
  private animationId = 0;
  private running = false;

  constructor(
    private update: (deltaTime: number) => void,
    private render: () => void,
  ) {}

  start(): void {
    this.running = true;
    this.lastTime = performance.now();
    this.tick(this.lastTime);
  }

  stop(): void {
    this.running = false;
    cancelAnimationFrame(this.animationId);
  }

  private tick(currentTime: number): void {
    if (!this.running) return;

    const deltaTime = Math.min((currentTime - this.lastTime) / 1000, 0.1);
    this.lastTime = currentTime;

    this.update(deltaTime);
    this.render();

    this.animationId = requestAnimationFrame((t) => this.tick(t));
  }
}
