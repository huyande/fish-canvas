# IMPL-001: 电子鱼缸 Canvas 实验功能 - 开发计划

> 关联技术方案: SPEC-001

## 计划概述

- **目标**: 实现 Canvas 2D 电子鱼缸 MVP，验证产品化可行性
- **技术栈**: TypeScript + Vite + Canvas 2D API
- **阶段数**: 6
- **任务数**: 28
- **预计工时**: 3-4 天

---

## 阶段概览

```mermaid
gantt
    title 电子鱼缸开发进度
    dateFormat  YYYY-MM-DD
    section 阶段1 项目初始化
    初始化项目与基础配置       :a1, 2026-05-12, 1d
    section 阶段2 核心框架
    游戏循环与实体系统         :a2, 2026-05-13, 1d
    section 阶段3 鱼类实现
    鱼的绘制与行为             :a3, 2026-05-13, 1d
    section 阶段4 虾类实现
    虾的绘制与行为             :a4, 2026-05-14, 1d
    section 阶段5 环境效果
    水草/气泡/光线             :a5, 2026-05-14, 1d
    section 阶段6 交互与优化
    鼠标交互与性能优化         :a6, 2026-05-15, 1d
```

---

## 阶段 1: 项目初始化

### 任务 1.1: 初始化项目与安装依赖

**文件**:
- 创建: `package.json`, `tsconfig.json`, `vite.config.ts`, `index.html`
- 创建: `src/main.ts`

**步骤**:

**步骤 1: 初始化 Vite + TypeScript 项目**

```bash
pnpm create vite . --template vanilla-ts
```

**步骤 2: 安装依赖**

```bash
pnpm install
```

**步骤 3: 配置 vite.config.ts**

```typescript
import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    open: true,
  },
});
```

**步骤 4: 创建基础入口 src/main.ts**

```typescript
console.log('Fish Canvas - Hello World');
```

**步骤 5: 创建 index.html（如果模板未生成）**

确保 index.html 引用 src/main.ts。

**步骤 6: 验证项目启动**

```bash
pnpm dev
```

**验收标准**:
- [ ] `pnpm dev` 正常启动
- [ ] 浏览器打开能看到控制台输出
- [ ] TypeScript 编译无报错
- [ ] HMR 正常工作

---

### 任务 1.2: 创建 Canvas 容器与全屏布局

**文件**:
- 修改: `index.html`
- 修改: `src/main.ts`
- 创建: `src/styles.css`

**步骤**:

**步骤 1: 创建 src/styles.css**

```css
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html, body {
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: #000;
}

canvas {
  display: block;
}
```

**步骤 2: 修改 index.html 引入样式**

在 head 中添加 `<link rel="stylesheet" href="/src/styles.css">`

**步骤 3: 修改 src/main.ts 初始化 Canvas**

```typescript
import './styles.css';

const canvas = document.createElement('canvas');
document.body.appendChild(canvas);

const ctx = canvas.getContext('2d')!;

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

window.addEventListener('resize', resize);
resize();

// 绘制蓝色背景验证
ctx.fillStyle = '#1a3a5c';
ctx.fillRect(0, 0, canvas.width, canvas.height);
```

**验收标准**:
- [ ] Canvas 全屏显示
- [ ] 窗口 resize 时 Canvas 自适应
- [ ] 蓝色背景正确渲染

---

### 任务 1.3: 创建基础工具模块

**文件**:
- 创建: `src/utils/math.ts`
- 创建: `src/utils/random.ts`
- 创建: `src/utils/color.ts`

**步骤**:

**步骤 1: 创建 src/utils/math.ts**

```typescript
export interface Vector2D {
  x: number;
  y: number;
}

export function add(a: Vector2D, b: Vector2D): Vector2D {
  return { x: a.x + b.x, y: a.y + b.y };
}

export function subtract(a: Vector2D, b: Vector2D): Vector2D {
  return { x: a.x - b.x, y: a.y - b.y };
}

export function scale(v: Vector2D, s: number): Vector2D {
  return { x: v.x * s, y: v.y * s };
}

export function magnitude(v: Vector2D): number {
  return Math.sqrt(v.x * v.x + v.y * v.y);
}

export function normalize(v: Vector2D): Vector2D {
  const mag = magnitude(v);
  if (mag === 0) return { x: 0, y: 0 };
  return { x: v.x / mag, y: v.y / mag };
}

export function distance(a: Vector2D, b: Vector2D): number {
  return magnitude(subtract(a, b));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function angle(v: Vector2D): number {
  return Math.atan2(v.y, v.x);
}
```

**步骤 2: 创建 src/utils/random.ts**

```typescript
export function randomRange(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

export function randomInt(min: number, max: number): number {
  return Math.floor(randomRange(min, max + 1));
}

export function randomChoice<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function randomChance(probability: number): boolean {
  return Math.random() < probability;
}
```

**步骤 3: 创建 src/utils/color.ts**

```typescript
export function hslToString(h: number, s: number, l: number, a = 1): string {
  return `hsla(${h}, ${s}%, ${l}%, ${a})`;
}

export function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  s /= 100;
  l /= 100;
  const k = (n: number) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return [Math.round(f(0) * 255), Math.round(f(8) * 255), Math.round(f(4) * 255)];
}
```

**验收标准**:
- [ ] math 工具函数全部导出
- [ ] random 工具函数全部导出
- [ ] color 工具函数全部导出
- [ ] TypeScript 编译无报错

---

## 阶段 2: 核心框架

### 任务 2.1: 实现游戏主循环 GameLoop

**文件**:
- 创建: `src/core/GameLoop.ts`

**步骤**:

**步骤 1: 实现 GameLoop 类**

```typescript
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
```

**验收标准**:
- [ ] GameLoop 可启动和停止
- [ ] deltaTime 计算正确（秒为单位，最大 0.1s 防止跳帧）
- [ ] update 和 render 按序调用

---

### 任务 2.2: 实现实体基类 Entity

**文件**:
- 创建: `src/entities/Entity.ts`

**步骤**:

**步骤 1: 定义实体接口和基类**

