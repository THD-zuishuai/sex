/**
 * 圣诞树几何模型（纯函数 + 种子随机，只在模块加载时计算一次）
 * ------------------------------------------------------------------
 * 一颗"精致"的树不能是三角形，这里用 13 层带下垂弧线与锯齿轮廓的
 * 针叶裙边叠出体积，再用一条等距螺旋排布 72 颗灯珠（含前后景深度），
 * 所有坐标写死在 400×676 的 viewBox 里，随容器等比缩放。
 * 1.69 的长宽比是为 9:16 竖屏准备的：宽度受限时也能把画面纵向撑满。
 */

export const VIEW = { w: 400, h: 676 };

const CX = 200;
const APEX_Y = 40;
const BASE_Y = 640;
const MAX_HW = 168;
/** 半径收敛指数：<1 让中上部更饱满，避免"细长尖角" */
const CONE_POW = 0.84;
const TIER_STEP = 47;

export type TierShape = { body: string; rim: string };

export type Bulb = {
  x: number;
  y: number;
  r: number;
  color: string;
  delay: number;
  dur: number;
  front: boolean;
};

export type Ornament = {
  x: number;
  y: number;
  r: number;
  top: string;
  bottom: string;
  delay: number;
  dur: number;
};

export type Gem = { x: number; y: number; r: number; delay: number; dur: number; o: number };

export type GiftSpec = {
  id: number;
  x: number;
  y: number;
  w: number;
  h: number;
  lid: number;
  body: string;
  bodyDark: string;
  ribbon: string;
  bow: string;
  delay: number;
};

export type TreeModel = {
  back: string;
  tiers: TierShape[];
  bulbs: Bulb[];
  ornaments: Ornament[];
  gems: Gem[];
  garland: string;
  gifts: GiftSpec[];
  star: { cx: number; cy: number; path: string; rays: string[] };
};

/** mulberry32：确定性 PRNG，保证每次刷新树的形态一致（UI 稳定不跳变） */
function seeded(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const f = (n: number) => Math.round(n * 10) / 10;

function halfWidth(y: number): number {
  const t = Math.min(1, Math.max(0, (y - APEX_Y) / (BASE_Y - APEX_Y)));
  return MAX_HW * Math.pow(t, CONE_POW);
}

/** 单层裙边：左右两条二次曲线 + 下缘锯齿（锯齿即针叶轮廓） */
function tierPath(yB: number, hw: number, h: number, sag: number, rnd: () => number): TierShape {
  const left = CX - hw;
  const right = CX + hw;
  const topY = yB - h;
  const c1 = `Q${f(CX - hw * 0.46)},${f(yB - h * 0.9)} ${CX},${f(topY)}`;
  const c2 = `Q${f(CX + hw * 0.46)},${f(yB - h * 0.9)} ${f(right)},${f(yB)}`;

  const rim = `M${f(left)},${f(yB)} ${c1} ${c2}`;

  const teeth = Math.max(6, Math.round(hw / 6.2));
  let body = `M${f(left)},${f(yB)} ${c1} ${c2} `;
  for (let i = 1; i <= teeth; i++) {
    const t = i / teeth;
    const x = right - 2 * hw * t;
    const dx = (x - CX) / hw;
    const edge = yB + sag * (1 - dx * dx);
    const spike = i % 2 === 0 ? 0 : 6 + rnd() * 9;
    body += `L${f(x)},${f(edge + spike)} `;
  }
  return { body: `${body}Z`, rim };
}

function buildBack(rnd: () => number): string {
  const pts: Array<[number, number]> = [];
  for (let y = BASE_Y; y > 76; y -= 42) {
    const jitter = (rnd() - 0.5) * 7;
    pts.push([CX - halfWidth(y) * 0.99 + jitter, y]);
  }
  pts.push([CX, APEX_Y + 26]);
  for (let y = 76; y <= BASE_Y; y += 42) {
    const jitter = (rnd() - 0.5) * 7;
    pts.push([CX + halfWidth(y) * 0.99 + jitter, y]);
  }
  return `M${pts.map((p) => `${f(p[0])},${f(p[1])}`).join(' L')} Z`;
}

function starPath(cx: number, cy: number, outer: number, inner: number): string {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 === 0 ? outer : inner;
    pts.push(`${f(cx + Math.cos(a) * rad)},${f(cy + Math.sin(a) * rad)}`);
  }
  return `M${pts.join(' L')} Z`;
}

