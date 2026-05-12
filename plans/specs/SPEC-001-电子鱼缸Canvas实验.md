# SPEC-001: 电子鱼缸 Canvas 实验功能

## 1. 概述

### 1.1 项目背景
实验型功能，验证电子鱼缸能否产品化。使用 Canvas 2D 实现一个视觉效果丰富的虚拟鱼缸。

### 1.2 目标
- 验证 Canvas 2D 实现复杂动画的可行性
- 评估用户对虚拟鱼缸的接受度
- 积累动画渲染、行为模拟的技术经验
- 为产品化提供技术基础和效果参考

### 1.3 范围
- MVP 阶段，聚焦核心视觉效果和交互
- 不涉及后端、用户系统、商业化

## 2. 技术架构

### 2.1 技术栈
| 类别 | 选择 | 理由 |
|------|------|------|
| 语言 | TypeScript | 类型安全，提升代码质量 |
| 构建 | Vite | 极速 HMR，适合动画开发调试 |
| 渲染 | Canvas 2D API | 需求明确，性能足够 |
| 包管理 | pnpm | 高效磁盘利用 |

### 2.2 核心架构

```mermaid
graph TD
    A[App 入口] --> B[Tank 鱼缸容器]
    B --> C[Renderer 渲染器]
    B --> D[EntitySystem 实体管理]
    B --> E[Environment 环境]

    D --> F[Fish 鱼类]
    D --> G[Shrimp 虾类]
    D --> H[Bubble 气泡]
    D --> I[Plant 水草]
    D --> J[Stone 石头]

    E --> K[WaterEffect 水面效果]
    E --> L[LightEffect 光线效果]

    C --> M[Canvas2D 画布]

    style A fill:#4CAF50,color:#fff
    style B fill:#2196F3,color:#fff
    style C fill:#FF9800,color:#fff
    style D fill:#FF9800,color:#fff
    style E fill:#FF9800,color:#fff
```

### 2.3 设计模式

```mermaid
flowchart LR
    subgraph "游戏循环 Game Loop"
        A[update 更新状态] --> B[render 渲染画面]
        B --> C[requestAnimationFrame]
        C --> A
    end

    subgraph "实体生命周期"
        D[spawn 出生] --> E[alive 存活]
        E --> F[update 行为更新]
        F --> G[render 绘制]
        G --> E
        E --> H[despawn 消亡]
    end
```

## 3. 实体设计

### 3.1 基类 Entity

```typescript
interface Vector2D {
  x: number;
  y: number;
}

abstract class Entity {
  id: string;
  position: Vector2D;
  velocity: Vector2D;
  size: { width: number; height: number };
  opacity: number;

  abstract update(deltaTime: number, context: TankContext): void;
  abstract render(ctx: CanvasRenderingContext2D): void;
}
```

### 3.2 鱼类 Fish

| 属性 | 说明 |
|------|------|
| species | 鱼的种类（金鱼、热带鱼、小丑鱼等）|
| color | 身体颜色 |
| finType | 鱼鳍类型 |
| speed | 游动速度 |
| direction | 朝向（左/右）|
| tailAngle | 尾巴摆动角度 |
| state | 游动状态（巡航/加速/转弯/静止）|

**行为 AI**:
- 巡航：匀速随机游动
- 转向：接近边界时转向
- 群游：小型鱼种靠近同伴
- 互动：鼠标靠近时闪避

### 3.3 虾类 Shrimp

| 属性 | 说明 |
|------|------|
| species | 虾的种类（樱花虾、水晶虾等）|
| color | 身体颜色 |
| size | 体型大小 |
| state | 状态（爬行/弹跳/静止）|

**行为 AI**:
- 底部爬行为主
- 偶尔弹跳
- 触须摆动

### 3.4 环境元素

| 元素 | 说明 |
|------|------|
| Bubble | 气泡，从底部上升，大小随机，带有晃动 |
| Plant | 水草，随水流摆动，使用正弦波动画 |
| Stone | 石头/珊瑚，静态装饰 |
| Sand | 底部沙地，带纹理 |

### 3.5 水面效果

- 光线折射效果（caustics）
- 水面波纹
- 水下光斑

## 4. 项目结构

```
fish-canvas/
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── src/
│   ├── main.ts                    # 入口
│   ├── core/
│   │   ├── GameLoop.ts            # 游戏主循环
│   │   ├── Renderer.ts            # 渲染管理
│   │   └── EventEmitter.ts        # 事件系统
│   ├── entities/
│   │   ├── Entity.ts              # 实体基类
│   │   ├── Fish.ts                # 鱼类
│   │   ├── Shrimp.ts              # 虾类
│   │   ├── Bubble.ts              # 气泡
│   │   ├── Plant.ts               # 水草
│   │   └── Stone.ts               # 石头
│   ├── environment/
│   │   ├── WaterEffect.ts         # 水面效果
│   │   ├── LightEffect.ts         # 光线效果
│   │   └── Background.ts          # 背景
│   ├── behavior/
│   │   ├── FishBehavior.ts        # 鱼行为AI
│   │   ├── ShrimpBehavior.ts      # 虾行为AI
│   │   └── Movement.ts            # 运动工具
│   ├── rendering/
│   │   ├── FishRenderer.ts        # 鱼绘制
│   │   ├── ShrimpRenderer.ts      # 虾绘制
│   │   └── EnvironmentRenderer.ts # 环境绘制
│   ├── tank/
│   │   ├── Tank.ts                # 鱼缸主类
│   │   └── TankConfig.ts          # 鱼缸配置
│   └── utils/
│       ├── math.ts                # 数学工具
│       ├── random.ts              # 随机工具
│       └── color.ts               # 颜色工具
└── public/
    └── favicon.svg
```

## 5. 交互设计

### 5.1 鼠标交互
- 鱼靠近鼠标时闪避
- 点击水面产生涟漪
- 点击产生食物颗粒，鱼会游过来吃

### 5.2 键盘交互（可选）
- 空格键投喂食物
- R 重置鱼缸

## 6. 性能目标

| 指标 | 目标值 |
|------|--------|
| FPS | 稳定 60fps |
| 实体数量 | 支持 20+ 鱼 + 10+ 虾 |
| 内存 | < 100MB |
| 首屏时间 | < 1s |

## 7. 风险分析

| 风险 | 影响 | 应对 |
|------|------|------|
| Canvas 2D 绘制性能瓶颈 | 中 | 合理分层、离屏 Canvas 缓存静态元素 |
| 鱼的行为不够自然 | 高 | 参考真实鱼类游动模式，使用柏林噪声 |
| 绘制复杂度高 | 中 | 使用路径缓存、简化绘制 |
| 交互体验差 | 中 | MVP 先做核心效果，交互逐步迭代 |

## 8. MVP 验收标准

- [ ] 鱼缸背景完整（水、沙地、石头）
- [ ] 至少 2 种鱼可以自然游动
- [ ] 虾在底部活动
- [ ] 气泡效果
- [ ] 水草摆动
- [ ] 鼠标交互（鱼闪避）
- [ ] 稳定 60fps
