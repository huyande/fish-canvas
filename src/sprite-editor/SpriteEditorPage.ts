import './SpriteEditorPage.css';

// ─── DOM ───

const nav = document.createElement('nav');
nav.className = 'se-nav';
nav.innerHTML = '<a href="/">← 返回鱼缸</a><span class="se-nav-title">精灵图编辑器</span>';

const main = document.createElement('main');
main.className = 'se-main';

document.body.appendChild(nav);
document.body.appendChild(main);

// ─── State ───

let spriteImage: HTMLImageElement | null = null;
let spriteDataURL = '';
let currentFrame = 0;
let animTimer: ReturnType<typeof setInterval> | null = null;

// Preview animation state
let previewX = 400;
let previewDir = 1;
let previewHeading = 0;

// ─── Preview Canvas ───

const previewArea = document.createElement('div');
previewArea.className = 'se-preview-area';

const previewLabel = document.createElement('div');
previewLabel.className = 'se-preview-label';
previewLabel.textContent = '动画预览';
previewArea.appendChild(previewLabel);

const previewCanvas = document.createElement('canvas');
previewCanvas.className = 'se-preview-canvas';
previewCanvas.width = 800;
previewCanvas.height = 300;
previewArea.appendChild(previewCanvas);

const previewCtx = previewCanvas.getContext('2d')!;

const emptyHint = document.createElement('div');
emptyHint.className = 'se-empty-hint';
emptyHint.textContent = '上传精灵图后，在此预览动画效果';
previewArea.appendChild(emptyHint);

main.appendChild(previewArea);

// ─── Sprite Grid Canvas ───

const spriteArea = document.createElement('div');
spriteArea.className = 'se-sprite-area';

const spriteLabel = document.createElement('div');
spriteLabel.className = 'se-preview-label';
spriteLabel.textContent = '精灵图网格';
spriteArea.appendChild(spriteLabel);

const spriteCanvas = document.createElement('canvas');
spriteCanvas.className = 'se-sprite-canvas';
spriteCanvas.width = 300;
spriteCanvas.height = 200;
spriteCanvas.style.display = 'none';
spriteArea.appendChild(spriteCanvas);

const spriteCtx = spriteCanvas.getContext('2d')!;
main.appendChild(spriteArea);

// ─── Controls ───

const controls = document.createElement('div');
controls.className = 'se-controls';

function makeRow(label: string, child: HTMLElement): HTMLElement {
  const row = document.createElement('div');
  row.className = 'se-row';
  const lbl = document.createElement('label');
  lbl.textContent = label;
  row.appendChild(lbl);
  row.appendChild(child);
  return row;
}

// Upload
const fileInput = document.createElement('input');
fileInput.type = 'file';
fileInput.accept = '.png,.webp';
fileInput.className = 'se-file-input';
controls.appendChild(makeRow('图片文件', fileInput));

// Frame params
const fwInput = document.createElement('input');
fwInput.type = 'number';
fwInput.className = 'se-input se-input-num';
fwInput.min = '1';
fwInput.value = '64';
fwInput.id = 'se-fw';

const fhInput = document.createElement('input');
fhInput.type = 'number';
fhInput.className = 'se-input se-input-num';
fhInput.min = '1';
fhInput.value = '64';
fhInput.id = 'se-fh';

const fcInput = document.createElement('input');
fcInput.type = 'number';
fcInput.className = 'se-input se-input-num';
fcInput.min = '1';
fcInput.value = '4';
fcInput.id = 'se-fc';

const fpsInput = document.createElement('input');
fpsInput.type = 'number';
fpsInput.className = 'se-input se-input-num';
fpsInput.min = '1';
fpsInput.value = '8';
fpsInput.id = 'se-fps';

const paramRow = document.createElement('div');
paramRow.className = 'se-row';
paramRow.innerHTML = '';
const fwWrap = document.createElement('div');
fwWrap.style.cssText = 'display:flex;gap:12px;flex:1;flex-wrap:wrap';

