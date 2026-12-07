/**
 * 圣诞夜粒子引擎（原生 Canvas，无第三方依赖）
 * ------------------------------------------------------------------
 * 设计要点：
 * 1. 全页只有一个 requestAnimationFrame 循环，同时驱动背景（星空/雪/金尘）
 *    与前景（环绕粒子/烟花）两块画布，避免多循环抢占主线程。
 * 2. 所有粒子在构造时预分配进对象池，循环内不 new、不数组增删，
 *    减少 GC 抖动。
 * 3. 统一使用 delta time（秒），并夹紧最大值，切后台回来不会瞬移。
 * 4. 设备像素比上限 1.5（窄屏），大屏 2，避免高 DPR 机器被像素填充拖死。
 * 5. 页面隐藏时停表，可见时重置时间基准再恢复。
 * 6. 只有 transform/合成相关的绘制，尽量少的渐变对象创建。
 */

type Star = { x: number; y: number; r: number; a: number; ph: number; sp: number };
type Flake = { x: number; y: number; r: number; vy: number; amp: number; ph: number; sp: number; a: number };
type Mote = { ang: number; sp: number; rad: number; ratio: number; size: number; ph: number; a: number };
type Spark = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  size: number;
  color: string;
  rot: number;
  vt: number;
  kind: 0 | 1; // 0 = 火花, 1 = 金箔彩带
};
type Burst = { at: number; x: number; y: number; n: number; color: string; power: number };

const TAU = Math.PI * 2;
const PALETTE = ['#ffd88a', '#fff3cf', '#ff9a63', '#6df0b8', '#9cc8ff'];

export class SceneEngine {
  private bg: HTMLCanvasElement;
  private fg: HTMLCanvasElement;
  private bctx: CanvasRenderingContext2D;
  private fctx: CanvasRenderingContext2D;

  private w = 0;
  private h = 0;

  private raf = 0;
  private last = 0;
  private clock = 0;
  private running = false;
  private hidden = false;

  private stars: Star[] = [];
  private flakes: Flake[] = [];
  private motes: Mote[] = [];
  private sparks: Spark[] = [];
  private queue: Burst[] = [];
  private qHead = 0;

  private reduced: boolean;
  private lowPower: boolean;

  /** 金尘环绕的锚点（由外部按圣诞树实际位置传入，单位 CSS px） */
  private anchored = false;
  private ax = 0;
  private ay = 0;
  private rx = 0;
  private ry = 0;

  constructor(bg: HTMLCanvasElement, fg: HTMLCanvasElement) {
    const b = bg.getContext('2d', { alpha: true });
    const f = fg.getContext('2d', { alpha: true });
    if (!b || !f) throw new Error('Canvas 2D context 不可用');
    this.bg = bg;
    this.fg = fg;
    this.bctx = b;
    this.fctx = f;

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    this.reduced = mq.matches;
    const nav = navigator as Navigator & { deviceMemory?: number };
    this.lowPower =
      (navigator.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) <= 3;

    this.resize();
    this.seed();
    this.bind();
    this.start();
  }

  /* ----------------------------- 生命周期 ----------------------------- */

  private onResize = () => this.resize();
  private onVisibility = () => {
    this.hidden = document.hidden;
    if (this.hidden) this.stop();
    else this.start();
  };

  private bind() {
    window.addEventListener('resize', this.onResize, { passive: true });
    window.addEventListener('orientationchange', this.onResize, { passive: true });
    document.addEventListener('visibilitychange', this.onVisibility);
  }

  destroy() {
    this.stop();
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('orientationchange', this.onResize);
    document.removeEventListener('visibilitychange', this.onVisibility);
  }

  start() {
    if (this.running || this.hidden) return;
    this.running = true;
    this.last = 0;
    this.raf = requestAnimationFrame(this.tick);
  }

  stop() {
    this.running = false;
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0;
  }

  /* ------------------------------- 尺寸 ------------------------------- */