```typescript
import type { Vector2D } from '../utils/math';

export interface EntityConfig {
  position: Vector2D;
  velocity?: Vector2D;
  size?: { width: number; height: number };
  opacity?: number;
}

export abstract class Entity {
  id: string;
  position: Vector2D;
  velocity: Vector2D;
  size: { width: number; height: number };
  opacity: number;
  alive = true;

  private static nextId = 0;

  constructor(config: EntityConfig) {
    this.id = `entity_${Entity.nextId++}`;
    this.position = { ...config.position };
    this.velocity = config.velocity ?? { x: 0, y: 0 };
    this.size = config.size ?? { width: 30, height: 20 };
    this.opacity = config.opacity ?? 1;
  }

  abstract update(deltaTime: number): void;
  abstract render(ctx: CanvasRenderingContext2D): void;

  destroy(): void {
    this.alive = false;
  }
}
```

**验收标准**:
- [ ] Entity 基类定义完整
- [ ] 子类必须实现 update 和 render
- [ ] ID 自增唯一

---

### 任务 2.3: 实现鱼缸主类 Tank

**文件**:
- 创建: `src/tank/TankConfig.ts`
- 创建: `src/tank/Tank.ts`

**步骤**:

**步骤 1: 创建 src/tank/TankConfig.ts**

```typescript
export interface TankConfig {
  width: number;
  height: number;
  sandHeight?: number;
  waterColor?: string;
  sandColor?: string;
}

export const DEFAULT_TANK_CONFIG: TankConfig = {
  width: 800,
  height: 600,
  sandHeight: 80,
  waterColor: '#1a3a5c',
  sandColor: '#c2a366',
};
```

**步骤 2: 创建 src/tank/Tank.ts**

```typescript
import { Entity } from '../entities/Entity';
import { GameLoop } from '../core/GameLoop';
import { DEFAULT_TANK_CONFIG, type TankConfig } from './TankConfig';

export class Tank {
  config: TankConfig;
  entities: Entity[] = [];
  private gameLoop: GameLoop;
  private ctx: CanvasRenderingContext2D;
  private canvas: HTMLCanvasElement;

  constructor(canvas: HTMLCanvasElement, config?: Partial<TankConfig>) {
    this.config = { ...DEFAULT_TANK_CONFIG, ...config };
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.gameLoop = new GameLoop(
      (dt) => this.update(dt),
      () => this.render(),
    );
    this.resize();
  }

  resize(): void {
    this.config.width = this.canvas.width;
    this.config.height = this.canvas.height;
  }

  addEntity(entity: Entity): void {
    this.entities.push(entity);
  }

  removeEntity(entity: Entity): void {
    entity.destroy();
  }

  start(): void {
    this.gameLoop.start();
  }

  stop(): void {
    this.gameLoop.stop();
  }

  private update(deltaTime: number): void {
    for (const entity of this.entities) {
      entity.update(deltaTime);
    }
    this.entities = this.entities.filter((e) => e.alive);
  }

  private render(): void {
    const { ctx, config } = this;
    ctx.clearRect(0, 0, config.width, config.height);
    this.drawBackground();
    for (const entity of this.entities) {
      ctx.save();
      ctx.globalAlpha = entity.opacity;
      entity.render(ctx);
      ctx.restore();
    }
  }

  private drawBackground(): void {
    const { ctx, config } = this;

    // 水面
    ctx.fillStyle = config.waterColor!;
    ctx.fillRect(0, 0, config.width, config.height);

    // 沙地
    ctx.fillStyle = config.sandColor!;
    ctx.fillRect(0, config.height - config.sandHeight!, config.width, config.sandHeight!);
  }
}
```

**验收标准**:
- [ ] Tank 管理实体集合
- [ ] 游戏循环正确驱动 update/render
- [ ] 背景正确绘制（水面 + 沙地）
- [ ] 销毁的实体自动移除

---

### 任务 2.4: 整合入口 main.ts

**文件**:
- 修改: `src/main.ts`

**步骤**:

**步骤 1: 重写 src/main.ts**

```typescript
import './styles.css';
import { Tank } from './tank/Tank';

const canvas = document.createElement('canvas');
document.body.appendChild(canvas);

const ctx = canvas.getContext('2d')!;

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  tank?.resize();
}

let tank: Tank;

function init() {
  resize();
  tank = new Tank(canvas);
  tank.start();
}

window.addEventListener('resize', resize);
init();
```

**验收标准**:
- [ ] 全屏 Canvas 渲染水面 + 沙地背景
- [ ] 窗口 resize 正常适配
- [ ] 60fps 稳定运行

---

## 阶段 3: 鱼类实现

### 任务 3.1: 实现鱼的行为 AI

**文件**:
- 创建: `src/behavior/Movement.ts`
- 创建: `src/behavior/FishBehavior.ts`

**步骤**:

**步骤 1: 创建 src/behavior/Movement.ts**

```typescript
import type { Vector2D } from '../utils/math';
import { add, scale, normalize, angle, lerp } from '../utils/math';

export function steer(current: Vector2D, desired: Vector2D, maxForce: number): Vector2D {
  const steer = { x: desired.x - current.x, y: desired.y - current.y };
  const mag = Math.sqrt(steer.x * steer.x + steer.y * steer.y);
  if (mag > maxForce) {
    return { x: (steer.x / mag) * maxForce, y: (steer.y / mag) * maxForce };
  }
  return steer;
}

export function seek(position: Vector2D, target: Vector2D, maxSpeed: number): Vector2D {
  const desired = normalize({ x: target.x - position.x, y: target.y - position.y });
  return scale(desired, maxSpeed);
}

export function flee(position: Vector2D, threat: Vector2D, maxSpeed: number, fleeRadius: number): Vector2D | null {
  const dx = position.x - threat.x;
  const dy = position.y - threat.y;
  const dist = Math.sqrt(dx * dx + dy * dy);
  if (dist > fleeRadius) return null;

  const desired = normalize({ x: dx, y: dy });
  const strength = (1 - dist / fleeRadius) * maxSpeed;
  return scale(desired, strength);
}

export function wander(heading: number, wanderAngle: number, wanderStrength: number): number {
  return heading + Math.sin(wanderAngle) * wanderStrength;
}
```

**步骤 2: 创建 src/behavior/FishBehavior.ts**

