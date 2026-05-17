import type { PlatformAdapter, OffscreenCanvasResult } from './PlatformAdapter';

export const webAdapter: PlatformAdapter = {
  createOffscreenCanvas(width: number, height: number): OffscreenCanvasResult {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d')!;
    return { canvas, ctx };
  },

  loadImage(src: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error(`Failed to load image: ${src}`));
      img.src = src;
    });
  },

  requestAnimationFrame(callback: (time: number) => void): number {
    return window.requestAnimationFrame(callback);
  },

  cancelAnimationFrame(id: number): void {
    window.cancelAnimationFrame(id);
  },

  getStorage(key: string): string | null {
    return localStorage.getItem(key);
  },

  setStorage(key: string, value: string): void {
    localStorage.setItem(key, value);
  },
};
