import type { ShapeStrategy, CreatureState } from '../interfaces';
import { loadImage } from '../../utils/imageLoader';

interface SpriteSheetConfig {
  src: string;
  /** 单帧宽度 */
  frameWidth: number;
  /** 单帧高度 */
  frameHeight: number;
  /** 总帧数 */
  frameCount: number;
  /** 每秒播放帧数 */
  framesPerSecond: number;
  /** 水平排列还是网格排列 */
  layout?: 'horizontal' | 'grid';
  /** 网格排列时每行的帧数 */
  columns?: number;
  /** 绘制时相对 size.width 的缩放倍数 */
  scale?: number;
  /** 绘制偏移量 */
  offsetY?: number;
}

/**
 * 精灵图动画体型。
 * 从 sprite sheet 中按帧裁切绘制，animationPhase 驱动帧切换。
 * 适用于有动画帧的图片素材（游动帧序列等）。
 */
export class SpriteSheetShape implements ShapeStrategy {
  private image: HTMLImageElement | null = null;
  private config: SpriteSheetConfig;

  constructor(config: SpriteSheetConfig) {
    this.config = config;
    loadImage(config.src).then((img) => {
      this.image = img;
    });
  }

  render(ctx: CanvasRenderingContext2D, state: CreatureState): void {
    if (!this.image) return;

    const {
      frameWidth, frameHeight, frameCount, framesPerSecond,
      layout = 'horizontal', columns = frameCount,
      scale = 1.0, offsetY = 0,
    } = this.config;

    // 计算当前帧
    const frame = Math.floor(state.animationPhase * framesPerSecond) % frameCount;

    // 计算帧在 sprite sheet 中的位置
    const col = layout === 'grid' ? frame % columns : frame;
    const row = layout === 'grid' ? Math.floor(frame / columns) : 0;
    const sx = col * frameWidth;
    const sy = row * frameHeight;

    // 绘制尺寸
    const drawSize = state.size.width * scale;
    const ratio = frameHeight / frameWidth;
    const drawHeight = drawSize * ratio;

    ctx.save();
    ctx.translate(state.position.x, state.position.y + offsetY);
    ctx.rotate(state.heading);
    if (!state.facingRight) ctx.scale(1, -1);

    ctx.drawImage(
      this.image,
      sx, sy, frameWidth, frameHeight,
      -drawSize / 2,
      -drawHeight / 2,
      drawSize,
      drawHeight,
    );

    ctx.restore();
  }
}