```typescript
import type { Vector2D } from '../utils/math';
import { add, scale, normalize, clamp } from '../utils/math';
import { steer, flee, wander } from './Movement';
import { randomRange } from '../utils/random';

export interface FishBehaviorState {
  position: Vector2D;
  velocity: Vector2D;
  heading: number;
  wanderAngle: number;
  maxSpeed: number;
  maxForce: number;
  bounds: { width: number; height: number; padding: number };
}

export function updateFishBehavior(
  state: FishBehaviorState,
  deltaTime: number,
  mousePosition?: Vector2D,
): Vector2D {
  let acceleration = { x: 0, y: 0 };

  // 边界回避
  const { padding } = state.bounds;
  const marginForce = 2;
  if (state.position.x < padding) acceleration.x += marginForce;
  if (state.position.x > state.bounds.width - padding) acceleration.x -= marginForce;
  if (state.position.y < padding) acceleration.y += marginForce;
  if (state.position.y > state.bounds.height - padding - 80) acceleration.y -= marginForce;

  // 随机漫游
  state.wanderAngle += randomRange(-0.5, 0.5) * deltaTime;
  const wanderHeading = wander(state.heading, state.wanderAngle, 0.3);

  // 鼠标闪避
  if (mousePosition) {
    const fleeForce = flee(state.position, mousePosition, state.velocity, state.maxSpeed * 1.5, 120);
    if (fleeForce) {
      acceleration = add(acceleration, fleeForce);
    }
  }

  // 应用力
  state.velocity = add(state.velocity, scale(acceleration, deltaTime));
  const speed = Math.sqrt(state.velocity.x ** 2 + state.velocity.y ** 2);

  if (speed > state.maxSpeed) {
    state.velocity = scale(normalize(state.velocity), state.maxSpeed);
  }

  // 保持最低速度
  if (speed < state.maxSpeed * 0.3) {
    const heading = state.velocity.x !== 0 || state.velocity.y !== 0
      ? Math.atan2(state.velocity.y, state.velocity.x)
      : wanderHeading;
    state.velocity = add(state.velocity, {
      x: Math.cos(heading) * state.maxSpeed * 0.5 * deltaTime,
      y: Math.sin(heading) * state.maxSpeed * 0.5 * deltaTime,
    });
  }

  state.position = add(state.position, scale(state.velocity, deltaTime * 60));

  // 更新朝向
  if (speed > 0.5) {
    state.heading = Math.atan2(state.velocity.y, state.velocity.x);
  }

  return state.position;
}
```

**验收标准**:
- [ ] 鱼在边界内游动
- [ ] 鱼有随机漫游行为
- [ ] 鼠标靠近时鱼闪避
- [ ] 速度有上下限

---

### 任务 3.2: 实现鱼的绘制

**文件**:
- 创建: `src/rendering/FishRenderer.ts`

**步骤**:

**步骤 1: 创建 src/rendering/FishRenderer.ts**

```typescript
export interface FishDrawConfig {
  bodyColor: string;
  finColor: string;
  bellyColor: string;
  eyeColor: string;
  size: number;
  tailPhase: number;
}

export function drawFish(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  heading: number,
  config: FishDrawConfig,
): void {
  ctx.save();
  ctx.translate(x, y);

  const facingRight = Math.cos(heading) >= 0;
  ctx.rotate(heading);
  if (!facingRight) {
    ctx.scale(1, -1);
  }

  const { size, tailPhase, bodyColor, finColor, bellyColor, eyeColor } = config;
  const tailSwing = Math.sin(tailPhase) * 0.3;

  // 尾巴
  ctx.beginPath();
  ctx.moveTo(-size * 0.4, 0);
  ctx.quadraticCurveTo(
    -size * 0.7, (-size * 0.3 + tailSwing * size),
    -size * 0.9, (-size * 0.2 + tailSwing * size),
  );
  ctx.quadraticCurveTo(
    -size * 0.6, tailSwing * size * 0.1,
    -size * 0.9, (size * 0.2 + tailSwing * size),
  );
  ctx.quadraticCurveTo(
    -size * 0.7, (size * 0.3 + tailSwing * size),
    -size * 0.4, 0,
  );
  ctx.fillStyle = finColor;
  ctx.fill();

  // 身体
  ctx.beginPath();
  ctx.ellipse(0, 0, size * 0.45, size * 0.25, 0, 0, Math.PI * 2);
  ctx.fillStyle = bodyColor;
  ctx.fill();

  // 腹部
  ctx.beginPath();
  ctx.ellipse(size * 0.05, size * 0.08, size * 0.35, size * 0.12, 0, 0, Math.PI);
  ctx.fillStyle = bellyColor;
  ctx.fill();

  // 背鳍
  ctx.beginPath();
  ctx.moveTo(-size * 0.1, -size * 0.22);
  ctx.quadraticCurveTo(size * 0.05, -size * 0.42, size * 0.2, -size * 0.22);
  ctx.fillStyle = finColor;
  ctx.fill();

  // 眼睛
  ctx.beginPath();
  ctx.arc(size * 0.25, -size * 0.05, size * 0.06, 0, Math.PI * 2);
  ctx.fillStyle = '#fff';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(size * 0.27, -size * 0.05, size * 0.035, 0, Math.PI * 2);
  ctx.fillStyle = eyeColor;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(size * 0.28, -size * 0.05, size * 0.015, 0, Math.PI * 2);
  ctx.fillStyle = '#000';
  ctx.fill();

  ctx.restore();
}
```

**验收标准**:
- [ ] 鱼形状完整（身体、尾巴、鳍、眼睛）
- [ ] 尾巴摆动动画
- [ ] 朝向正确（左右翻转）
- [ ] 颜色可配置

---

### 任务 3.3: 实现 Fish 实体类

**文件**:
- 创建: `src/entities/Fish.ts`

**步骤**:

**步骤 1: 创建 src/entities/Fish.ts**

