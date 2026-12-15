// =========================================================================
//  OVERLAY PACK 5 — 10 OPEN-AIR COMPACT 3D OVERLAYS (41–50)
//  Category: '3d-open' ('3D حر بدون إطار')
//  9:16 Talking-Head Floating 3D Overlays — ZERO Rectangular Boxes!
//  Palette: Brand Dark ONLY (Slate-Navy, Cream, Coral)
// =========================================================================

(() => {
  const {
    C, clamp, lerp, invLerp,
    easeOutCubic, easeOutQuart, easeInOutCubic, easeOutBack,
    box, env, drawSoftAura, drawDisplay, drawSub,
    drawGroundShadow, draw3DSphere, createPolyMesh, renderPolyMesh,
    register,
  } = window.OV;

  const CAT = '3d-open';
  const CAT_LABEL = '3D حر بدون إطار';
  const DUR = 4.8;

  // Official Brand Dark 3D Shading Palettes ([darkRGB, lightRGB])
  const SLATE_DARK  = [32, 48, 76];
  const SLATE_LIGHT = [112, 140, 178];
  const CREAM_DARK  = [205, 198, 185];
  const CREAM_LIGHT = [248, 243, 232];
  const CORAL_DARK  = [180, 55, 44];
  const CORAL_LIGHT = [255, 130, 116];

  // Open-air layout helper (ZERO boxes/cards — soft radial aura & ground shadow only)
  function setupOpenAir(ctx, w, h, t, anchorY, bandH = 132, objW = 122) {
    const B = box(w, h, anchorY ?? h * 0.625, bandH);
    const s = B.s;
    const E = env(t, DUR, s);
    if (E.alpha <= 0.005) return null;

    const y = B.Y + E.dy;
    const cy = y + B.H * 0.5;
    const objCX = B.L + objW * 0.5 * s;
    const objCY = cy;
    const textR = B.R - 2 * s;
    const textL = B.L + (objW + 10) * s;
    const textMaxW = Math.max(88 * s, textR - textL);

    // Subtle frameless radial scrims behind 3D object and bare Arabic text
    drawSoftAura(ctx, objCX, objCY, objW * 0.58 * s, bandH * 0.44 * s, E.alpha * 0.92, 'navy');
    drawSoftAura(ctx, textR - textMaxW * 0.48, cy, textMaxW * 0.64, 38 * s, E.alpha * 0.85, 'navy');

    return {
      B, E, s, y, cy, a: E.alpha,
      objCX, objCY, textR, textL, textMaxW,
      shadowY: y + B.H - 10 * s,
    };
  }

  // Bare shadow-backed RTL text block on the right with optional Coral anchor dot
  function drawBareCopy(ctx, L, kicker, headline, sub, t, opts = {}) {
    const {
      coralDot = true,
      delay = 0.16,
      kickerColor = C.coral,
      headlineSize = 18.5,
    } = opts;
    const s = L.s;
    const tP = easeOutCubic(invLerp(delay, delay + 0.48, t));
    const ta = L.a * tP;
    if (ta <= 0.005) return;

    const slideX = (1 - tP) * 10 * s;
    const rx = L.textR + slideX;
    const maxW = L.textMaxW;
    const cy = L.cy;

    if (coralDot) {
      const dotX = rx - 4 * s;
      const dotY = cy - 22 * s;
      const pulse = 0.65 + 0.35 * Math.sin(t * 4.2);
      ctx.save();
      ctx.globalAlpha = ta * 0.38 * pulse;
      ctx.fillStyle = C.coral;
      ctx.beginPath();
      ctx.arc(dotX, dotY, 7.5 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = ta;
      ctx.beginPath();
      ctx.arc(dotX, dotY, 3.2 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawSub(ctx, kicker, rx - 13 * s, cy - 18 * s, 11.2 * s, kickerColor, 'right', ta, maxW - 14 * s);
    } else {
      drawSub(ctx, kicker, rx, cy - 18 * s, 11.2 * s, kickerColor, 'right', ta, maxW);
    }

    drawDisplay(ctx, headline, rx, cy + 8 * s, headlineSize * s, C.cream, 'right', ta, maxW);
    if (sub) {
      const sA = L.a * easeOutCubic(invLerp(delay + 0.18, delay + 0.62, t));
      drawSub(ctx, sub, rx, cy + 30 * s, 11.5 * s, C.creamMuted, 'right', sA, maxW);
    }
  }

  // 3D rotation helper (+X right, +Y down, +Z toward viewer)
  function rotXYZ(vx, vy, vz, rx, ry, rz) {
    const cX = Math.cos(rx), sX = Math.sin(rx);
    const cY = Math.cos(ry), sY = Math.sin(ry);
    const cZ = Math.cos(rz), sZ = Math.sin(rz);
    const x1 = vx * cY + vz * sY;
    const z1 = -vx * sY + vz * cY;
    const y2 = vy * cX - z1 * sX;
    const z2 = vy * sX + z1 * cX;
    return [x1 * cZ - y2 * sZ, x1 * sZ + y2 * cZ, z2];
  }

  // Build a rectangular 3D box mesh centered at (0,0,0) with outward front-face winding for renderPolyMesh
  function makeBoxMesh(hx, hy, hz) {
    const verts = [
      [-hx, -hy,  hz], // 0: front-top-left
      [ hx, -hy,  hz], // 1: front-top-right
      [ hx,  hy,  hz], // 2: front-bot-right
      [-hx,  hy,  hz], // 3: front-bot-left
      [-hx, -hy, -hz], // 4: back-top-left
      [ hx, -hy, -hz], // 5: back-top-right
      [ hx,  hy, -hz], // 6: back-bot-right
      [-hx,  hy, -hz], // 7: back-bot-left
    ];
    // Wound so (v1-v0)x(v2-v0) points outward (+Z front, -Y top, etc. in screen Y-down)
    const faces = [
      [0, 3, 2], [0, 2, 1], // front (+Z)
      [5, 6, 7], [5, 7, 4], // back (-Z)
      [4, 0, 1], [4, 1, 5], // top (-Y)
      [3, 7, 6], [3, 6, 2], // bottom (+Y)
      [1, 2, 6], [1, 6, 5], // right (+X)
      [4, 7, 3], [4, 3, 0], // left (-X)
    ];
    return { verts, faces };
  }

  // Multi-mesh Z-sorted faceted renderer (supports multiple shaded boxes/tiers together)
  function renderFacetedBatch(ctx, items, cx, cy, rot, scale, alpha, fov = 0) {
    if (alpha <= 0.005) return;
    const lx = 0.42, ly = -0.78, lz = 0.46;
    const tris = [];

    for (const item of items) {
      const { mesh, offset = [0, 0, 0], localRot = [0, 0, 0], darkRGB, lightRGB, itemAlpha = 1 } = item;
      const tv = mesh.verts.map(([vx, vy, vz]) => {
        const [lx1, ly1, lz1] = rotXYZ(vx, vy, vz, localRot[0], localRot[1], localRot[2]);
        const [wx, wy, wz] = rotXYZ(lx1 + offset[0], ly1 + offset[1], lz1 + offset[2], rot[0], rot[1], rot[2]);
        const sx = wx * scale;
        const sy = wy * scale;
        const sz = wz * scale;
        const k = fov > 0 ? fov / Math.max(40, fov - sz) : 1;
        return [sx * k, sy * k, sz];
      });

      for (const [i0, i1, i2] of mesh.faces) {
        const v0 = tv[i0], v1 = tv[i1], v2 = tv[i2];
        const ux = v1[0] - v0[0], uy = v1[1] - v0[1], uz = v1[2] - v0[2];
        const wx = v2[0] - v0[0], wy = v2[1] - v0[1], wz = v2[2] - v0[2];
        const nx = uy * wz - uz * wy;
        const ny = uz * wx - ux * wz;
        const nz = ux * wy - uy * wx;
        if (nz <= 0) continue;
        const nl = Math.hypot(nx, ny, nz) || 1;
        const shade = clamp(((nx / nl) * lx + (ny / nl) * ly + (nz / nl) * lz + 0.55) / 1.55, 0, 1);
        tris.push({
          v0, v1, v2,
          z: (v0[2] + v1[2] + v2[2]) / 3,
          shade, darkRGB, lightRGB, itemAlpha,
        });
      }
    }

    tris.sort((a, b) => a.z - b.z);
    ctx.save();
    for (const f of tris) {
      ctx.globalAlpha = clamp(alpha * f.itemAlpha, 0, 1);
      const r = Math.round(lerp(f.darkRGB[0], f.lightRGB[0], f.shade));
      const g = Math.round(lerp(f.darkRGB[1], f.lightRGB[1], f.shade));
      const b = Math.round(lerp(f.darkRGB[2], f.lightRGB[2], f.shade));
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

  // Flip winding on OV.createPolyMesh output so front faces face +Z cleanly in renderPolyMesh
  function createFrontPolyMesh(rx, ry, rz, seed, rings, segs) {
    const m = createPolyMesh(rx, ry, rz, seed, rings, segs);
    m.faces = m.faces.map(([a, b, c]) => [a, c, b]);
    return m;
  }

  // Prebuilt low-poly faceted iceberg meshes (Peak above waterline + Deep submerged mass)
  const ICE_PEAK_MESH = (() => {
    const segs = 6;
    const verts = [[2, -26, -1]]; // Sharp off-center alpine peak
    const radii = [18, 22, 17, 20, 16, 19];
    for (let i = 0; i < segs; i++) {
      const ang = (i / segs) * Math.PI * 2 + 0.25;
      const r = radii[i];
      verts.push([Math.cos(ang) * r, (i % 2 === 0 ? -1 : 1) * 1.5, Math.sin(ang) * r]);
    }
    // Slight secondary ridge shoulder
    verts.push([0, 2, 0]);
    const faces = [];
    for (let i = 0; i < segs; i++) {
      const ni = (i + 1) % segs;
      faces.push([0, 1 + i, 1 + ni]); // outward front winding
      faces.push([segs + 1, 1 + ni, 1 + i]); // bottom cap
    }
    return { verts, faces };
  })();

  const ICE_SUB_MESH = (() => {
    const m = createFrontPolyMesh(29, 25, 24, 17, 2, 7);
    // Taper lower rings to form deep underwater keel
    m.verts = m.verts.map(([vx, vy, vz]) => {
      if (vy > 10) return [vx * 0.45, vy * 1.48, vz * 0.45];
      if (vy < -8) return [vx * 0.85, Math.max(vy * 0.35, -3), vz * 0.85];
      return [vx * 1.05, vy * 1.15, vz * 1.05];
    });
    return m;
  })();

  // Prebuilt 3D pyramid tiers for ov44-3d-pyramid
  function makePyramidFrustum(topW, botW, yTop, yBot) {
    const verts = [
      [-topW, yTop,  topW], // 0
      [ topW, yTop,  topW], // 1
      [ topW, yTop, -topW], // 2
      [-topW, yTop, -topW], // 3
      [-botW, yBot,  botW], // 4
      [ botW, yBot,  botW], // 5
      [ botW, yBot, -botW], // 6
      [-botW, yBot, -botW], // 7
    ];
    const faces = [
      [3, 0, 1], [3, 1, 2], // top
      [4, 7, 6], [4, 6, 5], // bottom
      [0, 4, 5], [0, 5, 1], // front
      [1, 5, 6], [1, 6, 2], // right
      [2, 6, 7], [2, 7, 3], // back
      [3, 7, 4], [3, 4, 0], // left
    ];
    return { verts, faces };
  }
  function makePyramidApex(botW, yTop, yBot) {
    const verts = [
      [0, yTop, 0],         // 0 apex
      [-botW, yBot,  botW], // 1 front-left
      [ botW, yBot,  botW], // 2 front-right
      [ botW, yBot, -botW], // 3 back-right
      [-botW, yBot, -botW], // 4 back-left
    ];
    const faces = [
      [0, 1, 2], // front
      [0, 2, 3], // right
      [0, 3, 4], // back
      [0, 4, 1], // left
      [1, 4, 3], [1, 3, 2], // base
    ];
    return { verts, faces };
  }

  const PYR_BASE_MESH = makePyramidFrustum(22, 33, 11, 29);
  const PYR_MID_MESH  = makePyramidFrustum(11, 20, -10, 7);
  const PYR_APEX_MESH = makePyramidApex(9.5, -31, -14);

  // Sub-cube data for ov42-3d-cube (8 mini-cubes: 6 Slate, 1 Cream, 1 Coral)
  const CUBE_PARTS = (() => {
    const parts = [];
    const dirs = [
      [-1, -1, -1], [ 1, -1, -1], [-1,  1, -1], [ 1,  1, -1],
      [-1, -1,  1], [ 1, -1,  1], [-1,  1,  1], [ 1,  1,  1],
    ];
    dirs.forEach(([ix, iy, iz], idx) => {
      const isCoral = ix === 1 && iy === -1 && iz === 1;
      const isCream = ix === -1 && iy === -1 && iz === 1;
      parts.push({
        ix, iy, iz,
        scatter: [ix * 25 + (idx % 2 ? 7 : -7), iy * 22 - 5, iz * 24],
        spin: [ix * 1.4, iy * 1.8, iz * 1.1],
        darkRGB: isCoral ? CORAL_DARK : (isCream ? CREAM_DARK : SLATE_DARK),
        lightRGB: isCoral ? CORAL_LIGHT : (isCream ? CREAM_LIGHT : SLATE_LIGHT),
        mesh: makeBoxMesh(8.2, 8.2, 8.2),
      });
    });
    return parts;
  })();

  // True 30° isometric pillar drawer (no boxes, open-air floating pillars)
  function drawIsoPillar(ctx, cx, baseY, width, height, topRGB, leftRGB, rightRGB, alpha) {
    if (alpha <= 0.005 || height <= 0.5) return [cx, baseY];
    const COS30 = 0.8660254;
    const SIN30 = 0.5;
    const h = width * 0.5;
    const p = (ix, iy, iz) => [
      cx + (ix - iy) * COS30,
      baseY - iz + (ix + iy) * SIN30,
    ];
    const t0 = p(-h, -h, height);
    const t1 = p( h, -h, height);
    const t2 = p( h,  h, height);
    const t3 = p(-h,  h, height);
    const b1 = p( h, -h, 0);
    const b2 = p( h,  h, 0);
    const b3 = p(-h,  h, 0);

    ctx.save();
    ctx.globalAlpha = clamp(alpha, 0, 1);
    ctx.lineJoin = 'round';

    const rgb = c => `rgb(${c[0]},${c[1]},${c[2]})`;

    ctx.fillStyle = rgb(leftRGB);
    ctx.beginPath();
    ctx.moveTo(t3[0], t3[1]);
    ctx.lineTo(t2[0], t2[1]);
    ctx.lineTo(b2[0], b2[1]);
    ctx.lineTo(b3[0], b3[1]);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = rgb(rightRGB);
    ctx.beginPath();
    ctx.moveTo(t1[0], t1[1]);
    ctx.lineTo(t2[0], t2[1]);
    ctx.lineTo(b2[0], b2[1]);
    ctx.lineTo(b1[0], b1[1]);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = rgb(topRGB);
    ctx.beginPath();
    ctx.moveTo(t0[0], t0[1]);
    ctx.lineTo(t1[0], t1[1]);
    ctx.lineTo(t2[0], t2[1]);
    ctx.lineTo(t3[0], t3[1]);
    ctx.closePath();
    ctx.fill();

    // Crisp micro specular rim along upper crest
    ctx.strokeStyle = 'rgba(248, 243, 232, 0.25)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(t3[0], t3[1]);
    ctx.lineTo(t2[0], t2[1]);
    ctx.lineTo(t1[0], t1[1]);
    ctx.stroke();

    ctx.restore();
    return p(0, 0, height);
  }

  // Faceted 3D cone mesh builder for ov49-3d-hourglass
  function makeConeMesh(segs, rTop, rBot, yTop, yBot) {
    const verts = [];
    for (let i = 0; i < segs; i++) {
      const ang = (i / segs) * Math.PI * 2;
      verts.push([Math.cos(ang) * rTop, yTop, Math.sin(ang) * rTop]);
    }
    for (let i = 0; i < segs; i++) {
      const ang = (i / segs) * Math.PI * 2;
      verts.push([Math.cos(ang) * rBot, yBot, Math.sin(ang) * rBot]);
    }
    const cTop = verts.length;
    verts.push([0, yTop, 0]);
    const cBot = verts.length;
    verts.push([0, yBot, 0]);

    const faces = [];
    for (let i = 0; i < segs; i++) {
      const ni = (i + 1) % segs;
      if (rTop > 0.2) faces.push([cTop, i, ni]);
      if (rBot > 0.2) faces.push([cBot, segs + ni, segs + i]);
      if (rTop > 0.2 && rBot > 0.2) {
        faces.push([i, segs + i, segs + ni]);
        faces.push([i, segs + ni, ni]);
      } else if (rTop <= 0.2) {
        faces.push([cTop, segs + i, segs + ni]);
      } else {
        faces.push([i, cBot, ni]);
      }
    }
    return { verts, faces };
  }

  register([
    // =====================================================================
    // 41. OPEN-AIR 3D ICEBERG — جبل الجليد (3D)
    // =====================================================================
    {
      id: 'ov41-3d-iceberg',
      num: 41,
      cat: CAT,
      catLabel: CAT_LABEL,
      titleAr: 'جبل الجليد (3D)',
      titleEn: 'Open-Air 3D Iceberg',
      useCase: 'إبراز أن الجزء الظاهر من الفكرة أو النجاح لا يمثل سوى 10% من الجهد الحقيقي تحت السطح.',
      is3D: true,
      duration: DUR,
      render(ctx, w, h, t, anchorY) {
        const L = setupOpenAir(ctx, w, h, t, anchorY, 134, 118);
        if (!L) return;
        const { s, a, objCX, objCY, shadowY } = L;

        const riseP = easeOutBack(invLerp(0.08, 0.72, t), 1.08);
        const sc = s * clamp(riseP, 0, 1.04);
        const bob = Math.sin(t * 2.1) * 2.6 * s;
        const waterY = objCY - 8 * s + bob * 0.35;
        const rot = [0.16, t * 0.32 - 0.35, 0.04 * Math.sin(t * 1.4)];

        drawGroundShadow(ctx, objCX, shadowY + 2 * s, 30 * s * clamp(riseP, 0, 1), 5.5 * s, a * 0.45);

        // Submerged deep Slate-Navy mass below waterline (70%+ of total mass)
        renderPolyMesh(ctx, ICE_SUB_MESH, [objCX, waterY + 20 * s + bob], rot, sc, SLATE_DARK, SLATE_LIGHT, a * 0.88);

        // Undulating waterline back & front ripples
        ctx.save();
        ctx.globalAlpha = a * 0.82 * clamp(riseP, 0, 1);
        ctx.strokeStyle = C.creamMuted;
        ctx.lineWidth = 1.5 * s;
        ctx.beginPath();
        for (let i = -38; i <= 38; i += 4) {
          const px = objCX + i * s;
          const wave = Math.sin(i * 0.14 + t * 3.2) * 2.1 * s;
          if (i === -38) ctx.moveTo(px, waterY + wave);
          else ctx.lineTo(px, waterY + wave);
        }
        ctx.stroke();

        // Subtle second waterline shimmer
        ctx.globalAlpha = a * 0.38 * clamp(riseP, 0, 1);
        ctx.strokeStyle = C.coral;
        ctx.lineWidth = 1.1 * s;
        ctx.beginPath();
        for (let i = -28; i <= 28; i += 4) {
          const px = objCX + i * s;
          const wave = Math.sin(i * 0.17 - t * 2.8) * 1.7 * s;
          if (i === -28) ctx.moveTo(px, waterY + 4.5 * s + wave);
          else ctx.lineTo(px, waterY + 4.5 * s + wave);
        }
        ctx.stroke();
        ctx.restore();

        // Crisp Cream faceted peak rising above waterline (top 10% metaphor)
        renderPolyMesh(ctx, ICE_PEAK_MESH, [objCX, waterY - 2 * s + bob], rot, sc, CREAM_DARK, CREAM_LIGHT, a);

        // Coral anchor dot marking the hidden depth
        const dotA = a * easeOutCubic(invLerp(0.45, 0.9, t));
        ctx.save();
        ctx.globalAlpha = dotA * 0.4;
        ctx.fillStyle = C.coral;
        ctx.beginPath();
        ctx.arc(objCX + 20 * s, waterY + 18 * s + bob, 6 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = dotA;
        ctx.beginPath();
        ctx.arc(objCX + 20 * s, waterY + 18 * s + bob, 2.8 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        drawBareCopy(ctx, L, 'القمة الظاهرة', 'ما تراه هو 10% فقط', 'والباقي جهد صامت تحت السطح', t, { coralDot: true });
      },
    },

    // =====================================================================
    // 42. OPEN-AIR 3D CUBE ASSEMBLY — تجميع المكعب (3D)
    // =====================================================================
    {
      id: 'ov42-3d-cube',
      num: 42,
      cat: CAT,
      catLabel: CAT_LABEL,
      titleAr: 'تجميع المكعب (3D)',
      titleEn: 'Open-Air 3D Cube Assembly',
      useCase: 'توضيح جمع الأفكار أو العناصر المتناثرة في نظام واحد متماسك.',
      is3D: true,
      duration: DUR,
      render(ctx, w, h, t, anchorY) {
        const L = setupOpenAir(ctx, w, h, t, anchorY, 134, 122);
        if (!L) return;
        const { s, a, objCX, objCY, shadowY } = L;

        const snapP = easeOutBack(invLerp(0.2, 1.85, t), 0.9);
        const scatterAmt = 1 - clamp(snapP, 0, 1.02);
        const rot = [0.46 + Math.sin(t * 1.1) * 0.1, -0.62 + t * 0.56, 0.08 * Math.cos(t * 0.9)];

        // Subtle coral snap flash when cube locks together
        const flashP = Math.sin(clamp(invLerp(1.65, 2.35, t), 0, 1) * Math.PI);
        if (flashP > 0.02) {
          drawSoftAura(ctx, objCX, objCY, 44 * s, 44 * s, a * flashP * 0.75, 'coral');
        }

        const shadowW = lerp(38, 25, clamp(snapP, 0, 1)) * s;
        drawGroundShadow(ctx, objCX, shadowY, shadowW, 5.2 * s, a * 0.48);

        const gap = 9.0;
        const batch = CUBE_PARTS.map(p => ({
          mesh: p.mesh,
          offset: [
            p.ix * gap + p.scatter[0] * scatterAmt,
            p.iy * gap + p.scatter[1] * scatterAmt,
            p.iz * gap + p.scatter[2] * scatterAmt,
          ],
          localRot: [
            p.spin[0] * scatterAmt,
            p.spin[1] * scatterAmt,
            p.spin[2] * scatterAmt,
          ],
          darkRGB: p.darkRGB,
          lightRGB: p.lightRGB,
        }));

        renderFacetedBatch(ctx, batch, objCX, objCY - 4 * s, rot, s * 1.06, a, 280 * s);

        drawBareCopy(ctx, L, 'بناء المنظومة', 'توحيد القطع المتفرقة', 'كل جزء يكمل الصورة الكاملة', t, { coralDot: true });
      },
    },

    // =====================================================================
    // 43. OPEN-AIR 3D FOCUS ORBIT — مدار التركيز (3D)
    // =====================================================================
    {
      id: 'ov43-3d-orbit',
      num: 43,
      cat: CAT,
      catLabel: CAT_LABEL,
      titleAr: 'مدار التركيز (3D)',
      titleEn: 'Open-Air 3D Focus Orbit',
      useCase: 'إبراز أن كل العناصر والمشاريع تدور حول محور تركيز واحد رئيسي.',
      is3D: true,
      duration: DUR,
      render(ctx, w, h, t, anchorY) {
        const L = setupOpenAir(ctx, w, h, t, anchorY, 134, 124);
        if (!L) return;
        const { s, a, objCX, objCY, shadowY } = L;

        const scaleIn = clamp(easeOutBack(invLerp(0.08, 0.7, t), 1.12), 0, 1.05);
        const cy = objCY - 3 * s;

        drawSoftAura(ctx, objCX, cy, 38 * s, 38 * s, a * 0.72 * (0.85 + 0.15 * Math.sin(t * 3.8)), 'coral');
        drawGroundShadow(ctx, objCX, shadowY, 32 * s * scaleIn, 5.2 * s, a * 0.45);

        const rings = [
          { r: 44 * s * scaleIn, rx: 1.14, rz: -0.34, speed: 1.55, phase: 0.4, col: C.cream, moonCream: true, moonR: 5.5 * s },
          { r: 37 * s * scaleIn, rx: 1.06, rz: 0.48, speed: -1.25, phase: 2.3, col: C.creamMuted, moonCream: false, moonR: 4.5 * s },
        ];

        const drawItems = [];
        const segs = 44;

        rings.forEach(rg => {
          for (let i = 0; i < segs; i++) {
            const a0 = (i / segs) * Math.PI * 2;
            const a1 = ((i + 1) / segs) * Math.PI * 2;
            const [x0, y0, z0] = rotXYZ(Math.cos(a0) * rg.r, 0, Math.sin(a0) * rg.r, rg.rx, 0, rg.rz);
            const [x1, y1, z1] = rotXYZ(Math.cos(a1) * rg.r, 0, Math.sin(a1) * rg.r, rg.rx, 0, rg.rz);
            drawItems.push({
              kind: 'seg',
              z: (z0 + z1) * 0.5,
              x0: objCX + x0, y0: cy + y0,
              x1: objCX + x1, y1: cy + y1,
              col: rg.col, r: rg.r,
            });
          }

          const mAng = rg.phase + t * rg.speed;
          const [mx, my, mz] = rotXYZ(Math.cos(mAng) * rg.r, 0, Math.sin(mAng) * rg.r, rg.rx, 0, rg.rz);
          drawItems.push({
            kind: 'moon',
            z: mz,
            x: objCX + mx,
            y: cy + my,
            r: rg.moonR * scaleIn,
            isCream: rg.moonCream,
            ringR: rg.r,
          });
        });

        // Central glowing Coral 3D core at z = 0
        drawItems.push({ kind: 'core', z: 0, x: objCX, y: cy, r: 17 * s * scaleIn });

        drawItems.sort((m, n) => m.z - n.z);

        for (const it of drawItems) {
          if (it.kind === 'core') {
            ctx.save();
            ctx.globalAlpha = a;
            draw3DSphere(ctx, it.x, it.y, it.r, true);
            ctx.restore();
          } else if (it.kind === 'seg') {
            const depth01 = clamp((it.z / Math.max(1, it.r) + 1) * 0.5, 0, 1);
            ctx.save();
            ctx.globalAlpha = a * lerp(0.18, 0.78, depth01);
            ctx.strokeStyle = it.col;
            ctx.lineWidth = lerp(1.0, 2.0, depth01) * s;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(it.x0, it.y0);
            ctx.lineTo(it.x1, it.y1);
            ctx.stroke();
            ctx.restore();
          } else {
            const depth01 = clamp((it.z / Math.max(1, it.ringR) + 1) * 0.5, 0, 1);
            ctx.save();
            ctx.globalAlpha = a * lerp(0.45, 1.0, depth01);
            if (it.isCream) {
              const g = ctx.createRadialGradient(it.x - it.r * 0.3, it.y - it.r * 0.32, it.r * 0.1, it.x, it.y, it.r);
              g.addColorStop(0, '#FFFFFF');
              g.addColorStop(0.55, C.cream);
              g.addColorStop(1, '#9E9789');
              ctx.fillStyle = g;
              ctx.beginPath();
              ctx.arc(it.x, it.y, it.r, 0, Math.PI * 2);
              ctx.fill();
            } else {
              draw3DSphere(ctx, it.x, it.y, it.r, false);
            }
            ctx.restore();
          }
        }

        drawBareCopy(ctx, L, 'المركز الثابت', 'محور التركيز الأساسي', 'رتّب كل المهام حول هدف واحد', t, { coralDot: true });
      },
    },

    // =====================================================================
    // 44. OPEN-AIR 3D PRIORITY PYRAMID — هرم الأولويات (3D)
    // =====================================================================
    {
      id: 'ov44-3d-pyramid',
      num: 44,
      cat: CAT,
      catLabel: CAT_LABEL,
      titleAr: 'هرم الأولويات (3D)',
      titleEn: 'Open-Air 3D Priority Pyramid',
      useCase: 'ترتيب الأولويات من القاعدة نحو القمة والبدء بالأهم أولاً.',
      is3D: true,
      duration: DUR,
      render(ctx, w, h, t, anchorY) {
        const L = setupOpenAir(ctx, w, h, t, anchorY, 134, 120);
        if (!L) return;
        const { s, a, objCX, objCY, shadowY } = L;

        const baseP = easeOutBack(invLerp(0.10, 0.72, t), 1.05);
        const midP  = easeOutBack(invLerp(0.32, 0.98, t), 1.08);
        const apexP = easeOutBack(invLerp(0.56, 1.32, t), 1.15);

        const rotY = 0.56 + t * 0.42;
        const rot = [0.28, rotY, 0];
        const hover = Math.sin(t * 2.4) * 1.8 * s;

        drawGroundShadow(ctx, objCX, shadowY, 34 * s * clamp(baseP, 0, 1), 5.8 * s, a * 0.5);

        // Soft glowing coral aura around summit
        if (apexP > 0.1) {
          drawSoftAura(ctx, objCX, objCY - 24 * s + hover, 28 * s, 24 * s, a * clamp(apexP, 0, 1) * 0.75, 'coral');
        }

        // Render bottom-to-top so upper floating tiers sit cleanly above lower top faces
        if (baseP > 0.01) {
          const dyBase = (1 - clamp(baseP, 0, 1.05)) * 22 * s;
          renderPolyMesh(ctx, PYR_BASE_MESH, [objCX, objCY + dyBase], rot, s * 1.08, SLATE_DARK, SLATE_LIGHT, a * clamp(baseP, 0, 1));
        }
        if (midP > 0.01) {
          const dyMid = -(1 - clamp(midP, 0, 1.05)) * 24 * s + hover * 0.45;
          renderPolyMesh(ctx, PYR_MID_MESH, [objCX, objCY + dyMid], rot, s * 1.08, CREAM_DARK, CREAM_LIGHT, a * clamp(midP, 0, 1));
        }
        if (apexP > 0.01) {
          const dyApex = -(1 - clamp(apexP, 0, 1.05)) * 30 * s + hover;
          renderPolyMesh(ctx, PYR_APEX_MESH, [objCX, objCY + dyApex], rot, s * 1.08, CORAL_DARK, CORAL_LIGHT, a * clamp(apexP, 0, 1));
        }

        drawBareCopy(ctx, L, 'ترتيب الأهمية', 'ابدأ بالقمة أولاً', 'الأولوية القصوى تصنع الفارق', t, { coralDot: true });
      },
    },

    // =====================================================================
    // 45. OPEN-AIR 3D DOMINO CHAIN — سلسلة الدومينو (3D)
    // =====================================================================
    {
      id: 'ov45-3d-domino',
      num: 45,
      cat: CAT,
      catLabel: CAT_LABEL,
      titleAr: 'سلسلة الدومينو (3D)',
      titleEn: 'Open-Air 3D Domino Chain',
      useCase: 'إظهار الأثر المتسلسل لقرار واحد صغير يغيّر المنظومة بالكامل.',
      is3D: true,
      duration: DUR,
      render(ctx, w, h, t, anchorY) {
        const L = setupOpenAir(ctx, w, h, t, anchorY, 134, 142);
        if (!L) return;
        const { s, a, objCX, objCY, shadowY, textR, textMaxW, y } = L;

        const enterP = clamp(easeOutCubic(invLerp(0.05, 0.55, t)), 0, 1);
        const floorY = objCY + 24 * s;
        const viewRot = [0.46, -0.34, 0]; // Clean elevated 3/4 view onto floor y = 0

        const thick = 5.4;
        const domH = 34;
        const domD = 15;
        const dominoMesh = makeBoxMesh(thick * 0.5, domH * 0.5, domD * 0.5);
        // Shift vertices so bottom-right edge lies strictly on floor (y = 0) and pivot x = 0
        const floorDominoMesh = {
          verts: dominoMesh.verts.map(([vx, vy, vz]) => [vx - thick * 0.5, vy - domH * 0.5, vz]),
          faces: dominoMesh.faces,
        };

        const count = 5;
        const spacing = 22;
        const batch = [];

        for (let i = 0; i < count; i++) {
          const riseI = clamp(easeOutBack(invLerp(0.06 + i * 0.06, 0.42 + i * 0.06, t), 1.05), 0, 1.04);
          if (riseI <= 0.01) continue;

          const startT = 0.68 + i * 0.34;
          const p = invLerp(startT, startT + 0.46, t);
          const maxAng = i === count - 1 ? 1.38 : 1.12;
          // Smooth tip + realistic tiny bounce settle
          const tipEase = p < 1 ? easeInOutCubic(p) : 1 + Math.sin((t - (startT + 0.46)) * 12) * Math.exp(-(t - (startT + 0.46)) * 5) * 0.04;
          const theta = clamp(tipEase, 0, 1.06) * maxAng;

          const baseX = (i - (count - 1) * 0.5) * spacing;
          // Project floor contact shadow for each domino (stays strictly at y = 0)
          const [sx, sy] = rotXYZ(baseX + Math.sin(theta) * domH * 0.45, 0, 0, viewRot[0], viewRot[1], viewRot[2]);
          drawGroundShadow(ctx, objCX + sx * s, floorY + sy * s + 2 * s, (7 + Math.sin(theta) * 11) * s * riseI, 3.8 * s, a * 0.45);

          const isCoral = i === 0;
          const isCream = i % 2 === 1;
          // Transform each vertex pivoting strictly on floor (y = 0) around (baseX, 0)
          const pivotedVerts = floorDominoMesh.verts.map(([lx, ly, lz]) => {
            const rx = lx * Math.cos(theta) - ly * Math.sin(theta);
            const ry = lx * Math.sin(theta) + ly * Math.cos(theta);
            return [baseX + rx, ry * riseI, lz];
          });

          batch.push({
            mesh: { verts: pivotedVerts, faces: floorDominoMesh.faces },
            darkRGB: isCoral ? CORAL_DARK : (isCream ? CREAM_DARK : SLATE_DARK),
            lightRGB: isCoral ? CORAL_LIGHT : (isCream ? CREAM_LIGHT : SLATE_LIGHT),
            itemAlpha: clamp(riseI, 0, 1),
          });
        }

        // Subtle coral aura behind first domino
        drawSoftAura(ctx, objCX - 42 * s, floorY - 16 * s, 26 * s, 24 * s, a * 0.65 * enterP, 'coral');
        renderFacetedBatch(ctx, batch, objCX - 2 * s, floorY, viewRot, s, a, 280 * s);

        // Bare headline positioned cleanly beside/above on the right
        const tP = easeOutCubic(invLerp(0.18, 0.66, t));
        const ta = a * tP;
        const rx = textR + (1 - tP) * 10 * s;
        drawSub(ctx, 'الأثر المتسلسل', rx, y + 36 * s, 11.2 * s, C.coral, 'right', ta, textMaxW);
        drawDisplay(ctx, 'قرار واحد يغيّر كل شيء', rx, y + 64 * s, 18 * s, C.cream, 'right', ta, textMaxW);
        drawSub(ctx, 'البداية الصحيحة تقود الباقي تلقائياً', rx, y + 86 * s, 11.5 * s, C.creamMuted, 'right', ta * 0.92, textMaxW);
      },
    },

    // =====================================================================
    // 46. OPEN-AIR 3D MOMENTUM CRADLE — بندول الزخم (3D)
    // =====================================================================
    {
      id: 'ov46-3d-cradle',
      num: 46,
      cat: CAT,
      catLabel: CAT_LABEL,
      titleAr: 'بندول الزخم (3D)',
      titleEn: 'Open-Air 3D Momentum Cradle',
      useCase: 'تجسيد انتقال الطاقة واستمرارية الزخم عبر الفعل وردّ الفعل.',
      is3D: true,
      duration: DUR,
      render(ctx, w, h, t, anchorY) {
        const L = setupOpenAir(ctx, w, h, t, anchorY, 134, 126);
        if (!L) return;
        const { s, a, objCX, objCY, shadowY } = L;

        const enterP = clamp(easeOutCubic(invLerp(0.06, 0.52, t)), 0, 1);
        const barY = objCY - 38 * s;
        const ropeLen = 48 * s;
        const ballR = 8.6 * s;
        const gap = ballR * 2.04;
        const maxSwing = 0.64;

        // Harmonic gravity momentum transfer after initial drop (exact Newton's cradle!)
        let ang0 = -maxSwing;
        let ang3 = 0;
        let impact = 0;
        if (t > 0.42) {
          const phase = (t - 0.42) * 3.35 - Math.PI * 0.5;
          const sw = Math.sin(phase);
          ang0 = sw < 0 ? sw * maxSwing : 0;
          ang3 = sw > 0 ? sw * maxSwing : 0;
          const nearZero = Math.abs(sw);
          if (nearZero < 0.16 && t > 0.65) {
            impact = 1 - nearZero / 0.16;
          }
        }

        // Sleek open-air horizontal suspension bar (no rectangular box!)
        const barHalfW = 46 * s * enterP;
        ctx.save();
        ctx.globalAlpha = a * enterP;
        const barGrad = ctx.createLinearGradient(objCX, barY - 2.2 * s, objCX, barY + 2.2 * s);
        barGrad.addColorStop(0, C.cream);
        barGrad.addColorStop(0.55, C.slate);
        barGrad.addColorStop(1, C.navyDeep);
        ctx.strokeStyle = barGrad;
        ctx.lineWidth = 3.2 * s;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(objCX - barHalfW, barY);
        ctx.lineTo(objCX + barHalfW, barY);
        ctx.stroke();

        // Tiny metallic end caps
        ctx.fillStyle = C.creamMuted;
        ctx.beginPath();
        ctx.arc(objCX - barHalfW, barY, 2.5 * s, 0, Math.PI * 2);
        ctx.arc(objCX + barHalfW, barY, 2.5 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        const angles = [ang0, 0, 0, ang3];
        for (let i = 0; i < 4; i++) {
          const px = objCX + (i - 1.5) * gap;
          const ang = angles[i];
          const bx = px + Math.sin(ang) * ropeLen;
          const by = barY + Math.cos(ang) * ropeLen;
          const lift01 = clamp(1 - Math.cos(ang), 0, 0.4);

          // Ground shadow below each sphere
          drawGroundShadow(ctx, bx, shadowY - 2 * s, ballR * lerp(0.9, 0.55, lift01), 3.4 * s, a * enterP * lerp(0.45, 0.22, lift01));

          // Hairline suspension string
          ctx.save();
          ctx.globalAlpha = a * enterP * 0.55;
          ctx.strokeStyle = C.creamMuted;
          ctx.lineWidth = 1.1 * s;
          ctx.beginPath();
          ctx.moveTo(px, barY);
          ctx.lineTo(bx, by);
          ctx.stroke();
          ctx.restore();

          // Coral aura under outer Coral sphere
          if (i === 0) {
            drawSoftAura(ctx, bx, by, 20 * s, 20 * s, a * enterP * 0.65, 'coral');
          }

          ctx.save();
          ctx.globalAlpha = a * enterP;
          draw3DSphere(ctx, bx, by, ballR, i === 0);
          ctx.restore();
        }

        // Crisp Coral impact ring on momentum transfer
        if (impact > 0.05) {
          ctx.save();
          ctx.globalAlpha = a * impact * 0.65;
          ctx.strokeStyle = C.coral;
          ctx.lineWidth = 1.6 * s;
          ctx.beginPath();
          ctx.arc(objCX, barY + ropeLen, ballR + (1 - impact) * 14 * s, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        drawBareCopy(ctx, L, 'تراكم الطاقة', 'قوة الزخم المستمر', 'دفعة واحدة تواصل الحركة', t, { coralDot: true });
      },
    },

    // =====================================================================
    // 47. OPEN-AIR 3D GROWTH PILLARS — أعمدة النمو (3D)
    // =====================================================================
    {
      id: 'ov47-3d-bars',
      num: 47,
      cat: CAT,
      catLabel: CAT_LABEL,
      titleAr: 'أعمدة النمو (3D)',
      titleEn: 'Open-Air 3D Growth Pillars',
      useCase: 'عرض القفزات المتضاعفة في الأداء أو النتائج بتدرج بصري ثلاثي الأبعاد.',
      is3D: true,
      duration: DUR,
      render(ctx, w, h, t, anchorY) {
        const L = setupOpenAir(ctx, w, h, t, anchorY, 134, 120);
        if (!L) return;
        const { s, a, objCX, shadowY } = L;

        // Back-to-front diagonal isometric placement (tallest at back-right, rising cleanly from open air)
        const specs = [
          { dx: 24, dy: -12, h: 72, w: 19, delay: 0.42, isTallest: true,  top: CREAM_LIGHT, left: SLATE_LIGHT, right: SLATE_DARK },
          { dx: 0,  dy: -1,  h: 46, w: 19, delay: 0.26, isTallest: false, top: CREAM_LIGHT, left: CREAM_DARK,  right: SLATE_DARK },
          { dx: -24, dy: 10, h: 25, w: 19, delay: 0.10, isTallest: false, top: SLATE_LIGHT, left: [60, 82, 114], right: SLATE_DARK },
        ];
        const baseY = shadowY - 12 * s;

        for (const sp of specs) {
          const p = clamp(easeOutBack(invLerp(sp.delay, sp.delay + 0.62, t), 1.12), 0, 1.05);
          const px = objCX + sp.dx * s;
          const py = baseY + sp.dy * s;

          drawGroundShadow(ctx, px, py + 7 * s, 14 * s * clamp(p, 0, 1), 5 * s, a * 0.45);
          if (p <= 0.01) continue;

          const curH = sp.h * s * p;
          if (sp.isTallest) {
            const shaftH = curH * 0.68;
            const crownH = curH * 0.32;
            drawIsoPillar(ctx, px, py, sp.w * s, shaftH, SLATE_LIGHT, [56, 78, 110], SLATE_DARK, a);
            // Glowing Coral crown tier on top of the tallest pillar
            drawSoftAura(ctx, px, py - curH, 24 * s, 20 * s, a * clamp(p, 0, 1) * 0.78, 'coral');
            const topPt = drawIsoPillar(ctx, px, py - shaftH, sp.w * s, crownH, [255, 148, 134], [255, 107, 91], CORAL_DARK, a);

            // Subtle floating Coral beacon above crown
            const pulse = 0.7 + 0.3 * Math.sin(t * 4.2);
            const sparkY = topPt[1] - (10 + Math.sin(t * 3) * 2) * s;
            ctx.save();
            ctx.globalAlpha = a * clamp(p, 0, 1) * pulse;
            ctx.fillStyle = C.coral;
            ctx.beginPath();
            ctx.arc(topPt[0], sparkY, 3.2 * s, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          } else {
            drawIsoPillar(ctx, px, py, sp.w * s, curH, sp.top, sp.left, sp.right, a);
          }
        }

        drawBareCopy(ctx, L, 'مؤشر التصاعد', 'قفزة مضاعفة في الأداء', 'نمو متدرج يتجاوز التوقعات', t, { coralDot: true });
      },
    },

    // =====================================================================
    // 48. OPEN-AIR 3D REFRACTION PRISM — منشور التحليل (3D)
    // =====================================================================
    {
      id: 'ov48-3d-prism',
      num: 48,
      cat: CAT,
      catLabel: CAT_LABEL,
      titleAr: 'منشور التحليل (3D)',
      titleEn: 'Open-Air 3D Refraction Prism',
      useCase: 'تفكيك الفكرة الواحدة إلى مسارات عملية متعددة وواضحة.',
      is3D: true,
      duration: DUR,
      render(ctx, w, h, t, anchorY) {
        const L = setupOpenAir(ctx, w, h, t, anchorY, 134, 128);
        if (!L) return;
        const { s, a, objCX, objCY, shadowY, textL } = L;

        const enterP = clamp(easeOutBack(invLerp(0.08, 0.65, t), 1.08), 0, 1.03);
        const cy = objCY - 2 * s;
        const prismCX = objCX - 6 * s;

        drawGroundShadow(ctx, prismCX, shadowY, 26 * s * enterP, 5 * s, a * 0.45);

        // Build 3D triangular prism vertices
        const R = 27 * s * enterP;
        const halfD = 15 * s * enterP;
        const rot = [0.24, -0.34 + Math.sin(t * 0.85) * 0.14, 0.06];
        const rawVerts = [];
        for (const zSign of [1, -1]) {
          for (let i = 0; i < 3; i++) {
            const ang = -Math.PI / 2 + (i * Math.PI * 2) / 3;
            rawVerts.push([Math.cos(ang) * R, Math.sin(ang) * R, zSign * halfD]);
          }
        }
        const tv = rawVerts.map(([vx, vy, vz]) => rotXYZ(vx, vy, vz, rot[0], rot[1], rot[2]));

        const prismFaces = [
          [0, 2, 1], // front triangle
          [3, 4, 5], // back triangle
          [0, 1, 4], [0, 4, 3], // right face
          [1, 2, 5], [1, 5, 4], // bottom face
          [2, 0, 3], [2, 3, 5], // left face
        ];

        // Incoming Cream beam from left
        const inP = easeOutCubic(invLerp(0.28, 0.82, t));
        const inStart = [prismCX - 54 * s, cy - 12 * s];
        const inHit = [prismCX - 11 * s, cy - 2 * s];
        if (inP > 0.01) {
          ctx.save();
          ctx.globalAlpha = a * 0.92;
          ctx.strokeStyle = C.cream;
          ctx.lineWidth = 2.6 * s;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(inStart[0], inStart[1]);
          ctx.lineTo(lerp(inStart[0], inHit[0], inP), lerp(inStart[1], inHit[1], inP));
          ctx.stroke();
          ctx.restore();
        }

        // Diverging 3 refracted rays (middle ray glowing Coral) stopping cleanly before textL
        const outP = easeOutQuart(invLerp(0.75, 1.48, t));
        const rayEndX = Math.min(prismCX + 56 * s, textL - 8 * s);
        const rays = [
          { yOff: -24 * s, col: C.cream, w: 2.0 * s, coral: false },
          { yOff: 0,       col: C.coral, w: 3.0 * s, coral: true },
          { yOff: 24 * s,  col: C.creamMuted, w: 2.0 * s, coral: false },
        ];
        const outOrigin = [prismCX + 11 * s, cy - 1 * s];

        if (outP > 0.01) {
          if (outP > 0.2) {
            drawSoftAura(ctx, prismCX + 26 * s, cy, 28 * s, 20 * s, a * outP * 0.55, 'coral');
          }
          rays.forEach(ry => {
            const ex = lerp(outOrigin[0], rayEndX, outP);
            const ey = lerp(outOrigin[1], cy + ry.yOff, outP);
            ctx.save();
            ctx.globalAlpha = a * (ry.coral ? 0.95 : 0.78);
            if (ry.coral) {
              ctx.shadowColor = C.coral;
              ctx.shadowBlur = 10 * s;
            }
            ctx.strokeStyle = ry.col;
            ctx.lineWidth = ry.w;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(outOrigin[0], outOrigin[1]);
            ctx.lineTo(ex, ey);
            ctx.stroke();

            if (outP > 0.85) {
              ctx.fillStyle = ry.col;
              ctx.beginPath();
              ctx.arc(ex, ey, ry.coral ? 3.2 * s : 2.1 * s, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.restore();
          });
        }

        // Translucent Z-sorted 3D prism faces + specular glass edges
        const sortedFaces = prismFaces.map(idx => {
          const pts = idx.map(k => tv[k]);
          const z = pts.reduce((acc, p) => acc + p[2], 0) / pts.length;
          const v0 = pts[0], v1 = pts[1], v2 = pts[2];
          const ux = v1[0] - v0[0], uy = v1[1] - v0[1], uz = v1[2] - v0[2];
          const wx = v2[0] - v0[0], wy = v2[1] - v0[1], wz = v2[2] - v0[2];
          const nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx;
          const nl = Math.hypot(nx, ny, nz) || 1;
          const shade = clamp(((nx / nl) * 0.4 + (ny / nl) * -0.75 + (nz / nl) * 0.5 + 0.5) / 1.5, 0, 1);
          return { pts, z, shade, isFront: nz > 0 };
        }).sort((m, n) => m.z - n.z);

        ctx.save();
        for (const f of sortedFaces) {
          ctx.globalAlpha = a * (f.isFront ? 0.36 : 0.2);
          const r = Math.round(lerp(SLATE_DARK[0], CREAM_LIGHT[0], f.shade * 0.55));
          const g = Math.round(lerp(SLATE_DARK[1], CREAM_LIGHT[1], f.shade * 0.55));
          const b = Math.round(lerp(SLATE_DARK[2], CREAM_LIGHT[2], f.shade * 0.55));
          ctx.fillStyle = `rgb(${r},${g},${b})`;
          ctx.beginPath();
          f.pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(prismCX + p[0], cy + p[1]) : ctx.lineTo(prismCX + p[0], cy + p[1])));
          ctx.closePath();
          ctx.fill();
        }

        // Crisp translucent glass wireframe ridges
        const edges = [[0,1],[1,2],[2,0],[3,4],[4,5],[5,3],[0,3],[1,4],[2,5]];
        ctx.globalAlpha = a * 0.62;
        ctx.strokeStyle = C.cream;
        ctx.lineWidth = 1.2 * s;
        ctx.beginPath();
        for (const [i0, i1] of edges) {
          ctx.moveTo(prismCX + tv[i0][0], cy + tv[i0][1]);
          ctx.lineTo(prismCX + tv[i1][0], cy + tv[i1][1]);
        }
        ctx.stroke();
        ctx.restore();

        drawBareCopy(ctx, L, 'تحليل المسارات', 'تفكيك الفكرة لمسارات', 'رؤية واضحة لكل خيار متاح', t, { coralDot: true });
      },
    },

    // =====================================================================
    // 49. OPEN-AIR 3D HOURGLASS — الساعة الرملية (3D)
    // =====================================================================
    {
      id: 'ov49-3d-hourglass',
      num: 49,
      cat: CAT,
      catLabel: CAT_LABEL,
      titleAr: 'الساعة الرملية (3D)',
      titleEn: 'Open-Air 3D Hourglass',
      useCase: 'التذكير بقيمة الوقت وأهمية استثماره قبل نفاده.',
      is3D: true,
      duration: DUR,
      render(ctx, w, h, t, anchorY) {
        const L = setupOpenAir(ctx, w, h, t, anchorY, 134, 118);
        if (!L) return;
        const { s, a, objCX, objCY, shadowY } = L;

        const enterP = clamp(easeOutBack(invLerp(0.08, 0.66, t), 1.08), 0, 1.04);
        const bob = Math.sin(t * 2.2) * 2.4 * s;
        const cy = objCY - 4 * s + bob;
        const rot = [0.24, t * 0.45, 0];

        drawGroundShadow(ctx, objCX, shadowY, 22 * s * enterP * (1 - bob / (28 * s)), 4.6 * s, a * 0.46);
        drawSoftAura(ctx, objCX, cy, 34 * s, 38 * s, a * 0.52 * enterP, 'coral');

        const drainP = clamp(invLerp(0.45, 4.15, t), 0, 1);
        const sandTopScale = clamp(1 - drainP * 0.86, 0.14, 1);
        const sandBotScale = clamp(0.18 + drainP * 0.82, 0.18, 1);

        // Inner Coral sand cones (top inverted draining cone + bottom growing heap)
        const topSandMesh = makeConeMesh(8, 19 * sandTopScale, 0.4, -27 * sandTopScale, -1);
        const botSandMesh = makeConeMesh(8, 0.4, 21 * sandBotScale, 32 - 25 * sandBotScale, 32);

        const sandItems = [
          { mesh: topSandMesh, darkRGB: CORAL_DARK, lightRGB: CORAL_LIGHT, itemAlpha: 0.96 },
          { mesh: botSandMesh, darkRGB: CORAL_DARK, lightRGB: CORAL_LIGHT, itemAlpha: 0.96 },
        ];
        renderFacetedBatch(ctx, sandItems, objCX, cy, rot, s * enterP, a);

        // Glowing falling Coral sand stream through the waist
        if (drainP < 0.97 && enterP > 0.4) {
          ctx.save();
          ctx.globalAlpha = a * 0.9;
          ctx.strokeStyle = C.coral;
          ctx.lineWidth = 1.8 * s;
          ctx.beginPath();
          ctx.moveTo(objCX, cy);
          ctx.lineTo(objCX, cy + (31 - 24 * sandBotScale) * s * enterP);
          ctx.stroke();

          // Tiny falling sand grains
          for (let g = 0; g < 3; g++) {
            const gp = ((t * 2.6 + g * 0.33) % 1);
            const gy = cy + gp * (30 - 23 * sandBotScale) * s * enterP;
            ctx.fillStyle = C.cream;
            ctx.beginPath();
            ctx.arc(objCX, gy, 1.3 * s, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }

        // Translucent geometric 3D glass double-cone + top/bottom Slate-Cream caps
        const topGlass = makeConeMesh(8, 23, 2.2, -33, 0);
        const botGlass = makeConeMesh(8, 2.2, 23, 0, 33);
        const topCap = makeConeMesh(8, 25, 25, -36, -33);
        const botCap = makeConeMesh(8, 25, 25, 33, 36);

        renderFacetedBatch(ctx, [
          { mesh: topGlass, darkRGB: SLATE_DARK, lightRGB: CREAM_LIGHT, itemAlpha: 0.24 },
          { mesh: botGlass, darkRGB: SLATE_DARK, lightRGB: CREAM_LIGHT, itemAlpha: 0.24 },
          { mesh: topCap, darkRGB: SLATE_DARK, lightRGB: SLATE_LIGHT, itemAlpha: 0.92 },
          { mesh: botCap, darkRGB: SLATE_DARK, lightRGB: SLATE_LIGHT, itemAlpha: 0.92 },
        ], objCX, cy, rot, s * enterP, a);

        // Crisp Cream rim highlights around top/bottom caps & waist
        ctx.save();
        ctx.globalAlpha = a * 0.55 * enterP;
        ctx.strokeStyle = C.cream;
        ctx.lineWidth = 1.0 * s;
        for (const ringY of [-33, 33]) {
          ctx.beginPath();
          for (let i = 0; i <= 8; i++) {
            const ang = (i / 8) * Math.PI * 2;
            const [rx, ry] = rotXYZ(Math.cos(ang) * 23 * s * enterP, ringY * s * enterP, Math.sin(ang) * 23 * s * enterP, rot[0], rot[1], rot[2]);
            if (i === 0) ctx.moveTo(objCX + rx, cy + ry);
            else ctx.lineTo(objCX + rx, cy + ry);
          }
          ctx.stroke();
        }
        ctx.restore();

        drawBareCopy(ctx, L, 'إدارة الوقت', 'وقتك هو أثمن أصولك', 'كل ثانية تصنع فرقاً حقيقياً', t, { coralDot: true });
      },
    },

    // =====================================================================
    // 50. OPEN-AIR 3D GIMBAL GYRO — حلقات التوازن (3D)
    // =====================================================================
    {
      id: 'ov50-3d-gyro',
      num: 50,
      cat: CAT,
      catLabel: CAT_LABEL,
      titleAr: 'حلقات التوازن (3D)',
      titleEn: 'Open-Air 3D Gimbal Gyro',
      useCase: 'إظهار التناغم والتوازن الديناميكي بين عناصر النظام الذكي.',
      is3D: true,
      duration: DUR,
      render(ctx, w, h, t, anchorY) {
        const L = setupOpenAir(ctx, w, h, t, anchorY, 134, 124);
        if (!L) return;
        const { s, a, objCX, objCY, shadowY } = L;

        const scaleIn = clamp(easeOutBack(invLerp(0.08, 0.7, t), 1.12), 0, 1.05);
        const cy = objCY - 3 * s;

        drawSoftAura(ctx, objCX, cy, 34 * s, 34 * s, a * 0.72 * (0.85 + 0.15 * Math.sin(t * 3.8)), 'coral');
        drawGroundShadow(ctx, objCX, shadowY, 28 * s * scaleIn, 5.2 * s, a * 0.46);

        // 3 orthogonal gimbal rings rotating around glowing Coral core
        const rings = [
          { r: 42 * s * scaleIn, rot: [0.38, t * 0.85, 0.25],          col: C.creamMuted, lw: 2.3 * s },
          { r: 32 * s * scaleIn, rot: [Math.PI / 2 + t * 1.05, 0.35, -0.2], col: C.cream,      lw: 2.0 * s },
          { r: 22 * s * scaleIn, rot: [0.65, -0.4, t * 1.35],          col: C.coral,      lw: 1.8 * s },
        ];

        const items = [{ kind: 'core', z: 0, x: objCX, y: cy, r: 11.2 * s * scaleIn }];
        const segs = 46;

        rings.forEach(rg => {
          for (let i = 0; i < segs; i++) {
            const a0 = (i / segs) * Math.PI * 2;
            const a1 = ((i + 1) / segs) * Math.PI * 2;
            const [x0, y0, z0] = rotXYZ(Math.cos(a0) * rg.r, Math.sin(a0) * rg.r, 0, rg.rot[0], rg.rot[1], rg.rot[2]);
            const [x1, y1, z1] = rotXYZ(Math.cos(a1) * rg.r, Math.sin(a1) * rg.r, 0, rg.rot[0], rg.rot[1], rg.rot[2]);
            items.push({
              kind: 'seg',
              z: (z0 + z1) * 0.5,
              x0: objCX + x0, y0: cy + y0,
              x1: objCX + x1, y1: cy + y1,
              col: rg.col, lw: rg.lw, r: rg.r,
            });
          }
        });

        items.sort((m, n) => m.z - n.z);

        for (const it of items) {
          if (it.kind === 'core') {
            ctx.save();
            ctx.globalAlpha = a;
            draw3DSphere(ctx, it.x, it.y, it.r, true);
            ctx.restore();
          } else {
            const depth01 = clamp((it.z / Math.max(1, it.r) + 1) * 0.5, 0, 1);
            ctx.save();
            ctx.globalAlpha = a * lerp(0.24, 0.95, depth01);
            ctx.strokeStyle = it.col;
            ctx.lineWidth = it.lw * lerp(0.75, 1.15, depth01);
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(it.x0, it.y0);
            ctx.lineTo(it.x1, it.y1);
            ctx.stroke();
            ctx.restore();
          }
        }

        drawBareCopy(ctx, L, 'تناغم مستمر', 'توازن النظام الذكي', 'كل المحاور تعمل بتكامل تام', t, { coralDot: true });
      },
    },
  ]);
})();
