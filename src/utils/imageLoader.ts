import { getAdapter } from '../platform';

const cache = new Map<string, any>();

function loadImage(src: string): Promise<any> {
  const cached = cache.get(src);
  if (cached) return Promise.resolve(cached);

  const adapter = getAdapter();
  return adapter.loadImage(src).then((img: any) => {
    cache.set(src, img);
    return img;
  });
}

function preloadImages(srcs: string[]): Promise<void> {
  return Promise.all(srcs.map(loadImage)).then(() => {});
}

export { loadImage, preloadImages };