```typescript
import { Entity, type EntityConfig } from './Entity';
import type { Vector2D } from '../utils/math';
import { randomRange } from '../utils/random';
import { updateFishBehavior, type FishBehaviorState } from '../behavior/FishBehavior';
import { drawFish, type FishDrawConfig } from '../rendering/FishRenderer';

export interface FishSpecies {
  name: string;
  bodyColor: string;
  finColor: string;
  bellyColor: string;
  eyeColor: string;
  sizeRange: [number, number];
  speedRange: [number, number];
}

export const FISH_SPECIES: FishSpecies[] = [
  {
    name: 'goldfish',
    bodyColor: '#f4a020',
    finColor: '#e07020',
    bellyColor: '#fcd883',
    eyeColor: '#1a1a1a',
    sizeRange: [25, 40],
    speedRange: [0.8, 1.5],
  },
  {
    name: 'tropical',
    bodyColor: '#20a0f4',
    finColor: '#1060d0',
    bellyColor: '#80d0ff',
    eyeColor: '#1a1a1a',
    sizeRange: [18, 28],
    speedRange: [1.2, 2.0],
  },
  {
    name: 'clownfish',
    bodyColor: '#f06030',
    finColor: '#d04020',
    bellyColor: '#ffa080',
    eyeColor: '#1a1a1a',
    sizeRange: [15, 22],
    speedRange: [1.0, 1.8],
  },
];

export class Fish extends Entity {
  species: FishSpecies;
  heading: number;
  tailPhase = 0;
  private behaviorState: FishBehaviorState;

  constructor(
    config: EntityConfig,
    species: FishSpecies,
    tankBounds: { width: number; height: number },
    mousePosition?: () => Vector2D | undefined,
  ) {
    const size = randomRange(species.sizeRange[0], species.sizeRange[1]);
    const speed = randomRange(species.speedRange[0], species.speedRange[1]);
    const heading = randomRange(-0.5, 0.5);

    super({
      ...config,
      size: { width: size, height: size * 0.5 },
      velocity: {
        x: Math.cos(heading) * speed,
        y: Math.sin(heading) * speed,
      },
    });

    this.species = species;
    this.heading = heading;
    this._getMouse = mousePosition;

    this.behaviorState = {
      position: { ...this.position },
      velocity: { ...this.velocity },
      heading: this.heading,
      wanderAngle: Math.random() * Math.PI * 2,
      maxSpeed: speed,
      maxForce: 0.3,
      bounds: { width: tankBounds.width, height: tankBounds.height, padding: 50 },
    };
  }

  private _getMouse?: () => Vector2D | undefined;

  update(deltaTime: number): void {
    const mouse = this._getMouse?.();
    updateFishBehavior(this.behaviorState, deltaTime, mouse);

    this.position.x = this.behaviorState.position.x;
    this.position.y = this.behaviorState.position.y;
    this.velocity.x = this.behaviorState.velocity.x;
    this.velocity.y = this.behaviorState.velocity.y;
    this.heading = this.behaviorState.heading;

    // 尾巴摆动
    const speed = Math.sqrt(this.velocity.x ** 2 + this.velocity.y ** 2);
    this.tailPhase += deltaTime * (5 + speed * 3);
  }

  render(ctx: CanvasRenderingContext2D): void {
    drawFish(ctx, this.position.x, this.position.y, this.heading, {
      bodyColor: this.species.bodyColor,
      finColor: this.species.finColor,
      bellyColor: this.species.bellyColor,
      eyeColor: this.species.eyeColor,
      size: this.size.width,
      tailPhase: this.tailPhase,
    });
  }
}
```

**验收标准**:
- [ ] Fish 继承 Entity
- [ ] 3 种预设鱼种
- [ ] 行为 AI 驱动游动
- [ ] 尾巴摆动频率随速度变化

---

### 任务 3.4: 在 Tank 中添加鱼并验证

**文件**:
- 修改: `src/main.ts`
- 修改: `src/tank/Tank.ts`（添加鼠标追踪）

**步骤**:

**步骤 1: 在 Tank.ts 中添加鼠标追踪**

```typescript
// Tank.ts 中增加
mousePosition: Vector2D | undefined;

constructor(...) {
  // ... 现有代码
  this.canvas.addEventListener('mousemove', (e) => {
    this.mousePosition = { x: e.clientX, y: e.clientY };
  });
  this.canvas.addEventListener('mouseleave', () => {
    this.mousePosition = undefined;
  });
}
```

**步骤 2: 在 main.ts 中创建鱼群**

```typescript
import { Fish, FISH_SPECIES } from './entities/Fish';

function init() {
  resize();
  tank = new Tank(canvas);

  // 添加鱼
  for (let i = 0; i < 15; i++) {
    const species = FISH_SPECIES[i % FISH_SPECIES.length];
    const fish = new Fish(
      {
        position: {
          x: randomRange(100, canvas.width - 100),
          y: randomRange(50, canvas.height - 150),
        },
      },
      species,
      { width: canvas.width, height: canvas.height },
      () => tank.mousePosition,
    );
    tank.addEntity(fish);
  }

  tank.start();
}
```

**验收标准**:
- [ ] 15 条鱼在鱼缸中自由游动
- [ ] 3 种鱼颜色各不相同
- [ ] 鼠标靠近时鱼闪避
- [ ] 尾巴摆动自然

---

## 阶段 4: 虾类实现

### 任务 4.1: 实现虾的行为 AI

**文件**:
- 创建: `src/behavior/ShrimpBehavior.ts`

**步骤**:

**步骤 1: 创建 src/behavior/ShrimpBehavior.ts**