function build(): TreeModel {
  const rnd = seeded(20261225);
  const tiers: TierShape[] = [];

  // 由下往上：DOM 顺序实现前后遮挡（上层压住下层）
  for (let i = 0; i < 13; i++) {
    const yB = BASE_Y - i * TIER_STEP;
    const scallop = 1 + (i % 2 ? -0.035 : 0.035) + (rnd() - 0.5) * 0.03;
    const hw = halfWidth(yB) * scallop;
    // 顶部几层收短，避免在星星上方留下一根细尖刺
    const h = Math.min(74 + hw * 0.14, yB - 62);
    const sag = 7 + 6 * (1 - i / 13);
    tiers.push(tierPath(yB, hw, h, sag, rnd));
  }

  const bulbs: Bulb[] = [];
  const garlandPts: string[] = [];
  const BULBS = 72;
  const TURNS = 7.6;

  for (let k = 0; k < BULBS; k++) {
    const u = k / (BULBS - 1);
    const y = 608 - u * 536;
    const angle = u * TURNS * Math.PI * 2;
    const hw = halfWidth(y) * 0.93;
    const x = CX + Math.sin(angle) * hw;
    const depth = Math.cos(angle); // 1 = 正前方, -1 = 背面
    const front = depth > -0.15;
    const pick = rnd();
    const color =
      pick < 0.5 ? '#ffd88a' : pick < 0.68 ? '#fff3d4' : pick < 0.85 ? '#ff5568' : '#57e3a4';
    bulbs.push({
      x: f(x),
      y: f(y),
      r: f(1.9 + 1.4 * (depth * 0.5 + 0.5) + rnd() * 0.5),
      color,
      delay: f(rnd() * 7),
      dur: f(2.2 + rnd() * 2.8),
      front
    });
    if (front) garlandPts.push(`${f(x)},${f(y)}`);
  }

  const ornaments: Ornament[] = [];
  const palette = [
    { top: '#ff8d9c', bottom: '#a81b31' },
    { top: '#ffe9b0', bottom: '#b57a1e' },
    { top: '#8ff0c0', bottom: '#0f6349' },
    { top: '#ffd0da', bottom: '#8e1428' }
  ];
  for (let i = 0; i < 18; i++) {
    const u = 0.04 + (i / 18) * 0.82;
    const y = 604 - u * 520;
    const hw = halfWidth(y) * 0.84;
    const a = rnd() * Math.PI * 2;
    if (Math.cos(a) < -0.45) continue;
    const p = palette[i % palette.length];
    ornaments.push({
      x: f(CX + Math.sin(a) * hw),
      y: f(y + (rnd() - 0.5) * 12),
      r: f(7.2 + rnd() * 3.8),
      top: p.top,
      bottom: p.bottom,
      delay: f(rnd() * 5),
      dur: f(3.4 + rnd() * 3.4)
    });
  }

  // 树体内部的细碎光点：增加"由粒子组成"的质感
  const gems: Gem[] = [];
  for (let i = 0; i < 58; i++) {
    const y = 80 + rnd() * 520;
    const hw = halfWidth(y) * 0.88;
    gems.push({
      x: f(CX + (rnd() * 2 - 1) * hw),
      y: f(y),
      r: f(0.7 + rnd() * 1.2),
      delay: f(rnd() * 9),
      dur: f(5 + rnd() * 6),
      o: f(0.25 + rnd() * 0.45)
    });
  }

  const gifts: GiftSpec[] = [
    {
      id: 0,
      x: 78,
      y: 586,
      w: 78,
      h: 52,
      lid: 14,
      body: '#a82b42',
      bodyDark: '#6d1123',
      ribbon: '#f6d089',
      bow: '#ffe6b4',
      delay: 0
    },
    {
      id: 1,
      x: 152,
      y: 596,
      w: 104,
      h: 46,
      lid: 13,
      body: '#176b52',
      bodyDark: '#0a4736',
      ribbon: '#e8c477',
      bow: '#f9e2ae',
      delay: 1.4
    },
    {
      id: 2,
      x: 252,
      y: 582,
      w: 70,
      h: 58,
      lid: 14,
      body: '#96661a',
      bodyDark: '#5e3f0c',
      ribbon: '#f7dfa8',
      bow: '#fff2cf',
      delay: 0.7
    }
  ];

  const sx = CX;
  const sy = 74;
  const rays: string[] = [];
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4 + Math.PI / 8;
    const long = i % 2 === 0;
    const r1 = long ? 36 : 32;
    const r2 = long ? 72 : 52;
    rays.push(
      `M${f(sx + Math.cos(a) * r1)},${f(sy + Math.sin(a) * r1)} ` +
        `L${f(sx + Math.cos(a) * r2)},${f(sy + Math.sin(a) * r2)}`
    );
  }

  return {
    back: buildBack(rnd),
    tiers,
    bulbs,
    ornaments,
    gems,
    garland: garlandPts.length ? `M${garlandPts.join(' L')}` : '',
    gifts,
    star: { cx: sx, cy: sy, path: starPath(sx, sy, 32, 13.4), rays }
  };
}

export const TREE: TreeModel = build();
