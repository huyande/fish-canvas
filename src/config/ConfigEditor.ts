import './ConfigEditor.css';
import type { TankEcosystemConfig } from './ConfigTypes';
import { DEFAULT_CONFIG, PRESET_CONFIGS } from './ConfigDefaults';
import { rebuildTank } from './ConfigLoader';
import {
  loadSavedConfigs, saveConfig, deleteConfig,
  autoSaveConfig, encodeConfigToHash,
} from './ConfigStorage';
import { SPECIES_REGISTRY } from '../species/SpeciesRegistry';
import type { Tank } from '../tank/Tank';

export class ConfigEditor {
  private tank: Tank;
  private panel: HTMLDivElement;
  private toggleBtn: HTMLButtonElement;
  private isOpen = false;
  private debounceTimer: ReturnType<typeof setTimeout> | null = null;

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

    // Light toggle
    const row = this.el('div', 'fc-row');
    const label = this.el('label', '', '光线效果');
    const toggle = this.el('div', 'fc-toggle on');
    toggle.dataset.field = 'lightEnabled';
    toggle.addEventListener('click', () => {
      toggle.classList.toggle('on');
      this.scheduleRebuild();
    });
    row.appendChild(label);
    row.appendChild(toggle);
    sec.appendChild(row);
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

    const toggle = this.panel.querySelector('[data-field="lightEnabled"]');
    if (toggle) toggle.classList.toggle('on', config.environment.lightEnabled);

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

    return {
      version: 1,
      name: '自定义配置',
      tank: { sandHeight, waterColor, sandColor },
      environment: { plantCount, stoneCount, bubbleRate: bubbleRateRaw / 100, lightEnabled },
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
