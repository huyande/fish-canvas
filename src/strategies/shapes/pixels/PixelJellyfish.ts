import { PixelShape } from '../PixelShape';
import type { PixelArtConfig } from '../PixelShape';

const palette = {
  C: '#80a0e0',
  L: '#b0d0ff',
  D: '#5070b0',
  W: '#e0f0ff',
  T: '#6080c0',
};

const frames: PixelArtConfig['frames'] = [
  {
    rows: [
      '..LLLL..',
      '.LLLLLL.',
      'CLDWDLCL',
      'CLLLLLCL',
      '.LLLLLL.',
      '..TTTT..',
      '..T..T..',
      '..T..T..',
      '...TT...',
      '...T.T..',
    ],
  },
  {
    rows: [
      '..LLLL..',
      '.LLLLLL.',
      'CLDWDLCL',
      'CLLLLLCL',
      '.LLLLLL.',
      '..TTTT..',
      '..T..T..',
      '...T..T.',
      '...TT...',
      '..T..T..',
    ],
  },
  {
    rows: [
      '..LLLL..',
      '.LLLLLL.',
      'CLDWDLCL',
      'CLLLLLCL',
      '.LLLLLL.',
      '..TTTT..',
      '..T..T..',
      '..T..T..',
      '..T..T..',
      '..T..T..',
    ],
  },
];

export function createPixelJellyfish(): PixelShape {
  return new PixelShape({ palette, frames, framesPerSecond: 3 });
}