fwWrap.appendChild(labelWrap('帧宽', fwInput));
fwWrap.appendChild(labelWrap('帧高', fhInput));
fwWrap.appendChild(labelWrap('帧数', fcInput));
fwWrap.appendChild(labelWrap('FPS', fpsInput));
controls.appendChild(paramRow);
paramRow.appendChild(document.createTextNode(''));
const plbl = document.createElement('label');
plbl.textContent = '帧参数';
plbl.style.cssText = 'width:70px;flex-shrink:0;font-size:13px;color:#80a8c8';
paramRow.appendChild(plbl);
paramRow.appendChild(fwWrap);

// Name
const nameInput = document.createElement('input');
nameInput.type = 'text';
nameInput.className = 'se-input se-input-text';
nameInput.value = '自定义生物';
controls.appendChild(makeRow('名称', nameInput));

// Behavior
const behavSelect = document.createElement('select');
behavSelect.className = 'se-select';
behavSelect.innerHTML = '<option value="wander">漫游</option><option value="bottomCrawl">贴底爬行</option>';
controls.appendChild(makeRow('行为模式', behavSelect));

// Submit
const submitRow = document.createElement('div');
submitRow.className = 'se-submit-row';
const submitBtn = document.createElement('button');
submitBtn.className = 'se-btn se-btn-primary';
submitBtn.textContent = '添加到鱼缸';
submitBtn.addEventListener('click', addToTank);
submitRow.appendChild(submitBtn);
controls.appendChild(submitRow);

main.appendChild(controls);

function labelWrap(text: string, input: HTMLElement): HTMLElement {
  const wrap = document.createElement('div');
  wrap.style.cssText = 'display:flex;align-items:center;gap:4px';
  const s = document.createElement('span');
  s.textContent = text;
  s.style.cssText = 'font-size:12px;color:#6090b0';
  wrap.appendChild(s);
  wrap.appendChild(input);
  return wrap;
}

// ─── File Upload ───

fileInput.addEventListener('change', () => {
  const file = fileInput.files?.[0];
  if (!file) return;

  const url = URL.createObjectURL(file);
  const img = new Image();
  img.onload = () => {
    spriteImage = img;

    // Convert to dataURL for cross-page persistence
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = img.naturalWidth;
    tempCanvas.height = img.naturalHeight;
    const tCtx = tempCanvas.getContext('2d')!;
    tCtx.drawImage(img, 0, 0);
    spriteDataURL = tempCanvas.toDataURL('image/png');

    // Auto-fill params
    fwInput.value = String(img.naturalWidth);
    fhInput.value = String(img.naturalHeight);
    fcInput.value = '1';

    emptyHint.style.display = 'none';
    drawGrid();
    startPreview();
  };
  img.src = url;
});

// ─── Param Change ───

[fwInput, fhInput, fcInput, fpsInput].forEach((input) => {
  input.addEventListener('input', () => {
    drawGrid();
    startPreview();
  });
});

// ─── Grid Drawing ───

function drawGrid(): void {
  if (!spriteImage) return;

  const fw = parseInt(fwInput.value) || 64;
  const fh = parseInt(fhInput.value) || 64;
  const img = spriteImage;

  const maxW = 600;
  const scale = Math.min(maxW / img.naturalWidth, 2);
  const drawW = img.naturalWidth * scale;
  const drawH = img.naturalHeight * scale;

  spriteCanvas.width = Math.ceil(drawW);
  spriteCanvas.height = Math.ceil(drawH);
  spriteCanvas.style.display = 'block';

  spriteCtx.clearRect(0, 0, spriteCanvas.width, spriteCanvas.height);
  spriteCtx.drawImage(img, 0, 0, drawW, drawH);

  const gw = fw * scale;
  const gh = fh * scale;

  // Grid lines
  spriteCtx.strokeStyle = 'rgba(255, 80, 80, 0.8)';
  spriteCtx.lineWidth = 1.5;

  for (let x = 0; x <= drawW; x += gw) {
    spriteCtx.beginPath();
    spriteCtx.moveTo(x, 0);
    spriteCtx.lineTo(x, drawH);
    spriteCtx.stroke();
  }
  for (let y = 0; y <= drawH; y += gh) {
    spriteCtx.beginPath();
    spriteCtx.moveTo(0, y);
    spriteCtx.lineTo(drawW, y);
    spriteCtx.stroke();
  }

  // Frame numbers
  const cols = Math.max(1, Math.floor(drawW / gw));
  const rows = Math.max(1, Math.floor(drawH / gh));
  spriteCtx.font = `${Math.max(10, Math.min(16, gw / 3))}px monospace`;
  spriteCtx.fillStyle = 'rgba(255, 50, 50, 0.9)';
  spriteCtx.textAlign = 'center';
  spriteCtx.textBaseline = 'middle';

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      spriteCtx.fillText(
        String(r * cols + c + 1),
        c * gw + gw / 2,
        r * gh + gh / 2,
      );
    }
  }
}

