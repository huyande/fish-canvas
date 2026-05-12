import type { TankEcosystemConfig, SavedConfig } from './ConfigTypes';

const SAVED_KEY = 'fish-canvas-configs';
const AUTOSAVE_KEY = 'fish-canvas-autosave';

export function loadSavedConfigs(): SavedConfig[] {
  try {
    const raw = localStorage.getItem(SAVED_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveConfig(name: string, config: TankEcosystemConfig): SavedConfig {
  const configs = loadSavedConfigs();
  const entry: SavedConfig = { id: Date.now().toString(36), name, config, savedAt: Date.now() };
  configs.push(entry);
  localStorage.setItem(SAVED_KEY, JSON.stringify(configs));
  return entry;
}

export function deleteConfig(id: string): void {
  const configs = loadSavedConfigs().filter((c) => c.id !== id);
  localStorage.setItem(SAVED_KEY, JSON.stringify(configs));
}

export function autoSaveConfig(config: TankEcosystemConfig): void {
  try {
    localStorage.setItem(AUTOSAVE_KEY, JSON.stringify(config));
  } catch {
    // localStorage full or unavailable
  }
}

export function getAutoSaveConfig(): TankEcosystemConfig | null {
  try {
    const raw = localStorage.getItem(AUTOSAVE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function toUrlSafeBase64(json: string): string {
  return btoa(unescape(encodeURIComponent(json)))
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromUrlSafeBase64(b64: string): string {
  const padded = b64.replace(/-/g, '+').replace(/_/g, '/');
  return decodeURIComponent(escape(atob(padded)));
}

export function encodeConfigToHash(config: TankEcosystemConfig): string {
  return '#' + toUrlSafeBase64(JSON.stringify(config));
}

export function decodeConfigFromHash(): TankEcosystemConfig | null {
  const hash = window.location.hash.slice(1);
  if (!hash) return null;
  try {
    return JSON.parse(fromUrlSafeBase64(hash));
  } catch {
    return null;
  }
}
