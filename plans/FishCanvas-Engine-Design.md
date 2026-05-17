# FishCanvas Engine 设计方案

## 1. 引擎定位

FishCanvas 是一个**声明式 2D 生态场景引擎**，通过 JSON 描述一个生态场景，引擎负责解析配置、构建实体、驱动动画循环、渲染画面。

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
        SPRITE_EDITOR[SpriteEditorPage<br/>精灵图编辑器]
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
        DECOR[装饰实体<br/>Plant/Stone]
        EFFECT[效果实体<br/>Bubble/Food/Ripple]
    end

    subgraph "策略层 Strategy"
        BEHAVIOR[BehaviorStrategy<br/>行为策略]
        SHAPE[ShapeStrategy<br/>体型策略]
        PIXEL[PixelShape<br/>像素画策略]
    end

    subgraph "注册层 Registry"
        REGISTRY[SpeciesRegistry<br/>物种注册表]
        CUSTOM[CustomSpeciesManager<br/>动态注册]
    end

    JSON --> LOADER --> TANK
    EDITOR --> LOADER
    SPRITE_EDITOR --> STORAGE
    STORAGE --> JSON

    TANK --> LOOP --> CTX
    TANK --> CREATURE
    TANK --> DECOR
    TANK --> EFFECT

    CREATURE --> BEHAVIOR
    CREATURE --> SHAPE
    CREATURE --> PIXEL

    LOADER --> REGISTRY
    REGISTRY --> BEHAVIOR
    REGISTRY --> SHAPE
    REGISTRY --> PIXEL
    CUSTOM --> REGISTRY

    TANK --> CANVAS

    style JSON fill:#ff9800,color:#fff
    style TANK fill:#2196f3,color:#fff
    style CREATURE fill:#4caf50,color:#fff
    style BEHAVIOR fill:#9c27b0,color:#fff
    style SHAPE fill:#9c27b0,color:#fff
    style PIXEL fill:#e91e63,color:#fff
    style REGISTRY fill:#607d8b,color:#fff
    style CUSTOM fill:#795548,color:#fff
    style SPRITE_EDITOR fill:#009688,color:#fff
```

### 各层职责

| 层 | 职责 | 对外依赖 |
|----|------|---------|
| **注册层** | 声明"有哪些物种可用"，每种关联行为+体型；支持运行时动态注册 | 无 |
| **策略层** | 定义行为和体型的通用接口，提供 Canvas 路径 / 图片 / 像素画三种绘制实现 | 无 |
| **实体层** | 场景中的所有可见元素，持有一个或多个策略 | 策略层 |
| **场景层** | 管理实体集合、动画循环、世界上下文、像素风模式 | 实体层 |
| **配置层** | JSON 解析、校验、存储、加载为场景 | 场景层 + 注册层 |
| **表现层** | Canvas 渲染 + 配置编辑面板 + 独立精灵图编辑器 | 场景层 + 配置层 |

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
| **Decoration** | 静态或简单动画（水草/石头），支持图片替换 | 持续存活 |
| **Effect** | 临时效果（气泡/食物/涟漪） | 有过期时间，自动销毁 |

**装饰实体的图片模式**：

```
Stone/Plant 构造时可选传入 imageSrc:
  - 有图片 → loadImage → drawImage 渲染（Plant 额外加摇摆动画）
  - 无图片 → 走原有 Canvas 路径绘制
```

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

**三种绘制实现**：

```
ShapeStrategy 接口
  ├── Canvas 路径绘制
  │     ├── StandardFishShape   椭圆鱼体 + 叉形尾鳍 + 摆尾
  │     ├── AngelFishShape      菱形神仙鱼 + 长鳍 + 条纹
  │     ├── PufferFishShape     圆形河豚 + 斑点 + 呼吸
  │     └── ShrimpShape         弧形虾体 + 分节 + 触须
  │
  ├── 图片素材
  │     ├── ImageShape          单张图片（SVG/PNG），旋转+翻转
  │     └── SpriteSheetShape    精灵图多帧动画，水平/网格布局
  │
  └── 像素画
        └── PixelShape          字符数组定义图案 + 调色板 + 多帧动画