// ─── Preview Animation ───

function startPreview(): void {
  if (animTimer) clearInterval(animTimer);
  currentFrame = 0;
  previewX = previewCanvas.width / 2;
  previewDir = 1;

  const fps = parseInt(fpsInput.value) || 8;
  const interval = 1000 / fps;

  animTimer = setInterval(() => {
    const fc = parseInt(fcInput.value) || 1;
    currentFrame = (currentFrame + 1) % fc;
  }, interval);

  requestAnimationFrame(renderPreviewLoop);
}

let lastTime = 0;

function renderPreviewLoop(time: number): void {
  const dt = lastTime ? (time - lastTime) / 1000 : 0.016;
  lastTime = time;

  if (!spriteImage) {
    requestAnimationFrame(renderPreviewLoop);
    return;
  }

  const fw = parseInt(fwInput.value) || 64;
  const fh = parseInt(fhInput.value) || 64;
  const ctx = previewCtx;
  const w = previewCanvas.width;
  const h = previewCanvas.height;

  // Water background
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#1a3a5c');
  grad.addColorStop(0.8, '#0f2640');
  grad.addColorStop(1, '#1a2a20');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Sand bottom
  ctx.fillStyle = '#3a3020';
  ctx.fillRect(0, h - 30, w, 30);

  // Move sprite
  const speed = 80;
  previewX += previewDir * speed * dt;
  if (previewX > w - 60) { previewDir = -1; previewX = w - 60; }
  if (previewX < 60) { previewDir = 1; previewX = 60; }

  previewHeading += (previewDir > 0 ? 0.02 : -0.02) * dt * 5;

  // Draw frame
  const fc = parseInt(fcInput.value) || 1;
  const cols = Math.max(1, Math.floor(spriteImage.naturalWidth / fw));
  const col = currentFrame % cols;
  const row = Math.floor(currentFrame / cols);
  const sx = col * fw;
  const sy = row * fh;

  const drawScale = Math.min(120 / fw, 120 / fh);
  const drawW = fw * drawScale;
  const drawH = fh * drawScale;

  ctx.save();
  ctx.translate(previewX, h / 2 - 20);
  if (previewDir < 0) ctx.scale(-1, 1);
  ctx.drawImage(spriteImage, sx, sy, fw, fh, -drawW / 2, -drawH / 2, drawW, drawH);
  ctx.restore();

  // Info overlay
  ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
  ctx.fillRect(8, 8, 180, 24);
  ctx.fillStyle = '#80c080';
  ctx.font = '12px monospace';
  ctx.fillText(`帧: ${(currentFrame + 1)}/${fc}  方向: ${previewDir > 0 ? '→' : '←'}`, 14, 24);

  requestAnimationFrame(renderPreviewLoop);
}

// ─── Add to Tank ───

function addToTank(): void {
  if (!spriteImage || !spriteDataURL) {
    alert('请先上传精灵图');
    return;
  }

  const config = {
    imageDataURL: spriteDataURL,
    frameWidth: parseInt(fwInput.value) || 64,
    frameHeight: parseInt(fhInput.value) || 64,
    frameCount: parseInt(fcInput.value) || 4,
    framesPerSecond: parseInt(fpsInput.value) || 8,
    name: nameInput.value || '自定义生物',
    behaviorType: behavSelect.value as 'wander' | 'bottomCrawl',
  };

  localStorage.setItem('pendingCustomCreature', JSON.stringify(config));
  window.location.href = '/';
}
