import type { PlatformAdapter } from './PlatformAdapter';
import { webAdapter } from './web-adapter';

let currentAdapter: PlatformAdapter = webAdapter;

export function getAdapter(): PlatformAdapter {
  return currentAdapter;
}

export function setAdapter(adapter: PlatformAdapter): void {
  currentAdapter = adapter;
}

export type { PlatformAdapter, OffscreenCanvasResult } from './PlatformAdapter';