```

**已实现的行为策略**：

```
BehaviorStrategy 接口
  ├── WanderBehavior       随机漫游 + 边界回避 + 鼠标闪避 + 寻食
  └── BottomCrawlBehavior  贴底爬行（状态机：爬 → 跳 → 静止）
```

### 3.3 注册表（Registry）

注册表是所有物种定义的**中央目录**。支持静态注册（代码内置）和动态注册（运行时上传）。

```
SpeciesRegistry = {
  [物种key]: {
    config: { name, sizeRange, speedRange, zIndex },
    createBehavior(size, speed) → BehaviorStrategy,
    createShape() → ShapeStrategy
  }
}

CustomSpeciesManager:
  registerCustomSpecies(config) → key    // 运行时动态注册
  removeCustomSpecies(id)               // 删除自定义物种
  getCustomSpeciesList()                 // 获取自定义物种列表
```

**已注册物种清单**：

| 类别 | 物种 | 行为 | 体型 |
|------|------|------|------|
| Canvas 路径鱼 | goldfish 金鱼 | Wander | StandardFish |
| | tropical 热带鱼 | Wander | StandardFish |
| | clownfish 小丑鱼 | Wander | StandardFish |
| | angelfish 神仙鱼 | Wander | AngelFish |
| | koiAngel 锦鲤神仙 | Wander | AngelFish |
| | pufferfish 河豚 | Wander | PufferFish |
| | spottedPuffer 斑点河豚 | Wander | PufferFish |
| Canvas 路径虾 | sakuraShrimp 樱花虾 | BottomCrawl | Shrimp |
| | crystalShrimp 水晶虾 | BottomCrawl | Shrimp |
| | ghostShrimp 幽灵虾 | BottomCrawl | Shrimp |
| 图片素材 | koi 锦鲤 | Wander | Image |
| | turtle 海龟 | Wander | Image |
| 像素画 | pixelFish 像素鱼 | Wander | Pixel (4帧) |
| | pixelShrimp 像素虾 | BottomCrawl | Pixel (2帧) |
| | pixelJellyfish 像素水母 | Wander | Pixel (3帧) |
| | pixelCrab 像素螃蟹 | BottomCrawl | Pixel (2帧) |
| | pixelSeahorse 像素海马 | Wander | Pixel (2帧) |
| 用户自定义 | custom_* | Wander/BottomCrawl | SpriteSheet |

**扩展方式**：加一个新物种 = 在注册表加一条条目。行为和体型可以自由组合复用。

### 3.4 像素画系统

像素画通过 `PixelShape` 实现，用字符二维数组定义图案：

```
调色板: { B: '#e08030', D: '#b06020', K: '#1a1a1a' }

帧数据:
  '......B.'
  '...BBBBB'
  '..BBBBBB'
  '.BBWKBFB'    ← W=白, K=黑(眼睛)
  '..BBBBBB'
  '...BBBBB'
  '......B.'
