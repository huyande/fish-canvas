import './ConfigEditor.css';
import type { TankEcosystemConfig } from './ConfigTypes';
import { DEFAULT_CONFIG, PRESET_CONFIGS } from './ConfigDefaults';
import { rebuildTank } from './ConfigLoader';
import {
  loadSavedConfigs, saveConfig, deleteConfig,
  autoSaveConfig, encodeConfigToHash,
} from './ConfigStorage';
import { SPECIES_REGISTRY } from '../species/SpeciesRegistry';
import { registerCustomSpecies, getCustomSpeciesList, removeCustomSpecies } from '../species/CustomSpeciesManager';
import type { Tank } from '../tank/Tank';

export class ConfigEditor {
  private tank: Tank;
  private panel: HTMLDivElement;
  private toggleBtn: HTMLButtonElement;
  private isOpen = false;
  private debounceTimer: ReturnType<typeof setTimeout> | null = null;
  private stoneImageSrc = '';
  private stoneImageSize = { width: 0, height: 0 };
  private plantImageSrc = '';
  private plantImageSize = { width: 0, height: 0 };

  constructor(tank: Tank) {
    this.tank = tank;
    this.toggleBtn = this.createToggle();
    this.panel = this.createPanel();
    document.body.appendChild(this.toggleBtn);
    document.body.appendChild(this.panel);
  }

  private createToggle(): HTMLButtonElement {
    const btn = document.createElement('button');
    btn.className = 'fc-editor-toggle';
    btn.textContent = '⚙';
    btn.title = '配置编辑器';
    btn.addEventListener('click', () => this.toggle());
    return btn;
  }

  private toggle(): void {
    this.isOpen = !this.isOpen;
    this.panel.classList.toggle('open', this.isOpen);
    this.toggleBtn.classList.toggle('open', this.isOpen);
  }

  private createPanel(): HTMLDivElement {
    const panel = document.createElement('div');
    panel.className = 'fc-panel';
    panel.innerHTML = '';

    // Header
    const header = this.el('div', 'fc-panel-header');
    header.appendChild(this.el('h3', '', '生态配置编辑器'));
    const closeBtn = document.createElement('button');
    closeBtn.className = 'fc-panel-close';
    closeBtn.textContent = '✕';
    closeBtn.addEventListener('click', () => this.toggle());
    header.appendChild(closeBtn);
    panel.appendChild(header);

    // Body
    const body = this.el('div', 'fc-panel-body');
    body.appendChild(this.buildPresetSection());
    body.appendChild(this.buildSavedSection());
    body.appendChild(this.buildTankSection());
    body.appendChild(this.buildEnvironmentSection());
    body.appendChild(this.buildCreaturesSection());
    body.appendChild(this.buildCustomCreatureSection());
    body.appendChild(this.buildActionsSection());
    panel.appendChild(body);

    return panel;
  }

  private el(tag: string, cls = '', text = ''): HTMLElement {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  }

  // ─── Preset Section ───

  private buildPresetSection(): HTMLElement {
    const sec = this.section('预设方案');
    const row = this.el('div', 'fc-row');
    const select = document.createElement('select');
    select.className = 'fc-select';
    select.innerHTML = '<option value="">-- 选择预设 --</option>';
    PRESET_CONFIGS.forEach((p, i) => {
      select.innerHTML += `<option value="${i}">${p.name}</option>`;
    });
    select.addEventListener('change', () => {
      const idx = parseInt(select.value);
      if (isNaN(idx)) return;
      this.applyConfigToUI(PRESET_CONFIGS[idx]!);
      this.scheduleRebuild();
    });
    row.appendChild(select);
    sec.appendChild(row);
    return sec;
  }

  // ─── Saved Configs Section ───

  private savedSelect: HTMLSelectElement | null = null;

