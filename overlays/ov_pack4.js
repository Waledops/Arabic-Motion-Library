// =========================================================================
//  COMPACT OVERLAY PACK 4 (31–40) — SHAPE-DIVERSE OPEN-AIR EDITION
//  5 Shape-Native 2D Metaphors (31–35) + 5 Open-Air Compact 3D Overlays (36–40)
//  Category: '3d-mix' ('استعارات + 3D')
//  ZERO rectangular boxes: floats directly over 9:16 talking-head video
//  Palette: Brand Dark ONLY (OV.C: Navy, Slate, Cream, Coral)
// =========================================================================

(() => {
  const {
    C, clamp, lerp, invLerp,
    easeOutCubic, easeOutQuart, easeInOutCubic, easeOutBack,
    box, env, drawSoftAura, drawDisc, drawDisplay, drawSub, drawPill,
    drawGroundShadow, draw3DSphere, createPolyMesh, renderPolyMesh,
    register,
  } = OV;

  const CAT = '3d-mix';
  const CAT_LABEL = 'استعارات + 3D';
  const DUR = 4.5;

  // 3D rotation helper (+X right, +Y down, +Z toward viewer)
  function rot3D(x, y, z, rx, ry, rz = 0) {
    const cy = Math.cos(ry), sy = Math.sin(ry);
    const x1 = x * cy + z * sy;
    const z1 = -x * sy + z * cy;
    const cx = Math.cos(rx), sx = Math.sin(rx);
    const y2 = y * cx - z1 * sx;
    const z2 = y * sx + z1 * cx;
    if (rz === 0) return [x1, y2, z2];
    const cz = Math.cos(rz), sz = Math.sin(rz);
    return [x1 * cz - y2 * sz, x1 * sz + y2 * cz, z2];
  }

  // Right-side bare RTL column geometry helper (zero boxes)
  function rightColLayout(w, h, anchorY, leftWidth) {
    const B = box(w, h, anchorY ?? h * 0.625, 126);
    const E = env(0, DUR, B.s); // placeholder; callers compute env(t, ...)
    const s = B.s;
    const visCX = B.L + leftWidth * 0.5 * s;
    const textR = B.R - 2 * s;
    const textMaxW = Math.max(80 * s, textR - (B.L + leftWidth * s + 14 * s));
    return { B, s, visCX, textR, textMaxW, E };
  }

  // Flip createPolyMesh winding so outward normals face +Z for renderPolyMesh
  function makeOutwardPolyMesh(rx, ry, rz, seed, rings, segs) {
    const mesh = createPolyMesh(rx, ry, rz, seed, rings, segs);
    mesh.faces = mesh.faces.map(([a, b, c]) => [a, c, b]);
    return mesh;
  }

  // Precomputed 130-point Fibonacci unit sphere for ov38-3d-globe
  const FIB_COUNT = 130;
  const FIB_PTS = (() => {
    const pts = [];
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < FIB_COUNT; i++) {
      const y = 1 - (i / (FIB_COUNT - 1)) * 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = golden * i;
      pts.push([Math.cos(theta) * r, y, Math.sin(theta) * r]);
    }
    return pts;
  })();

  // Precomputed faceted brilliant-cut 3D diamond mesh for ov39-3d-diamond
  const DIAMOND_MESH = (() => {
    const segs = 8;
    const verts = [];
    const faces = [];
    const tableR = 0.52;
    const tableY = -0.78;
    const girdleR = 1.0;
    const girdleY = -0.22;
    const culetY = 1.08;

    // 0: top table center, 1..8: table ring, 9..16: girdle ring, 17: bottom culet
    verts.push([0, tableY, 0]);
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      verts.push([Math.cos(a) * tableR, tableY, Math.sin(a) * tableR]);
    }
    for (let i = 0; i < segs; i++) {
      const a = ((i + 0.5) / segs) * Math.PI * 2;
      verts.push([Math.cos(a) * girdleR, girdleY, Math.sin(a) * girdleR]);
    }
    const culetIdx = verts.length;
    verts.push([0, culetY, 0]);

    for (let i = 0; i < segs; i++) {
      const ni = (i + 1) % segs;
      const t0 = 1 + i;
      const t1 = 1 + ni;
      const g0 = 1 + segs + i;
      const g1 = 1 + segs + ni;
      // Table cap (outward normal -Y)
      faces.push([0, t0, t1]);
      // Crown facets (outward normal up-outward)
      faces.push([t0, g0, t1]);
      faces.push([t1, g0, g1]);
      // Pavilion facets (outward normal down-outward)
      faces.push([g0, culetIdx, g1]);
    }
    return { verts, faces };
  })();

  // Precomputed 4 low-poly cairn stones for ov40-3d-stones
  const STONE_MESHES = [
    makeOutwardPolyMesh(28, 9.5, 22, 11, 2, 8),
    makeOutwardPolyMesh(21, 8.5, 17, 23, 2, 8),
    makeOutwardPolyMesh(15.5, 7.5, 13, 37, 2, 7),
    makeOutwardPolyMesh(12.5, 6.8, 11, 53, 2, 7),
  ];

  // True-30° isometric step helper for ov37-3d-steps
  function drawIsoStep(ctx, cx, baseY, sx, sy, sz, colTop, colLeft, colRight, alpha) {
    const COS30 = 0.8660254;
    const SIN30 = 0.5;
    const p = (ix, iy, iz) => [
      cx + (ix - iy) * COS30,
      baseY - iz + (ix + iy) * SIN30,
    ];
    const hx = sx * 0.5, hy = sy * 0.5;
    const t0 = p(-hx, -hy, sz);
    const t1 = p(hx, -hy, sz);
    const t2 = p(hx, hy, sz);
    const t3 = p(-hx, hy, sz);
    const b1 = p(hx, -hy, 0);
    const b2 = p(hx, hy, 0);
    const b3 = p(-hx, hy, 0);

    ctx.save();
    ctx.globalAlpha = clamp(alpha, 0, 1);
    ctx.lineJoin = 'round';

    ctx.fillStyle = colLeft;
    ctx.beginPath();
    ctx.moveTo(t3[0], t3[1]);
    ctx.lineTo(t2[0], t2[1]);
    ctx.lineTo(b2[0], b2[1]);
    ctx.lineTo(b3[0], b3[1]);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = colRight;
    ctx.beginPath();
    ctx.moveTo(t1[0], t1[1]);
    ctx.lineTo(t2[0], t2[1]);
    ctx.lineTo(b2[0], b2[1]);
    ctx.lineTo(b1[0], b1[1]);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = colTop;
    ctx.beginPath();
    ctx.moveTo(t0[0], t0[1]);
    ctx.lineTo(t1[0], t1[1]);
    ctx.lineTo(t2[0], t2[1]);
    ctx.lineTo(t3[0], t3[1]);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
    return p(0, 0, sz);
  }

  // Interlocking jigsaw puzzle piece path (non-rectangular silhouette)
  function tracePuzzlePiece(ctx, cx, cy, half, tabR, edges) {
    // edges: { top, right, bottom, left } each 0 (flat), +1 (outward tab), -1 (inward slot)
    const L = cx - half, R = cx + half, T = cy - half, B = cy + half;
    const n = tabR * 0.65;
    ctx.beginPath();
    ctx.moveTo(L, T);

    // Top edge (L -> R)
    if (edges.top === 0) {
      ctx.lineTo(R, T);
    } else {
      const dir = -edges.top; // -1 goes up (out), +1 goes down (in)
      ctx.lineTo(cx - n, T);
      ctx.bezierCurveTo(cx - n, T + dir * tabR * 1.15, cx + n, T + dir * tabR * 1.15, cx + n, T);
      ctx.lineTo(R, T);
    }

    // Right edge (T -> B)
    if (edges.right === 0) {
      ctx.lineTo(R, B);
    } else {
      const dir = edges.right; // +1 goes right (out), -1 goes left (in)
      ctx.lineTo(R, cy - n);
      ctx.bezierCurveTo(R + dir * tabR * 1.15, cy - n, R + dir * tabR * 1.15, cy + n, R, cy + n);
      ctx.lineTo(R, B);
    }

    // Bottom edge (R -> L)
    if (edges.bottom === 0) {
      ctx.lineTo(L, B);
    } else {
      const dir = edges.bottom; // +1 goes down (out), -1 goes up (in)
      ctx.lineTo(cx + n, B);
      ctx.bezierCurveTo(cx + n, B + dir * tabR * 1.15, cx - n, B + dir * tabR * 1.15, cx - n, B);
      ctx.lineTo(L, B);
    }

    // Left edge (B -> T)
    if (edges.left === 0) {
      ctx.closePath();
    } else {
      const dir = -edges.left; // -1 goes left (out), +1 goes right (in)
      ctx.lineTo(L, cy + n);
      ctx.bezierCurveTo(L + dir * tabR * 1.15, cy + n, L + dir * tabR * 1.15, cy - n, L, cy - n);
      ctx.closePath();
    }
  }

  register([
    // =====================================================================
    // 31. BARE GEOMETRIC SEESAW — ميزان التوازن (2D FRAMELESS)
    // =====================================================================
    {
      id: 'ov31-bare-scale',
      num: 31,
      cat: CAT,
      catLabel: CAT_LABEL,
      titleAr: 'ميزان التوازن',
      titleEn: 'Bare Geometric Seesaw',
      useCase: 'إبراز الموازنة الدقيقة بين الجودة والسرعة حتى الوصول لنقطة الاتزان',
      is3D: false,
      duration: DUR,
      render(ctx, w, h, t, anchorY) {
        const B = box(w, h, anchorY ?? h * 0.625, 126);
        const s = B.s;
        const E = env(t, DUR, s);
        const a = E.alpha;
        if (a <= 0.005) return;

        const y = B.Y + E.dy;
        const cx = B.CX;
        const apexY = y + 48 * s;
        const baseY = y + 73 * s;

        drawSoftAura(ctx, cx, y + 66 * s, 150 * s, 68 * s, a * 0.94, 'navy');
        drawGroundShadow(ctx, cx, baseY + 3 * s, 38 * s, 4.8 * s, a * 0.55);

        // Tilting seesaw angle: starts tilted, oscillates, settles cleanly at 0
        const settleT = invLerp(0.18, 2.35, t);
        const tilt = Math.cos(settleT * Math.PI * 2.5) * Math.exp(-settleT * 3.5) * -0.28 * (1 - smoothstepEnd(settleT));
        const beamHalf = 86 * s;
        const lockedP = easeOutCubic(invLerp(1.95, 2.5, t));

        ctx.save();
        ctx.globalAlpha = a;

        // Triangular fulcrum
        ctx.fillStyle = C.slate;
        ctx.beginPath();
        ctx.moveTo(cx, apexY);
        ctx.lineTo(cx + 16 * s, baseY);
        ctx.lineTo(cx - 16 * s, baseY);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = C.creamMuted;
        ctx.lineWidth = 1.4 * s;
        ctx.beginPath();
        ctx.moveTo(cx - 14 * s, baseY - 1 * s);
        ctx.lineTo(cx, apexY + 1 * s);
        ctx.lineTo(cx + 14 * s, baseY - 1 * s);
        ctx.stroke();

        // Seesaw beam rotated around fulcrum apex
        const cosA = Math.cos(tilt), sinA = Math.sin(tilt);
        const rx = cx + beamHalf * cosA;
        const ry = apexY + beamHalf * sinA;
        const lx = cx - beamHalf * cosA;
        const ly = apexY - beamHalf * sinA;

        ctx.strokeStyle = C.cream;
        ctx.lineWidth = 4.4 * s;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(lx, ly);
        ctx.lineTo(rx, ry);
        ctx.stroke();

        // Equilibrium pulse halo around pivot once settled
        if (lockedP > 0.02) {
          const pulse = 0.5 + 0.5 * Math.sin(t * 4.2);
          ctx.globalAlpha = a * lockedP * 0.55;
          ctx.strokeStyle = C.coral;
          ctx.lineWidth = 1.8 * s;
          ctx.beginPath();
          ctx.arc(cx, apexY, (8 + pulse * 4.5) * s, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Fulcrum pivot pin
        ctx.globalAlpha = a;
        ctx.fillStyle = C.navyDeep;
        ctx.beginPath();
        ctx.arc(cx, apexY, 5.2 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = C.coral;
        ctx.beginPath();
        ctx.arc(cx, apexY, 2.7 * s, 0, Math.PI * 2);
        ctx.fill();

        // Balanced weight nodes on ends (Coral right = الجودة, Cream/Slate left = السرعة)
        const nodePop = clamp(easeOutBack(invLerp(0.15, 0.65, t), 1.2), 0, 1.06);
        const nr = 10 * s * nodePop;

        // Right node (Coral)
        drawSoftAura(ctx, rx, ry - 11 * s, 18 * s, 18 * s, a * 0.85, 'coral');
        ctx.fillStyle = C.coral;
        ctx.beginPath();
        ctx.arc(rx, ry - 11 * s, nr, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = C.cream;
        ctx.beginPath();
        ctx.arc(rx - 2.5 * s, ry - 13.5 * s, 2.4 * s * nodePop, 0, Math.PI * 2);
        ctx.fill();

        // Left node (Slate + Cream ring)
        ctx.fillStyle = C.slate;
        ctx.beginPath();
        ctx.arc(lx, ly - 11 * s, nr, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = C.cream;
        ctx.lineWidth = 1.8 * s;
        ctx.stroke();

        ctx.restore();

        // Node micro-labels
        const lblA = a * easeOutCubic(invLerp(0.35, 0.85, t));
        drawSub(ctx, 'الجودة', rx, ry - 26 * s, 11 * s, C.coral, 'center', lblA, 68 * s);
        drawSub(ctx, 'السرعة', lx, ly - 26 * s, 11 * s, C.creamMuted, 'center', lblA, 68 * s);

        // Bare Arabic title underneath
        const txtP = easeOutCubic(invLerp(0.22, 0.72, t));
        drawDisplay(ctx, 'توازن الجودة والسرعة', cx, y + 104 * s, 21.5 * s, C.cream, 'center', a * txtP, B.W * 0.92);
        drawSub(ctx, 'اتزان مستدام يصنع الأثر', cx, y + 123 * s, 11.8 * s, C.creamMuted, 'center', a * txtP, B.W * 0.86);
      },
    },

    // =====================================================================
    // 32. PURE CIRCLE COMPASS — البوصلة الصحيحة (2D PURE CIRCLE)
    // =====================================================================
    {
      id: 'ov32-free-compass',
      num: 32,
      cat: CAT,
      catLabel: CAT_LABEL,
      titleAr: 'البوصلة الصحيحة',
      titleEn: 'Pure Circle Compass',
      useCase: 'توجيه التركيز نحو الهدف الواضح والأولوية الأهم بعيداً عن التشتت',
      is3D: false,
      duration: DUR,
      render(ctx, w, h, t, anchorY) {
        const { B, s, visCX, textR, textMaxW } = rightColLayout(w, h, anchorY, 102);
        const E = env(t, DUR, s);
        const a = E.alpha;
        if (a <= 0.005) return;

        const y = B.Y + E.dy;
        const visCY = y + 62 * s;
        const r = 44 * s;
        const discPop = clamp(easeOutBack(invLerp(0.08, 0.58, t), 1.15), 0, 1.04);

        // Pure circular glass disc (zero rectangular frame!)
        drawGroundShadow(ctx, visCX, visCY + r + 8 * s, r * 0.72, 4.5 * s, a * 0.5);
        drawDisc(ctx, visCX, visCY, r * discPop, a);

        // Needle oscillation locking onto North
        const lockP = invLerp(0.32, 2.15, t);
        const osc = Math.sin(lockP * Math.PI * 3.5) * Math.exp(-lockP * 4.0);
        const sweep = (1 - easeOutCubic(invLerp(0.18, 1.25, t))) * -1.9;
        const needleAngle = sweep + osc * 0.45;
        const locked = easeOutCubic(invLerp(1.85, 2.45, t));

        ctx.save();
        ctx.globalAlpha = a;

        // Hairline bezel ring + 12 ticks
        ctx.strokeStyle = C.line;
        ctx.lineWidth = 1.4 * s;
        ctx.beginPath();
        ctx.arc(visCX, visCY, (r - 2 * s) * discPop, 0, Math.PI * 2);
        ctx.stroke();

        for (let i = 0; i < 12; i++) {
          const ang = (i / 12) * Math.PI * 2 - Math.PI * 0.5;
          const isCard = i % 3 === 0;
          const rIn = (r - (isCard ? 10 : 6.5) * s) * discPop;
          const rOut = (r - 3.2 * s) * discPop;
          ctx.strokeStyle = i === 0 ? C.coral : (isCard ? C.creamMuted : C.line);
          ctx.lineWidth = (i === 0 ? 2.5 : 1.3) * s;
          ctx.beginPath();
          ctx.moveTo(visCX + Math.cos(ang) * rIn, visCY + Math.sin(ang) * rIn);
          ctx.lineTo(visCX + Math.cos(ang) * rOut, visCY + Math.sin(ang) * rOut);
          ctx.stroke();
        }

        // North lock pulse halo
        if (locked > 0.02) {
          const pulse = 0.5 + 0.5 * Math.sin(t * 4.6);
          ctx.strokeStyle = C.coralGlow;
          ctx.lineWidth = 2 * s;
          ctx.beginPath();
          ctx.arc(visCX, visCY - r + 6 * s, (4.5 + pulse * 4.5) * s * locked, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Coral (North) + Cream (South) compass needle
        ctx.translate(visCX, visCY);
        ctx.rotate(needleAngle);

        ctx.fillStyle = C.coral;
        ctx.beginPath();
        ctx.moveTo(0, -(r - 12 * s) * discPop);
        ctx.lineTo(-6 * s, 0);
        ctx.lineTo(6 * s, 0);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = C.cream;
        ctx.beginPath();
        ctx.moveTo(0, (r - 13 * s) * discPop);
        ctx.lineTo(-6 * s, 0);
        ctx.lineTo(6 * s, 0);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = C.navyDeep;
        ctx.beginPath();
        ctx.arc(0, 0, 4 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = C.cream;
        ctx.beginPath();
        ctx.arc(0, 0, 1.9 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Bare Arabic RTL text on right
        const tP = easeOutCubic(invLerp(0.18, 0.7, t));
        drawSoftAura(ctx, textR - textMaxW * 0.48, visCY, textMaxW * 0.78, 54 * s, a * 0.92, 'navy');
        drawSub(ctx, 'البوصلة الصحيحة', textR, visCY - 22 * s, 12 * s, C.coral, 'right', a * tP, textMaxW);
        drawDisplay(ctx, 'الهدف الواضح', textR, visCY + 10 * s, 23 * s, C.cream, 'right', a * tP, textMaxW);
        drawSub(ctx, 'وجّه جهدك نحو الأولوية الحقيقية', textR, visCY + 34 * s, 12 * s, C.creamMuted, 'right', a * tP, textMaxW);
      },
    },

    // =====================================================================
    // 33. OPEN-AIR MAGNIFYING LENS — عدسة التدقيق (2D FRAMELESS)
    // =====================================================================
    {
      id: 'ov33-open-lens',
      num: 33,
      cat: CAT,
      catLabel: CAT_LABEL,
      titleAr: 'عدسة التدقيق',
      titleEn: 'Open-Air Magnifying Lens',
      useCase: 'التركيز على التفصيل الحاسم الذي يصنع الفارق الكامل في النتيجة',
      is3D: false,
      duration: DUR,
      render(ctx, w, h, t, anchorY) {
        const { B, s, visCX, textR, textMaxW } = rightColLayout(w, h, anchorY, 108);
        const E = env(t, DUR, s);
        const a = E.alpha;
        if (a <= 0.005) return;

        const y = B.Y + E.dy;
        const visCY = y + 60 * s;

        drawSoftAura(ctx, visCX, visCY, 68 * s, 54 * s, a * 0.92, 'navy');

        // 6 bare floating dots (3 cols x 2 rows)
        const cols = 3, rows = 2;
        const dx = 29 * s, dy = 29 * s;
        const gx0 = visCX - dx;
        const gy0 = visCY - dy * 0.5;
        const targetCol = 1, targetRow = 0;
        const targetX = gx0 + targetCol * dx;
        const targetY = gy0 + targetRow * dy;

        const sweepP = easeInOutCubic(invLerp(0.45, 1.98, t));
        const lockP = easeOutCubic(invLerp(1.88, 2.4, t));
        let lx, ly;
        if (sweepP < 0.45) {
          const u = sweepP / 0.45;
          lx = lerp(gx0 - 4 * s, gx0 + 2 * dx, u);
          ly = lerp(gy0 + dy, gy0 + dy * 0.78, u);
        } else {
          const u = (sweepP - 0.45) / 0.55;
          lx = lerp(gx0 + 2 * dx, targetX, u);
          ly = lerp(gy0 + dy * 0.78, targetY, u);
        }

        if (lockP > 0.02) {
          drawSoftAura(ctx, targetX, targetY, 26 * s, 26 * s, a * lockP, 'coral');
        }

        ctx.save();
        ctx.globalAlpha = a;
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const px = gx0 + c * dx;
            const py = gy0 + r * dy;
            const isTarget = c === targetCol && r === targetRow;
            const dotP = clamp(easeOutBack(invLerp(0.16 + (r * cols + c) * 0.05, 0.54 + (r * cols + c) * 0.05, t), 1.2), 0, 1.05);
            const dotR = (isTarget ? lerp(6.8, 9.4, lockP) : 6.4) * s * dotP;

            if (isTarget && lockP > 0.04) {
              const pulse = 0.5 + 0.5 * Math.sin(t * 5);
              ctx.strokeStyle = C.coral;
              ctx.lineWidth = 1.6 * s;
              ctx.globalAlpha = a * lockP * 0.65;
              ctx.beginPath();
              ctx.arc(px, py, (12 + pulse * 3.5) * s, 0, Math.PI * 2);
              ctx.stroke();
              ctx.globalAlpha = a;
            }

            ctx.fillStyle = isTarget ? C.coral : C.slate;
            ctx.beginPath();
            ctx.arc(px, py, dotR, 0, Math.PI * 2);
            ctx.fill();

            if (!isTarget) {
              ctx.strokeStyle = C.line;
              ctx.lineWidth = 1.1 * s;
              ctx.stroke();
            }
          }
        }

        // Sleek circular Cream + Coral magnifying lens
        const lensP = clamp(easeOutBack(invLerp(0.28, 0.72, t), 1.2), 0, 1.04);
        if (lensP > 0.01) {
          const lr = 18 * s * lensP;
          ctx.strokeStyle = C.creamMuted;
          ctx.lineWidth = 4.2 * s;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(lx + lr * 0.72, ly + lr * 0.72);
          ctx.lineTo(lx + lr * 1.34, ly + lr * 1.34);
          ctx.stroke();

          ctx.fillStyle = 'rgba(244, 237, 224, 0.12)';
          ctx.beginPath();
          ctx.arc(lx, ly, lr, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = C.cream;
          ctx.lineWidth = 2.8 * s;
          ctx.beginPath();
          ctx.arc(lx, ly, lr, 0, Math.PI * 2);
          ctx.stroke();

          ctx.strokeStyle = C.coral;
          ctx.lineWidth = 1.6 * s;
          ctx.beginPath();
          ctx.arc(lx, ly, lr - 2.6 * s, -Math.PI * 0.78, -Math.PI * 0.14);
          ctx.stroke();
        }
        ctx.restore();

        // Bare Arabic RTL text on right
        const tP = easeOutCubic(invLerp(0.18, 0.7, t));
        drawSoftAura(ctx, textR - textMaxW * 0.48, visCY, textMaxW * 0.78, 54 * s, a * 0.92, 'navy');
        drawSub(ctx, 'عدسة التدقيق', textR, visCY - 22 * s, 12 * s, C.coral, 'right', a * tP, textMaxW);
        drawDisplay(ctx, 'التفصيل الحاسم', textR, visCY + 10 * s, 22 * s, C.cream, 'right', a * tP, textMaxW);
        drawSub(ctx, 'نقطة صغيرة تغيّر النتيجة بالكامل', textR, visCY + 34 * s, 12 * s, C.creamMuted, 'right', a * tP, textMaxW);
      },
    },

    // =====================================================================
    // 34. OPEN-AIR PUZZLE SNAP — القطعة المفقودة (2D FRAMELESS)
    // =====================================================================
    {
      id: 'ov34-open-puzzle',
      num: 34,
      cat: CAT,
      catLabel: CAT_LABEL,
      titleAr: 'القطعة المفقودة',
      titleEn: 'Open-Air Puzzle Snap',
      useCase: 'إبراز القطعة الاستراتيجية الناقصة التي تجمع كل الجهود معاً',
      is3D: false,
      duration: DUR,
      render(ctx, w, h, t, anchorY) {
        const { B, s, visCX, textR, textMaxW } = rightColLayout(w, h, anchorY, 102);
        const E = env(t, DUR, s);
        const a = E.alpha;
        if (a <= 0.005) return;

        const y = B.Y + E.dy;
        const visCY = y + 62 * s;

        drawSoftAura(ctx, visCX, visCY, 64 * s, 58 * s, a * 0.92, 'navy');

        const half = 16.5 * s;
        const tabR = 5.4 * s;
        const step = half * 2 + 2.5 * s;
        const ox = visCX - step * 0.5;
        const oy = visCY - step * 0.5;

        // 3 interlocking Slate puzzle pieces + 1 snapping Coral piece at top-right (1,0)
        const basePieces = [
          { cx: ox, cy: oy, delay: 0.16, edges: { top: 0, right: 1, bottom: 1, left: 0 } },
          { cx: ox, cy: oy + step, delay: 0.28, edges: { top: -1, right: 1, bottom: 0, left: 0 } },
          { cx: ox + step, cy: oy + step, delay: 0.4, edges: { top: 1, right: 0, bottom: 0, left: -1 } },
        ];

        ctx.save();
        ctx.globalAlpha = a;

        basePieces.forEach(p => {
          const pp = clamp(easeOutBack(invLerp(p.delay, p.delay + 0.44, t), 1.18), 0, 1.05);
          if (pp <= 0.01) return;
          ctx.save();
          ctx.translate(p.cx, p.cy);
          ctx.scale(pp, pp);
          tracePuzzlePiece(ctx, 0, 0, half, tabR, p.edges);
          ctx.fillStyle = C.slate;
          ctx.fill();
          ctx.strokeStyle = C.creamMuted;
          ctx.lineWidth = 1.1 * s;
          ctx.stroke();
          ctx.restore();
        });

        // Dashed circular ghost guide for missing piece before snap
        const snapCX = ox + step;
        const snapCY = oy;
        const snapP = easeOutBack(invLerp(1.02, 1.76, t), 1.32);

        if (snapP < 0.9) {
          ctx.save();
          ctx.globalAlpha = a * 0.55;
          ctx.strokeStyle = C.line;
          ctx.setLineDash([3 * s, 3 * s]);
          ctx.lineWidth = 1.4 * s;
          tracePuzzlePiece(ctx, snapCX, snapCY, half * 0.94, tabR * 0.94, { top: 0, right: 0, bottom: -1, left: -1 });
          ctx.stroke();
          ctx.restore();
        }

        // Coral piece flying in & snapping cleanly into slot
        if (t > 0.92) {
          const flyP = clamp(snapP, 0, 1.1);
          const dx = lerp(-20 * s, 0, flyP);
          const dy = lerp(-26 * s, 0, flyP);
          const rot = lerp(-0.28, 0, clamp(invLerp(1.02, 1.7, t), 0, 1));
          const inA = clamp(invLerp(0.92, 1.22, t), 0, 1);

          drawSoftAura(ctx, snapCX + dx, snapCY + dy, 24 * s, 24 * s, a * inA * 0.9, 'coral');

          ctx.save();
          ctx.globalAlpha = a * inA;
          ctx.translate(snapCX + dx, snapCY + dy);
          ctx.rotate(rot);
          tracePuzzlePiece(ctx, 0, 0, half, tabR, { top: 0, right: 0, bottom: -1, left: -1 });
          ctx.fillStyle = C.coral;
          ctx.fill();
          ctx.strokeStyle = C.cream;
          ctx.lineWidth = 1.3 * s;
          ctx.stroke();
          ctx.restore();
        }

        // Impact ring on snap
        const ringP = invLerp(1.64, 2.25, t);
        if (ringP > 0 && ringP < 1) {
          ctx.globalAlpha = a * (1 - ringP) * 0.85;
          ctx.strokeStyle = C.coral;
          ctx.lineWidth = 2 * s;
          ctx.beginPath();
          ctx.arc(snapCX, snapCY, lerp(12 * s, 32 * s, ringP), 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();

        // Bare Arabic RTL text on right
        const tP = easeOutCubic(invLerp(0.18, 0.7, t));
        drawSoftAura(ctx, textR - textMaxW * 0.48, visCY, textMaxW * 0.78, 54 * s, a * 0.92, 'navy');
        drawSub(ctx, 'القطعة المفقودة', textR, visCY - 22 * s, 12 * s, C.coral, 'right', a * tP, textMaxW);
        drawDisplay(ctx, 'الاستراتيجية هي السر', textR, visCY + 10 * s, 20.5 * s, C.cream, 'right', a * tP, textMaxW);
        drawSub(ctx, 'العنصر الذي يربط كل الجهود معاً', textR, visCY + 34 * s, 12 * s, C.creamMuted, 'right', a * tP, textMaxW);
      },
    },

    // =====================================================================
    // 35. OPEN-AIR HOOK WAVEFORM — موجة أول 3 ثوانٍ (2D FRAMELESS)
    // =====================================================================
    {
      id: 'ov35-hook-wave',
      num: 35,
      cat: CAT,
      catLabel: CAT_LABEL,
      titleAr: 'موجة أول 3 ثوانٍ',
      titleEn: 'Open-Air Hook Waveform',
      useCase: 'تأكيد أن أول 3 ثوانٍ في الفيديو هي ذروة خطف انتباه المشاهد',
      is3D: false,
      duration: DUR,
      render(ctx, w, h, t, anchorY) {
        const B = box(w, h, anchorY ?? h * 0.625, 126);
        const s = B.s;
        const E = env(t, DUR, s);
        const a = E.alpha;
        if (a <= 0.005) return;

        const y = B.Y + E.dy;
        const cx = B.CX;
        const midY = y + 48 * s;

        // Soft radial backing only (zero rectangular container!)
        drawSoftAura(ctx, cx, y + 66 * s, 156 * s, 68 * s, a * 0.95, 'navy');

        // 18 bare floating capsule soundwave bars peaking vividly in Coral on the RIGHT (RTL start)
        const barCount = 18;
        const hookStartIdx = 12; // right 6 bars = critical 0-3s hook peak
        const spanW = 248 * s;
        const startX = cx - spanW * 0.5;
        const stepX = spanW / (barCount - 1);
        const maxBarH = 60 * s;

        // Peak profile: calm left tail -> vivid Coral peak on the right
        const profile = [
          0.16, 0.21, 0.18, 0.24, 0.20, 0.27,
          0.24, 0.31, 0.28, 0.36, 0.34, 0.44,
          0.66, 0.88, 1.00, 0.94, 0.78, 0.54,
        ];

        const peakGlow = easeOutCubic(invLerp(0.35, 0.95, t));
        drawSoftAura(ctx, startX + 14.5 * stepX, midY, 56 * s, 40 * s, a * peakGlow, 'coral');

        ctx.save();
        ctx.globalAlpha = a;

        // Subtle baseline hairline
        ctx.strokeStyle = C.line;
        ctx.lineWidth = 1 * s;
        ctx.beginPath();
        ctx.moveTo(startX - 8 * s, midY);
        ctx.lineTo(startX + spanW + 8 * s, midY);
        ctx.stroke();

        // Draw bare vertical capsule bars (right-to-left wave reveal or crisp stagger)
        ctx.lineCap = 'round';
        ctx.lineWidth = 4.6 * s;
        for (let i = 0; i < barCount; i++) {
          const rtlOrder = barCount - 1 - i;
          const bp = clamp(easeOutBack(invLerp(0.14 + rtlOrder * 0.032, 0.52 + rtlOrder * 0.032, t), 1.15), 0, 1.08);
          if (bp <= 0.01) continue;

          const isHook = i >= hookStartIdx;
          const mod = 0.88 + 0.14 * Math.sin(t * (isHook ? 8.2 : 4.0) - i * 0.68);
          const bh = Math.max(5 * s, maxBarH * profile[i] * mod * bp);
          const bx = startX + i * stepX;

          ctx.strokeStyle = isHook ? C.coral : (i >= 8 ? C.creamMuted : C.slate);
          ctx.beginPath();
          ctx.moveTo(bx, midY - bh * 0.5);
          ctx.lineTo(bx, midY + bh * 0.5);
          ctx.stroke();
        }
        ctx.restore();

        // Floating 0-3s marker above the right Coral peak
        const tagA = a * easeOutCubic(invLerp(0.42, 0.88, t));
        drawSub(ctx, '0–3s', startX + 14.5 * stepX, y + 12 * s, 11 * s, C.coral, 'center', tagA, 60 * s);

        // Bare Arabic headline underneath
        const txtP = easeOutCubic(invLerp(0.22, 0.72, t));
        drawDisplay(ctx, 'أول ٣ ثوانٍ تحسم الانتباه', cx, y + 102 * s, 20.5 * s, C.cream, 'center', a * txtP, B.W * 0.94);
        drawSub(ctx, 'ابدأ بذروة الفكرة قبل التمرير', cx, y + 122 * s, 11.8 * s, C.creamMuted, 'center', a * txtP, B.W * 0.9);
      },
    },

    // =====================================================================
    // 36. OPEN-AIR 3D SPINNING COIN — عملة 3D دوّارة (3D #1 OPEN-AIR)
    // =====================================================================
    {
      id: 'ov36-3d-coin',
      num: 36,
      cat: CAT,
      catLabel: CAT_LABEL,
      titleAr: 'عملة 3D دوّارة',
      titleEn: 'Open-Air 3D Spinning Coin',
      useCase: 'مقارنة الجهد بالنتيجة كوجهين متلازمين في عملة معدنية ثلاثية الأبعاد',
      is3D: true,
      duration: DUR,
      render(ctx, w, h, t, anchorY) {
        const { B, s, visCX, textR, textMaxW } = rightColLayout(w, h, anchorY, 102);
        const E = env(t, DUR, s);
        const a = E.alpha;
        if (a <= 0.005) return;

        const y = B.Y + E.dy;
        const bob = Math.sin(t * 2.5) * 2.4 * s;
        const visCY = y + 54 * s + bob;

        const flipP = easeInOutCubic(invLerp(0.9, 2.32, t));
        const settleWobble = Math.sin(invLerp(2.32, 3.6, t) * Math.PI * 2) * Math.exp(-invLerp(2.32, 3.6, t) * 4) * 0.16;
        const theta = flipP * Math.PI + settleWobble;
        const tiltX = 0.22;

        const r = 38 * s;
        const halfThick = 5.8 * s;
        const fov = 260 * s;
        const segs = 32;

        const cosT = Math.cos(theta);
        const isCoralSide = cosT < 0;

        drawSoftAura(ctx, visCX, visCY, 62 * s, 58 * s, a * 0.88, isCoralSide ? 'coral' : 'navy');
        drawGroundShadow(ctx, visCX, y + 104 * s, r * lerp(0.86, 0.42, Math.abs(Math.sin(theta))), 5 * s, a * 0.54);

        const proj = (vx, vy, vz) => {
          const [rx, ry, rz] = rot3D(vx, vy, vz, tiltX, theta);
          const k = fov / Math.max(40, fov - rz);
          return [visCX + rx * k, visCY + ry * k, rz, k];
        };

        ctx.save();
        ctx.globalAlpha = a;

        // Metallic rim quads (painter's sorted)
        const rimQuads = [];
        for (let i = 0; i < segs; i++) {
          const a0 = (i / segs) * Math.PI * 2;
          const a1 = ((i + 1) / segs) * Math.PI * 2;
          const x0 = Math.cos(a0) * r, y0 = Math.sin(a0) * r;
          const x1 = Math.cos(a1) * r, y1 = Math.sin(a1) * r;

          const f0 = proj(x0, y0, halfThick);
          const f1 = proj(x1, y1, halfThick);
          const b0 = proj(x0, y0, -halfThick);
          const b1 = proj(x1, y1, -halfThick);

          const zMid = (f0[2] + f1[2] + b0[2] + b1[2]) * 0.25;
          const mx = Math.cos((a0 + a1) * 0.5);
          const my = Math.sin((a0 + a1) * 0.5);
          const [nx, ny, nz] = rot3D(mx, my, 0, tiltX, theta);
          if (nz > -0.25) {
            const light = clamp(0.45 + nx * 0.35 - ny * 0.35 + nz * 0.25, 0.15, 1);
            rimQuads.push({ f0, f1, b1, b0, z: zMid, light });
          }
        }
        rimQuads.sort((p, q) => p.z - q.z);

        rimQuads.forEach(q => {
          const rr = isCoralSide ? lerp(150, 255, q.light) : lerp(48, 184, q.light);
          const gg = isCoralSide ? lerp(46, 152, q.light) : lerp(68, 196, q.light);
          const bb = isCoralSide ? lerp(38, 138, q.light) : lerp(98, 212, q.light);
          ctx.fillStyle = `rgb(${Math.round(rr)},${Math.round(gg)},${Math.round(bb)})`;
          ctx.beginPath();
          ctx.moveTo(q.f0[0], q.f0[1]);
          ctx.lineTo(q.f1[0], q.f1[1]);
          ctx.lineTo(q.b1[0], q.b1[1]);
          ctx.lineTo(q.b0[0], q.b0[1]);
          ctx.closePath();
          ctx.fill();
        });

        // Perspective-foreshortened circular face
        const faceZ = isCoralSide ? -halfThick : halfThick;
        const faceCenter = proj(0, 0, faceZ);
        const facePts = [];
        for (let i = 0; i < segs; i++) {
          const ang = (i / segs) * Math.PI * 2;
          facePts.push(proj(Math.cos(ang) * r, Math.sin(ang) * r, faceZ));
        }

        const faceGrad = ctx.createRadialGradient(
          faceCenter[0] - r * 0.25 * Math.abs(cosT),
          faceCenter[1] - r * 0.28,
          2 * s,
          faceCenter[0],
          faceCenter[1],
          r * 1.1
        );
        if (isCoralSide) {
          faceGrad.addColorStop(0, '#FF9285');
          faceGrad.addColorStop(0.55, C.coral);
          faceGrad.addColorStop(1, '#A9352A');
        } else {
          faceGrad.addColorStop(0, '#5E7CA0');
          faceGrad.addColorStop(0.58, C.slate);
          faceGrad.addColorStop(1, '#1C2B42');
        }

        ctx.fillStyle = faceGrad;
        ctx.beginPath();
        facePts.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt[0], pt[1]) : ctx.lineTo(pt[0], pt[1])));
        ctx.closePath();
        ctx.fill();

        // Stamped inner medallion ring
        ctx.strokeStyle = isCoralSide ? C.cream : C.creamMuted;
        ctx.lineWidth = 1.6 * s;
        ctx.beginPath();
        for (let i = 0; i < segs; i++) {
          const ang = (i / segs) * Math.PI * 2;
          const pt = proj(Math.cos(ang) * (r * 0.78), Math.sin(ang) * (r * 0.78), faceZ);
          if (i === 0) ctx.moveTo(pt[0], pt[1]);
          else ctx.lineTo(pt[0], pt[1]);
        }
        ctx.closePath();
        ctx.stroke();

        // Foreshortened Arabic coin label
        const faceScaleX = Math.abs(cosT);
        if (faceScaleX > 0.14) {
          ctx.save();
          ctx.translate(faceCenter[0], faceCenter[1]);
          ctx.scale(faceScaleX, 1);
          drawDisplay(
            ctx,
            isCoralSide ? 'النتيجة' : 'الجهد',
            0,
            6 * s,
            16 * s,
            C.cream,
            'center',
            a * clamp((faceScaleX - 0.14) / 0.25, 0, 1),
            58 * s
          );
          ctx.restore();
        }
        ctx.restore();

        // Bare Arabic title & subtitle on right
        const tP = easeOutCubic(invLerp(0.18, 0.72, t));
        drawSoftAura(ctx, textR - textMaxW * 0.48, y + 60 * s, textMaxW * 0.78, 54 * s, a * 0.92, 'navy');
        drawSub(
          ctx,
          isCoralSide ? 'الوجه الثاني: النتيجة' : 'الوجه الأول: الجهد',
          textR,
          y + 36 * s,
          12 * s,
          isCoralSide ? C.coral : C.creamMuted,
          'right',
          a * tP,
          textMaxW
        );
        drawDisplay(ctx, 'وجهان لعملة واحدة', textR, y + 68 * s, 21 * s, C.cream, 'right', a * tP, textMaxW);
        drawSub(ctx, 'الجهد المستمر يثمر نتيجة واضحة', textR, y + 92 * s, 12 * s, C.creamMuted, 'right', a * tP, textMaxW);
      },
    },

    // =====================================================================
    // 37. OPEN-AIR 3D RISING ISO-STEPS — درجات الإتقان (3D #2 OPEN-AIR)
    // =====================================================================
    {
      id: 'ov37-3d-steps',
      num: 37,
      cat: CAT,
      catLabel: CAT_LABEL,
      titleAr: 'درجات الإتقان (3D)',
      titleEn: 'Open-Air 3D Rising Steps',
      useCase: 'تصوير التدرج التصاعدي والوصول إلى القمة خطوة بعد خطوة',
      is3D: true,
      duration: DUR,
      render(ctx, w, h, t, anchorY) {
        const { B, s, visCX, textR, textMaxW } = rightColLayout(w, h, anchorY, 112);
        const E = env(t, DUR, s);
        const a = E.alpha;
        if (a <= 0.005) return;

        const y = B.Y + E.dy;
        const baseCY = y + 92 * s;

        drawSoftAura(ctx, visCX, y + 60 * s, 72 * s, 58 * s, a * 0.92, 'navy');
        drawGroundShadow(ctx, visCX, y + 102 * s, 52 * s, 7.5 * s, a * 0.5);

        // 4 crisp true-30° isometric steps rising from front-left to back-right
        const heights = [14, 24, 34, 45];
        const stepOffsets = [
          [-26, 13],
          [-9, 4],
          [8, -5],
          [25, -14],
        ];

        const summits = new Array(4);
        for (let i = 3; i >= 0; i--) {
          const riseP = easeOutBack(invLerp(0.16 + i * 0.15, 0.66 + i * 0.15, t), 1.15);
          const sx = visCX + stepOffsets[i][0] * s;
          const by = baseCY + stepOffsets[i][1] * s;
          if (riseP <= 0.01) {
            summits[i] = [sx, by];
            continue;
          }
          const isSummit = i === 3;
          const sz = heights[i] * s * clamp(riseP, 0, 1.06);
          const topC = isSummit ? '#FF8D80' : '#6F8BAE';
          const leftC = isSummit ? C.coral : C.slate;
          const rightC = isSummit ? '#A63429' : '#23344F';

          summits[i] = drawIsoStep(ctx, sx, by, 19 * s, 19 * s, sz, topC, leftC, rightC, a * clamp(riseP, 0, 1));
        }

        // Glowing 3D Coral sphere hopping onto the summit
        const hopTotal = invLerp(1.02, 2.42, t);
        if (t > 0.98) {
          const seg = clamp(hopTotal * 3, 0, 2.9999);
          const idx = Math.floor(seg);
          const u = seg - idx;
          const pA = summits[idx];
          const pB = summits[idx + 1];
          const sx = lerp(pA[0], pB[0], easeInOutCubic(u));
          const arc = Math.sin(u * Math.PI) * 16 * s * (hopTotal < 1 ? 1 : 0);
          const syBase = lerp(pA[1], pB[1], easeInOutCubic(u));
          const sphereR = 7.6 * s;
          const sy = syBase - sphereR * 0.78 - arc;

          const landP = easeOutCubic(invLerp(2.3, 2.8, t));
          if (landP > 0.02) {
            const pulse = 0.5 + 0.5 * Math.sin(t * 4.5);
            drawSoftAura(ctx, sx, sy, (18 + pulse * 5) * s, (18 + pulse * 5) * s, a * landP, 'coral');
          }

          drawGroundShadow(ctx, sx, syBase - 1 * s, sphereR * 0.74, sphereR * 0.34, a * 0.45);
          ctx.save();
          ctx.globalAlpha = a;
          draw3DSphere(ctx, sx, sy, sphereR, true);
          ctx.restore();
        }

        // Bare Arabic RTL text on right
        const tP = easeOutCubic(invLerp(0.18, 0.72, t));
        drawSoftAura(ctx, textR - textMaxW * 0.48, y + 60 * s, textMaxW * 0.78, 54 * s, a * 0.92, 'navy');
        drawSub(ctx, 'درجات الإتقان', textR, y + 36 * s, 12 * s, C.coral, 'right', a * tP, textMaxW);
        drawDisplay(ctx, 'خطوة بخطوة نحو القمة', textR, y + 68 * s, 20.5 * s, C.cream, 'right', a * tP, textMaxW);
        drawSub(ctx, 'التقدّم التراكمي يصنع الفارق', textR, y + 92 * s, 12 * s, C.creamMuted, 'right', a * tP, textMaxW);
      },
    },

    // =====================================================================
    // 38. OPEN-AIR 3D FIBONACCI GLOBE — الكرة الرقمية (3D #3 OPEN-AIR)
    // =====================================================================
    {
      id: 'ov38-3d-globe',
      num: 38,
      cat: CAT,
      catLabel: CAT_LABEL,
      titleAr: 'الكرة الرقمية (3D)',
      titleEn: 'Open-Air 3D Fibonacci Globe',
      useCase: 'إظهار الانتشار الرقمي والوصول العالمي للمحتوى دون حدود',
      is3D: true,
      duration: DUR,
      render(ctx, w, h, t, anchorY) {
        const { B, s, visCX, textR, textMaxW } = rightColLayout(w, h, anchorY, 102);
        const E = env(t, DUR, s);
        const a = E.alpha;
        if (a <= 0.005) return;

        const y = B.Y + E.dy;
        const visCY = y + 58 * s;
        const R = 42 * s;
        const ry = t * 0.92;
        const rx = 0.26;
        const sc = clamp(easeOutBack(invLerp(0.14, 0.72, t), 1.15), 0, 1.04);

        drawSoftAura(ctx, visCX, visCY, 64 * s, 60 * s, a * 0.9, 'navy');
        drawGroundShadow(ctx, visCX, visCY + R + 9 * s, R * 0.76, 4.6 * s, a * 0.5);

        ctx.save();
        ctx.globalAlpha = a;

        // Soft spherical atmospheric backing (zero rectangular box)
        const atm = ctx.createRadialGradient(visCX - R * 0.28, visCY - R * 0.28, R * 0.1, visCX, visCY, R * 1.04);
        atm.addColorStop(0, 'rgba(58, 80, 107, 0.38)');
        atm.addColorStop(0.75, 'rgba(20, 33, 61, 0.58)');
        atm.addColorStop(1, 'rgba(13, 23, 43, 0.85)');
        ctx.fillStyle = atm;
        ctx.beginPath();
        ctx.arc(visCX, visCY, R * sc, 0, Math.PI * 2);
        ctx.fill();

        const nodes = [];
        for (let i = 0; i < FIB_COUNT; i++) {
          const p = FIB_PTS[i];
          const [px, py, pz] = rot3D(p[0], p[1], p[2], rx, ry);
          nodes.push({
            isPin: false,
            x: visCX + px * R * sc,
            y: visCY + py * R * sc,
            z: pz,
          });
        }

        const pinSpecs = [
          { lat: 0.42, lon: 0.6, phase: 0.0 },
          { lat: -0.28, lon: 2.7, phase: 2.1 },
          { lat: 0.18, lon: 4.6, phase: 4.2 },
        ];
        pinSpecs.forEach(ps => {
          const cLat = Math.cos(ps.lat);
          const ux = cLat * Math.cos(ps.lon);
          const uy = Math.sin(ps.lat);
          const uz = cLat * Math.sin(ps.lon);
          const [px, py, pz] = rot3D(ux * 1.06, uy * 1.06, uz * 1.06, rx, ry);
          nodes.push({
            isPin: true,
            phase: ps.phase,
            x: visCX + px * R * sc,
            y: visCY + py * R * sc,
            z: pz,
          });
        });

        nodes.sort((m, n) => m.z - n.z);

        for (let i = 0; i < nodes.length; i++) {
          const nd = nodes[i];
          const depth01 = clamp((nd.z + 1) * 0.5, 0, 1);
          if (!nd.isPin) {
            const dotR = lerp(0.9, 1.95, depth01) * s;
            ctx.globalAlpha = a * lerp(0.18, 0.94, depth01);
            ctx.fillStyle = nd.z > 0.12 ? C.cream : (nd.z > -0.2 ? C.creamMuted : C.slate);
            ctx.beginPath();
            ctx.arc(nd.x, nd.y, dotR, 0, Math.PI * 2);
            ctx.fill();
          } else {
            const pinAlpha = lerp(0.28, 1.0, depth01);
            const pinR = lerp(2.8, 4.6, depth01) * s;
            const pulse = 0.5 + 0.5 * Math.sin(t * 4.5 + nd.phase);
            if (nd.z > 0) {
              ctx.globalAlpha = a * pinAlpha * 0.45;
              ctx.strokeStyle = C.coral;
              ctx.lineWidth = 1.4 * s;
              ctx.beginPath();
              ctx.arc(nd.x, nd.y, pinR + (2 + pulse * 3.8) * s, 0, Math.PI * 2);
              ctx.stroke();
            }
            ctx.globalAlpha = a * pinAlpha;
            draw3DSphere(ctx, nd.x, nd.y, pinR, true);
          }
        }
        ctx.restore();

        // Bare Arabic RTL text on right
        const tP = easeOutCubic(invLerp(0.18, 0.72, t));
        drawSoftAura(ctx, textR - textMaxW * 0.48, y + 60 * s, textMaxW * 0.78, 54 * s, a * 0.92, 'navy');
        drawSub(ctx, 'الكرة الرقمية', textR, y + 36 * s, 12 * s, C.coral, 'right', a * tP, textMaxW);
        drawDisplay(ctx, 'وصول عالمي لمحتواك', textR, y + 68 * s, 21 * s, C.cream, 'right', a * tP, textMaxW);
        drawSub(ctx, 'حضور متجدد يتجاوز الحدود الجغرافية', textR, y + 92 * s, 12 * s, C.creamMuted, 'right', a * tP, textMaxW);
      },
    },

    // =====================================================================
    // 39. OPEN-AIR 3D FACETED DIAMOND — الجوهرة الماسية (3D #4 OPEN-AIR)
    // =====================================================================
    {
      id: 'ov39-3d-diamond',
      num: 39,
      cat: CAT,
      catLabel: CAT_LABEL,
      titleAr: 'الجوهرة الماسية (3D)',
      titleEn: 'Open-Air 3D Faceted Diamond',
      useCase: 'تمثيل القيمة الحقيقية والجوهر الفريد للمحتوى أو العرض',
      is3D: true,
      duration: DUR,
      render(ctx, w, h, t, anchorY) {
        const { B, s, visCX, textR, textMaxW } = rightColLayout(w, h, anchorY, 102);
        const E = env(t, DUR, s);
        const a = E.alpha;
        if (a <= 0.005) return;

        const y = B.Y + E.dy;
        const bob = Math.sin(t * 2.6) * 3.2 * s;
        const visCY = y + 54 * s + bob;
        const sc = 36 * s * clamp(easeOutBack(invLerp(0.12, 0.72, t), 1.2), 0, 1.06);

        drawSoftAura(ctx, visCX, visCY, 64 * s, 60 * s, a * 0.85, 'navy');
        drawSoftAura(ctx, visCX, visCY - 4 * s, 46 * s, 44 * s, a * 0.75, 'coral');
        drawGroundShadow(ctx, visCX, y + 104 * s, lerp(28, 22, (bob / (3.2 * s) + 1) * 0.5) * s, 4.6 * s, a * 0.54);

        const rx = 0.34;
        const ry = t * 1.05;
        const tv = DIAMOND_MESH.verts.map(([vx, vy, vz]) => {
          const [x1, y1, z1] = rot3D(vx, vy, vz, rx, ry);
          return [x1 * sc, y1 * sc, z1 * sc];
        });

        const lx = 0.42, ly = -0.78, lz = 0.46;
        const tris = [];
        for (const [i0, i1, i2] of DIAMOND_MESH.faces) {
          const v0 = tv[i0], v1 = tv[i1], v2 = tv[i2];
          const ux = v1[0] - v0[0], uy = v1[1] - v0[1], uz = v1[2] - v0[2];
          const wx = v2[0] - v0[0], wy = v2[1] - v0[1], wz = v2[2] - v0[2];
          const nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx;
          if (nz <= 0) continue;
          const nl = Math.hypot(nx, ny, nz) || 1;
          const spec = clamp(((nx / nl) * lx + (ny / nl) * ly + (nz / nl) * lz + 0.45) / 1.45, 0, 1);
          tris.push({ v0, v1, v2, z: (v0[2] + v1[2] + v2[2]) / 3, spec });
        }
        tris.sort((m, n) => m.z - n.z);

        ctx.save();
        ctx.globalAlpha = a;
        for (const f of tris) {
          // Deep coral -> coral -> warm cream specular facet ramp
          let rr, gg, bb;
          if (f.spec < 0.62) {
            const u = f.spec / 0.62;
            rr = lerp(132, 255, u);
            gg = lerp(38, 107, u);
            bb = lerp(36, 91, u);
          } else {
            const u = (f.spec - 0.62) / 0.38;
            rr = lerp(255, 244, u);
            gg = lerp(107, 237, u);
            bb = lerp(91, 224, u);
          }
          const col = `rgb(${Math.round(rr)},${Math.round(gg)},${Math.round(bb)})`;
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.moveTo(visCX + f.v0[0], visCY + f.v0[1]);
          ctx.lineTo(visCX + f.v1[0], visCY + f.v1[1]);
          ctx.lineTo(visCX + f.v2[0], visCY + f.v2[1]);
          ctx.closePath();
          ctx.fill();

          ctx.strokeStyle = f.spec > 0.72 ? 'rgba(244, 237, 224, 0.65)' : 'rgba(255, 180, 171, 0.28)';
          ctx.lineWidth = 0.85 * s;
          ctx.stroke();
        }

        // Specular 4-point star sparkle on crown
        const glint = Math.pow(0.5 + 0.5 * Math.sin(t * 4.2), 3);
        if (glint > 0.08) {
          const gx = visCX + 12 * s;
          const gy = visCY - 16 * s;
          const gr = 7.5 * s * glint;
          ctx.fillStyle = C.cream;
          ctx.globalAlpha = a * glint;
          ctx.beginPath();
          ctx.moveTo(gx, gy - gr);
          ctx.quadraticCurveTo(gx, gy, gx + gr, gy);
          ctx.quadraticCurveTo(gx, gy, gx, gy + gr);
          ctx.quadraticCurveTo(gx, gy, gx - gr, gy);
          ctx.quadraticCurveTo(gx, gy, gx, gy - gr);
          ctx.fill();
        }
        ctx.restore();

        // Bare Arabic RTL text on right
        const tP = easeOutCubic(invLerp(0.18, 0.72, t));
        drawSoftAura(ctx, textR - textMaxW * 0.48, y + 60 * s, textMaxW * 0.78, 54 * s, a * 0.92, 'navy');
        drawSub(ctx, 'جوهر الفكرة', textR, y + 36 * s, 12 * s, C.coral, 'right', a * tP, textMaxW);
        drawDisplay(ctx, 'القيمة الحقيقية', textR, y + 68 * s, 22 * s, C.cream, 'right', a * tP, textMaxW);
        drawSub(ctx, 'الجودة الأصيلة تصنع الأثر الباقي', textR, y + 92 * s, 12 * s, C.creamMuted, 'right', a * tP, textMaxW);
      },
    },

    // =====================================================================
    // 40. OPEN-AIR 3D STACKED STONES — أحجار المتطلبات (3D #5 OPEN-AIR)
    // =====================================================================
    {
      id: 'ov40-3d-stones',
      num: 40,
      cat: CAT,
      catLabel: CAT_LABEL,
      titleAr: 'أحجار المتطلبات (3D)',
      titleEn: 'Open-Air 3D Balanced Stones',
      useCase: 'التحذير من إضافة متطلبات زائدة تُربك البساطة وتُخل بالتوازن',
      is3D: true,
      duration: DUR,
      render(ctx, w, h, t, anchorY) {
        const { B, s, visCX, textR, textMaxW } = rightColLayout(w, h, anchorY, 102);
        const E = env(t, DUR, s);
        const a = E.alpha;
        if (a <= 0.005) return;

        const y = B.Y + E.dy;
        const baseY = y + 92 * s;

        drawSoftAura(ctx, visCX, y + 58 * s, 68 * s, 58 * s, a * 0.94, 'navy');
        drawGroundShadow(ctx, visCX, baseY + 10 * s, 38 * s, 5.5 * s, a * 0.56);

        const slateDark = [24, 38, 64];
        const slateLight = [152, 178, 210];
        const coralDark = [158, 46, 36];
        const coralLight = [255, 172, 162];

        // 3 Slate stones rising cleanly into stack
        const s0P = clamp(easeOutBack(invLerp(0.12, 0.48, t), 1.1), 0, 1.04);
        const s1P = clamp(easeOutBack(invLerp(0.24, 0.62, t), 1.1), 0, 1.04);
        const s2P = clamp(easeOutBack(invLerp(0.36, 0.74, t), 1.1), 0, 1.04);

        // 4th Coral stone drops at t=1.08..1.72, gently tipping stone 3 + itself
        const dropP = easeOutCubic(invLerp(1.08, 1.65, t));
        const tipT = invLerp(1.60, 3.05, t);
        const tipAngle = tipT > 0
          ? easeOutCubic(clamp(tipT * 1.8, 0, 1)) * 0.25 +
            Math.sin(tipT * Math.PI * 3.2) * Math.exp(-tipT * 3.6) * 0.14
          : 0;
        const tipShiftX = tipAngle * 14 * s;

        // Stone 1 (bottom)
        if (s0P > 0.01) {
          renderPolyMesh(ctx, STONE_MESHES[0], [visCX, baseY], [0.22, 0.35, 0], s * s0P, slateDark, slateLight, a);
        }
        // Stone 2 (middle)
        if (s1P > 0.01) {
          renderPolyMesh(ctx, STONE_MESHES[1], [visCX - 1 * s, baseY - 16 * s], [0.2, 1.25, -0.03], s * s1P, slateDark, slateLight, a);
        }
        // Stone 3 (top slate stone — gently tips when Coral stone lands)
        const s3X = visCX + 1 * s + tipShiftX * 0.55;
        const s3Y = baseY - 30.5 * s + Math.abs(tipAngle) * 3 * s;
        if (s2P > 0.01) {
          renderPolyMesh(ctx, STONE_MESHES[2], [s3X, s3Y], [0.22, 2.2, tipAngle], s * s2P, slateDark, slateLight, a);
        }

        // Stone 4 (Coral overload stone dropping onto Stone 3)
        if (t > 1.02) {
          const dropInA = clamp(invLerp(1.02, 1.22, t), 0, 1);
          const s4X = visCX + 4 * s + tipShiftX * 1.15;
          const restY = baseY - 43.5 * s + Math.abs(tipAngle) * 6 * s;
          const s4Y = lerp(y - 8 * s, restY, dropP);
          drawSoftAura(ctx, s4X, s4Y, 24 * s, 22 * s, a * dropInA * 0.85, 'coral');
          renderPolyMesh(
            ctx,
            STONE_MESHES[3],
            [s4X, s4Y],
            [0.24, 0.8 + (1 - dropP) * 0.8, tipAngle * 1.25],
            s,
            coralDark,
            coralLight,
            a * dropInA
          );
        }

        // Bare Arabic RTL text on right
        const tP = easeOutCubic(invLerp(0.18, 0.72, t));
        drawSoftAura(ctx, textR - textMaxW * 0.48, y + 60 * s, textMaxW * 0.78, 54 * s, a * 0.92, 'navy');
        drawSub(ctx, 'أحجار المتطلبات', textR, y + 36 * s, 12 * s, C.coral, 'right', a * tP, textMaxW);
        drawDisplay(ctx, 'لا تزد التعقيد', textR, y + 68 * s, 22.5 * s, C.cream, 'right', a * tP, textMaxW);
        drawSub(ctx, 'إضافة غير ضرورية تُربك التوازن', textR, y + 92 * s, 12 * s, C.creamMuted, 'right', a * tP, textMaxW);
      },
    },
  ]);

  function smoothstepEnd(x) {
    const t = clamp(invLerp(0.75, 1.0, x), 0, 1);
    return t * t * (3 - 2 * t);
  }
})();