  resize() {
    const rect = this.bg.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width || window.innerWidth));
    const h = Math.max(1, Math.round(rect.height || window.innerHeight));
    if (w === this.w && h === this.h) return;

    const cap = w < 620 ? 1.5 : 2; // 移动端限制像素比，避免过度填充
    const dpr = Math.min(window.devicePixelRatio || 1, cap);
    const prevW = this.w || w;
    const prevH = this.h || h;

    this.w = w;
    this.h = h;

    for (const cv of [this.bg, this.fg]) {
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      cv.style.width = `${w}px`;
      cv.style.height = `${h}px`;
    }
    this.bctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.fctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (!this.anchored) {
      this.ax = w * 0.5;
      this.ay = h * 0.6;
      this.rx = w * 0.44;
      this.ry = h * 0.28;
    }

    // 已有粒子按比例迁移，避免旋转屏幕后雪全部挤在角落
    const sx = w / prevW;
    const sy = h / prevH;
    for (const s of this.stars) {
      s.x *= sx;
      s.y *= sy;
    }
    for (const f of this.flakes) {
      f.x *= sx;
      f.y *= sy;
    }
  }

  /* ------------------------------ 对象池 ------------------------------ */

  private pick(n: number, min: number, max: number) {
    return Math.max(min, Math.min(max, n));
  }

  private seed() {
    const { w, h } = this;
    const area = (w * h) / 1000;
    const dip = this.reduced ? 0.35 : this.lowPower ? 0.62 : 1;

    const starCount = Math.round(this.pick(area / 9.5, 50, 130) * (this.reduced ? 0.6 : 1));
    this.stars = [];
    for (let i = 0; i < starCount; i++) {
      this.stars.push({
        x: Math.random() * w,
        y: Math.random() * h * 0.66,
        r: 0.5 + Math.random() * 1.25,
        a: 0.35 + Math.random() * 0.6,
        ph: Math.random() * TAU,
        sp: 0.5 + Math.random() * 1.6
      });
    }

    const flakeCount = Math.round(this.pick(area / 3.1, 80, 180) * dip);
    this.flakes = [];
    for (let i = 0; i < flakeCount; i++) {
      const depth = 0.45 + Math.random() * 0.9; // 远近决定大小与速度，形成景深
      this.flakes.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 0.5 + depth * 1.3,
        vy: (14 + depth * 34) * (this.reduced ? 0.4 : 1),
        amp: 6 + Math.random() * 22,
        ph: Math.random() * TAU,
        sp: 0.25 + Math.random() * 0.85,
        a: 0.14 + depth * 0.44
      });
    }

    const moteCount = this.reduced ? 0 : Math.round(46 * (this.lowPower ? 0.6 : 1));
    this.motes = [];
    for (let i = 0; i < moteCount; i++) {
      this.motes.push({
        ang: Math.random() * TAU,
        sp: (0.12 + Math.random() * 0.22) * (Math.random() < 0.25 ? -1 : 1),
        rad: 0.72 + Math.random() * 0.5,
        ratio: 0.52 + Math.random() * 0.22,
        size: 0.9 + Math.random() * 1.7,
        ph: Math.random() * TAU,
        a: 0.25 + Math.random() * 0.6
      });
    }

    this.sparks = [];
    const maxSparks = this.lowPower ? 300 : 460;
    for (let i = 0; i < maxSparks; i++) {
      this.sparks.push({
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        life: 0,
        max: 1,
        size: 1,
        color: '#fff',
        rot: 0,
        vt: 0,
        kind: 0
      });
    }
    this.queue = [];
    this.qHead = 0;
  }

  private freeSpark(): Spark | null {
    const pool = this.sparks;
    for (let i = 0; i < pool.length; i++) {
      if (pool[i].life <= 0) return pool[i];
    }
    return null; // 池满则丢弃，宁少不卡
  }

  /* ------------------------------ 对外 API ---------------------------- */

  /** 让金尘围绕圣诞树真正的位置环绕（窗口坐标） */
  setAnchor(clientX: number, clientY: number, rx: number, ry: number) {
    const rect = this.bg.getBoundingClientRect();
    this.ax = clientX - rect.left;
    this.ay = clientY - rect.top;
    this.rx = rx;
    this.ry = ry;
    this.anchored = true;
  }

  /** 在屏幕坐标处放一朵小烟花 */
  burstAt(clientX: number, clientY: number, scale = 1) {
    const rect = this.bg.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    if (x < -40 || y < -40 || x > this.w + 40 || y > this.h + 40) return;
    const color = PALETTE[(Math.random() * PALETTE.length) | 0];
    this.spawnBurst(x, y, Math.round(30 * scale) + 14, color, 210 * scale);
    if (Math.random() < 0.4) this.spawnConfetti(x, y - 10, 4);
  }

  /** 树顶星星：整屏庆祝编排（不用定时器，全部压在时间轴上） */
  celebrate() {
    const { w, h } = this;
    const t0 = this.clock;
    this.qHead = this.queue.length;

    this.queue.push({ at: t0, x: w * 0.5, y: h * 0.22, n: 110, color: '#fff6de', power: 430 });
    for (let i = 0; i < 16; i++) {
      this.queue.push({
        at: t0 + 0.16 + i * 0.2,
        x: w * (0.08 + Math.random() * 0.84),
        y: h * (0.14 + Math.random() * 0.36),
        n: 58,
        color: PALETTE[i % PALETTE.length],
        power: 380
      });
    }
    this.queue.push({ at: t0 + 3.2, x: w * 0.5, y: h * 0.26, n: 140, color: '#ffd88a', power: 480 });
    for (let i = 0; i < 5; i++) {
      this.queue.push({
        at: t0 + 0.5 + i * 0.26,
        x: -1,
        y: -1,
        n: 5,
        color: '#ffd88a',
        power: 0
      });
    }
  }

  /* ------------------------------ 生成粒子 ---------------------------- */

  private spawnBurst(x: number, y: number, n: number, color: string, power: number) {
    const count = this.reduced ? Math.round(n * 0.5) : n;
    for (let i = 0; i < count; i++) {
      const s = this.freeSpark();
      if (!s) return;
      const a = Math.random() * TAU;
      const sp = (0.32 + Math.random() * 0.68) * power;
      s.x = x;
      s.y = y;
      s.vx = Math.cos(a) * sp;
      s.vy = Math.sin(a) * sp;
      s.max = 1.0 + Math.random() * 1.05;
      s.life = s.max;
      s.size = 1.5 + Math.random() * 1.9;
      s.color = Math.random() < 0.25 ? '#ffffff' : color;
      s.kind = 0;
    }
  }

  private spawnConfetti(x: number, y: number, n: number) {
    for (let i = 0; i < n; i++) {
      const s = this.freeSpark();
      if (!s) return;
      s.x = x;
      s.y = y;
      s.vx = (Math.random() - 0.5) * 90;
      s.vy = 20 + Math.random() * 70;
      s.max = 3.0 + Math.random() * 2.2;
      s.life = s.max;
      s.size = 3.2 + Math.random() * 2.4;
      s.color = Math.random() < 0.6 ? '#ffcf7a' : '#ffe9b8';
      s.kind = 1;
      s.rot = Math.random() * TAU;
      s.vt = (Math.random() - 0.5) * 9;
    }
  }

  /* -------------------------------- 主循环 ---------------------------- */

  private tick = (now: number) => {
    if (!this.running) return;
    if (!this.last) this.last = now;
    // 夹紧到 50ms：切回前台/掉帧时不会瞬移一大段
    const dt = Math.min(0.05, Math.max(0.001, (now - this.last) / 1000));
    this.last = now;
    this.clock += dt;

    this.update(dt);
    this.draw();

    this.raf = requestAnimationFrame(this.tick);
  };

  private update(dt: number) {
    const { w, h } = this;

    // 雪花
    const wind = Math.sin(this.clock * 0.11) * 7;
    for (const f of this.flakes) {
      f.y += f.vy * dt;
      f.ph += f.sp * dt;
      if (f.y > h + 6) {
        f.y = -6;
        f.x = Math.random() * w;
      }
      if (f.x > w + 8) f.x = -8;
      else if (f.x < -8) f.x = w + 8;
      f.x += wind * dt * 0.6;
    }

    // 环绕金尘（沿树体做椭圆轨道，深度决定明暗）
    for (const m of this.motes) {
      m.ang += m.sp * dt;
    }

    // 烟花
    for (const s of this.sparks) {
      if (s.life <= 0) continue;
      s.life -= dt;
      if (s.kind === 0) {
        s.vy += 92 * dt;
        const drag = 1 - 0.85 * dt;
        s.vx *= drag;
        s.vy *= drag;
      } else {
        s.vy += 34 * dt;
        s.vx *= 1 - 0.4 * dt;
        s.rot += s.vt * dt;
      }
      s.x += s.vx * dt;
      s.y += s.vy * dt;
    }

    // 时间轴上的庆祝编排
    while (this.qHead < this.queue.length && this.queue[this.qHead].at <= this.clock) {
      const b = this.queue[this.qHead++];
      if (b.power === 0) this.spawnConfetti(Math.random() * w, -12, b.n);
      else this.spawnBurst(b.x, b.y, b.n, b.color, b.power);
    }
    if (this.qHead >= this.queue.length) {
      this.queue.length = 0;
      this.qHead = 0;
    }
  }

  private draw() {
    const { w, h, bctx, fctx } = this;

    bctx.clearRect(0, 0, w, h);

    // 远景星星
    bctx.fillStyle = '#dcebff';
    for (const s of this.stars) {
      const alpha = s.a * (0.55 + 0.45 * Math.sin(this.clock * s.sp + s.ph));
      if (alpha <= 0.02) continue;
      bctx.globalAlpha = alpha;
      bctx.beginPath();
      bctx.arc(s.x, s.y, s.r, 0, TAU);
      bctx.fill();
    }

    // 飘雪
    bctx.fillStyle = '#e4f1ff';
    for (const f of this.flakes) {
      bctx.globalAlpha = f.a;
      const x = f.x + Math.sin(f.ph) * f.amp * 0.35;
      bctx.beginPath();
      bctx.arc(x, f.y, f.r, 0, TAU);
      bctx.fill();
    }
    bctx.globalAlpha = 1;

    // 前景叠加层
    fctx.clearRect(0, 0, w, h);
    fctx.globalCompositeOperation = 'lighter';

    const { ax, ay, rx, ry } = this;

    for (const m of this.motes) {
      const depth = (Math.sin(m.ang) + 1) * 0.5; // 0=远 1=近
      const x = ax + Math.cos(m.ang) * rx * m.rad;
      const y =
        ay + Math.sin(m.ang) * ry * m.ratio * m.rad + Math.cos(this.clock * 0.6 + m.ph) * 9;
      const a = m.a * (0.25 + depth * 0.75);
      const size = m.size * (0.7 + depth * 0.6);
      fctx.globalAlpha = a * 0.16;
      fctx.fillStyle = '#ffcf7a';
      fctx.beginPath();
      fctx.arc(x, y, size * 2.7, 0, TAU);
      fctx.fill();
      fctx.globalAlpha = a;
      fctx.beginPath();
      fctx.arc(x, y, size, 0, TAU);
      fctx.fill();
    }

    // 火花：加色混合 + 速度方向拖尾，才有真实烟花的"光线"感
    for (const s of this.sparks) {
      if (s.life <= 0 || s.kind !== 0) continue;
      const k = s.life / s.max;
      fctx.globalAlpha = k * k;
      fctx.strokeStyle = s.color;
      fctx.lineWidth = s.size * (0.55 + k * 0.7);
      fctx.beginPath();
      fctx.moveTo(s.x, s.y);
      fctx.lineTo(s.x - s.vx * 0.042, s.y - s.vy * 0.042);
      fctx.stroke();
    }

    // 金箔彩带：普通混合，否则加色会把金色冲成纯白
    fctx.globalCompositeOperation = 'source-over';
    for (const s of this.sparks) {
      if (s.life <= 0 || s.kind !== 1) continue;
      const k = s.life / s.max;
      fctx.globalAlpha = Math.min(1, k * 1.8);
      fctx.fillStyle = s.color;
      fctx.save();
      fctx.translate(s.x, s.y);
      fctx.rotate(s.rot);
      fctx.fillRect(-s.size * 0.5, -s.size * 0.16, s.size, s.size * 0.32);
      fctx.restore();
    }

    fctx.globalAlpha = 1;
  }
}
