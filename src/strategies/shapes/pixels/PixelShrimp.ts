import { PixelShape } from '../PixelShape';
import type { PixelArtConfig } from '../PixelShape';

const palette = {
  R: '#e05060',
  P: '#ff7088',
  T: '#c03048',
  W: '#ffffff',
  K: '#1a1a1a',
};

const frames: PixelArtConfig['frames'] = [
  {
    rows: [
      '......TT',
      '.....RR.',
      '....RRRR',
      '...RRRRR',
      'RRRWRRR.',
      '.RRRRRR.',
      '..RRRR..',
      '..RRRR..',
      '..R..R..',
      '..R..R..',
      '..T..T..',
    ],
  },
  {
    rows: [
      '......TT',
      '.....RR.',
      '....RRRR',
      '...RRRRR',
      'RRRWRRR.',
      '.RRRRRR.',
      '..RRRR..',
      '..RRRR..',
      '..R..R..',
      '..R...R.',
      '..T...T.',
    ],
  },
];

export function createPixelShrimp(): PixelShape {
  return new PixelShape({ palette, frames, framesPerSecond: 4 });
}
