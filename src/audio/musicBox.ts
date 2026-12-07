/**
 * 背景音乐：WebAudio 实时合成的八音盒版《平安夜》(Silent Night, 1818, 公有领域)
 * ------------------------------------------------------------------
 * 为什么不放 mp3：
 * - 少一个网络请求，微信内置浏览器首屏不会因为音频加载卡住；
 * - 不受 CORS / 自动播放策略之外的资源限制；
 * - 体积为 0，还能按需淡入淡出、循环无缝。
 * 浏览器策略要求：必须在用户手势里创建并 resume AudioContext。
 */

type Note = [midi: number, beat: number, beats: number];

const BEAT = 0.78; // 秒/拍（3/4 拍，约 77 BPM）
const BARS = 8;
const LOOP_BEATS = BARS * 3;

/** 主旋律：每小节 3 拍 */
const MELODY: Note[] = [
  [67, 0, 1], [69, 1, 1], [67, 2, 1],
  [64, 3, 3],
  [67, 6, 1], [69, 7, 1], [67, 8, 1],
  [64, 9, 3],
  [74, 12, 2], [74, 14, 1],
  [71, 15, 3],
  [72, 18, 2], [72, 20, 1],
  [67, 21, 3]
];

/** 和声：C · C · G · C · G · G · F · C */
const CHORDS: number[][] = [
  [48, 55, 64],
  [48, 55, 64],
  [43, 50, 59],
  [48, 55, 64],
  [43, 50, 59],
  [43, 50, 59],
  [41, 48, 57],
  [48, 55, 64]
];

const freq = (midi: number) => 440 * Math.pow(2, (midi - 69) / 12);

export class MusicBox {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private wet: GainNode | null = null;
  private loopTimer: number | null = null;
  private nextLoopAt = 0;

  playing = false;

  private ensure(): AudioContext {
    if (this.ctx) return this.ctx;
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) throw new Error('当前浏览器不支持 WebAudio');
    const ctx = new Ctor();

    const master = ctx.createGain();
    master.gain.value = 0.0001;
    master.connect(ctx.destination);

    // 简单反馈延时，制造教堂/雪夜的空间感
    const delay = ctx.createDelay(1);
    delay.delayTime.value = 0.34;
    const fb = ctx.createGain();
    fb.gain.value = 0.26;
    const tone = ctx.createBiquadFilter();
    tone.type = 'lowpass';
    tone.frequency.value = 2400;
    const wet = ctx.createGain();
    wet.gain.value = 0.34;

    wet.connect(delay);
    delay.connect(tone);
    tone.connect(fb);
    fb.connect(delay);
    tone.connect(master);

    this.ctx = ctx;
    this.master = master;
    this.wet = wet;
    return ctx;
  }

  /** 八音盒音色：三角波基频 + 正弦泛音，快起音慢衰减 */
  private bell(at: number, midi: number, dur: number, peak: number) {
    const ctx = this.ctx;
    if (!ctx || !this.master || !this.wet) return;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(peak, at + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);

    const o1 = ctx.createOscillator();
    o1.type = 'triangle';
    o1.frequency.value = freq(midi);

    const o2 = ctx.createOscillator();
    o2.type = 'sine';
    o2.frequency.value = freq(midi + 12);

    const g2 = ctx.createGain();
    g2.gain.value = 0.34;

    o1.connect(g);
    o2.connect(g2);
    g2.connect(g);
    g.connect(this.master);
    g.connect(this.wet);

    o1.start(at);
    o2.start(at);
    o1.stop(at + dur + 0.05);
    o2.stop(at + dur + 0.05);
  }

  /** 弦垫：柔和长音，把和声铺厚 */
  private pad(at: number, midis: number[], dur: number) {
    const ctx = this.ctx;
    if (!ctx || !this.master || !this.wet) return;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.linearRampToValueAtTime(0.055, at + 0.6);
    g.gain.linearRampToValueAtTime(0.0001, at + dur);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 1200;
    g.connect(lp);
    lp.connect(this.master);
    lp.connect(this.wet);

    for (const m of midis) {
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.value = freq(m);
      o.detune.value = (Math.random() - 0.5) * 7;
      o.connect(g);
      o.start(at);
      o.stop(at + dur + 0.1);
    }
  }

  private scheduleLoop(at: number) {
    const ctx = this.ctx;
    if (!ctx || !this.playing) return;

    for (const [m, beat, len] of MELODY) {
      this.bell(at + beat * BEAT, m, Math.max(0.55, len * BEAT * 0.95), 0.1);
    }
    for (let b = 0; b < BARS; b++) {
      this.pad(at + b * 3 * BEAT, CHORDS[b], 3 * BEAT);
      // 高音点缀，让长音段落不空
      const spark = [76, 79, 84, 79][b % 4];
      this.bell(at + (b * 3 + 2) * BEAT, spark, 1.4, 0.035);
    }

    const loopMs = LOOP_BEATS * BEAT * 1000;
    this.nextLoopAt = at + LOOP_BEATS * BEAT;
    this.loopTimer = window.setTimeout(
      () => this.scheduleLoop(this.nextLoopAt),
      Math.max(200, loopMs - 120)
    );
  }

  async enable(): Promise<void> {
    const ctx = this.ensure();
    if (ctx.state === 'suspended') await ctx.resume();
    if (this.playing) return;
    this.playing = true;
    const now = ctx.currentTime;
    const master = this.master;
    if (master) {
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), now);
      master.gain.linearRampToValueAtTime(0.34, now + 1.6);
    }
    this.scheduleLoop(now + 0.15);
  }

  disable() {
    if (!this.playing) return;
    this.playing = false;
    if (this.loopTimer !== null) {
      clearTimeout(this.loopTimer);
      this.loopTimer = null;
    }
    const ctx = this.ctx;
    const master = this.master;
    if (ctx && master) {
      const now = ctx.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), now);
      master.gain.linearRampToValueAtTime(0.0001, now + 0.7);
    }
  }

  /** 点星星时的上扬铃音（仅在用户已开启声音后触发） */
  chime() {
    if (!this.playing || !this.ctx) return;
    const t = this.ctx.currentTime + 0.02;
    [72, 76, 79, 84, 88].forEach((m, i) => {
      this.bell(t + i * 0.085, m, 1.4, 0.075);
    });
  }

  /** 开礼物的小拨弦 */
  pluck() {
    if (!this.playing || !this.ctx) return;
    const t = this.ctx.currentTime + 0.01;
    this.bell(t, 79, 0.7, 0.07);
    this.bell(t + 0.1, 84, 0.9, 0.055);
  }

  suspend() {
    if (this.ctx && this.playing) void this.ctx.suspend();
  }

  resume() {
    if (this.ctx && this.playing) void this.ctx.resume();
  }
}
