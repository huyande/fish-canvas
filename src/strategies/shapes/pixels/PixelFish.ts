import { PixelShape, type PixelArtConfig } from '../PixelShape';

const palette = {
  B: '#e08030',
  D: '#b06020',
  L: '#f0c060',
  W: '#ffffff',
  K: '#1a1a1a',
  F: '#d05020',
};

export const pixelFishConfigs: PixelArtConfig[] = [
  // Frame 1: tail up
  {
    palette,
    frames: [{
      rows: [
        '......B.',
        '...BBBBB',
        '..BBBBBB',
        '.BBWKBFB',
        '..BBBBBB',
        '...BBBBB',
        '......B.',
      ],
    }],
    framesPerSecond: 6,
  },
  // Frame 2: tail mid
  {
    palette,
    frames: [{
      rows: [
        '.......B',
        '...BBBBB',
        '..BBBBBB',
        '.BBWKBFB',
        '..BBBBBB',
        '...BBBBB',
        '.......B',
      ],
    }],
    framesPerSecond: 6,
  },
  // Frame 3: tail down
  {
    palette,
    frames: [{
      rows: [
        '......B.',
        '...BBBBB',
        '..BBBBBB',
        '.BBWKBFB',
        '..BBBBBB',
        '...BBBBB',
        '......B.',
      ],
    }],
    framesPerSecond: 6,
  },
  // Frame 4: tail mid (reverse)
  {
    palette,
    frames: [{
      rows: [
        '.....B..',
        '...BBBBB',
        '..BBBBBB',
        '.BBWKBFB',
        '..BBBBBB',
        '...BBBBB',
        '.....B..',
      ],
    }],
    framesPerSecond: 6,
  },
];

export function createPixelFish(): PixelShape {
  return new PixelShape({
    palette,
    frames: [
      { rows: pixelFishConfigs[0]!.frames[0]!.rows },
      { rows: pixelFishConfigs[1]!.frames[0]!.rows },
      { rows: pixelFishConfigs[2]!.frames[0]!.rows },
      { rows: pixelFishConfigs[3]!.frames[0]!.rows },
    ],
    framesPerSecond: 6,
  });
}