  private buildSavedSection(): HTMLElement {
    const sec = this.section('已保存配置');
    const row = this.el('div', 'fc-saved-row');
    const select = document.createElement('select');
    select.className = 'fc-select';
    this.savedSelect = select;
    this.refreshSavedList();

    const loadBtn = this.btn('加载', () => this.loadSaved());
    const saveBtn = this.btn('保存', () => this.saveCurrent());
    const delBtn = this.btn('删除', () => this.deleteSaved());

    row.appendChild(select);
    row.appendChild(loadBtn);
    row.appendChild(saveBtn);
    row.appendChild(delBtn);
    sec.appendChild(row);
    return sec;
  }

  private refreshSavedList(): void {
    if (!this.savedSelect) return;
    const configs = loadSavedConfigs();
    this.savedSelect.innerHTML = '<option value="">-- 选择 --</option>';
    configs.forEach((c) => {
      this.savedSelect!.innerHTML += `<option value="${c.id}">${c.name}</option>`;
    });
  }

  private loadSaved(): void {
    if (!this.savedSelect) return;
    const id = this.savedSelect.value;
    if (!id) return;
    const configs = loadSavedConfigs();
    const found = configs.find((c) => c.id === id);
    if (found) {
      this.applyConfigToUI(found.config);
      this.scheduleRebuild();
    }
  }

  private saveCurrent(): void {
    const name = prompt('配置名称:');
    if (!name) return;
    const config = this.collectConfigFromUI();
    config.name = name;
    saveConfig(name, config);
    this.refreshSavedList();
  }

  private deleteSaved(): void {
    if (!this.savedSelect) return;
    const id = this.savedSelect.value;
    if (!id) return;
    deleteConfig(id);
    this.refreshSavedList();
  }

  // ─── Tank Section ───

  private buildTankSection(): HTMLElement {
    const sec = this.section('鱼缸设置');
    sec.appendChild(this.sliderRow('沙地高度', 'sandHeight', 30, 200, 5, DEFAULT_CONFIG.tank.sandHeight));
    sec.appendChild(this.colorRow('水色', 'waterColor', DEFAULT_CONFIG.tank.waterColor));
    sec.appendChild(this.colorRow('沙色', 'sandColor', DEFAULT_CONFIG.tank.sandColor));
    return sec;
  }

  // ─── Environment Section ───

  private buildEnvironmentSection(): HTMLElement {
    const sec = this.section('环境设置');
    sec.appendChild(this.sliderRow('水草', 'plantCount', 0, 30, 1, DEFAULT_CONFIG.environment.plantCount));
    sec.appendChild(this.sliderRow('石头', 'stoneCount', 0, 20, 1, DEFAULT_CONFIG.environment.stoneCount));
    sec.appendChild(this.sliderRow('气泡频率', 'bubbleRate', 0, 10, 1, Math.round(DEFAULT_CONFIG.environment.bubbleRate * 100)));

    // Stone image upload
    const stoneUploadRow = this.el('div', 'fc-row');
    const stoneLabel = this.el('label', '', '石头素材');
    const stoneInput = document.createElement('input');
    stoneInput.type = 'file';
    stoneInput.accept = '.png,.webp';
    stoneInput.className = 'fc-file-input';
    stoneInput.dataset.field = 'stoneImageInput';
    stoneInput.addEventListener('change', () => {
      const file = stoneInput.files?.[0];
      if (!file) return;
      this.stoneImageSrc = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        this.stoneImageSize = { width: img.naturalWidth, height: img.naturalHeight };
        this.scheduleRebuild();
      };
      img.src = this.stoneImageSrc;
    });
    stoneUploadRow.appendChild(stoneLabel);
    stoneUploadRow.appendChild(stoneInput);
    sec.appendChild(stoneUploadRow);

