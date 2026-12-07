<script setup lang="ts">
/**
 * 背景舞台：极光 + 四层雪山 + 雪中小屋 + 松林剪影
 * 静态 SVG（只让极光的 transform/opacity 动），移动端几乎零绘制开销。
 */

type Pine = { d: string; o: number };

function pine(x: number, y: number, h: number, w: number): string {
  const top = y - h;
  const p = (n: number) => Math.round(n * 10) / 10;
  return (
    `M${p(x)},${p(top)} ` +
    `L${p(x + w * 0.3)},${p(top + h * 0.3)} L${p(x + w * 0.14)},${p(top + h * 0.3)} ` +
    `L${p(x + w * 0.56)},${p(top + h * 0.62)} L${p(x + w * 0.34)},${p(top + h * 0.62)} ` +
    `L${p(x + w)},${p(top + h)} L${p(x + w * 0.09)},${p(top + h)} ` +
    `L${p(x + w * 0.09)},${p(y)} L${p(x - w * 0.09)},${p(y)} L${p(x - w * 0.09)},${p(top + h)} ` +
    `L${p(x - w)},${p(top + h)} L${p(x - w * 0.34)},${p(top + h * 0.62)} L${p(x - w * 0.56)},${p(top + h * 0.62)} ` +
    `L${p(x - w * 0.14)},${p(top + h * 0.3)} L${p(x - w * 0.3)},${p(top + h * 0.3)} Z`
  );
}

const pines: Pine[] = [
  { d: pine(26, 300, 66, 21), o: 0.9 },
  { d: pine(58, 302, 46, 15), o: 0.7 },
  { d: pine(92, 296, 32, 11), o: 0.5 },
  { d: pine(150, 292, 26, 9), o: 0.35 },
  { d: pine(330, 258, 30, 10), o: 0.5 },
  { d: pine(352, 262, 54, 17), o: 0.8 },
  { d: pine(384, 268, 38, 13), o: 0.62 }
];
</script>

