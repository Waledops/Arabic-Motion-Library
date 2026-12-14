// =========================================================================
//  BRAND DARK ENGINE — Official Locked Design System (9:16 Short-Form Arabic)
//  Palette: 60% Navy (#14213D) & Slate (#3A506B), 30% Cream (#F4EDE0), 10% Coral (#FF6B5B)
//  Container: Soft Tonal Glass (borderless translucent fill + top inner highlight)
//  Typography: Tajawal ExtraBold (Display) × Segoe UI Semibold (Sub)
//  Background: Procedural Fine Editorial Paper Texture over Navy Vignette
// =========================================================================

window.MG = (() => {
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const invLerp = (a, b, v) => clamp((v - a) / (b - a), 0, 1);
  const easeOutCubic = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
  const easeOutQuart = t => 1 - Math.pow(1 - clamp(t, 0, 1), 4);
  const easeInOutCubic = t => {
    t = clamp(t, 0, 1);
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  };
  const easeOutBack = (t, s = 1.35) => {
    t = clamp(t, 0, 1);
    return 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2);
  };
  const easeGravityDrop = t => {
    t = clamp(t, 0, 1);
    if (t < 0.76) {
      const u = t / 0.76;
      return u * u;
    }
    const u = (t - 0.76) / 0.24;
    return 1 - Math.sin(u * Math.PI) * 0.055;
  };

  // Locked Official Brand Dark Tokens
  const C = {
    navy: '#14213D',
    navyDeep: '#0D172B',
    navyGlow: '#1F335C',
    slate: '#3A506B',
    slateSoft: '#283B57',
    cream: '#F4EDE0',
    creamMuted: '#B8C4D4',
    creamDim: 'rgba(244, 237, 224, 0.45)',
    coral: '#FF6B5B',
    coralSoft: 'rgba(255, 107, 91, 0.18)',
    coralGlow: 'rgba(255, 107, 91, 0.35)',
    glassFill: 'rgba(244, 237, 224, 0.068)',
    glassFillStrong: 'rgba(58, 80, 107, 0.42)',
    glassTop: 'rgba(244, 237, 224, 0.11)',
    line: 'rgba(244, 237, 224, 0.22)',
    lineStrong: 'rgba(244, 237, 224, 0.48)',
    shadow: 'rgba(6, 11, 24, 0.52)',
  };

  // Pre-baked offscreen fine editorial paper/linen texture tile (256x256)
  let paperPatternCanvas = null;
  function getPaperTile() {
    if (paperPatternCanvas) return paperPatternCanvas;
    const tile = document.createElement('canvas');
    tile.width = 256;
    tile.height = 256;
    const tctx = tile.getContext('2d');
    const img = tctx.createImageData(256, 256);
    const data = img.data;
    let seed = 13379;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    // Subtle micro-grain paper stipple
    for (let i = 0; i < data.length; i += 4) {
      const n = rand();
      const bright = n > 0.5 ? 244 : 14;
      const alpha = Math.round(Math.abs(n - 0.5) * 26); // ultra-fine subtle tooth
      data[i] = bright;
      data[i + 1] = bright === 244 ? 237 : 22;
      data[i + 2] = bright === 244 ? 224 : 42;
      data[i + 3] = alpha;
    }
    tctx.putImageData(img, 0, 0);
    // Faint organic paper fibers
    tctx.strokeStyle = 'rgba(244, 237, 224, 0.035)';
    tctx.lineWidth = 0.7;
    for (let i = 0; i < 42; i++) {
      const x = rand() * 256;
      const y = rand() * 256;
      const len = 8 + rand() * 26;
      const ang = rand() * Math.PI * 2;
      tctx.beginPath();
      tctx.moveTo(x, y);
      tctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
      tctx.stroke();
    }
    paperPatternCanvas = tile;
    return tile;
  }

  let cachedPattern = null;
  let cachedCtx = null;

  function drawBg(ctx, w, h, spotX = 0.5, spotY = 0.34) {
    ctx.fillStyle = C.navy;
    ctx.fillRect(0, 0, w, h);

    // Warm navy editorial vignette spotlight
    const rad = Math.max(w, h) * 0.76;
    const g = ctx.createRadialGradient(w * spotX, h * spotY, 0, w * spotX, h * spotY, rad);
    g.addColorStop(0, C.navyGlow);
    g.addColorStop(0.62, C.navy);
    g.addColorStop(1, C.navyDeep);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // Subtle tactile paper texture overlay
    if (cachedCtx !== ctx || !cachedPattern) {
      cachedPattern = ctx.createPattern(getPaperTile(), 'repeat');
      cachedCtx = ctx;
    }
    ctx.save();
    ctx.fillStyle = cachedPattern;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  // Strict 8% margin geometry helper for 9:16
  function layout(w, h) {
    const s = w / 370;
    const M = w * 0.08;
    return {
      s,
      M,
      L: M,
      R: w - M,
      W: w - M * 2,
      CX: w * 0.5,
      H: h,
    };
  }

  // Locked Font Pairing #02: Tajawal ExtraBold (Display) × Segoe UI Semibold (Sub)
  function drawDisplay(ctx, text, x, y, size, color = C.cream, align = 'right', alpha = 1) {
    if (alpha <= 0.005) return;
    ctx.save();
    ctx.globalAlpha = clamp(alpha, 0, 1);
    ctx.fillStyle = color;
    ctx.direction = 'rtl';
    ctx.font = `800 ${size}px "Tajawal ExtraBold", "Tajawal", "Segoe UI", sans-serif`;
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = align;
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  function drawSub(ctx, text, x, y, size, color = C.creamMuted, align = 'right', alpha = 1) {
    if (alpha <= 0.005) return;
    ctx.save();
    ctx.globalAlpha = clamp(alpha, 0, 1);
    ctx.fillStyle = color;
    ctx.direction = 'rtl';
    ctx.font = `600 ${size}px "Segoe UI Semibold", "Segoe UI", "Tajawal", sans-serif`;
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = align;
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  // Locked Container Style: Soft Tonal Glass (ZERO harsh gray outline!)
  function drawGlass(ctx, x, y, cw, ch, alpha = 1, radius = 20, strong = false) {
    if (alpha <= 0.005) return;
    ctx.save();
    ctx.globalAlpha = clamp(alpha, 0, 1);
    ctx.fillStyle = strong ? C.glassFillStrong : C.glassFill;
    ctx.beginPath();
    ctx.roundRect(x, y, cw, ch, radius);
    ctx.fill();

    // Soft top inner luminance sheen
    const lg = ctx.createLinearGradient(x, y, x, y + ch);
    lg.addColorStop(0, C.glassTop);
    lg.addColorStop(0.28, 'rgba(244, 237, 224, 0)');
    ctx.fillStyle = lg;
    ctx.fill();
    ctx.restore();
  }

  // Standard 9:16 Arabic header block (Coral pill tag + Tajawal ExtraBold Title + Segoe UI Sub)
  function drawHeader(ctx, L, tag, title, subtitle, t) {
    const { s, R, H } = L;
    const tagA = easeOutCubic(invLerp(0, 0.35, t));
    const tagY = H * 0.135;
    if (tag && tagA > 0.01) {
      ctx.save();
      ctx.globalAlpha = tagA;
      ctx.font = `600 ${12.5 * s}px "Segoe UI Semibold", "Segoe UI", sans-serif`;
      const tw = Math.max(76 * s, ctx.measureText(tag).width + 26 * s);
      const th = 26 * s;
      ctx.fillStyle = C.coral;
      ctx.beginPath();
      ctx.roundRect(R - tw, tagY - th + 5 * s, tw, th, 999);
      ctx.fill();
      ctx.restore();
      drawSub(ctx, tag, R - tw * 0.5, tagY - 3 * s, 12.5 * s, '#FFFFFF', 'center', tagA);
    }

    const headY = H * 0.22;
    // Auto-fit title & subtitle strictly inside L.W so no header ever overflows the 8% margins
    let titleSize = 30 * s;
    ctx.save();
    ctx.font = `800 ${titleSize}px "Tajawal ExtraBold", "Tajawal", "Segoe UI", sans-serif`;
    const titleW = ctx.measureText(title).width;
    if (titleW > L.W) titleSize *= (L.W / titleW) * 0.98;
    ctx.restore();
    drawDisplay(ctx, title, R, headY, titleSize, C.cream, 'right', easeOutCubic(invLerp(0.06, 0.42, t)));

    if (subtitle) {
      let subSize = 16 * s;
      ctx.save();
      ctx.font = `600 ${subSize}px "Segoe UI Semibold", "Segoe UI", "Tajawal", sans-serif`;
      const subW = ctx.measureText(subtitle).width;
      if (subW > L.W) subSize *= (L.W / subW) * 0.98;
      ctx.restore();
      drawSub(ctx, subtitle, R, headY + 30 * s, subSize, C.creamMuted, 'right', easeOutCubic(invLerp(0.16, 0.52, t)));
    }
    return headY + 56 * s;
  }

  // 3D Low-Poly Sphere/Stone Mesh Helper (for Pack 5)
  function createPolyMesh(rx, ry, rz, seed, rings = 3, segs = 9) {
    let s = seed * 9301 + 49297;
    const rand = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
    const verts = [[0, -ry * (0.92 + rand() * 0.14), 0]];
    const faces = [];
    for (let r = 1; r <= rings; r++) {
      const phi = (r / (rings + 1)) * Math.PI;
      const yBase = -Math.cos(phi) * ry;
      const sinP = Math.sin(phi);
      for (let i = 0; i < segs; i++) {
        const theta = (i / segs) * Math.PI * 2 + (r % 2) * (Math.PI / segs);
        const j = 0.85 + rand() * 0.26;
        verts.push([Math.cos(theta) * sinP * rx * j, yBase * (0.88 + rand() * 0.2), Math.sin(theta) * sinP * rz * j]);
      }
    }
    const bot = verts.length;
    verts.push([0, ry * 0.84, 0]);
    for (let i = 0; i < segs; i++) faces.push([0, 1 + ((i + 1) % segs), 1 + i]);
    for (let r = 0; r < rings - 1; r++) {
      const a = 1 + r * segs, b = 1 + (r + 1) * segs;
      for (let i = 0; i < segs; i++) {
        const ni = (i + 1) % segs;
        faces.push([a + i, a + ni, b + i], [a + ni, b + ni, b + i]);
      }
    }
    const last = 1 + (rings - 1) * segs;
    for (let i = 0; i < segs; i++) faces.push([bot, last + i, last + ((i + 1) % segs)]);
    return { verts, faces };
  }

  function renderPolyMesh(ctx, mesh, pos, rot, scale, darkRGB, lightRGB, alpha = 1) {
    if (alpha <= 0.005) return;
    const [cx, cy] = pos;
    const [rx, ry, rz] = rot;
    const cX = Math.cos(rx), sX = Math.sin(rx), cY = Math.cos(ry), sY = Math.sin(ry), cZ = Math.cos(rz), sZ = Math.sin(rz);
    const lx = 0.42, ly = -0.78, lz = 0.46;
    const tv = mesh.verts.map(([vx, vy, vz]) => {
      const x1 = vx * cY + vz * sY, z1 = -vx * sY + vz * cY, y1 = vy;
      const y2 = y1 * cX - z1 * sX, z2 = y1 * sX + z1 * cX, x2 = x1;
      return [(x2 * cZ - y2 * sZ) * scale, (x2 * sZ + y2 * cZ) * scale, z2 * scale];
    });
    const tris = [];
    for (const [i0, i1, i2] of mesh.faces) {
      const v0 = tv[i0], v1 = tv[i1], v2 = tv[i2];
      const ux = v1[0] - v0[0], uy = v1[1] - v0[1], uz = v1[2] - v0[2];
      const wx = v2[0] - v0[0], wy = v2[1] - v0[1], wz = v2[2] - v0[2];
      const nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx;
      if (nz <= 0) continue;
      const nl = Math.hypot(nx, ny, nz) || 1;
      const shade = clamp(((nx / nl) * lx + (ny / nl) * ly + (nz / nl) * lz + 0.55) / 1.55, 0, 1);
      tris.push({ v0, v1, v2, z: (v0[2] + v1[2] + v2[2]) / 3, shade });
    }
    tris.sort((a, b) => a.z - b.z);
    ctx.save();
    ctx.globalAlpha = clamp(alpha, 0, 1);
    for (const f of tris) {
      const r = Math.round(lerp(darkRGB[0], lightRGB[0], f.shade));
      const g = Math.round(lerp(darkRGB[1], lightRGB[1], f.shade));
      const b = Math.round(lerp(darkRGB[2], lightRGB[2], f.shade));
      const col = `rgb(${r},${g},${b})`;
      ctx.beginPath();
      ctx.moveTo(cx + f.v0[0], cy + f.v0[1]);
      ctx.lineTo(cx + f.v1[0], cy + f.v1[1]);
      ctx.lineTo(cx + f.v2[0], cy + f.v2[1]);
      ctx.closePath();
      ctx.fillStyle = col;
      ctx.fill();
      ctx.strokeStyle = col;
      ctx.lineWidth = 0.6;
      ctx.stroke();
    }
    ctx.restore();
  }

  function draw3DSphere(ctx, x, y, r, isCoral = false) {
    ctx.save();
    const g = ctx.createRadialGradient(x - r * 0.32, y - r * 0.35, r * 0.08, x, y, r);
    if (isCoral) {
      g.addColorStop(0, '#FFB0A6');
      g.addColorStop(0.48, '#FF6B5B');
      g.addColorStop(1, '#A63429');
    } else {
      g.addColorStop(0, '#B8C4D4');
      g.addColorStop(0.45, '#546E8F');
      g.addColorStop(1, '#1E2D45');
    }
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Registry where packs register their templates
  const templates = [];
  function register(pack) {
    pack.forEach(item => templates.push(item));
  }

  return {
    C, clamp, lerp, invLerp,
    easeOutCubic, easeOutQuart, easeInOutCubic, easeOutBack, easeGravityDrop,
    drawBg, layout, drawDisplay, drawSub, drawGlass, drawHeader,
    createPolyMesh, renderPolyMesh, draw3DSphere,
    templates, register,
  };
})();
