import { getAdapter } from '../platform';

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
    this.lastTime = Date.now();
    const adapter = getAdapter();
    this.animationId = adapter.requestAnimationFrame((t) => this.tick(t));
  }

  stop(): void {
    this.running = false;
    const adapter = getAdapter();
    adapter.cancelAnimationFrame(this.animationId);
  }

  private tick(currentTime: number): void {
    if (!this.running) return;

    const deltaTime = Math.min((currentTime - this.lastTime) / 1000, 0.1);
    this.lastTime = currentTime;

    this.update(deltaTime);
    this.render();

    const adapter = getAdapter();
    this.animationId = adapter.requestAnimationFrame((t) => this.tick(t));
  }
}