```typescript
import type { Vector2D } from '../utils/math';
import { add, scale } from '../utils/math';
import { randomRange, randomChance } from '../utils/random';

export interface ShrimpBehaviorState {
  position: Vector2D;
  velocity: Vector2D;
  state: 'crawl' | 'hop' | 'idle';
  hopTimer: number;
  idleTimer: number;
  facingRight: boolean;
  tankBottom: number;
  speed: number;
}

export function updateShrimpBehavior(state: ShrimpBehaviorState, deltaTime: number): void {
  state.hopTimer -= deltaTime;
  state.idleTimer -= deltaTime;

  switch (state.state) {
    case 'idle':
      state.velocity = { x: 0, y: 0 };
      if (state.idleTimer <= 0) {
        state.state = 'crawl';
      }
      break;

    case 'crawl': {
      const crawlSpeed = state.speed * 0.3;
      state.velocity = {
        x: (state.facingRight ? 1 : -1) * crawlSpeed,
        y: 0,
      };

      if (randomChance(0.005)) {
        state.state = 'hop';
        state.hopTimer = 0.5;
        state.velocity = {
          x: (state.facingRight ? 1 : -1) * state.speed * 2,
          y: -state.speed * 3,
        };
      }

      if (randomChance(0.01)) {
        state.state = 'idle';
        state.idleTimer = randomRange(1, 3);
      }

      if (randomChance(0.005)) {
        state.facingRight = !state.facingRight;
      }
      break;
    }

    case 'hop': {
      state.velocity.y += 5 * deltaTime; // 重力
      if (state.position.y >= state.tankBottom - 10) {
        state.position.y = state.tankBottom - 10;
        state.velocity = { x: 0, y: 0 };
        state.state = 'crawl';
      }
      break;
    }
  }

  state.position = add(state.position, scale(state.velocity, deltaTime * 60));

  // 保持在底部
  if (state.state !== 'hop') {
    state.position.y = state.tankBottom - 10;
  }

  // 边界检测
  if (state.position.x < 30) {
    state.position.x = 30;
    state.facingRight = true;
  }
  if (state.position.x > state.tankBottom * 3) {
    state.facingRight = false;
  }
}
```

**验收标准**:
- [ ] 虾在底部爬行
- [ ] 随机弹跳
- [ ] 随机静止
- [ ] 碰到边界转向

---

### 任务 4.2: 实现虾的绘制

**文件**:
- 创建: `src/rendering/ShrimpRenderer.ts`

**步骤**:

**步骤 1: 创建 src/rendering/ShrimpRenderer.ts**

```typescript
export interface ShrimpDrawConfig {
  bodyColor: string;
  segmentColor: string;
  antennaeColor: string;
  size: number;
  tailPhase: number;
  legPhase: number;
}

export function drawShrimp(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  facingRight: boolean,
  config: ShrimpDrawConfig,
): void {
  ctx.save();
  ctx.translate(x, y);
  if (!facingRight) {
    ctx.scale(-1, 1);
  }

  const { size, tailPhase, legPhase, bodyColor, segmentColor, antennaeColor } = config;
  const curl = Math.sin(tailPhase) * 0.15;

  // 身体（弧形）
  ctx.beginPath();
  ctx.moveTo(size * 0.4, 0);
  for (let i = 0; i <= 6; i++) {
    const t = i / 6;
    const bx = size * 0.4 - t * size * 0.8;
    const by = Math.sin(t * Math.PI) * size * 0.1 + curl * t * size;
    ctx.lineTo(bx, by);
  }
  ctx.strokeStyle = bodyColor;
  ctx.lineWidth = size * 0.15;
  ctx.lineCap = 'round';
  ctx.stroke();

  // 身体节段
  for (let i = 1; i <= 4; i++) {
    const t = i / 5;
    const sx = size * 0.4 - t * size * 0.7;
    const sy = Math.sin(t * Math.PI) * size * 0.1 + curl * t * size;
    ctx.beginPath();
    ctx.arc(sx, sy, size * 0.08, 0, Math.PI * 2);
    ctx.fillStyle = segmentColor;
    ctx.fill();
  }

  // 尾巴
  const tailX = -size * 0.4;
  const tailY = curl * size * 0.8;
  ctx.beginPath();
  ctx.moveTo(tailX, tailY);
  ctx.lineTo(tailX - size * 0.2, tailY - size * 0.12);
  ctx.lineTo(tailX - size * 0.15, tailY);
  ctx.lineTo(tailX - size * 0.2, tailY + size * 0.12);
  ctx.closePath();
  ctx.fillStyle = bodyColor;
  ctx.fill();

  // 头部
  ctx.beginPath();
  ctx.ellipse(size * 0.4, 0, size * 0.12, size * 0.1, 0, 0, Math.PI * 2);
  ctx.fillStyle = bodyColor;
  ctx.fill();

  // 眼睛
  ctx.beginPath();
  ctx.arc(size * 0.48, -size * 0.04, size * 0.025, 0, Math.PI * 2);
  ctx.fillStyle = '#000';
  ctx.fill();

  // 触须
  ctx.beginPath();
  ctx.moveTo(size * 0.5, -size * 0.02);
  ctx.quadraticCurveTo(size * 0.7, -size * 0.2, size * 0.8, -size * 0.15 + Math.sin(legPhase) * size * 0.03);
  ctx.strokeStyle = antennaeColor;
  ctx.lineWidth = 0.5;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(size * 0.5, 0);
  ctx.quadraticCurveTo(size * 0.7, -size * 0.12, size * 0.85, -size * 0.05 + Math.sin(legPhase + 1) * size * 0.03);
  ctx.stroke();

  // 小腿
  for (let i = 1; i <= 3; i++) {
    const t = i / 4;
    const lx = size * 0.3 - t * size * 0.5;
    const ly = Math.sin(t * Math.PI) * size * 0.1 + curl * t * size;
    const legSwing = Math.sin(legPhase + i) * size * 0.04;
    ctx.beginPath();
    ctx.moveTo(lx, ly);
    ctx.lineTo(lx + legSwing, ly + size * 0.08);
    ctx.strokeStyle = antennaeColor;
    ctx.lineWidth = 0.5;
    ctx.stroke();
  }

  ctx.restore();
}
```

**验收标准**:
- [ ] 虾形状完整（身体、节段、尾巴、触须、腿）
- [ ] 朝向可翻转
- [ ] 尾巴和腿有动画

---

### 任务 4.3: 实现 Shrimp 实体类

**文件**:
- 创建: `src/entities/Shrimp.ts`

**步骤**:

**步骤 1: 创建 src/entities/Shrimp.ts**

