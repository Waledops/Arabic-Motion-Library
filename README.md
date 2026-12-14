# Arabic Motion Library (70 Short-Form 9:16 Templates)

A modular library of **70 animated Arabic RTL motion graphics templates** (57 2D editorial + 13 3D & physics) built natively for **9:16 short-form video** (YouTube Shorts, Reels, TikTok) on HTML5 Canvas 2D at 60fps.

## Official Brand System
- **Palette (60 / 30 / 10):**
  - **Navy (`#14213D`) & Slate (`#3A506B`)** — 60% backgrounds, surfaces, and secondary structure
  - **Cream (`#F4EDE0`)** — 30% primary typography and light contrast
  - **Coral (`#FF6B5B`)** — 10% focal accents, badges, highlights, and winners
- **Background:** Pre-baked procedural fine editorial paper/linen texture over a Navy radial spotlight (`MG.drawBg`)
- **Containers:** **Soft Tonal Glass** (`MG.drawGlass`) — borderless translucent tonal fill with subtle top inner luminance (zero harsh gray outlines)
- **Typography:** `Tajawal ExtraBold` (Display) × `Segoe UI Semibold` (Sub) with native RTL direction and automatic width-fitting (`MG.drawHeader`, `MG.drawDisplay`, `MG.drawSub`)
- **Layout Discipline:** Strict **8% horizontal margins** (`L.L` to `L.R`) and **16% bottom Shorts safe-zone clearance** (`y <= 0.84 * h`)

## Quick Start
- Open `index.html` (modular) or `arabic_motion_library_standalone.html` (single-file bundle) in any modern browser.
- Use `←` / `→` arrow keys to browse all 70 templates, `Space` to Play/Pause, and `R` to Replay.
- Toggle **Margin Grid** and **Shorts Safe Zone** overlays in the top toolbar.

## Architecture (Agent-Friendly Editing)
Each pack registers 10 self-contained templates via `MG.register([...])`:

| File | Category | Templates | Count |
| :--- | :--- | :--- | :---: |
| `engine.js` | Core Brand Engine | Colors, paper texture, glass containers, RTL typography, 3D helpers | — |
| `pack1.js` | Comparisons & Ratios (`مقارنات ونسب`) | `#01`–`#10` (2D) | 10 |
| `pack2.js` | Systems & Flows (`أنظمة وتدفقات`) | `#11`–`#20` (2D) | 10 |
| `pack3.js` | Data & Growth (`بيانات ونمو`) | `#21`–`#30` (2D) | 10 |
| `pack4.js` | Editorial & Concepts (`نصوص ومفاهيم`) | `#31`–`#40` (2D) | 10 |
| `pack5.js` | 3D & Physics (`ثلاثي الأبعاد وفيزياء`) | `#41`–`#50` (3D) | 10 |
| `pack6.js` | Hooks & Pacing (`خطافات وإيقاع`) | `#51`–`#60` (2D) | 10 |
| `pack7.js` | Metaphors & Visuals (`استعارات وبصريات`) | `#61`–`#70` (2D + 3D) | 10 |

### How an AI Agent Can Customize Templates for a Video Edit
1. Read `useCase` and `titleEn`/`titleAr` across `pack1.js`–`pack7.js` (or `EDIT_TIPS` in `index.html`) to pick the best template IDs for each beat of a script.
2. Duplicate or edit the chosen template's `render(ctx, w, h, t)` function to swap Arabic headlines, numbers, labels, bullet points, or `duration`.
3. Render frames deterministically at any resolution (e.g. `1080×1920` at 60fps by stepping `t` from `0` to `duration`) and encode with FFmpeg for your video timeline.
