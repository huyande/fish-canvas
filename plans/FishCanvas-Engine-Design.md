# FishCanvas Engine 设计方案

## 1. 引擎定位

FishCanvas 是一个**声明式 2D 场景引擎**，通过 JSON 描述一个生态场景，引擎负责解析配置、构建实体、驱动动画循环、渲染画面。

核心能力：

```
JSON 配置 → 引擎解析 → 实体构建 → 动画循环 → Canvas 渲染
```

引擎本身**不关心**具体的生物长什么样、怎么动——这些由可插拔的**策略（Strategy）**决定。引擎只负责**组装**和**驱动**。

---

## 2. 分层架构

```mermaid
graph TB
    subgraph "表现层 Presentation"
        EDITOR[ConfigEditor<br/>配置编辑面板]
        CANVAS[Canvas 渲染器]
    end

    subgraph "配置层 Configuration"
        JSON[JSON Config]
        LOADER[ConfigLoader]
        VALIDATOR[ConfigValidator]
        STORAGE[ConfigStorage<br/>localStorage + URL]
    end

    subgraph "场景层 Scene"
        TANK[Tank<br/>场景容器]
        LOOP[GameLoop<br/>动画循环]
        CTX[WorldContext<br/>世界上下文]
    end

    subgraph "实体层 Entity"
        CREATURE[Creature<br/>通用生物]
        DECOR[装饰实体<br/>Plant/Stone/Bubble]
        FOOD[交互实体<br/>Food/Ripple]
    end

    subgraph "策略层 Strategy"
        BEHAVIOR[BehaviorStrategy<br/>行为策略]
        SHAPE[ShapeStrategy<br/>体型策略]
    end

    subgraph "注册层 Registry"
        REGISTRY[SpeciesRegistry<br/>物种注册表]
    end

    JSON --> LOADER --> TANK
    EDITOR --> LOADER
    STORAGE --> JSON

    TANK --> LOOP --> CTX
    TANK --> CREATURE
    TANK --> DECOR

    CREATURE --> BEHAVIOR
    CREATURE --> SHAPE

    LOADER --> REGISTRY
    REGISTRY --> BEHAVIOR
    REGISTRY --> SHAPE

    TANK --> CANVAS

    style JSON fill:#ff9800,color:#fff
    style TANK fill:#2196f3,color:#fff
    style CREATURE fill:#4caf50,color:#fff
    style BEHAVIOR fill:#9c27b0,color:#fff
    style SHAPE fill:#9c27b0,color:#fff
    style REGISTRY fill:#607d8b,color:#fff
```

### 各层职责

| 层 | 职责 | 对外依赖 |
|----|------|---------|
| **注册层** | 声明"有哪些物种可用"，每种关联行为+体型 | 无 |
| **策略层** | 定义行为和体型的通用接口，提供具体实现 | 无 |
| **实体层** | 场景中的所有可见元素，持有一个或多个策略 | 策略层 |
| **场景层** | 管理实体集合、动画循环、世界上下文 | 实体层 |
| **配置层** | JSON 解析、校验、存储、加载为场景 | 场景层 + 注册层 |
| **表现层** | Canvas 渲染 + 可视化编辑器 | 场景层 + 配置层 |

依赖方向**严格单向**：表现层 → 配置层 → 场景层 → 实体层 → 策略层。注册层被配置层和实体层引用。

---

## 3. 核心抽象

### 3.1 实体（Entity）

实体是场景中所有可见元素的基类。每个实体需要回答两个问题：

```
update(deltaTime)  →  这一帧怎么变化？
render(ctx)        →  这一帧怎么绘制？
```

**实体分类**：

| 类型 | 特征 | 生命周期 |
|------|------|---------|
| **Creature** | 有行为策略 + 体型策略 | 持续存活，由配置决定数量 |
| **Decoration** | 静态或简单动画（水草/石头） | 持续存活 |
| **Effect** | 临时效果（气泡/食物/涟漪） | 有过期时间，自动销毁 |

**层级控制**：每个实体有 `zIndex`，决定渲染顺序（背景 < 石头 < 水草 < 虾 < 气泡 < 鱼 < 食物 < 涟漪）。

### 3.2 策略（Strategy）

策略是 GoF 策略模式的直接应用。将实体的**行为逻辑**和**绘制逻辑**从实体中解耦。

```
┌─────────────┐     uses      ┌──────────────────┐
│   Creature   │──────────────▶│ BehaviorStrategy  │  → 怎么动
│  (通用实体)   │               └──────────────────┘
│              │     uses      ┌──────────────────┐
│              │──────────────▶│  ShapeStrategy   │  → 怎么画
└─────────────┘               └──────────────────┘
```

