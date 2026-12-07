# MERRY CHRISTMAS · 极光圣诞夜

手机端优先（9:16）的圣诞互动 H5，为竖屏录屏 / 抖音发布而做。
深蓝星空 + 动态极光 + 雪山小屋 + 一棵由 13 层针叶裙边和 72 颗灯珠组成的圣诞树，
点树顶的星星会触发整屏烟花与金箔雨。

技术栈：Vue 3 + TypeScript + Vite（无任何运行时第三方依赖，仅 `vue`）。

## 启动

```bash
npm install
npm run dev        # http://localhost:5173  （已开启 host，可用手机访问局域网 IP）
```

生产构建与预览：

```bash
npm run build      # 含 vue-tsc 类型检查
npm run preview    # 预览 dist
npm run typecheck  # 单独跑类型检查
```

部署：推送到 `main` 后由 `.github/workflows/deploy.yml` 自动构建并发布到
GitHub Pages（`https://<user>.github.io/<repo>/`，`base` 已按仓库名注入）。

## 目录结构

```
src/
├─ App.vue                 页面编排：分层、文案、控制条、交互入口
├─ components/
│  ├─ Landscape.vue        极光 + 四层雪山 + 雪中小屋 + 松林（纯静态 SVG）
│  ├─ ChristmasTree.vue    圣诞树 SVG、灯串/装饰球/礼物盒的可点击区域
│  └─ BlessingCard.vue     开礼物后的祝福卡
├─ scene/
│  ├─ tree.ts              树的几何生成（种子随机，加载时算一次）
│  └─ engine.ts            Canvas 粒子引擎（单 RAF 驱动双画布）
├─ audio/musicBox.ts       WebAudio 实时合成的八音盒版《平安夜》
└─ styles/global.scss      设计令牌、重置、共享关键帧
```

## 分层与渲染策略

| 层 | 实现 | 为什么 |
| --- | --- | --- |
| 天空 | CSS 渐变 | 一次绘制 |
| 极光 | CSS 径向渐变 + mask，只动 `transform/opacity` | 走合成层，不触发重绘 |
| 雪山/小屋/松林 | SVG | 静态，画一次 |
| 星空 / 飘雪 / 金尘 | Canvas（背景画布） | 粒子量大，DOM 会爆 |
| 文字 / 圣诞树 / 礼物 | DOM + SVG | 需要语义与可点击 |
| 烟花 / 金箔 / 环绕金尘 | Canvas（前景画布，加色混合） | 与树的前后景层次 |

两块画布由**同一个** `requestAnimationFrame` 循环驱动。

## 性能取舍

- 粒子在构造时全部预分配进对象池，循环内不 `new`、不增删数组。
- `delta time` 统一驱动，并夹紧到 50ms，切后台回来不会瞬移。
- DPR 上限：窄屏 1.5、宽屏 2，避免高 DPR 机型被像素填充拖垮。
- `visibilitychange` 暂停 / 恢复动画；音频同步挂起。
- `prefers-reduced-motion` 下降低粒子量、关闭环绕与位移极光。
- `hardwareConcurrency <= 4` 或 `deviceMemory <= 3` 自动降级。
- 标题按实测字宽做 `scale` 兜底，任何机型 / 字体回退都不会横向溢出。

## 交互

| 操作 | 反馈 |
| --- | --- |
| 点树顶星星 | 全屏烟花编排（时间轴驱动，无定时器）+ 金光闪 + 铃音 |
| 点礼物盒 | 掀盖 + 溢光 + 随机祝福卡 + 礼盒位置升起一朵小烟花 |
| 点空白 | 该位置小型烟花 |
| 左下按钮 | 背景音乐开关（必须用户点击，符合自动播放策略） |
| 右下按钮 | 重新播放庆祝动画 |

音乐是 WebAudio 实时合成的八音盒版《平安夜》（1818，公有领域），
不加载音频文件，首屏零额外请求。
