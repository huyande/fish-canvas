import type { ShapeStrategy, CreatureState } from '../interfaces';

export interface PixelArtFrame {
  /** 每行是一个字符串，每个字符对应调色板中的一个颜色。'.' 或 ' ' 表示透明 */
  rows: string[];
}

export interface PixelArtConfig {
  /** 调色板：字符 → 颜色值 */
  palette: Record<string, string>;
  /** 动画帧序列。单帧则为静态 */
  frames: PixelArtFrame[];
  /** 每个像素块的缩放倍数，默认 1（由 size.width 控制） */
  scale?: number;
  /** 每秒播放帧数 */
  framesPerSecond?: number;
}

export class PixelShape implements ShapeStrategy {
  private config: PixelArtConfig;

  constructor(config: PixelArtConfig) {
    this.config = config;
  }

  render(ctx: CanvasRenderingContext2D, state: CreatureState): void {
    const { palette, frames, scale: cfgScale, framesPerSecond = 6 } = this.config;
    if (frames.length === 0) return;

    const frameIdx = Math.floor(state.animationPhase * framesPerSecond) % frames.length;
    const frame = frames[frameIdx]!;
    const pixelSize = cfgScale ?? (state.size.width / (frame.rows[0]?.length ?? 1));

    const cols = frame.rows[0]?.length ?? 0;
    const rows = frame.rows.length;
    const totalW = cols * pixelSize;
    const totalH = rows * pixelSize;

    ctx.save();
    ctx.translate(state.position.x, state.position.y);
    ctx.rotate(state.heading);
    if (!state.facingRight) ctx.scale(1, -1);

    ctx.translate(-totalW / 2, -totalH / 2);

    for (let r = 0; r < rows; r++) {
      const row = frame.rows[r]!;
      for (let c = 0; c < row.length; c++) {
        const ch = row[c] ?? '';
        if (ch === '.' || ch === ' ') continue;
        const color = palette[ch];
        if (!color) continue;
        ctx.fillStyle = color;
        ctx.fillRect(c * pixelSize, r * pixelSize, pixelSize, pixelSize);
      }
    }

    ctx.restore();
  }
}