**行为策略接口**：

```
BehaviorStrategy.update(state, deltaTime, context):
  - state: 可变状态（position, velocity, heading, facingRight, animationPhase）
  - deltaTime: 帧间隔
  - context: 世界信息（边界、鼠标位置、食物位置）
  → 直接修改 state
```

**体型策略接口**：

```
ShapeStrategy.render(ctx, state):
  - ctx: Canvas 2D 上下文
  - state: 只读状态（位置、朝向、动画阶段、大小）
  → 在 ctx 上绘制
```

**已实现的策略组合**：

```
行为策略:
  ├── WanderBehavior     随机漫游 + 边界回避 + 鼠标闪避 + 寻食
  └── BottomCrawlBehavior 贴底爬行 + 弹跳 + 静止（状态机）

体型策略:
  ├── StandardFishShape   Canvas 路径绘制，椭圆鱼体
  ├── AngelFishShape      Canvas 路径绘制，菱形神仙鱼
  ├── PufferFishShape     Canvas 路径绘制，圆形河豚
  ├── ShrimpShape         Canvas 路径绘制，弧形虾体
  ├── ImageShape          加载单张图片（SVG/PNG/WebP）
  └── SpriteSheetShape    加载精灵图，按帧动画
```

### 3.3 注册表（Registry）

注册表是所有物种定义的**中央目录**。每种生物是一个条目，关联：
- 基础属性（名称、大小范围、速度范围、层级）
- 行为工厂函数 → 创建行为策略实例
- 体型工厂函数 → 创建体型策略实例

```
SpeciesRegistry = {
  [物种key]: {
    config: { name, sizeRange, speedRange, zIndex },
    createBehavior(size, speed) → BehaviorStrategy,
    createShape() → ShapeStrategy
  }
}
```

**扩展方式**：加一个新物种 = 在注册表加一条条目。行为和体型可以自由组合复用。

---

## 4. 配置驱动

### 4.1 JSON Schema

JSON 配置是**声明式**的——只描述"要什么"，不描述"怎么做"。引擎负责将声明转化为运行时对象。

```
TankEcosystemConfig {
  version: 1
  name: string

  tank: {
    sandHeight    // 沙地高度
    waterColor    // 水面颜色
    sandColor     // 沙地颜色
  }

  environment: {
    plantCount    // 水草数量
    stoneCount    // 石头数量
    bubbleRate    // 气泡生成概率/帧
    lightEnabled  // 是否开启光线效果
  }

  creatures: [
    { species: string, count: number }
    ...
  ]
}
```

**设计约束**：
- 不序列化策略实例（闭包/类不可 JSON 化），只存物种 key
- 不存 width/height（由视口决定）
- `version` 字段预留，支持未来 schema 迁移

### 4.2 配置加载流程

```mermaid
flowchart TD
    A[输入源] --> B{URL hash?}
    B -->|是| C[解码 Base64]
    B -->|否| D{localStorage?}
    D -->|是| E[读取 autosave]
    D -->|否| F[使用默认配置]
    C --> G[validate]
    E --> G
    F --> G
    G -->|合法| H[收集图片资源]
    H --> I[preloadImages]
    I --> J[创建 Tank]
    J --> K[填充实体]
    K --> L[启动动画循环]
    G -->|非法| F

    style A fill:#ff9800,color:#fff
    style L fill:#4caf50,color:#fff
```

### 4.3 实时重建

编辑器修改配置后，触发**全量重建**而非增量更新：

```
rebuildTank(tank, newConfig):
  1. tank.stop()              // 停止动画循环
  2. tank.clearEntities()     // 清空所有实体
  3. tank.config ← newConfig  // 更新配置
  4. tank.bgDirty ← true      // 标记背景需重绘
  5. populateTank(tank)       // 按配置重新填充
  6. tank.start()             // 重启动画循环
```

选择全量重建的理由：
- 实体数量小（通常 < 100），重建耗时 < 1ms
- 比增量 diff 简单可靠
- 重建在两个动画帧之间完成，用户无感知

---

## 5. 动画循环

```mermaid
flowchart LR
    subgraph "每帧执行"
        A[计算 deltaTime] --> B[更新环境效果]
        B --> C[遍历实体 update]
        C --> D[过滤已销毁实体]
        D --> E[自动生成气泡]
        E --> F[收集食物位置]
        F --> G[绘制缓存背景]
        G --> H[绘制光线效果]
        H --> I[按 zIndex 排序]
        I --> J[逐个绘制实体]
        J --> K[绘制水面涟漪]
        K --> L[绘制 FPS 调试信息]
    end

    L -->|requestAnimationFrame| A
```