<template>
  <div class="landscape" aria-hidden="true">
    <div class="aurora">
      <span class="veil v1"></span>
      <span class="veil v2"></span>
      <span class="veil v3"></span>
      <span class="curtain"></span>
    </div>

    <svg class="ridge" viewBox="0 0 400 320" preserveAspectRatio="xMidYMax slice">
      <g mask="url(#ridgeMask)">
      <defs>
        <linearGradient id="farGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#5b9db6" stop-opacity="0.5" />
          <stop offset="46%" stop-color="#31708c" stop-opacity="0.42" />
          <stop offset="100%" stop-color="#123248" stop-opacity="0.55" />
        </linearGradient>
        <linearGradient id="peakGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#3a7d97" stop-opacity="0.9" />
          <stop offset="38%" stop-color="#1f556e" stop-opacity="0.92" />
          <stop offset="100%" stop-color="#0b2437" stop-opacity="0.96" />
        </linearGradient>
        <linearGradient id="midGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#1c5a5f" />
          <stop offset="55%" stop-color="#0b3038" />
          <stop offset="100%" stop-color="#051720" />
        </linearGradient>
        <linearGradient id="mistGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#9fe6e0" stop-opacity="0" />
          <stop offset="45%" stop-color="#9fe6e0" stop-opacity="0.16" />
          <stop offset="100%" stop-color="#9fe6e0" stop-opacity="0" />
        </linearGradient>
        <radialGradient id="horizonGlow">
          <stop offset="0%" stop-color="#3fd6b4" stop-opacity="0.3" />
          <stop offset="55%" stop-color="#25839a" stop-opacity="0.12" />
          <stop offset="100%" stop-color="#1a5a74" stop-opacity="0" />
        </radialGradient>
        <linearGradient id="ridgeFade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#fff" stop-opacity="0.1" />
          <stop offset="20%" stop-color="#fff" stop-opacity="0.62" />
          <stop offset="45%" stop-color="#fff" stop-opacity="0.95" />
          <stop offset="62%" stop-color="#fff" stop-opacity="1" />
        </linearGradient>
        <mask id="ridgeMask" maskUnits="userSpaceOnUse" x="0" y="0" width="400" height="320">
          <rect x="0" y="0" width="400" height="320" fill="url(#ridgeFade)" />
        </mask>
        <radialGradient id="lampGlow">
          <stop offset="0%" stop-color="#ffd18c" stop-opacity="0.75" />
          <stop offset="38%" stop-color="#ffab4d" stop-opacity="0.24" />
          <stop offset="100%" stop-color="#ff9b3d" stop-opacity="0" />
        </radialGradient>
      </defs>

      <g transform="translate(0,-46)">
      <!-- 最远山脉：只留一点青色轮廓，做空气透视 -->
      <path
        d="M0,184 L28,150 L54,172 L82,130 L108,158 L136,138 L162,166 L190,136 L218,162 L246,140 L274,164 L302,142 L330,164 L356,146 L400,168 L400,320 L0,320 Z"
        fill="url(#farGrad)"
      />

      <!-- 第二层：带雪线的山脊 -->
      <path
        d="M0,206 L24,178 L44,192 L72,150 L96,176 L118,158 L140,182 L166,152 L190,180 L214,160 L238,184 L262,156 L286,180 L310,162 L336,184 L362,164 L386,182 L400,172 L400,320 L0,320 Z"
        fill="url(#peakGrad)"
      />
      <g fill="#e8fbf6" opacity="0.5">
        <path d="M72,150 L58,168 L65,163 L72,170 L79,162 L86,167 Z" />
        <path d="M166,152 L153,168 L160,164 L166,171 L173,163 L179,167 Z" />
        <path d="M82,130 L70,147 L77,142 L82,149 L89,141 L95,146 Z" opacity="0.6" />
        <path d="M262,156 L250,172 L257,167 L262,174 L269,166 L275,170 Z" />
        <path d="M310,162 L298,177 L305,173 L310,179 L317,172 L323,176 Z" opacity="0.75" />
      </g>

      </g>

      <ellipse cx="205" cy="234" rx="270" ry="56" fill="url(#horizonGlow)" />

      <!-- 中景丘陵 -->
      <path
        d="M0,250 C28,238 56,256 88,246 C124,235 150,258 186,248 C222,238 248,260 284,250 C318,240 344,258 374,248 C386,244 394,247 400,245 L400,320 L0,320 Z"
        fill="url(#midGrad)"
      />
      <path
        d="M0,250 C28,238 56,256 88,246 C124,235 150,258 186,248 C222,238 248,260 284,250 C318,240 344,258 374,248 C386,244 394,247 400,245"
        fill="none"
        stroke="#93ecd8"
        stroke-width="1"
        opacity="0.14"
      />
      <rect x="0" y="238" width="400" height="46" fill="url(#mistGrad)" />

      <!-- 雪中小屋 -->
      <g class="cabin">
        <ellipse cx="30" cy="252" rx="54" ry="36" fill="url(#lampGlow)" />
        <rect x="17" y="246" width="26" height="18" fill="#16292c" />
        <rect x="19" y="248" width="10" height="16" fill="#0f1f22" />
        <path d="M12,246 L30,232 L48,246 Z" fill="#102024" />
        <path d="M12,246 L30,232 L48,246 L44,246 L30,236 L16,246 Z" fill="#d8f0ea" opacity="0.5" />
        <rect x="38" y="233" width="3.4" height="8" fill="#16292c" />
        <rect x="33" y="240" width="4.4" height="4.6" rx="0.6" fill="#ffd08a" />
        <rect x="21" y="250" width="4.6" height="4.6" rx="0.6" fill="#ffc978" />
        <rect x="21.6" y="250.6" width="3.4" height="3.4" rx="0.4" fill="#fff0cf" opacity="0.8" />
        <circle class="smoke s1" cx="41" cy="227" r="3" fill="#cfe6e2" />
        <circle class="smoke s2" cx="41" cy="227" r="3" fill="#cfe6e2" />
        <circle class="smoke s3" cx="41" cy="227" r="3" fill="#cfe6e2" />
      </g>
      <ellipse cx="372" cy="268" rx="30" ry="20" fill="url(#lampGlow)" opacity="0.7" />

      <!-- 松林 -->
      <path v-for="(p, i) in pines" :key="i" :d="p.d" fill="#04120f" :opacity="p.o" />

      </g>

      <!-- 近景雪坡 -->
      <path
        d="M0,290 C44,276 84,296 128,286 C174,275 212,298 256,288 C300,278 336,296 376,287 C388,284 396,287 400,286 L400,320 L0,320 Z"
        fill="#04100e"
      />
      <path
        d="M0,290 C44,276 84,296 128,286 C174,275 212,298 256,288 C300,278 336,296 376,287 C388,284 396,287 400,286"
        fill="none"
        stroke="#a8f0de"
        stroke-width="1.1"
        opacity="0.1"
      />
    </svg>
  </div>