    // Plant image upload
    const plantUploadRow = this.el('div', 'fc-row');
    const plantLabel = this.el('label', '', '水草素材');
    const plantInput = document.createElement('input');
    plantInput.type = 'file';
    plantInput.accept = '.png,.webp';
    plantInput.className = 'fc-file-input';
    plantInput.dataset.field = 'plantImageInput';
    plantInput.addEventListener('change', () => {
      const file = plantInput.files?.[0];
      if (!file) return;
      this.plantImageSrc = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        this.plantImageSize = { width: img.naturalWidth, height: img.naturalHeight };
        this.scheduleRebuild();
      };
      img.src = this.plantImageSrc;
    });
    plantUploadRow.appendChild(plantLabel);
    plantUploadRow.appendChild(plantInput);
    sec.appendChild(plantUploadRow);

    // Light toggle
    const lightRow = this.el('div', 'fc-row');
    const lightLabel = this.el('label', '', '光线效果');
    const lightToggle = this.el('div', 'fc-toggle on');
    lightToggle.dataset.field = 'lightEnabled';
    lightToggle.addEventListener('click', () => {
      lightToggle.classList.toggle('on');
      this.scheduleRebuild();
    });
    lightRow.appendChild(lightLabel);
    lightRow.appendChild(lightToggle);
    sec.appendChild(lightRow);

    // Pixel mode toggle
    const pixelRow = this.el('div', 'fc-row');
    const pixelLabel = this.el('label', '', '像素风格');
    const pixelToggle = this.el('div', 'fc-toggle');
    pixelToggle.dataset.field = 'pixelMode';
    pixelToggle.addEventListener('click', () => {
      pixelToggle.classList.toggle('on');
      this.scheduleRebuild();
    });
    pixelRow.appendChild(pixelLabel);
    pixelRow.appendChild(pixelToggle);
    sec.appendChild(pixelRow);
    return sec;
  }

  // ─── Creatures Section ───

  private creaturesList: HTMLElement | null = null;

  private buildCreaturesSection(): HTMLElement {
    const sec = this.section('生物配置');
    const list = this.el('div', 'fc-creatures-list');
    this.creaturesList = list;

    // Add initial rows from default
    DEFAULT_CONFIG.creatures.forEach((entry) => {
      list.appendChild(this.createCreatureRow(entry.species, entry.count));
    });

    const addBtn = this.btn('+ 添加生物', () => {
      const keys = Object.keys(SPECIES_REGISTRY);
      list.appendChild(this.createCreatureRow(keys[0]!, 1));
    }, 'fc-add-btn');

    sec.appendChild(list);
    sec.appendChild(addBtn);
    return sec;
  }

  private createCreatureRow(species: string, count: number): HTMLElement {
    const row = this.el('div', 'fc-creature-row');
    const select = document.createElement('select');
    select.className = 'fc-select';
    Object.entries(SPECIES_REGISTRY).forEach(([key, def]) => {
      select.innerHTML += `<option value="${key}"${key === species ? ' selected' : ''}>${def.config.name}</option>`;
    });
    select.addEventListener('change', () => this.scheduleRebuild());

    const numInput = document.createElement('input');
    numInput.type = 'number';
    numInput.className = 'fc-input-num';
    numInput.min = '1';
    numInput.max = '50';
    numInput.value = String(count);
    numInput.addEventListener('input', () => this.scheduleRebuild());

    const removeBtn = this.el('button', 'fc-remove-btn', '×');
    removeBtn.addEventListener('click', () => {
      row.remove();
      this.scheduleRebuild();
    });

    row.appendChild(select);
    row.appendChild(numInput);
    row.appendChild(removeBtn);
    return row;
  }

  // ─── Custom Creature Section ───

  private customImageSrc = '';
  private customIdCounter = 0;
  private spriteCanvas: HTMLCanvasElement | null = null;
  private spriteCtx: CanvasRenderingContext2D | null = null;
  private spriteImage: HTMLImageElement | null = null;
  private spriteScale = 1;
  private framePreviewCanvas: HTMLCanvasElement | null = null;
  private framePreviewCtx: CanvasRenderingContext2D | null = null;
  private framePreviewTimer: ReturnType<typeof setInterval> | null = null;
  private currentPreviewFrame = 0;

  private buildCustomCreatureSection(): HTMLElement {
    const sec = this.section('自定义精灵图');

    // Link to sprite editor page
    const linkRow = this.el('div', 'fc-row');
    const link = document.createElement('a');
    link.href = '/sprite-editor.html';
    link.className = 'fc-btn';
    link.textContent = '打开精灵图编辑器';
    link.style.cssText = 'display:block;text-align:center;text-decoration:none;width:100%';
    linkRow.appendChild(link);
    sec.appendChild(linkRow);

    // Upload
    const uploadRow = this.el('div', 'fc-row');
    const uploadLabel = this.el('label', '', '图片文件');
    const uploadInput = document.createElement('input');
    uploadInput.type = 'file';
    uploadInput.accept = '.png,.webp';
    uploadInput.className = 'fc-file-input';
    uploadInput.addEventListener('change', () => {
      const file = uploadInput.files?.[0];
      if (!file) return;
      this.customImageSrc = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        this.spriteImage = img;
        // Auto-set frameWidth/Height to full image
        const fw = document.getElementById('customFrameWidth') as HTMLInputElement;
        const fh = document.getElementById('customFrameHeight') as HTMLInputElement;
        const fc = document.getElementById('customFrameCount') as HTMLInputElement;
        if (fw) fw.value = String(img.naturalWidth);
        if (fh) fh.value = String(img.naturalHeight);
        if (fc) fc.value = '1';
        this.showSpritePreview();
        this.startFramePreview();
      };
      img.src = this.customImageSrc;
    });
    uploadRow.appendChild(uploadLabel);
    uploadRow.appendChild(uploadInput);
    sec.appendChild(uploadRow);

    // Sprite preview canvas (grid overlay)
    this.spriteCanvas = document.createElement('canvas');
    this.spriteCanvas.className = 'fc-sprite-canvas';
    this.spriteCanvas.width = 300;
    this.spriteCanvas.height = 200;
    this.spriteCanvas.style.display = 'none';
    this.spriteCtx = this.spriteCanvas.getContext('2d');
    sec.appendChild(this.spriteCanvas);

    // Frame params with live grid update
    const fields: Array<{ label: string; id: string; defaultVal: number }> = [
      { label: '帧宽', id: 'customFrameWidth', defaultVal: 64 },
      { label: '帧高', id: 'customFrameHeight', defaultVal: 64 },
      { label: '帧数', id: 'customFrameCount', defaultVal: 4 },
      { label: 'FPS', id: 'customFPS', defaultVal: 8 },
    ];
    for (const f of fields) {
      const row = this.el('div', 'fc-row');
      const lbl = this.el('label', '', f.label);
      const num = document.createElement('input');
      num.type = 'number';
      num.className = 'fc-input-num';
      num.id = f.id;
      num.min = '1';
      num.max = '9999';
      num.value = String(f.defaultVal);
      num.addEventListener('input', () => {
        this.showSpritePreview();
        this.startFramePreview();
      });
      row.appendChild(lbl);
      row.appendChild(num);
      sec.appendChild(row);
    }

    // Frame animation preview
    const previewLabel = this.el('div', 'fc-sprite-preview-label', '帧预览');
    sec.appendChild(previewLabel);
    this.framePreviewCanvas = document.createElement('canvas');
    this.framePreviewCanvas.className = 'fc-frame-preview';
    this.framePreviewCanvas.width = 80;
    this.framePreviewCanvas.height = 80;
    this.framePreviewCanvas.style.display = 'none';
    this.framePreviewCtx = this.framePreviewCanvas.getContext('2d');
    sec.appendChild(this.framePreviewCanvas);

    // Name
    const nameRow = this.el('div', 'fc-row');
    const nameLabel = this.el('label', '', '名称');
    const nameInput = document.createElement('input');
    nameInput.type = 'text';
    nameInput.className = 'fc-input-text';
    nameInput.id = 'customName';
    nameInput.value = '自定义生物';
    nameRow.appendChild(nameLabel);
    nameRow.appendChild(nameInput);
    sec.appendChild(nameRow);

    // Behavior select
    const behavRow = this.el('div', 'fc-row');
    const behavLabel = this.el('label', '', '行为模式');
    const behavSelect = document.createElement('select');
    behavSelect.className = 'fc-select';
    behavSelect.id = 'customBehavior';
    behavSelect.innerHTML = '<option value="wander">漫游</option><option value="bottomCrawl">贴底爬行</option>';
    behavRow.appendChild(behavLabel);
    behavRow.appendChild(behavSelect);
    sec.appendChild(behavRow);

    // Add button
    sec.appendChild(this.btn('添加到鱼缸', () => this.addCustomCreature(), 'fc-add-btn'));

    // Custom species list
    const customList = this.el('div', 'fc-custom-list');
    customList.id = 'fc-custom-list';
    sec.appendChild(customList);
    this.refreshCustomList();

    return sec;
  }

  private showSpritePreview(): void {
    if (!this.spriteCanvas || !this.spriteCtx || !this.spriteImage) return;

    const ctx = this.spriteCtx;
    const canvas = this.spriteCanvas;
    const img = this.spriteImage;

    const frameWidth = parseInt((document.getElementById('customFrameWidth') as HTMLInputElement)?.value) || 64;
    const frameHeight = parseInt((document.getElementById('customFrameHeight') as HTMLInputElement)?.value) || 64;

    // Scale image to fit canvas width (300px)
    const maxW = 300;
    const maxH = 200;
    const scaleX = maxW / img.naturalWidth;
    const scaleY = maxH / img.naturalHeight;
    this.spriteScale = Math.min(scaleX, scaleY, 2);

    const drawW = img.naturalWidth * this.spriteScale;
    const drawH = img.naturalHeight * this.spriteScale;

    canvas.width = Math.ceil(drawW);
    canvas.height = Math.ceil(drawH);
    canvas.style.display = 'block';

    // Draw image
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, drawW, drawH);

    // Draw grid overlay
    const gridW = frameWidth * this.spriteScale;
    const gridH = frameHeight * this.spriteScale;

    ctx.strokeStyle = 'rgba(255, 100, 100, 0.8)';
    ctx.lineWidth = 1;

    // Vertical lines
    for (let x = 0; x <= drawW; x += gridW) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, drawH);
      ctx.stroke();
    }
    // Horizontal lines
    for (let y = 0; y <= drawH; y += gridH) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(drawW, y);
      ctx.stroke();
    }

    // Frame number labels
    const cols = Math.floor(drawW / gridW);
    const rows = Math.floor(drawH / gridH);
    ctx.font = `${Math.max(10, Math.min(14, gridW / 3))}px monospace`;
    ctx.fillStyle = 'rgba(255, 50, 50, 0.9)';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const frameNum = r * cols + c + 1;
        ctx.fillText(
          String(frameNum),
          c * gridW + gridW / 2,
          r * gridH + gridH / 2,
        );
      }
    }
  }

  private startFramePreview(): void {
    if (this.framePreviewTimer) clearInterval(this.framePreviewTimer);
    this.currentPreviewFrame = 0;

    if (!this.framePreviewCanvas || !this.framePreviewCtx || !this.spriteImage) {
      if (this.framePreviewCanvas) this.framePreviewCanvas.style.display = 'none';
      return;
    }

    this.framePreviewCanvas.style.display = 'block';

    const frameWidth = parseInt((document.getElementById('customFrameWidth') as HTMLInputElement)?.value) || 64;
    const frameHeight = parseInt((document.getElementById('customFrameHeight') as HTMLInputElement)?.value) || 64;
    const frameCount = parseInt((document.getElementById('customFrameCount') as HTMLInputElement)?.value) || 1;
    const fps = parseInt((document.getElementById('customFPS') as HTMLInputElement)?.value) || 8;

    const interval = 1000 / fps;
    const img = this.spriteImage;
    const ctx = this.framePreviewCtx!;
    const canvas = this.framePreviewCanvas!;

    // Scale frame to fit 80x80 preview
    const previewScale = Math.min(80 / frameWidth, 80 / frameHeight);
    const drawW = frameWidth * previewScale;
    const drawH = frameHeight * previewScale;

    this.framePreviewTimer = setInterval(() => {
      const cols = Math.max(1, Math.floor(img.naturalWidth / frameWidth));
      const col = this.currentPreviewFrame % cols;
      const row = Math.floor(this.currentPreviewFrame / cols);
      const sx = col * frameWidth;
      const sy = row * frameHeight;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Checkerboard background for transparency
      const tileSize = 4;
      for (let ty = 0; ty < canvas.height; ty += tileSize) {
        for (let tx = 0; tx < canvas.width; tx += tileSize) {
          ctx.fillStyle = ((tx + ty) / tileSize) % 2 === 0 ? '#333' : '#444';
          ctx.fillRect(tx, ty, tileSize, tileSize);
        }
      }

      const offsetX = (80 - drawW) / 2;
      const offsetY = (80 - drawH) / 2;
      ctx.drawImage(img, sx, sy, frameWidth, frameHeight, offsetX, offsetY, drawW, drawH);

      this.currentPreviewFrame = (this.currentPreviewFrame + 1) % frameCount;
    }, interval);
  }

  private addCustomCreature(): void {
    if (!this.customImageSrc) {
      alert('请先上传精灵图');
      return;
    }

    const frameWidth = parseInt((document.getElementById('customFrameWidth') as HTMLInputElement)?.value) || 64;
    const frameHeight = parseInt((document.getElementById('customFrameHeight') as HTMLInputElement)?.value) || 64;
    const frameCount = parseInt((document.getElementById('customFrameCount') as HTMLInputElement)?.value) || 4;
    const framesPerSecond = parseInt((document.getElementById('customFPS') as HTMLInputElement)?.value) || 8;
    const name = (document.getElementById('customName') as HTMLInputElement)?.value || '自定义生物';
    const behaviorType = (document.getElementById('customBehavior') as HTMLSelectElement)?.value as 'wander' | 'bottomCrawl';

    this.customIdCounter++;
    const id = String(this.customIdCounter);

    const key = registerCustomSpecies({
      id,
      name,
      imageSrc: this.customImageSrc,
      frameWidth,
      frameHeight,
      frameCount,
      framesPerSecond,
      behaviorType,
      sizeRange: [20, 35],
      speedRange: [0.5, 1.2],
      zIndex: behaviorType === 'bottomCrawl' ? 5 : 10,
    });

    // Add to creature list
    if (this.creaturesList) {
      this.creaturesList.appendChild(this.createCreatureRow(key, 1));
    }

    this.refreshCustomList();
    this.scheduleRebuild();
  }

  private refreshCustomList(): void {
    const list = document.getElementById('fc-custom-list');
    if (!list) return;
    list.innerHTML = '';
    const customs = getCustomSpeciesList();
    for (const sp of customs) {
      const row = this.el('div', 'fc-creature-row');
      row.innerHTML = `<span style="flex:1">${sp.name}</span><span style="font-size:11px;color:#6090b0">${sp.frameCount}帧 ${sp.framesPerSecond}fps</span>`;
      const delBtn = this.el('button', 'fc-remove-btn', '×');
      delBtn.addEventListener('click', () => {
        removeCustomSpecies(sp.key.replace('custom_', ''));
        // Remove from creatures list if present
        if (this.creaturesList) {
          const selects = this.creaturesList.querySelectorAll('select');
          selects.forEach((sel) => {
            if ((sel as HTMLSelectElement).value === sp.key) {
              sel.closest('.fc-creature-row')?.remove();
            }
          });
        }
        this.refreshCustomList();
        this.scheduleRebuild();
      });
      row.appendChild(delBtn);
      list.appendChild(row);
    }
  }

  refreshCreaturesList(): void {
    this.refreshCustomList();
  }

  // ─── Actions Section ───

  private buildActionsSection(): HTMLElement {
    const sec = this.section('操作');
    const actions = this.el('div', 'fc-actions');

    actions.appendChild(this.btn('导出 JSON', () => this.exportJSON()));
    actions.appendChild(this.btn('导入 JSON', () => this.importJSON()));
    actions.appendChild(this.btn('复制分享链接', () => this.shareURL(), 'full'));

    sec.appendChild(actions);
    sec.appendChild(this.el('hr', 'fc-divider'));

    const bottom = this.el('div', 'fc-actions');
    bottom.appendChild(this.btn('应用配置', () => this.applyNow(), 'primary'));
    bottom.appendChild(this.btn('重置默认', () => this.resetDefault()));
    sec.appendChild(bottom);

    return sec;
  }

  // ─── Helpers ───

  private section(title: string): HTMLElement {
    const sec = this.el('div', 'fc-section');
    sec.appendChild(this.el('div', 'fc-section-title', title));
    return sec;
  }

  private btn(text: string, onClick: () => void, cls = ''): HTMLButtonElement {
    const b = document.createElement('button');
    b.className = `fc-btn ${cls}`.trim();
    b.textContent = text;
    b.addEventListener('click', onClick);
    return b;
  }

  private sliderRow(label: string, field: string, min: number, max: number, step: number, defaultVal: number): HTMLElement {
    const row = this.el('div', 'fc-row');
    const lbl = this.el('label', '', label);
    const slider = document.createElement('input');
    slider.type = 'range';
    slider.min = String(min);
    slider.max = String(max);
    slider.step = String(step);
    slider.value = String(defaultVal);
    slider.dataset.field = field;

    const valSpan = this.el('span', 'fc-val', String(defaultVal));
    slider.addEventListener('input', () => {
      valSpan.textContent = slider.value;
      this.scheduleRebuild();
    });

    row.appendChild(lbl);
    row.appendChild(slider);
    row.appendChild(valSpan);
    return row;
  }

  private colorRow(label: string, field: string, defaultVal: string): HTMLElement {
    const row = this.el('div', 'fc-row');
    const lbl = this.el('label', '', label);
    const picker = document.createElement('input');
    picker.type = 'color';
    picker.value = defaultVal;
    picker.dataset.field = field;
    picker.addEventListener('input', () => {
      hexSpan.textContent = picker.value;
      this.scheduleRebuild();
    });
    const hexSpan = this.el('span', '', defaultVal);
    row.appendChild(lbl);
    row.appendChild(picker);
    row.appendChild(hexSpan);
    return row;
  }

  private scheduleRebuild(): void {
    if (this.debounceTimer) clearTimeout(this.debounceTimer);
    this.debounceTimer = setTimeout(() => {
      this.applyNow();
    }, 400);
  }

  private applyNow(): void {
    const config = this.collectConfigFromUI();
    rebuildTank(this.tank, config);
    autoSaveConfig(config);
  }

  private resetDefault(): void {
    this.applyConfigToUI(DEFAULT_CONFIG);
    this.applyNow();
  }

  applyConfigToUI(config: TankEcosystemConfig): void {
    // Tank
    this.setSlider('sandHeight', config.tank.sandHeight);
    this.setColor('waterColor', config.tank.waterColor);
    this.setColor('sandColor', config.tank.sandColor);

    // Environment
    this.setSlider('plantCount', config.environment.plantCount);
    this.setSlider('stoneCount', config.environment.stoneCount);
    this.setSlider('bubbleRate', Math.round(config.environment.bubbleRate * 100));

    const lightToggle = this.panel.querySelector('[data-field="lightEnabled"]');
    if (lightToggle) lightToggle.classList.toggle('on', config.environment.lightEnabled);

    const pixelToggle = this.panel.querySelector('[data-field="pixelMode"]');
    if (pixelToggle) pixelToggle.classList.toggle('on', config.pixelMode ?? false);

    // Creatures
    if (this.creaturesList) {
      this.creaturesList.innerHTML = '';
      config.creatures.forEach((entry) => {
        this.creaturesList!.appendChild(this.createCreatureRow(entry.species, entry.count));
      });
    }
  }

  private setSlider(field: string, value: number): void {
    const slider = this.panel.querySelector(`input[type="range"][data-field="${field}"]`) as HTMLInputElement | null;
    if (slider) {
      slider.value = String(value);
      const valSpan = slider.parentElement?.querySelector('.fc-val');
      if (valSpan) valSpan.textContent = String(value);
    }
  }

  private setColor(field: string, value: string): void {
    const picker = this.panel.querySelector(`input[type="color"][data-field="${field}"]`) as HTMLInputElement | null;
    if (picker) {
      picker.value = value;
      const hexSpan = picker.parentElement?.querySelector('span:last-child');
      if (hexSpan) hexSpan.textContent = value;
    }
  }

  private collectConfigFromUI(): TankEcosystemConfig {
    const sandHeight = this.getSliderVal('sandHeight');
    const waterColor = this.getColorVal('waterColor');
    const sandColor = this.getColorVal('sandColor');
    const plantCount = this.getSliderVal('plantCount');
    const stoneCount = this.getSliderVal('stoneCount');
    const bubbleRateRaw = this.getSliderVal('bubbleRate');
    const lightToggle = this.panel.querySelector('[data-field="lightEnabled"]');
    const lightEnabled = lightToggle?.classList.contains('on') ?? true;
    const pixelToggleEl = this.panel.querySelector('[data-field="pixelMode"]');
    const pixelMode = pixelToggleEl?.classList.contains('on') ?? false;

    const creatures: { species: string; count: number }[] = [];
    if (this.creaturesList) {
      const rows = this.creaturesList.querySelectorAll('.fc-creature-row');
      rows.forEach((row) => {
        const select = row.querySelector('select') as HTMLSelectElement;
        const num = row.querySelector('input[type="number"]') as HTMLInputElement;
        if (select && num) {
          creatures.push({ species: select.value, count: Math.max(1, parseInt(num.value) || 1) });
        }
      });
    }

    const environment: TankEcosystemConfig['environment'] = {
      plantCount, stoneCount, bubbleRate: bubbleRateRaw / 100, lightEnabled,
    };
    if (this.stoneImageSrc && this.stoneImageSize.width > 0) {
      environment.stoneImage = { src: this.stoneImageSrc, ...this.stoneImageSize };
    }
    if (this.plantImageSrc && this.plantImageSize.width > 0) {
      environment.plantImage = { src: this.plantImageSrc, ...this.plantImageSize };
    }

    return {
      version: 1,
      name: '自定义配置',
      pixelMode,
      tank: { sandHeight, waterColor, sandColor },
      environment,
      creatures,
    };
  }

  private getSliderVal(field: string): number {
    const slider = this.panel.querySelector(`input[type="range"][data-field="${field}"]`) as HTMLInputElement | null;
    return slider ? parseInt(slider.value) : 0;
  }

  private getColorVal(field: string): string {
    const picker = this.panel.querySelector(`input[type="color"][data-field="${field}"]`) as HTMLInputElement | null;
    return picker?.value ?? '#1a3a5c';
  }

  private exportJSON(): void {
    const config = this.collectConfigFromUI();
    const blob = new Blob([JSON.stringify(config, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tank-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  private importJSON(): void {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.addEventListener('change', () => {
      const file = input.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const config = JSON.parse(reader.result as string);
          if (config.version === 1 && config.tank && config.creatures) {
            this.applyConfigToUI(config);
            this.scheduleRebuild();
          } else {
            alert('无效的配置文件格式');
          }
        } catch {
          alert('JSON 解析失败');
        }
      };
      reader.readAsText(file);
    });
    input.click();
  }

  private shareURL(): void {
    const config = this.collectConfigFromUI();
    const hash = encodeConfigToHash(config);
    const url = window.location.origin + window.location.pathname + hash;
    navigator.clipboard.writeText(url).then(() => {
      window.location.hash = hash.slice(1);
      alert('分享链接已复制到剪贴板');
    }).catch(() => {
      prompt('复制以下链接:', url);
    });
  }
}
