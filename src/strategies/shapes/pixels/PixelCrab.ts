import { PixelShape } from '../PixelShape';
import type { PixelArtConfig } from '../PixelShape';

const palette = {
  R: '#d04030',
  D: '#a02020',
  L: '#f06050',
  W: '#ffffff',
  K: '#1a1a1a',
  C: '#e05040',
};

const frames: PixelArtConfig['frames'] = [
  {
    rows: [
      'R......R',
      'RR....RR',
      '.RRRRRR.',
      '.RLWRWRL',
      '.RRRRRR.',
      '.RDDRDR.',
      '.RRRRRR.',
      'R......R',
      'R......R',
    ],
  },
  {
    rows: [
      'R......R',
      'RR....RR',
      '.RRRRRR.',
      '.RLWRWRL',
      '.RRRRRR.',
      '.RDRDDR.',
      '.RRRRRR.',
      '.R....R.',
      '.R....R.',
    ],
  },
];

export function createPixelCrab(): PixelShape {
  return new PixelShape({ palette, frames, framesPerSecond: 4 });
}
