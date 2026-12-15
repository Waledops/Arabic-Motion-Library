// =========================================================================
//  SHAPE-DIVERSE COMPACT OVERLAY ENGINE (9:16 Talking-Head Arabic RTL)
//  Supports: Frameless floating text/curves, Free-floating circles/discs,
//            Independent pills, Hairline pointers, and Open-Air 3D meshes!
//  Official Brand Dark: Navy #14213D, Slate #3A506B, Cream #F4EDE0, Coral #FF6B5B
//  Fonts: Tajawal ExtraBold (Display) × Segoe UI Semibold (Sub)
// =========================================================================

window.OV = (() => {
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const invLerp = (a, b, v) => clamp((v - a) / (b - a), 0, 1);
  const easeOutCubic = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
  const easeOutQuart = t => 1 - Math.pow(1 - clamp(t, 0, 1), 4);
  const easeInOutCubic = t => {
    t = clamp(t, 0, 1);
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  };
  const easeOutBack = (t, s = 1.25) => {
    t = clamp(t, 0, 1);
    return 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2);
  };

  const C = {
    navy: '#14213D',
    navyDeep: '#0D172B',
    slate: '#3A506B',
    slateSoft: 'rgba(58, 80, 107, 0.55)',
    cream: '#F4EDE0',
    creamMuted: '#C5D0DE',
    coral: '#FF6B5B',
    coralSoft: 'rgba(255, 107, 91, 0.24)',
    coralGlow: 'rgba(255, 107, 91, 0.42)',
    overlayGlass: 'rgba(20, 33, 61, 0.86)',
    overlayInner: 'rgba(58, 80, 107, 0.48)',
    glassTop: 'rgba(244, 237, 224, 0.14)',
    line: 'rgba(244, 237, 224, 0.28)',
    shadow: 'rgba(4, 9, 20, 0.72)',
  };

  function box(w, h, anchorY, cardH = 126) {
    const s = w / 370;
    const M = w * 0.08;
    const W = w - M * 2;
    const H = cardH * s;
    return { s, M, L: M, R: w - M, W, CX: w * 0.5, Y: anchorY, H };
  }

  function env(t, dur, s) {
    const enterP = easeOutBack(invLerp(0, 0.48, t), 1.12);
    const exitP = 1 - easeOutCubic(invLerp(dur - 0.42, dur, t));
    const alpha = clamp(enterP, 0, 1) * exitP;
    const dy = (1 - clamp(enterP, 0, 1.05)) * 14 * s;
    return { alpha, dy, enterP, exitP };
  }

  // Soft radial backing scrim for frameless floating elements (no box edges!)
  function drawSoftAura(ctx, cx, cy, rx, ry, alpha = 1, tint = 'navy') {
    if (alpha <= 0.005) return;
    ctx.save();
    ctx.globalAlpha = clamp(alpha, 0, 1);
    ctx.translate(cx, cy);
    ctx.scale(1, ry / Math.max(1, rx));
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
    if (tint === 'coral') {
      g.addColorStop(0, 'rgba(255, 107, 91, 0.26)');
      g.addColorStop(1, 'rgba(255, 107, 91, 0)');
    } else {
      g.addColorStop(0, 'rgba(13, 23, 43, 0.62)');
      g.addColorStop(0.65, 'rgba(13, 23, 43, 0.28)');
      g.addColorStop(1, 'rgba(13, 23, 43, 0)');
    }
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Free-floating circular glass disc (for dials, gauges, compasses, donuts)
  function drawDisc(ctx, cx, cy, r, alpha = 1) {
    if (alpha <= 0.005) return;
    ctx.save();
    ctx.globalAlpha = clamp(alpha, 0, 1);
    ctx.shadowColor = C.shadow;
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 8;
    ctx.fillStyle = C.overlayGlass;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    const lg = ctx.createLinearGradient(cx, cy - r, cx, cy + r);
    lg.addColorStop(0, C.glassTop);
    lg.addColorStop(0.42, 'rgba(244, 237, 224, 0)');
    ctx.fillStyle = lg;
    ctx.fill();
    ctx.restore();
  }

  // Optional compact pill/chip container (used selectively, NOT as a forced full-width banner)
  function drawCard(ctx, x, y, cw, ch, alpha = 1, radius = 20) {
    if (alpha <= 0.005) return;
    ctx.save();
    ctx.globalAlpha = clamp(alpha, 0, 1);
    ctx.shadowColor = C.shadow;
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 8;
    ctx.fillStyle = C.overlayGlass;
    ctx.beginPath();
    ctx.roundRect(x, y, cw, ch, radius);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    const lg = ctx.createLinearGradient(x, y, x, y + ch);
    lg.addColorStop(0, C.glassTop);
    lg.addColorStop(0.38, 'rgba(244, 237, 224, 0)');
    ctx.fillStyle = lg;
    ctx.fill();
    ctx.restore();
  }

  // Crisp shadow-backed Display text (pops sharply even with ZERO box behind it!)
  function drawDisplay(ctx, text, x, y, size, color = C.cream, align = 'right', alpha = 1, maxW = null) {
    if (alpha <= 0.005) return;
    ctx.save();
    ctx.globalAlpha = clamp(alpha, 0, 1);
    ctx.fillStyle = color;
    ctx.direction = 'rtl';
    let sz = size;
    ctx.font = `800 ${sz}px "Tajawal ExtraBold", "Tajawal", "Segoe UI", sans-serif`;
    if (maxW) {
      const mw = ctx.measureText(text).width;
      if (mw > maxW) {
        sz *= (maxW / mw) * 0.97;
        ctx.font = `800 ${sz}px "Tajawal ExtraBold", "Tajawal", "Segoe UI", sans-serif`;
      }
    }
    ctx.shadowColor = 'rgba(4, 9, 20, 0.78)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 3;
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = align;
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  function drawSub(ctx, text, x, y, size, color = C.creamMuted, align = 'right', alpha = 1, maxW = null) {
    if (alpha <= 0.005) return;
    ctx.save();
    ctx.globalAlpha = clamp(alpha, 0, 1);
    ctx.fillStyle = color;
    ctx.direction = 'rtl';
    let sz = size;
    ctx.font = `600 ${sz}px "Segoe UI Semibold", "Segoe UI", "Tajawal", sans-serif`;
    if (maxW) {
      const mw = ctx.measureText(text).width;
      if (mw > maxW) {
        sz *= (maxW / mw) * 0.97;
        ctx.font = `600 ${sz}px "Segoe UI Semibold", "Segoe UI", "Tajawal", sans-serif`;
      }
    }
    ctx.shadowColor = 'rgba(4, 9, 20, 0.75)';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 2;
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = align;
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  function drawPill(ctx, text, cx, cy, h, bg, fg, alpha = 1, s = 1, minW = 54) {
    if (alpha <= 0.005) return;
    ctx.save();
    ctx.globalAlpha = clamp(alpha, 0, 1);
    const fs = Math.max(11 * s, h * 0.50);
    ctx.font = `600 ${fs}px "Segoe UI Semibold", "Segoe UI", "Tajawal", sans-serif`;
    const pw = Math.max(minW * s, ctx.measureText(text).width + 22 * s);
    ctx.shadowColor = C.shadow;
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 4;
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.roundRect(cx - pw * 0.5, cy - h * 0.5, pw, h, 999);
    ctx.fill();
    ctx.restore();
    drawSub(ctx, text, cx, cy + fs * 0.34, fs, fg, 'center', alpha);
  }

  function drawGroundShadow(ctx, cx, cy, rx, ry, alpha = 0.55) {
    if (alpha <= 0.005) return;
    ctx.save();
    ctx.globalAlpha = clamp(alpha, 0, 1);
    ctx.fillStyle = 'rgba(4, 9, 20, 0.72)';
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function draw3DSphere(ctx, x, y, r, isCoral = false) {
    ctx.save();
    const g = ctx.createRadialGradient(x - r * 0.32, y - r * 0.35, r * 0.08, x, y, r);
    if (isCoral) {
      g.addColorStop(0, '#FFB4AB');
      g.addColorStop(0.48, '#FF6B5B');
      g.addColorStop(1, '#9E2E24');
    } else {
      g.addColorStop(0, '#DCE4EE');
      g.addColorStop(0.46, '#5A7596');
      g.addColorStop(1, '#1A2842');
    }
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 3D Low-Poly Mesh Helper for Open-Air 3D Overlays
  function createPolyMesh(rx, ry, rz, seed, rings = 3, segs = 8) {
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
        const j = 0.86 + rand() * 0.24;
        verts.push([Math.cos(theta) * sinP * rx * j, yBase * (0.9 + rand() * 0.18), Math.sin(theta) * sinP * rz * j]);
      }
    }
    const bot = verts.length;
    verts.push([0, ry * 0.86, 0]);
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

  const overlays = [];
  function register(pack) {
    pack.forEach(item => overlays.push(item));
  }

  return {
    C, clamp, lerp, invLerp,
    easeOutCubic, easeOutQuart, easeInOutCubic, easeOutBack,
    box, env, drawSoftAura, drawDisc, drawCard, drawDisplay, drawSub, drawPill,
    drawGroundShadow, draw3DSphere, createPolyMesh, renderPolyMesh,
    overlays, register,
  };
})();