```

渲染时逐字符 `fillRect`，动画通过多帧切换实现。

**新增像素物种的步骤**：
1. 在 `src/strategies/shapes/pixels/` 新建文件，定义调色板和帧数组
2. 导出工厂函数 `createPixelXxx(): PixelShape`
3. 在 SpeciesRegistry 加一条条目，选择行为策略

---

## 4. 配置驱动

### 4.1 JSON Schema

```
TankEcosystemConfig {
  version: 1
  name: string
  pixelMode?: boolean                    // 像素风格渲染

  tank: {
    sandHeight                           // 沙地高度
    waterColor                           // 水面颜色
    sandColor                            // 沙地颜色
  }

  environment: {
    plantCount                           // 水草数量
    stoneCount                           // 石头数量
    bubbleRate                           // 气泡生成概率/帧
    lightEnabled                         // 光线效果
    stoneImage?: { src, width, height }  // 石头图片素材
    plantImage?: { src, width, height }  // 水草图片素材
  }

  creatures: [
    { species: string, count: number }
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
  1. tank.stop()
  2. tank.clearEntities()
  3. tank.config ← newConfig
  4. tank.pixelMode ← newConfig.pixelMode
  5. tank.bgDirty ← true
  6. populateTank(tank)
  7. tank.start()
```

---

## 5. 动画循环

```mermaid
flowchart LR
    subgraph "每帧执行"
        A[设置像素模式] --> B[计算 deltaTime]
        B --> C[更新环境效果]
        C --> D[遍历实体 update]
        D --> E[过滤已销毁实体]
        E --> F[自动生成气泡]
        F --> G[收集食物位置]
        G --> H[绘制缓存背景]
        H --> I[绘制光线效果]
        I --> J[按 zIndex 排序]
        J --> K[逐个绘制实体]
        K --> L[绘制水面涟漪]
        L --> M[绘制 FPS 调试信息]
    end

    M -->|requestAnimationFrame| A
```

**像素风渲染**：
- `ctx.imageSmoothingEnabled = !pixelMode`
- `canvas.style.imageRendering = pixelMode ? 'pixelated' : 'auto'`
- 背景缓存 Canvas 同步设置

**性能关键点**：
- 背景使用离屏 Canvas 缓存，只在配置变更或 resize 时重绘
- 实体按 zIndex 排序后顺序渲染，避免深度计算
- deltaTime 上限 0.1s，防止切换标签页后跳帧

---

## 6. 世界上下文（WorldContext）

行为策略不直接访问 Tank，而是通过 WorldContext 获取环境信息：

```
WorldContext {
  bounds: { width, height }
  mousePosition?: { x, y }
  foodPositions: [{ x, y }, ...]
}
```

---

## 7. 编辑器架构

### 7.1 内嵌配置面板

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
        PANEL --> S6[自定义精灵图区]
        PANEL --> S7[操作按钮区]
    end

    S4 --> |石头/水草图片上传| DEBOUNCE
    S5 --> |添加/删除/修改物种| DEBOUNCE
    S6 --> |打开精灵图编辑器| LINK[/sprite-editor.html]
    DEBOUNCE[debounce 400ms] --> REBUILD[rebuildTank]
    REBUILD --> AUTOSAVE[autoSaveConfig]

    S7 --> EXPORT[导出 JSON]
    S7 --> IMPORT[导入 JSON]
    S7 --> SHARE[复制分享 URL]

    style DEBOUNCE fill:#ff9800,color:#fff
    style REBUILD fill:#4caf50,color:#fff
    style LINK fill:#009688,color:#fff
```

**环境设置新增**：
- 石头素材文件上传 → 替换石头渲染为图片
- 水草素材文件上传 → 替换水草渲染为图片 + 摇摆
- 像素风格开关 → 全局 pixelMode

### 7.2 独立精灵图编辑器

独立的单页应用，专用于精灵图上传和预览：

```
┌──────────────────────────────────────┐
│  ← 返回鱼缸        精灵图编辑器      │
├──────────────────────────────────────┤
│  ┌──────────────────────────────┐    │
│  │  动画预览 Canvas (800x300)   │    │
│  │  水底背景 + 精灵来回游动     │    │
│  └──────────────────────────────┘    │
│  ┌──────────────────────────────┐    │
│  │  精灵图 + 红色网格叠加       │    │
│  │  帧编号标注                   │    │
│  └──────────────────────────────┘    │
│  [上传] 帧宽 帧高 帧数 FPS 名称 行为 │
│  [添加到鱼缸]                         │
└──────────────────────────────────────┘
```

**跨页数据流**：
```
精灵图编辑器                          主页面
  │                                    │
  │  图片 → dataURL                    │
  │  localStorage.pendingCustomCreature│
  │  ──────── 跳转 / ────────▶        │
  │                           读取 pending
  │                           registerCustomSpecies
  │                           rebuildTank
  │                           清除 pending
```

---

## 8. 页面结构

引擎采用 Vite 多页应用架构：

| 页面 | 入口 | 职责 |
|------|------|------|
| 鱼缸主页 | `index.html` → `src/main.ts` | 场景渲染 + 配置编辑面板 |
| 精灵图编辑器 | `sprite-editor.html` → `src/sprite-editor/SpriteEditorPage.ts` | 精灵图上传、网格可视化、动画预览 |

**鱼缸主页布局**：
```
body (渐变深色背景, 居中)
  └── div.tank-frame (玻璃拟态边框)
        └── div.tank-container (900x600)
              └── canvas
```

边框效果通过 CSS 实现：
- `backdrop-filter: blur(8px)` 半透明毛玻璃
- 多层 `box-shadow` 模拟玻璃深度和投影
- 顶部高光条模拟光照反射

---

## 9. 扩展点

引擎在以下位置设计了显式的扩展点：

### 9.1 新增物种
```
在 SpeciesRegistry 中加一条，选择已有行为 + 已有体型的组合。
或新建 Pixel 文件定义像素画图案。
无需改动引擎其他代码。
```

### 9.2 新增行为模式
```
新建一个类实现 BehaviorStrategy 接口。
然后在 SpeciesRegistry 中引用。
典型场景：群游、领地防御、昼夜节律。
```

### 9.3 新增体型
```
新建一个类实现 ShapeStrategy 接口。
支持 Canvas 路径、图片素材、精灵图动画、像素画四种模式。
典型场景：新鱼形状、水母、螃蟹、珊瑚。
```

### 9.4 用户自定义生物
```
通过精灵图编辑器页面或编辑面板上传精灵图。
registerCustomSpecies 动态注册到 SpeciesRegistry。
支持 Blob URL 和 dataURL 两种图片来源。
```

### 9.5 新增环境效果
```
在 Tank 的 update/render 中挂载新的 Effect 类。
典型场景：水流粒子、鱼缸边框、温度显示。
```

### 9.6 新增交互方式
```
在 Tank.bindEvents() 中添加事件监听。
典型场景：触摸投喂、键盘快捷键、拖拽生物。
```

### 9.7 配置 schema 演进
```
通过 version 字段区分版本。
ConfigLoader 中添加 version → migrate 映射。
```

---

## 10. 数据流总结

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
    USER --> |精灵图编辑器| CUSTOM["CustomSpeciesManager"]
    CUSTOM --> REGISTRY

    STORAGE["localStorage / URL"] --> JSON
    PENDING["pendingCustomCreature"] --> |跨页传递| CUSTOM
```

---

## 11. 引擎能力边界

| 能做 | 不做 |
|------|------|
| JSON 描述 → 场景渲染 | 物理引擎（碰撞检测） |
| 可插拔行为/体型策略 | 网络多人协作 |
| 实时配置编辑 + 预览 | 持久化后端服务 |
| Canvas 2D 渲染 + 图片素材 + 像素画 | WebGL / 3D 渲染 |
| 本地配置保存 + URL 分享 | 用户账户系统 |
| FPS 监控 + 离屏缓存 | 复杂性能分析工具 |
| 独立精灵图编辑器 | 在线图片托管 |
| 像素风格渲染模式 | 动态 shader 效果 |
| 装饰图片替换 | 实时图片编辑 |
| 跨页自定义生物传递 | 服务端配置同步 |

这些边界由"实验验证产品化可行性"的定位决定。如果验证通过需要产品化，优先需要补充的是：WebGL 渲染层（性能）、后端配置服务（持久化）、碰撞检测（交互深度）。
