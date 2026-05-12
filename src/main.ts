import './styles.css';
import { Tank } from './tank/Tank';
import { DEFAULT_CONFIG } from './config/ConfigDefaults';
import { loadConfig, validateConfig } from './config/ConfigLoader';
import { decodeConfigFromHash, getAutoSaveConfig } from './config/ConfigStorage';
import { ConfigEditor } from './config/ConfigEditor';

const canvas = document.createElement('canvas');
document.body.appendChild(canvas);

let tank: Tank;

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  tank?.resize();
}

function resolveConfig() {
  // Priority: URL hash > localStorage autosave > default
  const hashConfig = decodeConfigFromHash();
  if (hashConfig) {
    const valid = validateConfig(hashConfig);
    if (valid) return valid;
  }

  const autoConfig = getAutoSaveConfig();
  if (autoConfig) {
    const valid = validateConfig(autoConfig);
    if (valid) return valid;
  }

  return DEFAULT_CONFIG;
}

async function init() {
  resize();
  const config = resolveConfig();
  tank = await loadConfig(config, canvas);
  tank.start();
  new ConfigEditor(tank);
}

window.addEventListener('resize', resize);
init();
