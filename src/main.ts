import './styles.css';
import { Tank } from './tank/Tank';
import { DEFAULT_CONFIG } from './config/ConfigDefaults';
import { loadConfig, validateConfig, rebuildTank } from './config/ConfigLoader';
import { decodeConfigFromHash, getAutoSaveConfig } from './config/ConfigStorage';
import { ConfigEditor } from './config/ConfigEditor';
import { registerCustomSpecies } from './species/CustomSpeciesManager';

// DOM structure: div.tank-frame > div.tank-container > canvas
const frame = document.createElement('div');
frame.className = 'tank-frame';

const container = document.createElement('div');
container.className = 'tank-container';

const canvas = document.createElement('canvas');
container.appendChild(canvas);
frame.appendChild(container);
document.body.appendChild(frame);

let tank: Tank;

function resize(): void {
  canvas.width = container.clientWidth;
  canvas.height = container.clientHeight;
  tank?.resize();
}

function resolveConfig() {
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

  // Bind events (platform-specific, done at presentation layer)
  canvas.addEventListener('mousemove', (e) => tank.handlePointerMove(e.clientX, e.clientY));
  canvas.addEventListener('mouseleave', () => tank.handlePointerLeave());
  canvas.addEventListener('click', (e) => tank.handleClick(e.clientX, e.clientY));

  const editor = new ConfigEditor(tank);

  // Check for pending custom creature from sprite editor
  const pending = localStorage.getItem('pendingCustomCreature');
  if (pending) {
    localStorage.removeItem('pendingCustomCreature');
    try {
      const cfg = JSON.parse(pending);
      if (cfg.imageDataURL && cfg.frameWidth) {
        const key = registerCustomSpecies({
          id: String(Date.now()),
          name: cfg.name || '自定义生物',
          imageSrc: cfg.imageDataURL,
          frameWidth: cfg.frameWidth,
          frameHeight: cfg.frameHeight,
          frameCount: cfg.frameCount || 1,
          framesPerSecond: cfg.framesPerSecond || 8,
          behaviorType: cfg.behaviorType || 'wander',
          sizeRange: [20, 35],
          speedRange: [0.5, 1.2],
          zIndex: cfg.behaviorType === 'bottomCrawl' ? 5 : 10,
        });

        const newConfig = { ...config };
        newConfig.creatures = [...newConfig.creatures, { species: key, count: 1 }];
        rebuildTank(tank, newConfig);
        editor.refreshCreaturesList();
      }
    } catch { /* ignore invalid data */ }
  }
}

const observer = new ResizeObserver(() => resize());
observer.observe(container);

init();