```typescript
import { Entity, type EntityConfig } from './Entity';
import { randomRange } from '../utils/random';
import { updateShrimpBehavior, type ShrimpBehaviorState } from '../behavior/ShrimpBehavior';
import { drawShrimp, type ShrimpDrawConfig } from '../rendering/ShrimpRenderer';

export interface ShrimpSpecies {
  name: string;
  bodyColor: string;
  segmentColor: string;
  antennaeColor: string;
  sizeRange: [number, number];
  speedRange: [number, number];
}

export const SHRIMP_SPECIES: ShrimpSpecies[] = [
  {
    name: 'sakura',
    bodyColor: '#e04060',
    segmentColor: '#ff6080',
    antennaeColor: '#c03050',
    sizeRange: [14, 22],
    speedRange: [0.3, 0.6],
  },
  {
    name: 'crystal',
    bodyColor: '#e8e8f0',
    segmentColor: '#d0d0e0',
    antennaeColor: '#b0b0c0',
    sizeRange: [12, 18],
    speedRange: [0.2, 0.5],
  },
];

export class Shrimp extends Entity {
  species: ShrimpSpecies;
  facingRight: boolean;
  private tailPhase = 0;
  private legPhase = 0;
  private behaviorState: ShrimpBehaviorState;

  constructor(config: EntityConfig, species: ShrimpSpecies, tankHeight: number) {
    const size = randomRange(species.sizeRange[0], species.sizeRange[1]);
    const speed = randomRange(species.speedRange[0], species.speedRange[1]);

    super({
      ...config,
      size: { width: size, height: size * 0.3 },
    });

    this.species = species;
    this.facingRight = Math.random() > 0.5;

    this.behaviorState = {
      position: { ...this.position },
      velocity: { x: 0, y: 0 },
      state: 'crawl',
      hopTimer: 0,
      idleTimer: 0,
      facingRight: this.facingRight,
      tankBottom: tankHeight - 80,
      speed,
    };
  }

  update(deltaTime: number): void {
    updateShrimpBehavior(this.behaviorState, deltaTime);

    this.position.x = this.behaviorState.position.x;
    this.position.y = this.behaviorState.position.y;
    this.facingRight = this.behaviorState.facingRight;

    this.tailPhase += deltaTime * 4;
    this.legPhase += deltaTime * 6;
  }

  render(ctx: CanvasRenderingContext2D): void {
    drawShrimp(ctx, this.position.x, this.position.y, this.facingRight, {
      bodyColor: this.species.bodyColor,
      segmentColor: this.species.segmentColor,
      antennaeColor: this.species.antennaeColor,
      size: this.size.width,
      tailPhase: this.tailPhase,
      legPhase: this.legPhase,
    });
  }
}
```

**验收标准**:
- [ ] Shrimp 继承 Entity
- [ ] 2 种预设虾种
- [ ] 底部爬行行为
- [ ] 弹跳和静止状态切换

---

### 任务 4.4: 在 main.ts 中添加虾群

**文件**:
- 修改: `src/main.ts`

**步骤**:

**步骤 1: 添加虾的 import 和创建**

```typescript
import { Shrimp, SHRIMP_SPECIES } from './entities/Shrimp';

// 在 init 函数中，鱼之后添加：
for (let i = 0; i < 8; i++) {
  const species = SHRIMP_SPECIES[i % SHRIMP_SPECIES.length];
  const shrimp = new Shrimp(
    {
      position: {
        x: randomRange(50, canvas.width - 50),
        y: canvas.height - 80,
      },
    },
    species,
    canvas.height,
  );
  tank.addEntity(shrimp);
}
```

**验收标准**:
- [ ] 8 只虾在底部活动
- [ ] 2 种虾颜色各不相同
- [ ] 虾会爬行、弹跳、静止
- [ ] 与鱼互不干扰

---

## 阶段 5: 环境效果

### 任务 5.1: 实现气泡效果

**文件**:
- 创建: `src/entities/Bubble.ts`

**步骤**:

**步骤 1: 创建 src/entities/Bubble.ts**

```typescript
import { Entity, type EntityConfig } from './Entity';
import { randomRange, randomChance } from '../utils/random';

export class Bubble extends Entity {
  private baseX: number;
  private wobblePhase: number;
  private wobbleSpeed: number;
  private wobbleAmount: number;
  private riseSpeed: number;

  constructor(config: EntityConfig) {
    const radius = randomRange(2, 8);
    super({
      ...config,
      size: { width: radius * 2, height: radius * 2 },
    });

    this.baseX = config.position.x;
    this.wobblePhase = Math.random() * Math.PI * 2;
    this.wobbleSpeed = randomRange(2, 4);
    this.wobbleAmount = randomRange(5, 15);
    this.riseSpeed = randomRange(20, 60);
  }

  update(deltaTime: number): void {
    this.position.y -= this.riseSpeed * deltaTime;
    this.wobblePhase += this.wobbleSpeed * deltaTime;
    this.position.x = this.baseX + Math.sin(this.wobblePhase) * this.wobbleAmount;

    // 超出水面消失
    if (this.position.y < -20) {
      this.destroy();
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    const radius = this.size.width / 2;

    ctx.beginPath();
    ctx.arc(this.position.x, this.position.y, radius, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(180, 220, 255, ${0.15 + radius * 0.02})`;
    ctx.fill();
    ctx.strokeStyle = `rgba(200, 230, 255, ${0.3 + radius * 0.03})`;
    ctx.lineWidth = 0.5;
    ctx.stroke();

    // 高光
    ctx.beginPath();
    ctx.arc(
      this.position.x - radius * 0.25,
      this.position.y - radius * 0.25,
      radius * 0.2,
      0,
      Math.PI * 2,
    );
    ctx.fillStyle = `rgba(255, 255, 255, ${0.4 + radius * 0.03})`;
    ctx.fill();
  }
}
```

**步骤 2: 在 Tank 中自动生成气泡**

在 Tank.ts 的 update 方法中添加气泡生成逻辑。

**验收标准**:
- [ ] 气泡从底部升起
- [ ] 气泡左右晃动
- [ ] 大小随机
- [ ] 到达水面消失
- [ ] 半透明高光效果

---

### 任务 5.2: 实现水草效果

**文件**:
- 创建: `src/entities/Plant.ts`

**步骤**:

**步骤 1: 创建 src/entities/Plant.ts**

```typescript
import { Entity, type EntityConfig } from './Entity';
import { randomRange } from '../utils/random';

export interface PlantConfig extends EntityConfig {
  segments?: number;
  color?: string;
  leafColor?: string;
}

export class Plant extends Entity {
  private segments: number;
  private color: string;
  private leafColor: string;
  private phase: number;
  private swaySpeed: number;

