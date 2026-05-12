import type { ShapeStrategy, CreatureState } from '../interfaces';
import { loadImage } from '../../utils/imageLoader';

interface ImageShapeConfig {
  src: string;
  /** 图片原始宽度（用于计算缩放比） */
  naturalWidth: number;
  /** 图片原始高度（用于计算缩放比） */
  naturalHeight: number;
  /** 绘制时相对 size.width 的缩放倍数，默认 1.0 */
  scale?: number;
  /** 绘制偏移量（用于微调锚点位置） */
  offsetY?: number;
}

/**
 * 单张图片体型。
 * 加载一张图片，按照 creature 的 heading/facingRight 旋转翻转绘制。
 * 适用于静态图片素材或单帧精灵。
 */
export class ImageShape implements ShapeStrategy {
  private image: HTMLImageElement | null = null;
  private config: ImageShapeConfig;

  constructor(config: ImageShapeConfig) {
    this.config = config;
    loadImage(config.src).then((img) => {
      this.image = img;
    });
  }

  render(ctx: CanvasRenderingContext2D, state: CreatureState): void {
    if (!this.image) return;

    const { naturalWidth, naturalHeight, scale = 1.0, offsetY = 0 } = this.config;
    const drawSize = state.size.width * scale;
    const ratio = naturalHeight / naturalWidth;
    const drawHeight = drawSize * ratio;

    ctx.save();
    ctx.translate(state.position.x, state.position.y + offsetY);
    ctx.rotate(state.heading);
    if (!state.facingRight) ctx.scale(1, -1);

    ctx.drawImage(
      this.image,
      -drawSize / 2,
      -drawHeight / 2,
      drawSize,
      drawHeight,
    );

    ctx.restore();
  }
}