</template>

<style scoped>
.landscape {
  position: absolute;
  inset: 0;
  pointer-events: none;
  overflow: hidden;
}

/* ---------------- 极光 ---------------- */
.aurora {
  position: absolute;
  left: -12%;
  right: -12%;
  top: -8%;
  height: 74%;
}

.veil {
  position: absolute;
  inset: 0;
  mix-blend-mode: screen;
  will-change: transform, opacity;
  backface-visibility: hidden;
}

.v1 {
  background:
    radial-gradient(
      56% 52% at 50% 56%,
      rgba(72, 255, 205, 0.42) 0%,
      rgba(44, 198, 170, 0.2) 42%,
      rgba(30, 140, 150, 0.06) 62%,
      transparent 78%
    ),
    linear-gradient(
      178deg,
      rgba(40, 210, 180, 0) 40%,
      rgba(46, 226, 190, 0.16) 78%,
      rgba(40, 200, 190, 0) 100%
    );
  -webkit-mask-image: radial-gradient(62% 66% at 50% 56%, #000 0%, rgba(0, 0, 0, 0.4) 54%, transparent 80%);
  mask-image: radial-gradient(62% 66% at 50% 56%, #000 0%, rgba(0, 0, 0, 0.4) 54%, transparent 80%);
  animation: auroraDriftA 36s ease-in-out infinite;
}

.v2 {
  background: radial-gradient(
    44% 62% at 28% 52%,
    rgba(38, 214, 200, 0.34) 0%,
    rgba(26, 128, 158, 0.16) 48%,
    transparent 74%
  );
  -webkit-mask-image: radial-gradient(50% 68% at 30% 52%, #000 0%, transparent 78%);
  mask-image: radial-gradient(50% 68% at 30% 52%, #000 0%, transparent 78%);
  animation: auroraDriftB 48s ease-in-out infinite;
  animation-delay: -12s;
}

.v3 {
  background: radial-gradient(
    46% 54% at 72% 44%,
    rgba(120, 148, 255, 0.26) 0%,
    rgba(78, 96, 190, 0.12) 46%,
    transparent 72%
  );
  -webkit-mask-image: radial-gradient(52% 60% at 72% 44%, #000 0%, transparent 78%);
  mask-image: radial-gradient(52% 60% at 72% 44%, #000 0%, transparent 78%);
  animation: auroraDriftA 62s ease-in-out infinite reverse;
  animation-delay: -20s;
}

/* 竖直光帘：极光的丝状结构，mask 收边避免硬条纹 */
.curtain {
  position: absolute;
  left: 6%;
  right: 6%;
  top: 2%;
  height: 64%;
  background: repeating-linear-gradient(
    97deg,
    rgba(168, 255, 232, 0.1) 0 2.5px,
    rgba(168, 255, 232, 0) 2.5px 13px
  );
  -webkit-mask-image: radial-gradient(46% 58% at 50% 50%, #000 0%, transparent 74%);
  mask-image: radial-gradient(46% 58% at 50% 50%, #000 0%, transparent 74%);
  animation: auroraDriftB 54s ease-in-out infinite;
  animation-delay: -6s;
  mix-blend-mode: screen;
  will-change: transform, opacity;
}

/* ---------------- 山脊 ---------------- */
.ridge {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  width: 100%;
  height: 66%;
}

.cabin .smoke {
  transform-box: fill-box;
  transform-origin: center;
  animation: smokeRise 7s ease-out infinite;
  opacity: 0;
}

.smoke.s2 {
  animation-delay: 2.3s;
}

.smoke.s3 {
  animation-delay: 4.6s;
}
</style>
