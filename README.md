# FishCanvas

声明式 2D 生态场景引擎。通过 JSON 配置描述一个水下生态场景，引擎负责解析配置、构建实体、驱动动画循环、Canvas 渲染。

## 快速开始

```bash
pnpm install
pnpm dev
```

浏览器打开后即可看到一个可交互的电子鱼缸。

## 交互

- **点击水面** — 投放食物，鱼会游过来吃
- **移动鼠标** — 鱼会避开鼠标
- **右上角齿轮** — 打开配置编辑面板

## 配置编辑

内嵌编辑面板支持：

- 切换预设方案（热带鱼缸 / 锦鲤池 / 迷你虾缸）
- 调整鱼缸参数（沙地高度、水色、沙色）
- 调整环境参数（水草/石头数量、气泡频率、光线效果）
- 添加/删除生物，调整数量
- 导出/导入 JSON 配置文件
- 生成分享链接（URL Base64 编码）
- 保存配置到浏览器 localStorage

## 架构

```
JSON 配置 → ConfigLoader → Tank → Entity[] → GameLoop → Canvas 渲染
```

引擎采用分层架构 + 策略模式：

| 层 | 职责 |
|----|------|
| 注册层 | 声明可用物种，关联行为策略 + 体型策略 |
| 策略层 | 定义行为和体型的通用接口 |
| 实体层 | 场景中的可见元素（Creature / Decoration / Effect） |
| 场景层 | 实体集合管理、动画循环、世界上下文 |
| 配置层 | JSON 解析、校验、存储 |
| 表现层 | Canvas 渲染 + 可视化编辑器 |

详细设计文档见 `plans/FishCanvas-Engine-Design.md`。

## 扩展

新增物种只需在 SpeciesRegistry 中注册一条条目，选择已有的行为策略和体型策略组合：

- 行为策略：漫游（WanderBehavior）、贴底爬行（BottomCrawlBehavior）
- 体型策略：椭圆鱼体、菱形神仙鱼、圆形河豚、弧形虾体、单张图片、精灵图动画

## 技术栈

- TypeScript + Vite
- Canvas 2D API
- 零 UI 框架依赖