  constructor(config: PlantConfig) {
    super({
      ...config,
      size: config.size ?? { width: 15, height: randomRange(60, 140) },
    });

    this.segments = config.segments ?? Math.floor(randomRange(5, 10));
    this.color = config.color ?? `hsl(${randomRange(100, 140)}, ${randomRange(40, 70)}%, ${randomRange(25, 40)}%)`;
    this.leafColor = config.leafColor ?? `hsl(${randomRange(100, 140)}, ${randomRange(40, 70)}%, ${randomRange(35, 50)}%)`;
    this.phase = Math.random() * Math.PI * 2;
    this.swaySpeed = randomRange(0.8, 1.5);
  }

  update(deltaTime: number): void {
    this.phase += this.swaySpeed * deltaTime;
  }

  render(ctx: CanvasRenderingContext2D): void {
    const segHeight = this.size.height / this.segments;
    let x = this.position.x;
    let y = this.position.y;

    ctx.save();
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';

    for (let i = 0; i < this.segments; i++) {
      const progress = (i + 1) / this.segments;
      const sway = Math.sin(this.phase + i * 0.5) * progress * 12;

      const nextX = this.position.x + sway;
      const nextY = y - segHeight;

      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + sway * 0.5, (y + nextY) / 2, nextX, nextY);
      ctx.strokeStyle = this.color;
      ctx.stroke();

      // 叶子
      if (i > 1 && i % 2 === 0) {
        const leafDir = i % 4 === 0 ? 1 : -1;
        ctx.beginPath();
        ctx.ellipse(
          nextX + leafDir * 8,
          nextY,
          10 * progress,
          3,
          leafDir * 0.3,
          0,
          Math.PI * 2,
        );
        ctx.fillStyle = this.leafColor;
        ctx.fill();
      }

      x = nextX;
      y = nextY;
    }

    ctx.restore();
  }
}
```

**验收标准**:
- [ ] 水草从底部生长
- [ ] 正弦波摆动效果
- [ ] 带叶子
- [ ] 颜色和高度随机

---

### 任务 5.3: 实现石头装饰

**文件**:
- 创建: `src/entities/Stone.ts`

**步骤**:

**步骤 1: 创建 src/entities/Stone.ts**

```typescript
import { Entity, type EntityConfig } from './Entity';
import { randomRange } from '../utils/random';

export class Stone extends Entity {
  private points: { x: number; y: number }[];
  private color: string;
  private highlightColor: string;

  constructor(config: EntityConfig) {
    const w = randomRange(20, 60);
    const h = randomRange(15, 35);
    super({
      ...config,
      size: { width: w, height: h },
    });

    this.color = `hsl(${randomRange(20, 40)}, ${randomRange(5, 20)}%, ${randomRange(35, 55)}%)`;
    this.highlightColor = `hsl(${randomRange(20, 40)}, ${randomRange(5, 20)}%, ${randomRange(55, 70)}%)`;

    // 生成不规则形状
    const numPoints = Math.floor(randomRange(6, 10));
    this.points = [];
    for (let i = 0; i < numPoints; i++) {
      const angle = (i / numPoints) * Math.PI * 2;
      const rx = (w / 2) * randomRange(0.7, 1);
      const ry = (h / 2) * randomRange(0.6, 1);
      this.points.push({
        x: Math.cos(angle) * rx,
        y: Math.sin(angle) * ry,
      });
    }
  }

  update(): void {
    // 静态元素无需更新
  }

  render(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    ctx.translate(this.position.x, this.position.y);

    // 石头主体
    ctx.beginPath();
    ctx.moveTo(this.points[0].x, this.points[0].y);
    for (let i = 1; i < this.points.length; i++) {
      const prev = this.points[i - 1];
      const curr = this.points[i];
      const cpx = (prev.x + curr.x) / 2;
      const cpy = (prev.y + curr.y) / 2;
      ctx.quadraticCurveTo(prev.x, prev.y, cpx, cpy);
    }
    ctx.closePath();
    ctx.fillStyle = this.color;
    ctx.fill();

    // 高光
    ctx.beginPath();
    ctx.ellipse(-this.size.width * 0.1, -this.size.height * 0.15, this.size.width * 0.15, this.size.height * 0.1, -0.3, 0, Math.PI * 2);
    ctx.fillStyle = this.highlightColor;
    ctx.globalAlpha = 0.4;
    ctx.fill();

    ctx.restore();
  }
}
```

**验收标准**:
- [ ] 不规则石头形状
- [ ] 颜色有变化
- [ ] 有高光效果
- [ ] 静态无动画

---

### 任务 5.4: 实现水面光线效果

**文件**:
- 创建: `src/environment/LightEffect.ts`
- 创建: `src/environment/Background.ts`

**步骤**:

**步骤 1: 创建 src/environment/LightEffect.ts**

```typescript
export class LightEffect {
  private time = 0;

  update(deltaTime: number): void {
    this.time += deltaTime;
  }

