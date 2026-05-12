import type { Vector2D } from '../utils/math';
import { Entity } from '../entities/Entity';
import { GameLoop } from '../core/GameLoop';
import { DEFAULT_TANK_CONFIG, type TankConfig } from './TankConfig';
import { Background } from '../environment/Background';
import { LightEffect } from '../environment/LightEffect';
import { WaterEffect } from '../environment/WaterEffect';
import { Bubble } from '../entities/Bubble';
import { Food } from '../entities/Food';
import { randomChance, randomRange } from '../utils/random';
import type { WorldContext } from '../strategies/interfaces';

export class Tank {
  config: TankConfig;
  entities: Entity[] = [];
  mousePosition: Vector2D | undefined;
  bubbleRate = 0.03;
  lightEnabled = true;
  private gameLoop: GameLoop;
  private ctx: CanvasRenderingContext2D;
  private canvas: HTMLCanvasElement;
  private background: Background;
  private lightEffect: LightEffect;
  private waterEffect: WaterEffect;

  private fps = 0;
  private frameCount = 0;
  private fpsTimer = 0;

  private bgCanvas: HTMLCanvasElement;
  private bgCtx: CanvasRenderingContext2D;
  bgDirty = true;

  private foodPositions: Vector2D[] = [];

  constructor(canvas: HTMLCanvasElement, config?: Partial<TankConfig>) {
    this.config = { ...DEFAULT_TANK_CONFIG, ...config };
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;

    this.bgCanvas = document.createElement('canvas');
    this.bgCtx = this.bgCanvas.getContext('2d')!;

    this.background = new Background();
    this.lightEffect = new LightEffect();
    this.waterEffect = new WaterEffect();

    this.gameLoop = new GameLoop(
      (dt) => this.update(dt),
      () => this.render(),
    );

    this.resize();
    this.bindEvents();
  }

  private bindEvents(): void {
    this.canvas.addEventListener('mousemove', (e) => {
      this.mousePosition = { x: e.clientX, y: e.clientY };
    });
    this.canvas.addEventListener('mouseleave', () => {
      this.mousePosition = undefined;
    });
    this.canvas.addEventListener('click', (e) => {
      this.waterEffect.addRipple(e.clientX, e.clientY);
      this.addEntity(new Food({ position: { x: e.clientX, y: e.clientY } }));
    });
  }

  resize(): void {
    this.config.width = this.canvas.width;
    this.config.height = this.canvas.height;
    this.bgCanvas.width = this.canvas.width;
    this.bgCanvas.height = this.canvas.height;
    this.bgDirty = true;
  }

  addEntity(entity: Entity): void {
    this.entities.push(entity);
  }

  start(): void {
    this.gameLoop.start();
  }

  stop(): void {
    this.gameLoop.stop();
  }

  restart(): void {
    this.stop();
    this.start();
  }

  clearEntities(): void {
    this.entities = [];
    this.foodPositions = [];
  }

  getWorldContext(): WorldContext {
    return {
      bounds: { width: this.config.width, height: this.config.height },
      mousePosition: this.mousePosition,
      foodPositions: this.foodPositions,
    };
  }

  private update(deltaTime: number): void {
    if (this.lightEnabled) this.lightEffect.update(deltaTime);
    this.waterEffect.update(deltaTime);

    for (const entity of this.entities) {
      entity.update(deltaTime);
    }
    this.entities = this.entities.filter((e) => e.alive);

    if (randomChance(this.bubbleRate)) {
      this.addEntity(new Bubble({
        position: {
          x: randomRange(30, this.config.width - 30),
          y: this.config.height - this.config.sandHeight,
        },
      }));
    }

    this.foodPositions = this.entities
      .filter((e) => e instanceof Food && e.alive)
      .map((e) => e.position);

    this.fpsTimer += deltaTime;
    this.frameCount++;
    if (this.fpsTimer >= 1) {
      this.fps = this.frameCount;
      this.frameCount = 0;
      this.fpsTimer = 0;
    }
  }

  private render(): void {
    const { ctx, config } = this;

    if (this.bgDirty) {
      this.background.render(this.bgCtx, config.width, config.height, config.sandHeight);
      this.bgDirty = false;
    }
    ctx.drawImage(this.bgCanvas, 0, 0);

    if (this.lightEnabled) this.lightEffect.render(ctx, config.width, config.height);

    const sorted = [...this.entities].sort((a, b) => a.zIndex - b.zIndex);
    for (const entity of sorted) {
      ctx.save();
      ctx.globalAlpha = entity.opacity;
      entity.render(ctx);
      ctx.restore();
    }

    this.waterEffect.render(ctx);

    if (import.meta.env.DEV) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
      ctx.fillRect(8, 8, 200, 24);
      ctx.fillStyle = '#0f0';
      ctx.font = '12px monospace';
      ctx.fillText(`FPS: ${this.fps} | Entities: ${this.entities.length}`, 14, 24);
    }
  }
}