**性能关键点**：
- 背景使用离屏 Canvas 缓存，只在配置变更或 resize 时重绘
- 实体按 zIndex 排序后顺序渲染，避免深度计算
- deltaTime 上限 0.1s，防止切换标签页后跳帧

---

## 6. 世界上下文（WorldContext）

行为策略不直接访问 Tank，而是通过 WorldContext 获取环境信息：

```
WorldContext {
  bounds: { width, height }        // 场景边界
  mousePosition?: { x, y }         // 鼠标当前位置
  foodPositions: [{ x, y }, ...]   // 所有食物位置
}
```

这种设计让行为策略**只依赖接口，不依赖实现**，便于测试和复用。

---

## 7. 编辑器架构

编辑器是**纯 DOM 构建的配置面板**，不依赖任何 UI 框架。

```mermaid
flowchart TD
    subgraph "ConfigEditor"
        TOGGLE[齿轮按钮] --> PANEL[右侧滑入面板]
        PANEL --> S1[预设方案区]
        PANEL --> S2[已保存配置区]
        PANEL --> S3[鱼缸设置区]
        PANEL --> S4[环境设置区]
        PANEL --> S5[生物配置区]
        PANEL --> S6[操作按钮区]
    end

    S3 --> |滑块/拾色器变更| DEBOUNCE[debounce 400ms]
    S4 --> |滑块/开关变更| DEBOUNCE
    S5 --> |添加/删除/修改物种| DEBOUNCE
    DEBOUNCE --> COLLECT[collectConfigFromUI]
    COLLECT --> REBUILD[rebuildTank]
    REBUILD --> AUTOSAVE[autoSaveConfig → localStorage]

    S6 --> EXPORT[导出 JSON 文件]
    S6 --> IMPORT[导入 JSON 文件]
    S6 --> SHARE[复制分享 URL → Base64 编码]

    style DEBOUNCE fill:#ff9800,color:#fff
    style REBUILD fill:#4caf50,color:#fff
```

**编辑器 → 引擎的桥接**：编辑器只依赖 `ConfigLoader.rebuildTank()` 和 `ConfigStorage`，不直接操作实体或策略。

---

## 8. 扩展点

引擎在以下位置设计了显式的扩展点：

### 8.1 新增物种

```
在 SpeciesRegistry 中加一条，选择已有行为 + 已有体型的组合。
无需改动引擎其他代码。
```

### 8.2 新增行为模式

```
新建一个类实现 BehaviorStrategy 接口。
然后在 SpeciesRegistry 中引用。
典型场景：群游、领地防御、昼夜节律。
```

### 8.3 新增体型

```
新建一个类实现 ShapeStrategy 接口。
支持 Canvas 路径绘制、单张图片、精灵图动画三种模式。
典型场景：新鱼形状、水母、螃蟹、珊瑚。
```

### 8.4 新增环境效果

```
在 Tank 的 update/render 中挂载新的 Effect 类。
典型场景：水流粒子、鱼缸边框、温度显示。
```

### 8.5 新增交互方式

```
在 Tank.bindEvents() 中添加事件监听。
典型场景：触摸投喂、键盘快捷键、拖拽生物。
```

### 8.6 配置 schema 演进

```
通过 version 字段区分版本。
ConfigLoader 中添加 version → migrate 映射。
```

---

## 9. 数据流总结

```mermaid
flowchart LR
    JSON["JSON 配置"] --> LOADER["ConfigLoader"]
    LOADER --> REGISTRY["SpeciesRegistry 查询"]
    REGISTRY --> |创建策略| CREATURE["Creature 实例"]
    LOADER --> TANK["Tank 场景"]
    CREATURE --> TANK
    TANK --> |每帧| CANVAS["Canvas 渲染"]

    USER["用户交互"] --> |鼠标/点击| TANK
    USER --> |编辑器面板| LOADER

    STORAGE["localStorage / URL"] --> JSON
    JSON2["导出 JSON"] --> STORAGE
```

---

## 10. 引擎能力边界

| 能做 | 不做 |
|------|------|
| JSON 描述 → 场景渲染 | 物理引擎（碰撞检测） |
| 可插拔行为/体型策略 | 网络多人协作 |
| 实时配置编辑 + 预览 | 持久化后端服务 |
| Canvas 2D 渲染 + 图片素材 | WebGL / 3D 渲染 |
| 本地配置保存 + URL 分享 | 用户账户系统 |
| FPS 监控 + 离屏缓存 | 复杂性能分析工具 |

这些边界由"实验验证产品化可行性"的定位决定。如果验证通过需要产品化，优先需要补充的是：WebGL 渲染层（性能）、后端配置服务（持久化）、碰撞检测（交互深度）。
