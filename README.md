# Arabic Motion Library (120 Short-Form 9:16 Templates)

A complete, modular library of **120 animated Arabic RTL motion graphics templates** built natively for **9:16 short-form video** (YouTube Shorts, Reels, TikTok) on HTML5 Canvas 2D at 60fps:
- **70 Full-Screen Cutaways** (`57 2D` + `13 3D & Physics`) — rich B-roll visual explanations on a textured Brand Dark canvas.
- **50 Shape-Diverse Talking-Head Overlays** (`35 2D` + `15 Open-Air 3D`) — frameless numbers, circular gauges, independent floating pills, hairline pointers, and open-air 3D objects designed to float cleanly over live talking-head footage (lower chest band, bottom, or top).

## Official Brand System
- **Palette (60 / 30 / 10):**
  - **Navy (`#14213D`) & Slate (`#3A506B`)** — 60% backgrounds, surfaces, and secondary structure
  - **Cream (`#F4EDE0`)** — 30% primary typography and light contrast
  - **Coral (`#FF6B5B`)** — 10% focal accents, badges, highlights, and winners
- **Background (Full-Screen):** Pre-baked procedural fine editorial paper/linen texture over a Navy radial spotlight (`MG.drawBg`)
- **Containers:** **Soft Tonal Glass** (`MG.drawGlass` / `OV.drawDisc`) — borderless translucent tonal fill with subtle top inner luminance (zero harsh gray outlines)
- **Typography:** `Tajawal ExtraBold` (Display) × `Segoe UI Semibold` (Sub) with native RTL direction and automatic width-fitting
- **Layout Discipline:** Strict **8% horizontal margins** (`L.L` to `L.R`) and **16% bottom Shorts safe-zone clearance**

## Quick Start
- Open `index.html` (modular 120-template studio) or `arabic_motion_library_standalone.html` (single-file bundle) in any browser.
- Switch between **`Full-Screen Cutaways (70)`** and **`Talking-Head Overlays (50)`** at the top.
- Use `←` / `→` arrow keys to browse, `Space` to Play/Pause, and `R` to Replay.

## Architecture (Agent-Friendly Editing)

### Part 1: Full-Screen Cutaways (`70 templates`, `window.MG`)
| File | Category | Templates | Count |
| :--- | :--- | :--- | :---: |
| `engine.js` | Full-Screen Brand Engine | Colors, paper texture, glass containers, RTL typography, 3D helpers | — |
| `pack1.js` | Comparisons & Ratios (`مقارنات ونسب`) | `#01`–`#10` (2D) | 10 |
| `pack2.js` | Systems & Flows (`أنظمة وتدفقات`) | `#11`–`#20` (2D) | 10 |
| `pack3.js` | Data & Growth (`بيانات ونمو`) | `#21`–`#30` (2D) | 10 |
| `pack4.js` | Editorial & Concepts (`نصوص ومفاهيم`) | `#31`–`#40` (2D) | 10 |
| `pack5.js` | 3D & Physics (`ثلاثي الأبعاد وفيزياء`) | `#41`–`#50` (3D) | 10 |
| `pack6.js` | Hooks & Pacing (`خطافات وإيقاع`) | `#51`–`#60` (2D) | 10 |
| `pack7.js` | Metaphors & Visuals (`استعارات وبصريات`) | `#61`–`#70` (2D + 3D) | 10 |

### Part 2: Shape-Diverse Talking-Head Overlays (`50 templates`, `window.OV`)
| File | Category | Templates | Count |
| :--- | :--- | :--- | :---: |
| `overlays/overlay_engine.js` | Overlay Brand Engine | Frameless text shadows, circular discs, soft scrims, 3D helpers | — |
| `overlays/ov_pack1.js` | Stats & Rings (`أرقام ومؤشرات`) | `#01`–`#10` (2D) | 10 |
| `overlays/ov_pack2.js` | Pills & Flows (`خطوات وتدفقات`) | `#11`–`#20` (2D) | 10 |
| `overlays/ov_pack3.js` | Pointers & Charts (`رسوم وتنبيهات`) | `#21`–`#30` (2D) | 10 |
| `overlays/ov_pack4.js` | Metaphors + 3D (`استعارات + 3D`) | `#31`–`#40` (5× 2D + 5× 3D) | 10 |
| `overlays/ov_pack5.js` | Open-Air 3D (`3D حر بدون إطار`) | `#41`–`#50` (10× Open-Air 3D) | 10 |

### How an AI Agent Uses This Library
1. **Talking-head segments:** Pick from `overlays/ov_pack1.js`–`ov_pack5.js` (transparent alpha, anchored over the speaker's lower chest band `anchorY = h * 0.625`, bottom, or top).
2. **Full-screen B-roll cutaways:** Pick from `pack1.js`–`pack7.js` for deep visual explanations.
3. Swap the Arabic copy, numbers, or duration inside the chosen `render(...)` function and render deterministically at `1080×1920` (60fps) for your video timeline.
