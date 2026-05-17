/**
 * 平台适配层接口。
 * 引擎通过此接口调用平台 API，不直接依赖浏览器或小程序 API。
 */

export interface OffscreenCanvasResult {
  canvas: any;
  ctx: CanvasRenderingContext2D;
}

export interface PlatformAdapter {
  /** 创建离屏 Canvas */
  createOffscreenCanvas(width: number, height: number): OffscreenCanvasResult;

  /** 加载图片，返回 Promise */
  loadImage(src: string): Promise<any>;

  /** 请求下一帧动画 */
  requestAnimationFrame(callback: (time: number) => void): number;

  /** 取消动画帧 */
  cancelAnimationFrame(id: number): void;

  /** 读取本地存储 */
  getStorage(key: string): string | null;

  /** 写入本地存储 */
  setStorage(key: string, value: string): void;
}