  render(ctx: CanvasRenderingContext2D, width: number, height: number): void {
    ctx.save();

    // 水面焦散效果（caustics）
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
```

**步骤 2: 创建 src/environment/Background.ts**

```typescript
export class Background {
  render(ctx: CanvasRenderingContext2D, width: number, height: number, sandHeight: number): void {
    // 水面渐变
    const waterGradient = ctx.createLinearGradient(0, 0, 0, height - sandHeight);
    waterGradient.addColorStop(0, '#0d2847');
    waterGradient.addColorStop(0.3, '#1a3a5c');
    waterGradient.addColorStop(0.7, '#15304d');
    waterGradient.addColorStop(1, '#0f2238');
    ctx.fillStyle = waterGradient;
    ctx.fillRect(0, 0, width, height);

    // 沙地渐变
    const sandGradient = ctx.createLinearGradient(0, height - sandHeight, 0, height);
    sandGradient.addColorStop(0, '#c2a366');
    sandGradient.addColorStop(0.3, '#b89550');
    sandGradient.addColorStop(1, '#a68545');
    ctx.fillStyle = sandGradient;
    ctx.fillRect(0, height - sandHeight, width, sandHeight);

    // 沙地顶部过渡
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
```

**验收标准**:
- [ ] 水面有渐变效果
- [ ] 光斑缓慢移动
- [ ] 沙地有波浪过渡
- [ ] 整体视觉层次丰富

---

### 任务 5.5: 整合环境效果到 Tank 并更新 main.ts

**文件**:
- 修改: `src/tank/Tank.ts`
- 修改: `src/main.ts`

**步骤**:

**步骤 1: 在 Tank.ts 中集成 Background 和 LightEffect**

将 Background 和 LightEffect 作为 Tank 的内部组件，在渲染流程中调用。

**步骤 2: 在 main.ts 中添加环境元素**

添加水草、石头，并启用气泡自动生成。

```typescript
import { Plant } from './entities/Plant';
import { Stone } from './entities/Stone';
import { Bubble } from './entities/Bubble';

// 在 init 中添加：
// 石头
for (let i = 0; i < 5; i++) {
  tank.addEntity(new Stone({
    position: {
      x: randomRange(50, canvas.width - 50),
      y: canvas.height - randomRange(75, 95),
    },
  }));
}

// 水草
for (let i = 0; i < 6; i++) {
  tank.addEntity(new Plant({
    position: {
      x: randomRange(30, canvas.width - 30),
      y: canvas.height - 80,
    },
  }));
}

// 在 Tank 的 update 中自动生成气泡
// 每帧有 2% 概率生成一个气泡
```

**验收标准**:
- [ ] 鱼缸背景完整美观
- [ ] 水草摆动
- [ ] 气泡上升
- [ ] 石头装饰
- [ ] 光线效果
- [ ] 整体 60fps 流畅

---

## 阶段 6: 交互与优化

### 任务 6.1: 实现鼠标点击投喂

**文件**:
- 创建: `src/entities/Food.ts`
- 修改: `src/tank/Tank.ts`

**步骤**:

**步骤 1: 创建 src/entities/Food.ts**

```typescript
import { Entity, type EntityConfig } from './Entity';

export class Food extends Entity {
  private sinkSpeed: number;
  private life: number;

  constructor(config: EntityConfig) {
    super({
      ...config,
      size: { width: 4, height: 4 },
    });
    this.sinkSpeed = 30;
    this.life = 10; // 10秒后消失
  }

  update(deltaTime: number): void {
    this.position.y += this.sinkSpeed * deltaTime;
    this.life -= deltaTime;

    // 添加轻微水平飘动
    this.position.x += Math.sin(this.life * 3) * 0.3;

    if (this.life <= 0) {
      this.destroy();
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    ctx.beginPath();
    ctx.arc(this.position.x, this.position.y, 2, 0, Math.PI * 2);
    ctx.fillStyle = '#d4a040';
    ctx.fill();
  }
}
```

**步骤 2: 在 Tank 中添加点击投喂**

监听 Canvas 的 click 事件，在点击位置创建 Food 实体。

**验收标准**:
- [ ] 点击水面投放食物颗粒
- [ ] 食物缓慢下沉
- [ ] 食物 10 秒后消失
- [ ] 鱼可以被吸引到食物位置（扩展行为 AI）

---

### 任务 6.2: 实现水面涟漪效果

**文件**:
- 创建: `src/environment/WaterEffect.ts`

**步骤**:

**步骤 1: 创建 src/environment/WaterEffect.ts**

```typescript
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
```

**步骤 2: 点击时触发涟漪**

**验收标准**:
- [ ] 点击产生涟漪
- [ ] 涟漪扩散并渐隐
- [ ] 多个涟漪可叠加

---

### 任务 6.3: 渲染层级优化

**文件**:
- 修改: `src/tank/Tank.ts`

**步骤**:

**步骤 1: 实现分层渲染**

按以下顺序渲染：
1. 背景（水面 + 沙地）
2. 光线效果
3. 石头
4. 水草
5. 虾
6. 气泡
7. 鱼
8. 食物
9. 涟漪

给 Entity 添加 `zIndex` 属性，按层级排序渲染。

**验收标准**:
- [ ] 渲染层级正确
- [ ] 鱼始终在水草前面
- [ ] 虾在底部不遮挡鱼

---

### 任务 6.4: 性能优化

**文件**:
- 修改: 多个文件

**步骤**:

**步骤 1: 添加 FPS 监控**

```typescript
// 在 Tank 中添加 FPS 显示（开发模式）
private fps = 0;
private frameCount = 0;
private fpsTimer = 0;

// 在 render 最后
if (import.meta.env.DEV) {
  this.fpsTimer += deltaTime;
  this.frameCount++;
  if (this.fpsTimer >= 1) {
    this.fps = this.frameCount;
    this.frameCount = 0;
    this.fpsTimer = 0;
  }
  ctx.fillStyle = '#fff';
  ctx.font = '12px monospace';
  ctx.fillText(`FPS: ${this.fps} | Entities: ${this.entities.length}`, 10, 20);
}
```

**步骤 2: 离屏 Canvas 缓存背景**

将静态背景绘制到离屏 Canvas，每帧直接 drawImage 而不是重新绘制。

**步骤 3: 减少不必要的绘制**

对视口外的实体跳过渲染。

**验收标准**:
- [ ] 稳定 60fps
- [ ] 20+ 鱼 + 10+ 虾 + 环境元素无卡顿
- [ ] FPS 计数器显示正常
- [ ] 内存使用合理

---

## 检查清单

### 功能完整性
- [ ] 鱼缸背景完整（水面渐变 + 沙地）
- [ ] 至少 3 种鱼自然游动
- [ ] 至少 2 种虾底部活动
- [ ] 气泡效果
- [ ] 水草摆动
- [ ] 石头装饰
- [ ] 光线效果
- [ ] 鼠标交互（鱼闪避 + 投喂 + 涟漪）
- [ ] 稳定 60fps

### 代码质量
- [ ] TypeScript 严格模式
- [ ] 无 any 类型
- [ ] 职责单一，模块解耦
- [ ] 实体可扩展（添加新生物简单）

### 产品化评估
- [ ] 视觉效果达标
- [ ] 交互体验流畅
- [ ] 性能满足要求
- [ ] 代码可维护性良好

---

## 下一步

完成后提示用户：
```
实施计划已创建
文件: plans/implementations/IMPL-001-电子鱼缸Canvas实验-开发计划.md

计划摘要:
- 阶段数: 6
- 任务数: 28
- 预计工时: 3-4 天

下一步选项:
1. /wd - 开始功能开发
2. 审查实施计划，提出修改意见
```
