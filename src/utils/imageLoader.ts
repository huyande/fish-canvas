const cache = new Map<string, HTMLImageElement>();

/**
 * 加载图片并缓存。同一 src 只加载一次。
 * 返回 Promise，图片加载完成前不会渲染。
 */
export function loadImage(src: string): Promise<HTMLImageElement> {
  const cached = cache.get(src);
  if (cached) return Promise.resolve(cached);

  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      cache.set(src, img);
      resolve(img);
    };
    img.onerror = () => reject(new Error(`Failed to load image: ${src}`));
    img.src = src;
  });
}

/** 预加载一组图片 */
export function preloadImages(srcs: string[]): Promise<void> {
  return Promise.all(srcs.map(loadImage)).then(() => {});
}
