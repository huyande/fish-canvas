import { PixelShape } from '../PixelShape';
import type { PixelArtConfig } from '../PixelShape';

const palette = {
  G: '#40b868',
  D: '#288848',
  L: '#60d888',
  W: '#ffffff',
  K: '#1a1a1a',
};

const frames: PixelArtConfig['frames'] = [
  {
    rows: [
      '..DD....',
      '.DWWKD..',
      '.DDDDD..',
      '..DDD...',
      '..DG....',
      '..DG....',
      '..DGD...',
      '..DGD...',
      '..DG....',
      '..DG....',
      '...GD...',
      '...DG...',
    ],
  },
  {
    rows: [
      '..DD....',
      '.DWWKD..',
      '.DDDDD..',
      '..DDD...',
      '..DG....',
      '..DG....',
      '..DGD...',
      '..DGD...',
      '..DG....',
      '..DG....',
      '...GD...',
      '....D...',
    ],
  },
];

export function createPixelSeahorse(): PixelShape {
  return new PixelShape({ palette, frames, framesPerSecond: 3 });
}
