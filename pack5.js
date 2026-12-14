// =========================================================================
//  PACK 5 — 3D & Physics Motion Graphics Templates (41–50)
//  Category: '3d' ("ثلاثي الأبعاد وفيزياء")
//  Palette: Brand Dark (Navy, Slate, Cream, Coral) + Soft Tonal Glass
// =========================================================================

(function () {
  const {
    C, clamp, lerp, invLerp,
    easeOutCubic, easeOutQuart, easeInOutCubic, easeOutBack, easeGravityDrop,
    drawBg, layout, drawDisplay, drawSub, drawGlass, drawHeader,
    createPolyMesh, renderPolyMesh, draw3DSphere, register,
  } = window.MG;

  // Strict 3D mesh RGB palettes
  const PAL = {
    slateDark: [32, 48, 76],
    slateLight: [110, 138, 175],
    creamDark: [205, 198, 185],
    creamLight: [248, 243, 232],
    coralDark: [185, 58, 45],
    coralLight: [255, 128, 114],
  };

  const CAT_ID = '3d';
  const CAT_LABEL = 'ثلاثي الأبعاد وفيزياء';

  // -----------------------------------------------------------------------
  // Shared 3D Math, Lighting & Painter's-Sorted Triangle Helpers
  // Coordinate system: +X right, +Y down, +Z toward viewer (CW = outward)
  // -----------------------------------------------------------------------
  function rotPoint(v, rx, ry, rz) {
    const cX = Math.cos(rx), sX = Math.sin(rx);
    const cY = Math.cos(ry), sY = Math.sin(ry);
    const cZ = Math.cos(rz), sZ = Math.sin(rz);
    const x1 = v[0] * cY + v[2] * sY;
    const y1 = v[1];
    const z1 = -v[0] * sY + v[2] * cY;
    const x2 = x1;
    const y2 = y1 * cX - z1 * sX;
    const z2 = y1 * sX + z1 * cX;
    return [
      x2 * cZ - y2 * sZ,
      x2 * sZ + y2 * cZ,
      z2,
    ];
  }

  function projPoint(v, cx, cy, fov) {
    if (!fov) return [cx + v[0], cy + v[1], v[2], 1];
    const k = fov / Math.max(40, fov - v[2]);
    return [cx + v[0] * k, cy + v[1] * k, v[2], k];
  }

  function pushTri(tris, p0, p1, p2, darkRGB, lightRGB, fov = 0, shadeBias = 0) {
    const ux = p1[0] - p0[0], uy = p1[1] - p0[1], uz = p1[2] - p0[2];
    const wx = p2[0] - p0[0], wy = p2[1] - p0[1], wz = p2[2] - p0[2];
    const nx = uy * wz - uz * wy;
    const ny = uz * wx - ux * wz;
    const nz = ux * wy - uy * wx;

    if (fov) {
      const mx = (p0[0] + p1[0] + p2[0]) / 3;
      const my = (p0[1] + p1[1] + p2[1]) / 3;
      const mz = (p0[2] + p1[2] + p2[2]) / 3;
      const vis = nx * (-mx) + ny * (-my) + nz * (fov - mz);
      if (vis <= 0) return;
    } else if (nz <= 0) {
      return;
    }

    const nl = Math.hypot(nx, ny, nz) || 1;
    const dot = (nx / nl) * 0.42 + (ny / nl) * -0.78 + (nz / nl) * 0.46;
    const shade = clamp((dot + 0.55) / 1.55 + shadeBias, 0, 1);
    tris.push({
      p0, p1, p2,
      z: (p0[2] + p1[2] + p2[2]) / 3,
      shade,
      darkRGB,
      lightRGB,
    });
  }

  function pushQuad(tris, p0, p1, p2, p3, darkRGB, lightRGB, fov = 0, shadeBias = 0) {
    pushTri(tris, p0, p1, p2, darkRGB, lightRGB, fov, shadeBias);
    pushTri(tris, p0, p2, p3, darkRGB, lightRGB, fov, shadeBias);
  }

  function drawTris(ctx, tris, cx, cy, fov = 0, alpha = 1) {
    if (alpha <= 0.005 || !tris.length) return;
    tris.sort((a, b) => a.z - b.z);
    ctx.save();
    ctx.globalAlpha = clamp(alpha, 0, 1);
    for (let i = 0; i < tris.length; i++) {
      const f = tris[i];
      const q0 = projPoint(f.p0, cx, cy, fov);
      const q1 = projPoint(f.p1, cx, cy, fov);
      const q2 = projPoint(f.p2, cx, cy, fov);
      const r = Math.round(lerp(f.darkRGB[0], f.lightRGB[0], f.shade));
      const g = Math.round(lerp(f.darkRGB[1], f.lightRGB[1], f.shade));
      const b = Math.round(lerp(f.darkRGB[2], f.lightRGB[2], f.shade));
      const col = `rgb(${r},${g},${b})`;
      ctx.beginPath();
      ctx.moveTo(q0[0], q0[1]);
      ctx.lineTo(q1[0], q1[1]);
      ctx.lineTo(q2[0], q2[1]);
      ctx.closePath();
      ctx.fillStyle = col;
      ctx.fill();
      ctx.strokeStyle = col;
      ctx.lineWidth = 0.65;
      ctx.stroke();
    }
    ctx.restore();
  }

  function addBoxFaces(tris, hw, hh, hd, xform, darkRGB, lightRGB, fov = 0, shadeBias = 0) {
    const corners = [
      [-hw, -hh, -hd], // 0: L T B
      [+hw, -hh, -hd], // 1: R T B
      [+hw, +hh, -hd], // 2: R B B
      [-hw, +hh, -hd], // 3: L B B
      [-hw, -hh, +hd], // 4: L T F
      [+hw, -hh, +hd], // 5: R T F
      [+hw, +hh, +hd], // 6: R B F
      [-hw, +hh, +hd], // 7: L B F
    ].map(xform);

    pushQuad(tris, corners[4], corners[5], corners[6], corners[7], darkRGB, lightRGB, fov, shadeBias); // +Z front
    pushQuad(tris, corners[1], corners[0], corners[3], corners[2], darkRGB, lightRGB, fov, shadeBias); // -Z back
    pushQuad(tris, corners[0], corners[1], corners[5], corners[4], darkRGB, lightRGB, fov, shadeBias); // -Y top
    pushQuad(tris, corners[7], corners[6], corners[2], corners[3], darkRGB, lightRGB, fov, shadeBias); // +Y bottom
    pushQuad(tris, corners[5], corners[1], corners[2], corners[6], darkRGB, lightRGB, fov, shadeBias); // +X right
    pushQuad(tris, corners[0], corners[4], corners[7], corners[3], darkRGB, lightRGB, fov, shadeBias); // -X left
  }

  function drawGroundShadow(ctx, x, y, rx, ry, alpha = 0.5) {
    if (alpha <= 0.01 || rx <= 1 || ry <= 1) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, ry / rx);
    const g = ctx.createRadialGradient(0, 0, rx * 0.1, 0, 0, rx);
    g.addColorStop(0, `rgba(6, 11, 24, ${0.56 * alpha})`);
    g.addColorStop(0.65, `rgba(6, 11, 24, ${0.22 * alpha})`);
    g.addColorStop(1, 'rgba(6, 11, 24, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawCoralGlow(ctx, x, y, r, alpha = 1) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = clamp(alpha, 0, 1);
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(255, 107, 91, 0.38)');
    g.addColorStop(0.5, 'rgba(255, 107, 91, 0.12)');
    g.addColorStop(1, 'rgba(255, 107, 91, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // -----------------------------------------------------------------------
  // 41. Stacked Low-Poly Stones & Topple
  // -----------------------------------------------------------------------
  const STONES_DATA = [
    { mesh: createPolyMesh(1.42, 0.44, 1.05, 11, 3, 9), scale: 36, label: 'مصادر', dropStart: 0.45, dropEnd: 1.10, rotY: 0.25 },
    { mesh: createPolyMesh(1.36, 0.46, 1.00, 23, 3, 9), scale: 30, label: 'أمثلة', dropStart: 1.05, dropEnd: 1.70, rotY: -0.45 },
    { mesh: createPolyMesh(1.32, 0.48, 0.98, 37, 3, 9), scale: 25, label: 'نقاط', dropStart: 1.65, dropEnd: 2.30, rotY: 0.55 },
    { mesh: createPolyMesh(1.25, 0.50, 0.95, 51, 3, 9), scale: 20, label: 'المهمة', dropStart: 2.25, dropEnd: 2.90, rotY: -0.20 },
  ];
  const CORAL_STONE_MESH = createPolyMesh(1.18, 0.54, 1.02, 79, 3, 8);

  const tmpl41 = {
    id: 'stones-topple',
    num: 41,
    cat: CAT_ID,
    catLabel: CAT_LABEL,
    titleAr: 'المتطلبات في أمر واحد',
    titleEn: 'Stacked Low-Poly Stones & Topple',
    useCase: 'توضيح تراكم المتطلبات وانهيار التركيز عند تشتت الأهداف',
    is3D: true,
    duration: 6.8,
    render(ctx, w, h, t) {
      drawBg(ctx, w, h, 0.36, 0.52);
      const L = layout(w, h);
      const { s, L: left, R, W } = L;
      const headBot = drawHeader(ctx, L, CAT_LABEL, 'المتطلبات في أمر واحد', 'زيادة التفاصيل المبعثرة تفقد التوازن', t);

      const cx = left + W * 0.33;
      const floorY = h * 0.775;
      const toppleStart = 3.92;
      const toppled = t > toppleStart;
      const dt = Math.max(0, t - toppleStart);

      // Floor glass stage strip
      drawGlass(ctx, left, floorY - 6 * s, W, 34 * s, easeOutCubic(invLerp(0.1, 0.6, t)), 16 * s);

      // Compute resting Y stack
      const restY = [];
      let curY = floorY;
      for (let i = 0; i < STONES_DATA.length; i++) {
        const hh = STONES_DATA[i].scale * 0.44 * s;
        curY -= hh;
        restY.push(curY);
        curY -= hh * 0.86;
      }

      // Deterministic topple scatter kinematics
      const scatterDefs = [
        { vx: -42, vy: -45, vr: -2.4, rzEnd: -1.1 },
        { vx: 46, vy: -95, vr: 3.1, rzEnd: 1.45 },
        { vx: -62, vy: -140, vr: -3.8, rzEnd: -1.75 },
        { vx: 58, vy: -185, vr: 4.3, rzEnd: 2.15 },
      ];

      // Draw stones (and shadows)
      for (let i = 0; i < STONES_DATA.length; i++) {
        const st = STONES_DATA[i];
        const pDrop = invLerp(st.dropStart, st.dropEnd, t);
        if (pDrop <= 0) continue;
        const gDrop = easeGravityDrop(pDrop);
        const startY = headBot - 24 * s;
        let sx = cx + (i % 2 === 0 ? -1.5 : 1.5) * s;
        let sy = lerp(startY, restY[i], gDrop);
        let rz = 0;
        let rx = 0.14;
        let ry = st.rotY + Math.sin(t * 1.1 + i) * 0.04;

        // Slight wobble after impact before topple
        const landDt = Math.max(0, t - st.dropEnd);
        if (landDt > 0 && !toppled) {
          rz = Math.sin(landDt * 18) * Math.exp(-landDt * 6.5) * 0.08;
        }

        if (toppled) {
          const d = scatterDefs[i];
          const u = Math.min(dt, 1.45);
          const grav = 460 * s;
          const floorStop = floorY - st.scale * 0.40 * s;
          const rawY = restY[i] + d.vy * s * u + 0.5 * grav * u * u;
          if (rawY >= floorStop) {
            const impactT = (-d.vy * s + Math.sqrt(Math.max(0, (d.vy * s) ** 2 + 2 * grav * (floorStop - restY[i])))) / grav;
            const post = Math.max(0, u - impactT);
            const bounce = Math.abs(Math.sin(post * 9.5)) * Math.exp(-post * 5.2) * 16 * s;
            sy = floorStop - bounce;
            const slideU = Math.min(impactT + post * 0.45, 1.15);
            sx = clamp(cx + d.vx * s * slideU, left + 26 * s, R - 26 * s);
            rz = lerp(0, d.rzEnd, easeOutCubic(Math.min(u / 0.85, 1)));
          } else {
            sy = rawY;
            sx = clamp(cx + d.vx * s * u, left + 26 * s, R - 26 * s);
            rz = d.vr * u;
          }
          rx = 0.18 + u * 0.9;
        }

        const shadowScale = clamp(1 - (floorY - sy) / (180 * s), 0.25, 1);
        drawGroundShadow(ctx, sx, floorY + 2 * s, st.scale * 1.35 * s * shadowScale, st.scale * 0.36 * s * shadowScale, 0.55 * easeOutCubic(pDrop));
        renderPolyMesh(ctx, st.mesh, [sx, sy], [rx, ry, rz], st.scale * s, PAL.slateDark, PAL.slateLight, clamp(pDrop * 4, 0, 1));

        // RTL callout hairline & label
        const labelA = easeOutCubic(invLerp(st.dropEnd - 0.15, st.dropEnd + 0.25, t)) * (toppled ? clamp(1 - dt * 1.6, 0.22, 1) : 1);
        if (labelA > 0.02) {
          const ly = restY[i] + 4 * s;
          const lxStart = cx + st.scale * 1.45 * s;
          ctx.save();
          ctx.globalAlpha = labelA;
          ctx.strokeStyle = C.line;
          ctx.lineWidth = 1.1 * s;
          ctx.beginPath();
          ctx.moveTo(lxStart, ly);
          ctx.lineTo(R - 66 * s, ly);
          ctx.stroke();
          ctx.fillStyle = C.cream;
          ctx.beginPath();
          ctx.arc(lxStart, ly, 2.5 * s, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
          drawSub(ctx, st.label, R, ly + 5 * s, 15.5 * s, C.cream, 'right', labelA);
        }
      }

      // 5th Focal Coral Stone dropping & toppling
      const cStart = 3.15;
      const cp = invLerp(cStart, toppleStart, t);
      if (cp > 0) {
        const coralScale = 23;
        const targetY = restY[3] - STONES_DATA[3].scale * 0.44 * s - coralScale * 0.50 * s;
        let cx5 = cx + 10 * s;
        let cy5 = lerp(headBot - 28 * s, targetY, cp * cp);
        let crx = 0.2, cry = t * 1.4, crz = 0.25 * cp;

        if (toppled) {
          const u = Math.min(dt, 1.5);
          const grav = 460 * s;
          const floorStop = floorY - coralScale * 0.45 * s;
          const vx5 = 82 * s;
          const vy5 = -130 * s;
          const rawY = targetY + vy5 * u + 0.5 * grav * u * u;
          if (rawY >= floorStop) {
            const impactT = (-vy5 + Math.sqrt(Math.max(0, vy5 * vy5 + 2 * grav * (floorStop - targetY)))) / grav;
            const post = Math.max(0, u - impactT);
            const bounce = Math.abs(Math.sin(post * 10)) * Math.exp(-post * 5) * 18 * s;
            cy5 = floorStop - bounce;
            cx5 = clamp(cx + 10 * s + vx5 * (impactT + post * 0.5), left + 26 * s, R - 26 * s);
            crz = 2.6 + post * 1.1;
          } else {
            cy5 = rawY;
            cx5 = clamp(cx + 10 * s + vx5 * u, left + 26 * s, R - 26 * s);
            crz = 0.25 + u * 3.8;
          }
          crx = 0.2 + u * 1.8;
        }

        drawCoralGlow(ctx, cx5, cy5, 48 * s, 0.9);
        renderPolyMesh(ctx, CORAL_STONE_MESH, [cx5, cy5], [crx, cry, crz], coralScale * s, PAL.coralDark, PAL.coralLight, clamp(cp * 5, 0, 1));

        if (!toppled) {
          drawSub(ctx, '+ متطلب إضافي', R, Math.max(headBot + 22 * s, cy5 + 5 * s), 14.5 * s, C.coral, 'right', easeOutCubic(invLerp(3.35, 3.7, t)));
        }
      }

      // Impact shockwave & toppled outcome banner
      if (toppled) {
        const ringP = invLerp(0, 0.55, dt);
        if (ringP > 0 && ringP < 1) {
          ctx.save();
          ctx.globalAlpha = (1 - ringP) * 0.75;
          ctx.strokeStyle = C.coral;
          ctx.lineWidth = 2 * s;
          ctx.beginPath();
          ctx.arc(cx + 8 * s, restY[3], lerp(10 * s, 85 * s, easeOutCubic(ringP)), 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
        const msgA = easeOutCubic(invLerp(0.45, 1.0, dt));
        const pillW = W;
        const pillY = headBot + 16 * s;
        drawGlass(ctx, left, pillY, pillW, 44 * s, msgA, 16 * s, true);
        drawSub(ctx, 'أمر واحد مزدحم = انهيار السياق', R - 18 * s, pillY + 27 * s, 15.5 * s, C.coral, 'right', msgA);
      }
    },
  };

  // -----------------------------------------------------------------------
  // 42. 3D Low-Poly Iceberg
  // -----------------------------------------------------------------------
  const ICEBERG_MESH = (() => {
    const segs = 9;
    const ring = [];
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      const rad = 0.85 + 0.22 * Math.sin(i * 2.3 + 0.7);
      ring.push([Math.cos(a) * rad, 0, Math.sin(a) * rad * 0.84]);
    }
    const midTop = [];
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * Math.PI * 2 + 0.18;
      const rad = 0.44 + 0.11 * Math.cos(i * 1.9);
      midTop.push([Math.cos(a) * rad, -0.42 - 0.06 * (i % 2), Math.sin(a) * rad * 0.78]);
    }
    const peak = [0.06, -0.96, -0.04];

    const midBot = [];
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * Math.PI * 2 - 0.15;
      const rad = 0.96 + 0.18 * Math.cos(i * 2.7 + 1.1);
      midBot.push([Math.cos(a) * rad * 1.12, 0.78 + 0.12 * Math.sin(i * 1.7), Math.sin(a) * rad * 0.9]);
    }
    const keel = [-0.08, 1.56, 0.06];

    const topFaces = [];
    const botFaces = [];
    for (let i = 0; i < segs; i++) {
      const ni = (i + 1) % segs;
      // Top CW from outside: peak -> midTop[ni] -> midTop[i]? Check: at theta=pi/2 (+z), ni is -x (left).
      // Wait: top pole -> i (right/+z) -> ni (left/-x) is CW from front! Let's verify:
      // v0=(0,-1,0), v1=(0,-0.4,1) [i], v2=(-0.5,-0.4,0.8) [ni] => u=(0,0.6,1), w=(-0.5,0.6,0.8) =>
      // u x w = (0.6*0.8 - 1*0.6, 1*(-0.5) - 0, 0 - 0.6*(-0.5)) = (-0.12, -0.5, +0.3) -> +Z & -Y (OUTWARD)!
      topFaces.push([peak, midTop[i], midTop[ni]]);
      topFaces.push([midTop[i], ring[i], ring[ni]]);
      topFaces.push([midTop[i], ring[ni], midTop[ni]]);

      // Submerged hull CW from outside: ring[i] -> midBot[i] -> midBot[ni] -> ring[ni]
      botFaces.push([ring[i], midBot[i], midBot[ni]]);
      botFaces.push([ring[i], midBot[ni], ring[ni]]);
      // Keel (bottom apex): midBot[i] -> keel -> midBot[ni]
      botFaces.push([midBot[i], keel, midBot[ni]]);
    }
    return { topFaces, botFaces };
  })();

  const tmpl42 = {
    id: 'iceberg-3d',
    num: 42,
    cat: CAT_ID,
    catLabel: CAT_LABEL,
    titleAr: 'ما تراه مقابل الحقيقة',
    titleEn: '3D Low-Poly Iceberg',
    useCase: 'مقارنة النتائج الظاهرة بالجهد والنظام الخفي تحت السطح',
    is3D: true,
    duration: 6.5,
    render(ctx, w, h, t) {
      drawBg(ctx, w, h, 0.40, 0.44);
      const L = layout(w, h);
      const { s, L: left, R, W } = L;
      drawHeader(ctx, L, CAT_LABEL, 'ما تراه مقابل الحقيقة', 'النتيجة الظاهرة لا تعكس حجم الجهد الخفي', t);

      const waterY = h * 0.515;
      const cx = left + W * 0.34;
      const rise = easeOutCubic(invLerp(0.15, 1.35, t));
      const bobY = Math.sin(t * 1.45) * 4.5 * s;
      const iceY = lerp(waterY + 75 * s, waterY, rise) + bobY;
      const rx = 0.14;
      const ry = t * 0.28 + 0.35;
      const rz = Math.sin(t * 0.9) * 0.04;
      const scale = 74 * s;
      const fov = 460 * s;

      // Underwater deep backdrop zone
      const zoneTop = waterY;
      const zoneBot = h * 0.83;
      const ug = ctx.createLinearGradient(0, zoneTop, 0, zoneBot);
      ug.addColorStop(0, 'rgba(31, 51, 92, 0.35)');
      ug.addColorStop(1, 'rgba(13, 23, 43, 0.72)');
      ctx.fillStyle = ug;
      ctx.beginPath();
      ctx.roundRect(left, zoneTop, W, zoneBot - zoneTop, 18 * s);
      ctx.fill();

      // Build rotated triangles for top (Cream) and bottom (Slate-Navy)
      const trisTop = [];
      const trisBot = [];
      const xform = (v) => rotPoint([v[0] * scale, v[1] * scale, v[2] * scale], rx, ry, rz);

      for (const f of ICEBERG_MESH.botFaces) {
        pushTri(trisBot, xform(f[0]), xform(f[1]), xform(f[2]), PAL.slateDark, PAL.slateLight, fov);
      }
      for (const f of ICEBERG_MESH.topFaces) {
        pushTri(trisTop, xform(f[0]), xform(f[1]), xform(f[2]), PAL.creamDark, PAL.creamLight, fov);
      }

      // Draw submerged body then exposed peak
      drawTris(ctx, trisBot, cx, iceY, fov, rise * 0.96);
      drawTris(ctx, trisTop, cx, iceY, fov, rise);

      // Undulating cream waterline spanning full width W
      const waveA = easeOutCubic(invLerp(0.25, 0.95, t));
      ctx.save();
      ctx.globalAlpha = waveA;
      ctx.beginPath();
      const steps = 40;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const wx = left + W * u;
        const wy = waterY + Math.sin(u * Math.PI * 3.5 + t * 2.4) * 3.2 * s + Math.cos(u * Math.PI * 6 - t * 1.7) * 1.4 * s;
        if (i === 0) ctx.moveTo(wx, wy);
        else ctx.lineTo(wx, wy);
      }
      ctx.strokeStyle = C.cream;
      ctx.lineWidth = 2.2 * s;
      ctx.stroke();

      // Soft translucent wave sheen below waterline
      ctx.lineTo(R, waterY + 22 * s);
      ctx.lineTo(left, waterY + 22 * s);
      ctx.closePath();
      const wg = ctx.createLinearGradient(0, waterY, 0, waterY + 22 * s);
      wg.addColorStop(0, 'rgba(244, 237, 224, 0.16)');
      wg.addColorStop(1, 'rgba(244, 237, 224, 0)');
      ctx.fillStyle = wg;
      ctx.fill();
      ctx.restore();

      // Coral anchor dots + RTL callouts
      const anchors = [
        { ax: cx + 14 * s, ay: iceY - 48 * s, lx: R, ly: waterY - 46 * s, text: 'النتيجة الظاهرة', color: C.cream, delay: 1.0, isPeak: true },
        { ax: cx + 38 * s, ay: iceY + 32 * s, lx: R, ly: waterY + 46 * s, text: 'العمل الخفي', color: C.creamMuted, delay: 1.55 },
        { ax: cx + 28 * s, ay: iceY + 66 * s, lx: R, ly: waterY + 94 * s, text: 'النظام', color: C.creamMuted, delay: 2.0 },
        { ax: cx + 12 * s, ay: iceY + 102 * s, lx: R, ly: waterY + 142 * s, text: 'التجارب', color: C.coral, delay: 2.45 },
      ];

      for (const a of anchors) {
        const p = easeOutCubic(invLerp(a.delay, a.delay + 0.5, t));
        if (p <= 0.01) continue;
        const lineEnd = lerp(a.ax, R - 118 * s, p);
        ctx.save();
        ctx.globalAlpha = p;
        ctx.strokeStyle = a.isPeak ? C.lineStrong : C.line;
        ctx.lineWidth = 1.2 * s;
        ctx.beginPath();
        ctx.moveTo(a.ax, a.ay);
        ctx.lineTo(lineEnd, a.ly);
        ctx.stroke();

        // Coral anchor dot
        drawCoralGlow(ctx, a.ax, a.ay, 12 * s, p);
        ctx.fillStyle = C.coral;
        ctx.beginPath();
        ctx.arc(a.ax, a.ay, 4 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        drawSub(ctx, a.text, R - 4 * s, a.ly + 5 * s, a.isPeak ? 16.5 * s : 15 * s, a.color, 'right', p);
      }
    },
  };

  // -----------------------------------------------------------------------
  // 43. 3D Marble-Drop Filter Ramp (100% continuous piecewise trajectory)
  // -----------------------------------------------------------------------
  const MARBLE_SPECS = (() => {
    // 14 marbles: chutes 0..2 are slate noise (right-to-left: روابط, أنماط, عشوائي), chute 3 is coral surviving (المتبقي)
    const pattern = [0, 1, 3, 2, 0, 1, 3, 2, 0, 3, 1, 2, 3, 3];
    return pattern.map((chute, idx) => ({
      id: idx,
      chute,
      isCoral: chute === 3,
      spawnT: 0.45 + idx * 0.34,
    }));
  })();

  const tmpl43 = {
    id: 'marble-ramp',
    num: 43,
    cat: CAT_ID,
    catLabel: CAT_LABEL,
    titleAr: 'فلاتر التصفية الذكية',
    titleEn: '3D Marble-Drop Filter Ramp',
    useCase: 'شرح مراحل التصفية وتنقية البيانات للوصول إلى النتائج المهمة',
    is3D: true,
    duration: 7.0,
    render(ctx, w, h, t) {
      drawBg(ctx, w, h, 0.5, 0.55);
      const L = layout(w, h);
      const { s, L: left, R, W } = L;
      const headBot = drawHeader(ctx, L, CAT_LABEL, 'فلاتر التصفية الذكية', 'تنقية المدخلات لإبقاء القيمة الحقيقية', t);

      const stageAlpha = easeOutCubic(invLerp(0, 0.45, t));

      // Top rail: starts on LEFT and tilts smoothly down-right to the right edge
      const topX0 = left + 16 * s, topY0 = headBot + 24 * s;
      const topX1 = R - 18 * s, topY1 = headBot + 56 * s;
      const topDx = topX1 - topX0, topDy = topY1 - topY0;

      // Lower curved ramp spanning FULL width right-to-left over ALL 4 chutes!
      const rampX0 = R - 6 * s, rampY0 = headBot + 114 * s;
      const rampX1 = left + 6 * s, rampY1 = headBot + 178 * s;

      // Smooth C1 ramp curve y(u) for u in [0..1] from right (rampX0) to left (rampX1)
      const evalRamp = (u) => {
        const x = lerp(rampX0, rampX1, u);
        const catchCurve = u < 0.22 ? -Math.pow(1 - u / 0.22, 2) * 18 * s : 0;
        const y = lerp(rampY0, rampY1, u) + catchCurve;
        return [x, y];
      };

      // 4 Chutes (RTL: index 0 rightmost 'روابط', 1 'أنماط', 2 'عشوائي', 3 leftmost 'المتبقي' Coral)
      const chuteLabels = ['روابط', 'أنماط', 'عشوائي', 'المتبقي'];
      const chuteGap = 10 * s;
      const chuteW = (W - chuteGap * 3) / 4;
      const chuteTopY = headBot + 212 * s;
      const chuteBotY = h * 0.815;
      const chuteH = chuteBotY - chuteTopY;
      const chuteXs = [];
      for (let c = 0; c < 4; c++) {
        chuteXs.push(R - chuteW * 0.5 - c * (chuteW + chuteGap));
      }

      // Draw rails with sleek 3D slate-cream look
      ctx.save();
      ctx.globalAlpha = stageAlpha;

      // Top rail
      ctx.lineCap = 'round';
      ctx.strokeStyle = C.slate;
      ctx.lineWidth = 7 * s;
      ctx.beginPath();
      ctx.moveTo(topX0, topY0 + 8 * s);
      ctx.lineTo(topX1, topY1 + 8 * s);
      ctx.stroke();
      ctx.strokeStyle = C.creamMuted;
      ctx.lineWidth = 2 * s;
      ctx.beginPath();
      ctx.moveTo(topX0, topY0 + 6.5 * s);
      ctx.lineTo(topX1, topY1 + 6.5 * s);
      ctx.stroke();

      // Lower curved ramp
      ctx.strokeStyle = C.slate;
      ctx.lineWidth = 7 * s;
      ctx.beginPath();
      for (let i = 0; i <= 36; i++) {
        const [rx, ry] = evalRamp(i / 36);
        if (i === 0) ctx.moveTo(rx, ry + 8 * s);
        else ctx.lineTo(rx, ry + 8 * s);
      }
      ctx.stroke();
      ctx.strokeStyle = C.cream;
      ctx.lineWidth = 1.8 * s;
      ctx.beginPath();
      for (let i = 0; i <= 36; i++) {
        const [rx, ry] = evalRamp(i / 36);
        if (i === 0) ctx.moveTo(rx, ry + 6.5 * s);
        else ctx.lineTo(rx, ry + 6.5 * s);
      }
      ctx.stroke();
      ctx.restore();

      // Draw 4 Soft Tonal Glass chutes
      for (let c = 0; c < 4; c++) {
        const cx = chuteXs[c];
        const xBox = cx - chuteW * 0.5;
        const isCoralChute = c === 3;
        drawGlass(ctx, xBox, chuteTopY, chuteW, chuteH, stageAlpha, 14 * s, isCoralChute);
        if (isCoralChute) {
          drawCoralGlow(ctx, cx, chuteTopY + chuteH * 0.55, chuteW * 0.9, stageAlpha * 0.45);
        }
      }

      // 100% monotonic continuous marble trajectories (right lip -> catch ramp -> exact chute!)
      const rMarble = 7.2 * s;
      const counts = [0, 0, 0, 0];
      const settledPerChute = [0, 0, 0, 0];
      const uHit = 0.03;
      const [catchX, catchY] = evalRamp(uHit);
      const tRail = 0.62;
      const tFall = 0.30;

      for (const m of MARBLE_SPECS) {
        const age = t - m.spawnT;
        if (age <= 0) continue;

        const targetX = chuteXs[m.chute];
        // Guaranteed strictly > uHit for ALL 4 chutes (c=0..3)!
        const uChute = clamp((rampX0 - targetX) / (rampX0 - rampX1), uHit + 0.06, 0.96);
        const tRamp = 0.22 + (uChute - uHit) * 0.95;
        const tDrop = 0.42;
        const stackIdx = settledPerChute[m.chute];

        const col = stackIdx % 2 === 0 ? -rMarble * 0.72 : rMarble * 0.72;
        const row = Math.floor(stackIdx / 2);
        const restX = targetX + col;
        const restY = chuteBotY - 26 * s - rMarble - row * (rMarble * 1.9);

        let mx, my, alpha = 1;
        if (age < tRail) {
          // Phase 1: Roll smoothly left-to-right along top rail
          const u = Math.pow(age / tRail, 1.18);
          mx = topX0 + topDx * u;
          my = topY0 + topDy * u;
          alpha = clamp(age / 0.14, 0, 1);
        } else if (age < tRail + tFall) {
          // Phase 2: Parabolic gravity arc off right edge of top rail straight onto catch ramp
          const k = (age - tRail) / tFall;
          const arcX = Math.sin(k * Math.PI) * 7 * s;
          mx = lerp(topX1, catchX, k) + arcX;
          my = lerp(topY1, catchY, 0.18 * k + 0.82 * k * k);
        } else if (age < tRail + tFall + tRamp) {
          // Phase 3: Smooth gravity-accelerated roll right-to-left down curved lower ramp
          const k = (age - tRail - tFall) / tRamp;
          const u = lerp(uHit, uChute, 0.2 * k + 0.8 * Math.pow(k, 1.2));
          [mx, my] = evalRamp(u);
          // Subtle landing cushion at start of catch ramp
          if (k < 0.14) my -= Math.sin((k / 0.14) * Math.PI) * 3 * s;
        } else if (age < tRail + tFall + tRamp + tDrop) {
          // Phase 4: Smooth vertical gravity drop straight down into target chute
          const k = (age - tRail - tFall - tRamp) / tDrop;
          const [gateX, gateY] = evalRamp(uChute);
          mx = lerp(gateX, restX, easeOutCubic(k));
          my = lerp(gateY, restY, easeGravityDrop(k));
        } else {
          // Phase 5: Settled cleanly in chute
          mx = restX;
          my = restY;
        }

        if (age >= tRail + tFall + tRamp + 0.12) {
          counts[m.chute]++;
          settledPerChute[m.chute]++;
        }

        ctx.save();
        ctx.globalAlpha = alpha;
        if (m.isCoral) drawCoralGlow(ctx, mx, my, rMarble * 2.1, alpha * 0.7);
        draw3DSphere(ctx, mx, my, rMarble, m.isCoral);
        ctx.restore();
      }

      // Draw filter gate rings on the lower ramp + chute labels & ticking counters
      for (let c = 0; c < 4; c++) {
        const cx = chuteXs[c];
        const uGate = clamp((rampX0 - cx) / (rampX0 - rampX1), 0.1, 1.0);
        const [gx, gy] = evalRamp(uGate);
        ctx.save();
        ctx.globalAlpha = stageAlpha;
        ctx.strokeStyle = c === 3 ? C.coral : C.lineStrong;
        ctx.lineWidth = 1.6 * s;
        ctx.beginPath();
        ctx.ellipse(gx, gy + 12 * s, 11 * s, 4 * s, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        // Ticking counter & Arabic chute title cleanly inside/below chute above h*0.84
        drawDisplay(ctx, `${counts[c]}`, cx, chuteTopY + 28 * s, 21 * s, c === 3 ? C.coral : C.cream, 'center', stageAlpha);
        drawSub(ctx, chuteLabels[c], cx, chuteBotY - 8 * s, 14 * s, c === 3 ? C.coral : C.creamMuted, 'center', stageAlpha);
      }
    },
  };

  // -----------------------------------------------------------------------
  // 44. 3D Rotating Dot-Matrix Globe (260 Fibonacci dots + 4 coral pins)
  // -----------------------------------------------------------------------
  const GLOBE_DOTS = (() => {
    const N = 260;
    const pts = [];
    const golden = Math.PI * (1 + Math.sqrt(5));
    for (let i = 0; i < N; i++) {
      const y = 1 - (2 * (i + 0.5)) / N;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const th = golden * i;
      pts.push({
        x: Math.cos(th) * r,
        y: -y,
        z: Math.sin(th) * r,
        isCream: (i * 7 + Math.floor(Math.sin(i * 1.9) * 3)) % 3 !== 0,
      });
    }
    return pts;
  })();

  const GLOBE_PINS = [
    { lat: 0.42, lon: 0.78, label: 'الرياض' },
    { lat: 0.88, lon: -0.10, label: 'لندن' },
    { lat: 0.62, lon: 2.40, label: 'طوكيو' },
    { lat: -0.35, lon: -1.10, label: 'نيويورك' },
  ];

  const tmpl44 = {
    id: 'dot-globe-3d',
    num: 44,
    cat: CAT_ID,
    catLabel: CAT_LABEL,
    titleAr: 'الانتشار العالمي',
    titleEn: '3D Rotating Dot-Matrix Globe',
    useCase: 'عرض التوسع الجغرافي أو شبكة الانتشار العالمي',
    is3D: true,
    duration: 6.5,
    render(ctx, w, h, t) {
      drawBg(ctx, w, h, 0.5, 0.48);
      const L = layout(w, h);
      const { s, L: left, W } = L;
      const headBot = drawHeader(ctx, L, CAT_LABEL, 'الانتشار العالمي', 'تواجد حي عبر نقاط الاتصال حول العالم', t);

      const cx = L.CX;
      const cy = lerp(headBot, h * 0.73, 0.48);
      const R = 108 * s;
      const intro = easeOutBack(invLerp(0.1, 1.0, t), 1.15);
      const fov = 460 * s;
      const rx = 0.28;
      const ry = t * 0.72;

      // Subtle atmospheric glow behind globe
      ctx.save();
      const ag = ctx.createRadialGradient(cx, cy, R * 0.4, cx, cy, R * 1.32);
      ag.addColorStop(0, 'rgba(58, 80, 107, 0.28)');
      ag.addColorStop(0.7, 'rgba(31, 51, 92, 0.14)');
      ag.addColorStop(1, 'rgba(20, 33, 61, 0)');
      ctx.fillStyle = ag;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 1.32 * intro, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Collect depth-sorted dots and coral pins
      const items = [];
      for (const d of GLOBE_DOTS) {
        const p = rotPoint([d.x * R * intro, d.y * R * intro, d.z * R * intro], rx, ry, 0);
        items.push({ kind: 'dot', x: p[0], y: p[1], z: p[2], isCream: d.isCream });
      }
      for (let i = 0; i < GLOBE_PINS.length; i++) {
        const pin = GLOBE_PINS[i];
        const cLat = Math.cos(pin.lat);
        const vx = cLat * Math.cos(pin.lon) * R * intro;
        const vy = -Math.sin(pin.lat) * R * intro;
        const vz = cLat * Math.sin(pin.lon) * R * intro;
        const p = rotPoint([vx, vy, vz], rx, ry, 0);
        const pTip = rotPoint([vx * 1.13, vy * 1.13, vz * 1.13], rx, ry, 0);
        items.push({ kind: 'pin', x: p[0], y: p[1], z: p[2], tip: pTip, label: pin.label, idx: i });
      }

      // Sort back-to-front (+Z is closer)
      items.sort((a, b) => a.z - b.z);

      for (const it of items) {
        const q = projPoint([it.x, it.y, it.z], cx, cy, fov);
        const depthNorm = invLerp(-R, R, it.z); // 0 = far back, 1 = front

        if (it.kind === 'dot') {
          const dotR = lerp(1.15 * s, 2.5 * s, depthNorm) * q[3];
          const alpha = lerp(0.18, it.isCream ? 0.94 : 0.62, depthNorm);
          ctx.save();
          ctx.globalAlpha = alpha * clamp(intro, 0, 1);
          ctx.fillStyle = it.isCream ? C.cream : C.creamMuted;
          ctx.beginPath();
          ctx.arc(q[0], q[1], dotR, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else {
          const pinVis = invLerp(-R * 0.2, R * 0.35, it.z);
          if (pinVis <= 0.05) continue;
          const qTip = projPoint(it.tip, cx, cy, fov);
          const pulse = (t * 1.4 + it.idx * 0.35) % 1;
          ctx.save();
          ctx.globalAlpha = pinVis * clamp(intro, 0, 1);
          // Pulse ring at surface
          ctx.strokeStyle = C.coral;
          ctx.lineWidth = 1.4 * s;
          ctx.globalAlpha = pinVis * (1 - pulse) * 0.75;
          ctx.beginPath();
          ctx.arc(q[0], q[1], lerp(4 * s, 16 * s, pulse), 0, Math.PI * 2);
          ctx.stroke();

          // Stem & glowing coral head
          ctx.globalAlpha = pinVis;
          ctx.strokeStyle = C.coral;
          ctx.lineWidth = 1.8 * s;
          ctx.beginPath();
          ctx.moveTo(q[0], q[1]);
          ctx.lineTo(qTip[0], qTip[1]);
          ctx.stroke();
          ctx.restore();

          drawCoralGlow(ctx, qTip[0], qTip[1], 16 * s, pinVis);
          draw3DSphere(ctx, qTip[0], qTip[1], 5.5 * s * qTip[3], true);
          if (pinVis > 0.45) {
            drawSub(ctx, it.label, qTip[0], qTip[1] - 10 * s, 14 * s, C.cream, 'center', (pinVis - 0.45) * 1.8);
          }
        }
      }

      // Bottom Soft Tonal Glass telemetry strip (above h * 0.84)
      const barY = h * 0.745;
      const barA = easeOutCubic(invLerp(0.8, 1.4, t));
      drawGlass(ctx, left, barY, W, 52 * s, barA, 16 * s);
      const cols = [
        { val: '٤ مراكز', lbl: 'نقاط رئيسية', color: C.coral },
        { val: '٢٦٠', lbl: 'عقدة شبكة', color: C.cream },
        { val: '+٤٨', lbl: 'دولة متصلة', color: C.cream },
      ];
      for (let i = 0; i < 3; i++) {
        const colX = left + W * ((i + 0.5) / 3);
        drawDisplay(ctx, cols[i].val, colX, barY + 23 * s, 17 * s, cols[i].color, 'center', barA);
        drawSub(ctx, cols[i].lbl, colX, barY + 42 * s, 13.5 * s, C.creamMuted, 'center', barA);
      }
    },
  };

  // -----------------------------------------------------------------------
  // 45. 3D Isometric Domino Chain
  // -----------------------------------------------------------------------
  const tmpl45 = {
    id: 'domino-chain',
    num: 45,
    cat: CAT_ID,
    catLabel: CAT_LABEL,
    titleAr: 'تأثير الدومينو',
    titleEn: '3D Isometric Domino Chain',
    useCase: 'إبراز أثر القرار الأول في تحريك سلسلة من النتائج المتتابعة',
    is3D: true,
    duration: 6.5,
    render(ctx, w, h, t) {
      drawBg(ctx, w, h, 0.5, 0.54);
      const L = layout(w, h);
      const { s, L: left, W } = L;
      const headBot = drawHeader(ctx, L, CAT_LABEL, 'تأثير الدومينو', 'خطوة واحدة تحرك السلسلة بأكملها', t);

      const N = 7;
      const cx = L.CX;
      const floorY = h * 0.65;

      // Clean elevated 3/4 side-front orthographic projection (100% readable, zero angle distortion!)
      // x: right(+), left(-); y: up(-) from floor=0; z: depth into screen(+)
      const isoDom = (x, y, z) => [cx + x + z * 0.48, floorY + y - z * 0.30];

      const dW = 10 * s;
      const dH = 74 * s;
      const dD = 32 * s;
      const spacing = 36 * s;

      // Sequential physical tipping curves (right-to-left: index 0 on +X falls cleanly toward -X)
      const hitStep = 0.34;
      const fallDur = 0.52;
      const angles = [];
      let fallenCount = 0;

      for (let i = 0; i < N; i++) {
        const startT = 0.65 + i * hitStep;
        const u = clamp((t - startT) / fallDur, 0, 1);
        // Each domino rests cleanly against its neighbor (~66 deg), final domino lands flat (90 deg) on floor
        const maxTilt = i === N - 1 ? Math.PI * 0.5 : 1.15;
        let tilt = 0;
        if (u > 0) {
          const ease = u < 0.85 ? Math.pow(u / 0.85, 1.9) : 1 - Math.sin(((u - 0.85) / 0.15) * Math.PI) * 0.025;
          tilt = ease * maxTilt;
        }
        angles.push(tilt);
        if (u > 0.45) fallenCount++;
      }

      // Clean floor plane strip
      const floorA = easeOutCubic(invLerp(0, 0.5, t));
      ctx.save();
      ctx.globalAlpha = floorA;
      const f0 = isoDom(-148 * s, 0, -24 * s);
      const f1 = isoDom(+148 * s, 0, -24 * s);
      const f2 = isoDom(+148 * s, 0, +24 * s);
      const f3 = isoDom(-148 * s, 0, +24 * s);
      ctx.fillStyle = 'rgba(244, 237, 224, 0.04)';
      ctx.beginPath();
      ctx.moveTo(f0[0], f0[1]); ctx.lineTo(f1[0], f1[1]); ctx.lineTo(f2[0], f2[1]); ctx.lineTo(f3[0], f3[1]);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = C.line;
      ctx.lineWidth = 1.2 * s;
      ctx.beginPath();
      ctx.moveTo(f0[0], f0[1]); ctx.lineTo(f1[0], f1[1]);
      ctx.stroke();
      ctx.restore();

      const intro = easeOutCubic(invLerp(0.05, 0.55, t));

      // Draw dominoes back-to-front (leftmost i=N-1 first so falling right dominoes naturally overlap left ones!)
      for (let i = N - 1; i >= 0; i--) {
        const pivotX = (3 - i) * spacing - dW * 0.5; // EXACT bottom-left corner on floor (y = 0)
        const tilt = angles[i];
        const isCoral = i === 0;
        const cTop   = isCoral ? '#FF9488' : '#7089AB';
        const cFront = isCoral ? '#FF6B5B' : '#4B6384';
        const cSide  = isCoral ? '#C94438' : '#2C3F5E';

        // Local point (lx in [0..dW], ly in [-dH..0]) pivoted strictly around (0, 0) on the floor!
        // Rotating by -tilt moves top (ly < 0) strictly toward -X while keeping ly <= 0 (NEVER below floor!)
        const cosT = Math.cos(tilt), sinT = Math.sin(tilt);
        const corner = (lx, ly, lz) => {
          const rx = lx * cosT + ly * sinT;
          const ry = -lx * sinT + ly * cosT; // for lx>=0, ly<=0, tilt in [0..PI/2]: ry <= 0 ALWAYS!
          return isoDom(pivotX + rx, Math.min(0, ry * intro), lz);
        };

        // Soft floor shadow directly beneath domino
        const shCenter = isoDom(pivotX - Math.sin(tilt) * dH * 0.42, 2 * s, 0);
        drawGroundShadow(ctx, shCenter[0], shCenter[1], 14 * s + Math.sin(tilt) * 34 * s, 7 * s, floorA * 0.55);

        const drawQuad = (p0, p1, p2, p3, fill) => {
          ctx.beginPath();
          ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.lineTo(p3[0], p3[1]);
          ctx.closePath();
          ctx.fillStyle = fill;
          ctx.fill();
        };

        const zF = -dD * 0.5, zB = dD * 0.5;
        ctx.save();
        ctx.globalAlpha = intro;
        // Right/upper-right face (visible as domino tips leftwards)
        drawQuad(corner(dW, 0, zF), corner(dW, -dH, zF), corner(dW, -dH, zB), corner(dW, 0, zB), cSide);
        // Top cap face
        drawQuad(corner(0, -dH, zF), corner(dW, -dH, zF), corner(dW, -dH, zB), corner(0, -dH, zB), cTop);
        // Front face (facing viewer)
        drawQuad(corner(0, 0, zF), corner(dW, 0, zF), corner(dW, -dH, zF), corner(0, -dH, zF), cFront);
        ctx.restore();
      }

      // Subtle coral impact ripple at contact instants
      for (let i = 0; i < N - 1; i++) {
        const hitT = 0.65 + (i + 1) * hitStep;
        const dt = t - hitT;
        if (dt >= 0 && dt < 0.35) {
          const p = dt / 0.35;
          const sp = isoDom((3 - i - 0.5) * spacing, -dH * 0.58, 0);
          ctx.save();
          ctx.globalAlpha = 1 - p;
          ctx.strokeStyle = C.coral;
          ctx.lineWidth = 1.6 * s;
          ctx.beginPath();
          ctx.arc(sp[0], sp[1], lerp(3 * s, 18 * s, easeOutCubic(p)), 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      }

      // Bottom Soft Tonal Glass status card (above h * 0.84)
      const cardY = h * 0.745;
      const cardA = easeOutCubic(invLerp(0.4, 0.9, t));
      drawGlass(ctx, left, cardY, W, 52 * s, cardA, 16 * s);
      drawSub(ctx, 'قرار واحد يبدأ السلسلة', L.R - 18 * s, cardY + 32 * s, 15.5 * s, C.cream, 'right', cardA);
      drawDisplay(ctx, `${fallenCount} / 7`, left + 22 * s, cardY + 33 * s, 20 * s, fallenCount > 0 ? C.coral : C.creamMuted, 'left', cardA);
    },
  };

  // -----------------------------------------------------------------------
  // 46. 3D Isometric Rising Pillars
  // -----------------------------------------------------------------------
  const tmpl46 = {
    id: 'iso-pillars',
    num: 46,
    cat: CAT_ID,
    catLabel: CAT_LABEL,
    titleAr: 'ركائز النمو',
    titleEn: '3D Isometric Rising Pillars',
    useCase: 'عرض مراحل التطور التصاعدي أو مقارنة مستويات الأداء',
    is3D: true,
    duration: 6.0,
    render(ctx, w, h, t) {
      drawBg(ctx, w, h, 0.45, 0.52);
      const L = layout(w, h);
      const { s, L: left, W } = L;
      const headBot = drawHeader(ctx, L, CAT_LABEL, 'ركائز النمو', 'بناء تراكمي يقود إلى التوسع المستدام', t);

      const pillars = [
        { label: 'التعلم', val: '٢٥٪', height: 56 * s, delay: 0.45, style: 'slate' },
        { label: 'التطبيق', val: '٥٠٪', height: 96 * s, delay: 0.85, style: 'slate' },
        { label: 'التحليل', val: '٧٥٪', height: 136 * s, delay: 1.25, style: 'cream' },
        { label: 'التوسع', val: '١٠٠٪', height: 184 * s, delay: 1.65, style: 'coral' },
      ];

      const cx = L.CX;
      const floorY = h * 0.70;

      // True crisp 30° isometric projection: EVERY vertical pillar edge is 100% straight vertical!
      const iso = (x, y, z) => [cx + (x - z) * 0.866, floorY + (x + z) * 0.42 + y];

      // Subtle isometric floor grid
      const gridA = easeOutCubic(invLerp(0, 0.55, t));
      ctx.save();
      ctx.globalAlpha = gridA;
      ctx.strokeStyle = 'rgba(244, 237, 224, 0.085)';
      ctx.lineWidth = 1 * s;
      for (let g = -3; g <= 3; g++) {
        const p1 = iso(g * 44 * s, 0, -90 * s);
        const p2 = iso(g * 44 * s, 0, +90 * s);
        ctx.beginPath(); ctx.moveTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.stroke();
      }
      for (let gz = -2; gz <= 2; gz++) {
        const p1 = iso(-132 * s, 0, gz * 44 * s);
        const p2 = iso(+132 * s, 0, gz * 44 * s);
        ctx.beginPath(); ctx.moveTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.stroke();
      }
      ctx.restore();

      const drawIsoBox = (bx, bz, bw, bd, yBot, yTop, topCol, leftCol, rightCol, alpha) => {
        const hw = bw * 0.5, hd = bd * 0.5;
        const pT0 = iso(bx - hw, yTop, bz - hd);
        const pT1 = iso(bx + hw, yTop, bz - hd);
        const pT2 = iso(bx + hw, yTop, bz + hd);
        const pT3 = iso(bx - hw, yTop, bz + hd);
        const pB1 = iso(bx + hw, yBot, bz - hd);
        const pB2 = iso(bx + hw, yBot, bz + hd);
        const pB3 = iso(bx - hw, yBot, bz + hd);

        ctx.save();
        ctx.globalAlpha = alpha;
        const quad = (a, b, c, d, col) => {
          ctx.beginPath();
          ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.lineTo(d[0], d[1]);
          ctx.closePath();
          ctx.fillStyle = col;
          ctx.fill();
        };
        // Left-front face (+z)
        quad(pT3, pT2, pB2, pB3, leftCol);
        // Right-front face (+x)
        quad(pT2, pT1, pB1, pB2, rightCol);
        // Top diamond face
        quad(pT0, pT1, pT2, pT3, topCol);
        ctx.restore();
      };

      // Draw 4 pillars cleanly back-to-front along isometric diagonal (RTL ascending!)
      const pW = 42 * s;
      const step = 62 * s;
      const barY = h * 0.765;
      drawGlass(ctx, left, barY, W, 42 * s, gridA, 14 * s);

      for (let i = 0; i < pillars.length; i++) {
        const pl = pillars[i];
        const u = easeOutBack(invLerp(pl.delay, pl.delay + 0.9, t), 1.04);
        // Arrange cleanly along screen-X with subtle isometric depth alignment
        const bx = (1.5 - i) * step * 0.78;
        const bz = -(1.5 - i) * step * 0.78;

        const basePt = iso(bx, 0, bz);
        if (u > 0.01) {
          const curH = Math.max(4 * s, pl.height * u);
          drawGroundShadow(ctx, basePt[0], basePt[1] + 8 * s, 30 * s, 12 * s, clamp(u, 0, 1) * 0.55);

          if (pl.style === 'coral') {
            const capH = Math.min(34 * s, curH * 0.25);
            const bodyH = Math.max(2 * s, curH - capH);
            drawIsoBox(bx, bz, pW, pW, 0, -bodyH, '#5F7A9E', '#3A506B', '#253652', clamp(u, 0, 1));
            drawIsoBox(bx, bz, pW, pW, -bodyH, -curH, '#FF968A', '#FF6B5B', '#C94438', clamp(u, 0, 1));
            const crownPt = iso(bx, -curH, bz);
            drawCoralGlow(ctx, crownPt[0], crownPt[1], 48 * s, clamp(u, 0, 1) * (0.75 + Math.sin(t * 3) * 0.15));
          } else if (pl.style === 'cream') {
            drawIsoBox(bx, bz, pW, pW, 0, -curH, '#FAF5EC', '#DED5C5', '#B0A696', clamp(u, 0, 1));
          } else {
            drawIsoBox(bx, bz, pW, pW, 0, -curH, '#6681A6', '#3A506B', '#253652', clamp(u, 0, 1));
          }

          const topPt = iso(bx, -curH - 22 * s, bz);
          drawDisplay(ctx, pl.val, topPt[0], Math.max(headBot + 16 * s, topPt[1]), 16 * s, pl.style === 'coral' ? C.coral : C.cream, 'center', clamp(u, 0, 1));
        }

        drawSub(ctx, pl.label, basePt[0], barY + 26 * s, 14 * s, pl.style === 'coral' ? C.coral : C.creamMuted, 'center', gridA);
      }
    },
  };

  // -----------------------------------------------------------------------
  // 47. 3D Layered Pyramid (3 separated floating tiers + RTL hairline callouts)
  // -----------------------------------------------------------------------
  function addFrustum(tris, rBot, rTop, yBot, yTop, rx, ry, rz, darkRGB, lightRGB, fov) {
    // 4-sided 3D frustum/pyramid tier
    const cornersB = [];
    const cornersT = [];
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI * 0.25;
      cornersB.push(rotPoint([Math.cos(a) * rBot, yBot, Math.sin(a) * rBot], rx, ry, rz));
      cornersT.push(rotPoint([Math.cos(a) * rTop, yTop, Math.sin(a) * rTop], rx, ry, rz));
    }
    for (let i = 0; i < 4; i++) {
      const ni = (i + 1) % 4;
      // CW from outside: cornersT[i] -> cornersB[i] -> cornersB[ni] -> cornersT[ni]
      pushQuad(tris, cornersT[i], cornersB[i], cornersB[ni], cornersT[ni], darkRGB, lightRGB, fov);
    }
    if (rTop > 0.5) {
      // Top cap CW from -Y: 0 -> 3 -> 2 -> 1
      pushQuad(tris, cornersT[0], cornersT[3], cornersT[2], cornersT[1], darkRGB, lightRGB, fov);
    }
    // Bottom cap CW from +Y: 0 -> 1 -> 2 -> 3
    pushQuad(tris, cornersB[0], cornersB[1], cornersB[2], cornersB[3], darkRGB, lightRGB, fov);
  }

  const tmpl47 = {
    id: 'pyramid-3d',
    num: 47,
    cat: CAT_ID,
    catLabel: CAT_LABEL,
    titleAr: 'هرم الأولويات',
    titleEn: '3D Layered Pyramid',
    useCase: 'ترتيب الأولويات من القاعدة إلى القمة والتركيز على الأهم',
    is3D: true,
    duration: 6.2,
    render(ctx, w, h, t) {
      drawBg(ctx, w, h, 0.36, 0.52);
      const L = layout(w, h);
      const { s, L: left, R, W } = L;
      const headBot = drawHeader(ctx, L, CAT_LABEL, 'هرم الأولويات', 'تدرج واضح يضع الأهم في القمة', t);

      const cx = left + W * 0.32;
      const baseY = h * 0.77;
      const fov = 520 * s;
      const rx = 0.22;
      const ry = 0.55 + Math.sin(t * 0.65) * 0.28 + t * 0.22;

      const tiers = [
        {
          rBot: 94 * s, rTop: 66 * s, h: 54 * s, yBase: baseY - 12 * s,
          dark: PAL.slateDark, light: PAL.slateLight,
          delay: 0.45, title: 'أساسيات التشغيل', sub: 'البنية والموارد اليومية', color: C.creamMuted,
        },
        {
          rBot: 60 * s, rTop: 34 * s, h: 52 * s, yBase: baseY - 82 * s,
          dark: PAL.creamDark, light: PAL.creamLight,
          delay: 1.15, title: 'تحسين الكفاءة', sub: 'تسريع المسارات المتكررة', color: C.cream,
        },
        {
          rBot: 28 * s, rTop: 0, h: 54 * s, yBase: baseY - 150 * s,
          dark: PAL.coralDark, light: PAL.coralLight,
          delay: 1.85, title: 'الأولوية القصوى', sub: 'القرار ذو الأثر الأكبر', color: C.coral, isApex: true,
        },
      ];

      // Floor shadow beneath pyramid
      drawGroundShadow(ctx, cx, baseY + 12 * s, 95 * s, 26 * s, easeOutCubic(invLerp(0.35, 1.0, t)) * 0.65);

      for (let i = 0; i < tiers.length; i++) {
        const tr = tiers[i];
        const p = easeOutCubic(invLerp(tr.delay, tr.delay + 0.85, t));
        if (p <= 0.01) continue;

        const floatY = Math.sin(t * 1.7 + i * 1.1) * 3.5 * s * p;
        const dropOffset = (1 - p) * -45 * s;
        const tierY = tr.yBase + floatY + dropOffset;

        if (tr.isApex) {
          drawCoralGlow(ctx, cx, tierY - tr.h * 0.5, 58 * s, p * 0.9);
        }

        const tris = [];
        addFrustum(tris, tr.rBot, tr.rTop, 0, -tr.h, rx, ry, 0, tr.dark, tr.light, fov);
        drawTris(ctx, tris, cx, tierY, fov, p);

        // Right-aligned hairline callout
        const callP = easeOutCubic(invLerp(tr.delay + 0.35, tr.delay + 0.95, t));
        if (callP > 0.01) {
          const dotX = cx + (tr.rBot * 0.72) + 8 * s;
          const dotY = tierY - tr.h * 0.45;
          const endX = lerp(dotX, R - 135 * s, callP);
          ctx.save();
          ctx.globalAlpha = callP;
          ctx.strokeStyle = tr.isApex ? C.coral : C.line;
          ctx.lineWidth = 1.2 * s;
          ctx.beginPath();
          ctx.moveTo(dotX, dotY);
          ctx.lineTo(endX, dotY);
          ctx.stroke();

          ctx.fillStyle = tr.isApex ? C.coral : C.cream;
          ctx.beginPath();
          ctx.arc(dotX, dotY, 3 * s, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

          drawDisplay(ctx, tr.title, R, dotY + 2 * s, tr.isApex ? 17 * s : 16 * s, tr.color, 'right', callP);
          drawSub(ctx, tr.sub, R, dotY + 21 * s, 14 * s, C.creamMuted, 'right', callP * 0.85);
        }
      }

      // Ensure top clearance check does not crowd header
      void headBot;
    },
  };

  // -----------------------------------------------------------------------
  // 48. 3D Orbiting Satellites
  // -----------------------------------------------------------------------
  const tmpl48 = {
    id: 'orbit-core-3d',
    num: 48,
    cat: CAT_ID,
    catLabel: CAT_LABEL,
    titleAr: 'محور التركيز',
    titleEn: '3D Orbiting Satellites',
    useCase: 'إظهار ارتباط المهام والعناصر الفرعية بمحور واحد مركزي',
    is3D: true,
    duration: 6.5,
    render(ctx, w, h, t) {
      drawBg(ctx, w, h, 0.5, 0.50);
      const L = layout(w, h);
      const { s, L: left, W } = L;
      const headBot = drawHeader(ctx, L, CAT_LABEL, 'محور التركيز', 'كل المسارات تدور حول هدف واضح', t);

      const cx = L.CX;
      const cy = lerp(headBot, h * 0.74, 0.48);
      const fov = 480 * s;
      const intro = easeOutBack(invLerp(0.1, 1.0, t), 1.1);

      const rings = [
        { rx: 0.44, ry: 0.15, rz: -0.42, rad: 120 * s, speed: 1.05, sats: [{ off: 0.2, r: 9.5 * s, cream: true }, { off: 3.3, r: 7.5 * s, cream: false }] },
        { rx: -0.42, ry: 0.20, rz: 0.46, rad: 108 * s, speed: -1.25, sats: [{ off: 1.1, r: 9 * s, cream: true }, { off: 4.3, r: 7 * s, cream: false }] },
        { rx: 0.88, ry: -0.10, rz: 0.08, rad: 132 * s, speed: 0.85, sats: [{ off: 2.2, r: 8.5 * s, cream: false }, { off: 5.4, r: 10 * s, cream: true }] },
      ];

      // Build depth-sorted draw queue: ring segments + satellites + central coral core
      const queue = [];
      const segs = 64;

      for (const rg of rings) {
        const rr = rg.rad * intro;
        let prev = null;
        for (let i = 0; i <= segs; i++) {
          const a = (i / segs) * Math.PI * 2;
          const pt = rotPoint([Math.cos(a) * rr, 0, Math.sin(a) * rr], rg.rx, rg.ry, rg.rz);
          if (prev) {
            queue.push({
              kind: 'seg',
              z: (prev[2] + pt[2]) * 0.5,
              p0: prev,
              p1: pt,
            });
          }
          prev = pt;
        }
        for (const sat of rg.sats) {
          const ang = sat.off + t * rg.speed;
          const sp = rotPoint([Math.cos(ang) * rr, 0, Math.sin(ang) * rr], rg.rx, rg.ry, rg.rz);
          queue.push({
            kind: 'sat',
            z: sp[2],
            p: sp,
            r: sat.r,
            cream: sat.cream,
          });
        }
      }

      queue.push({ kind: 'core', z: 0 });
      queue.sort((a, b) => a.z - b.z);

      for (const item of queue) {
        if (item.kind === 'seg') {
          const q0 = projPoint(item.p0, cx, cy, fov);
          const q1 = projPoint(item.p1, cx, cy, fov);
          const frontFactor = invLerp(-135 * s, 135 * s, item.z);
          ctx.save();
          ctx.globalAlpha = lerp(0.14, 0.45, frontFactor) * clamp(intro, 0, 1);
          ctx.strokeStyle = C.creamMuted;
          ctx.lineWidth = lerp(0.9 * s, 1.5 * s, frontFactor);
          ctx.beginPath();
          ctx.moveTo(q0[0], q0[1]);
          ctx.lineTo(q1[0], q1[1]);
          ctx.stroke();
          ctx.restore();
        } else if (item.kind === 'core') {
          const coreR = 34 * s * intro;
          const pulse = 1 + Math.sin(t * 2.8) * 0.06;
          drawCoralGlow(ctx, cx, cy, 74 * s * pulse, clamp(intro, 0, 1));
          draw3DSphere(ctx, cx, cy, coreR, true);
        } else {
          const q = projPoint(item.p, cx, cy, fov);
          const sr = item.r * q[3] * clamp(intro, 0, 1);
          const depthA = invLerp(-145 * s, 120 * s, item.z);
          ctx.save();
          ctx.globalAlpha = lerp(0.45, 1.0, depthA) * clamp(intro, 0, 1);
          if (item.cream) {
            const g = ctx.createRadialGradient(q[0] - sr * 0.3, q[1] - sr * 0.3, sr * 0.1, q[0], q[1], sr);
            g.addColorStop(0, '#FFFDF9');
            g.addColorStop(0.55, '#F4EDE0');
            g.addColorStop(1, '#9BA4B5');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(q[0], q[1], sr, 0, Math.PI * 2);
            ctx.fill();
          } else {
            draw3DSphere(ctx, q[0], q[1], sr, false);
          }
          ctx.restore();
        }
      }

      // 3 Soft Tonal Glass orbit tags cleanly above h * 0.84
      const barY = h * 0.75;
      const barA = easeOutCubic(invLerp(0.75, 1.35, t));
      const labels = ['التوزيع', 'التحليل', 'الإنتاج'];
      const chipGap = 10 * s;
      const chipW = (W - chipGap * 2) / 3;
      for (let i = 0; i < 3; i++) {
        const bx = left + i * (chipW + chipGap);
        drawGlass(ctx, bx, barY, chipW, 40 * s, barA, 14 * s);
        drawSub(ctx, labels[i], bx + chipW * 0.5, barY + 25 * s, 14.5 * s, i === 1 ? C.coral : C.cream, 'center', barA);
      }
    },
  };

  // -----------------------------------------------------------------------
  // 49. 3D Newton's Cradle / Momentum
  // -----------------------------------------------------------------------
  const tmpl49 = {
    id: 'pendulum-3d',
    num: 49,
    cat: CAT_ID,
    catLabel: CAT_LABEL,
    titleAr: 'قانون الزخم',
    titleEn: "3D Newton's Cradle / Momentum",
    useCase: 'توضيح انتقال الطاقة والزخم من خطوة إلى أخرى بدون فقدان',
    is3D: true,
    duration: 6.6,
    render(ctx, w, h, t) {
      drawBg(ctx, w, h, 0.5, 0.52);
      const L = layout(w, h);
      const { s, L: left, W } = L;
      const headBot = drawHeader(ctx, L, CAT_LABEL, 'قانون الزخم', 'الطاقة تنتقل بانضباط من أول حركة', t);

      const intro = easeOutCubic(invLerp(0.05, 0.55, t));
      const barY = headBot + 22 * s;
      const barW = W - 24 * s;
      const barX = left + 12 * s;
      const barH = 22 * s;
      const pivotY = barY + barH;
      const stringLen = 170 * s;
      const ballR = 20 * s;
      const spacing = ballR * 2.02;

      // Soft Tonal Glass crossbar & shadow base
      drawGlass(ctx, barX, barY, barW, barH, intro, 11 * s, true);
      const baseShadowY = pivotY + stringLen + ballR + 24 * s;
      drawGlass(ctx, barX + 14 * s, baseShadowY, barW - 28 * s, 18 * s, intro * 0.7, 9 * s);

      // Harmonic Newton's Cradle physics (Rightmost Coral ball #4 starts raised and swings in)
      const releaseT = 0.55;
      const halfPeriod = 0.76; // time for a full out-and-back of one side
      const maxAmp = 0.62;
      const angles = [0, 0, 0, 0, 0];
      let impactFlash = 0;

      if (t < releaseT) {
        angles[4] = maxAmp; // Raised on the right (+angle swings right)
      } else {
        const dt = t - releaseT;
        const phase = dt / halfPeriod; // 0..0.5: right hits center; 0.5..1.5: left swings out & back; etc.
        const damp = Math.exp(-0.075 * phase);

        // Shift phase by 0.5 so cosine starts at +1 (raised right), hits 0 at phase=0.5
        const u = phase + 0.5;
        const cycle = Math.floor(u);
        const frac = u - cycle;
        const wave = Math.sin(frac * Math.PI) * maxAmp * damp;

        if (cycle % 2 === 0) {
          // Even cycle: right coral ball swings out (+X)
          angles[4] = wave;
        } else {
          // Odd cycle: left ball swings out (-X)
          angles[0] = -wave;
        }

        // Brief impact flash at every center collision (frac near 0 or 1)
        const distToHit = Math.min(frac, 1 - frac) * halfPeriod;
        if (distToHit < 0.14 && dt > 0.25) {
          impactFlash = 1 - distToHit / 0.14;
        }
      }

      // Draw 5 suspended spheres + cables + floor shadows
      for (let i = 0; i < 5; i++) {
        const ax = L.CX + (i - 2) * spacing;
        const ang = angles[i];
        const bx = ax + Math.sin(ang) * stringLen;
        const by = pivotY + Math.cos(ang) * stringLen;
        const isCoral = i === 4;

        // Ground shadow on glass base
        const shScale = clamp(1 - (pivotY + stringLen - by) / (90 * s), 0.45, 1);
        drawGroundShadow(ctx, bx, baseShadowY + 8 * s, ballR * 1.15 * shScale, ballR * 0.34 * shScale, intro * 0.65);

        // Suspension cable
        ctx.save();
        ctx.globalAlpha = intro;
        ctx.strokeStyle = isCoral ? C.coral : C.lineStrong;
        ctx.lineWidth = 1.6 * s;
        ctx.beginPath();
        ctx.moveTo(ax, pivotY);
        ctx.lineTo(bx, by);
        ctx.stroke();

        // Anchor pin on crossbar
        ctx.fillStyle = isCoral ? C.coral : C.creamMuted;
        ctx.beginPath();
        ctx.arc(ax, barY + barH * 0.5, 2.6 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Sphere
        ctx.save();
        ctx.globalAlpha = intro;
        if (isCoral) {
          drawCoralGlow(ctx, bx, by, ballR * 2.2, intro * 0.8);
          draw3DSphere(ctx, bx, by, ballR, true);
        } else if (i === 0 && Math.abs(angles[0]) > 0.04) {
          // Receiving left ball glows softly Cream-bright on swing
          const g = ctx.createRadialGradient(bx - ballR * 0.32, by - ballR * 0.35, ballR * 0.08, bx, by, ballR);
          g.addColorStop(0, '#FFFDF9');
          g.addColorStop(0.5, '#E4DAC8');
          g.addColorStop(1, '#3A506B');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(bx, by, ballR, 0, Math.PI * 2);
          ctx.fill();
        } else {
          draw3DSphere(ctx, bx, by, ballR, false);
        }

        // Subtle momentum transfer glow pulse through center 3 spheres
        if (impactFlash > 0.05 && i >= 1 && i <= 3) {
          ctx.globalAlpha = impactFlash * 0.45;
          ctx.strokeStyle = C.coral;
          ctx.lineWidth = 2 * s;
          ctx.beginPath();
          ctx.arc(bx, by, ballR + 3 * s, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Impact ring at collision center
      if (impactFlash > 0.02) {
        ctx.save();
        ctx.globalAlpha = impactFlash * 0.7;
        ctx.strokeStyle = C.coral;
        ctx.lineWidth = 1.8 * s;
        ctx.beginPath();
        ctx.arc(L.CX, pivotY + stringLen, lerp(14 * s, 56 * s, 1 - impactFlash), 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Bottom Soft Tonal Glass footer (above h * 0.84)
      const footY = h * 0.755;
      const footA = easeOutCubic(invLerp(0.45, 1.0, t));
      drawGlass(ctx, left, footY, W, 46 * s, footA, 16 * s);
      drawSub(ctx, 'الزخم لا يضيع بل ينتقل بدقة', L.R - 18 * s, footY + 28 * s, 15.5 * s, C.cream, 'right', footA);
      drawSub(ctx, 'نقل الطاقة', left + 18 * s, footY + 28 * s, 14.5 * s, C.coral, 'left', footA);
    },
  };

  // -----------------------------------------------------------------------
  // 50. 3D Exploding / Assembling Cube (8 sub-cubes snapping into 1)
  // -----------------------------------------------------------------------
  const SUB_CUBES = [
    { ox: -1, oy: -1, oz: -1, style: 'slate', sx: -1.9, sy: -1.6, sz: -1.4, rx: 1.4, ry: -1.8, rz: 0.9 },
    { ox: +1, oy: -1, oz: -1, style: 'cream', sx: 1.8, sy: -1.7, sz: -1.2, rx: -1.2, ry: 1.5, rz: -1.1 },
    { ox: -1, oy: +1, oz: -1, style: 'slate', sx: -1.7, sy: 1.7, sz: -1.5, rx: 1.7, ry: 1.1, rz: -1.3 },
    { ox: +1, oy: +1, oz: -1, style: 'slate', sx: 1.9, sy: 1.6, sz: -1.3, rx: -1.5, ry: -1.4, rz: 1.2 },
    { ox: -1, oy: -1, oz: +1, style: 'cream', sx: -1.8, sy: -1.5, sz: 1.5, rx: -1.3, ry: 1.6, rz: 1.4 },
    { ox: +1, oy: -1, oz: +1, style: 'coral', sx: 2.0, sy: -1.8, sz: 1.6, rx: 1.6, ry: -1.5, rz: -1.2 },
    { ox: -1, oy: +1, oz: +1, style: 'slate', sx: -1.6, sy: 1.8, sz: 1.4, rx: 1.1, ry: -1.7, rz: 1.5 },
    { ox: +1, oy: +1, oz: +1, style: 'slate', sx: 1.7, sy: 1.7, sz: 1.5, rx: -1.4, ry: 1.3, rz: -1.5 },
  ];

  const tmpl50 = {
    id: 'cube-assembly',
    num: 50,
    cat: CAT_ID,
    catLabel: CAT_LABEL,
    titleAr: 'تفكيك المشكلة المعقدة',
    titleEn: '3D Exploding / Assembling Cube',
    useCase: 'تحليل التحديات المركبة وإعادة تجميعها في حل واحد متماسك',
    is3D: true,
    duration: 6.6,
    render(ctx, w, h, t) {
      drawBg(ctx, w, h, 0.5, 0.49);
      const L = layout(w, h);
      const { s, L: left, W } = L;
      const headBot = drawHeader(ctx, L, CAT_LABEL, 'تفكيك المشكلة المعقدة', 'تحويل الأجزاء المشتتة إلى حل متكامل', t);

      const cx = L.CX;
      const cy = lerp(headBot, h * 0.74, 0.48);
      const fov = 520 * s;

      // Assembly factor: 0 = scattered/exploded, 1 = unified snapped cube
      let assemble = 0;
      if (t < 1.1) {
        assemble = 0;
      } else if (t < 3.4) {
        assemble = easeInOutCubic(invLerp(1.1, 3.4, t));
      } else {
        assemble = 1;
      }
      // Subtle snap pulse right around lock-in at t = 3.4s
      const lockPulse = t > 3.35 && t < 4.15 ? 1 - invLerp(3.35, 4.15, t) : 0;

      const subSize = 40 * s;
      const gap = lerp(52 * s, 2.5 * s, assemble);
      const halfOffset = subSize * 0.5 + gap * 0.5;
      const scatterSpan = 56 * s * (1 - assemble);
      const globalRx = 0.54;
      const globalRy = 0.68 + t * 0.44;
      const introA = easeOutCubic(invLerp(0.05, 0.55, t));

      const allTris = [];
      let coralScreenPos = [cx, cy];

      for (const sc of SUB_CUBES) {
        const localTumble = 1 - assemble;
        const lrx = sc.rx * localTumble + Math.sin(t * 1.6 + sc.ox) * 0.25 * localTumble;
        const lry = sc.ry * localTumble + Math.cos(t * 1.4 + sc.oy) * 0.25 * localTumble;
        const lrz = sc.rz * localTumble;

        const px = sc.ox * halfOffset + sc.sx * scatterSpan;
        const py = sc.oy * halfOffset + sc.sy * scatterSpan;
        const pz = sc.oz * halfOffset + sc.sz * scatterSpan;

        const dRGB = sc.style === 'coral' ? PAL.coralDark : sc.style === 'cream' ? PAL.creamDark : PAL.slateDark;
        const lRGB = sc.style === 'coral' ? PAL.coralLight : sc.style === 'cream' ? PAL.creamLight : PAL.slateLight;

        if (sc.style === 'coral') {
          const gp = rotPoint([px, py, pz], globalRx, globalRy, 0);
          const qp = projPoint(gp, cx, cy, fov);
          coralScreenPos = [qp[0], qp[1]];
        }

        addBoxFaces(allTris, subSize * 0.5, subSize * 0.5, subSize * 0.5, (pt) => {
          const tumbled = rotPoint(pt, lrx, lry, lrz);
          return rotPoint([px + tumbled[0], py + tumbled[1], pz + tumbled[2]], globalRx, globalRy, 0);
        }, dRGB, lRGB, fov);
      }

      // Glow behind coral focal corner
      drawCoralGlow(ctx, coralScreenPos[0], coralScreenPos[1], 56 * s, introA * (0.65 + 0.35 * assemble));

      // Ground shadow beneath the assembly
      drawGroundShadow(ctx, cx, cy + 108 * s, lerp(115 * s, 74 * s, assemble), 24 * s, introA * 0.6);

      // Draw all 8 cubes depth-sorted cleanly
      drawTris(ctx, allTris, cx, cy, fov, introA);

      // Lock-in shock ring when the 8 cubes unite
      if (lockPulse > 0.01) {
        ctx.save();
        ctx.globalAlpha = lockPulse * 0.75;
        ctx.strokeStyle = C.coral;
        ctx.lineWidth = 2 * s;
        ctx.beginPath();
        ctx.arc(cx, cy, lerp(58 * s, 128 * s, easeOutCubic(1 - lockPulse)), 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Bottom Soft Tonal Glass status pill (above h * 0.84)
      const pillY = h * 0.752;
      const isAssembled = t >= 3.3;
      drawGlass(ctx, left, pillY, W, 48 * s, introA, 16 * s, isAssembled);
      const statusText = isAssembled ? '٨ أجزاء ← نظام واحد متماسك' : 'تفكيك الأجزاء وتحليل الروابط';
      drawSub(ctx, statusText, L.R - 18 * s, pillY + 29 * s, 15.5 * s, isAssembled ? C.cream : C.creamMuted, 'right', introA);
      drawSub(ctx, isAssembled ? 'مكتمل' : 'جاري التجميع', left + 18 * s, pillY + 29 * s, 14.5 * s, isAssembled ? C.coral : C.creamMuted, 'left', introA);
    },
  };

  register([
    tmpl41,
    tmpl42,
    tmpl43,
    tmpl44,
    tmpl45,
    tmpl46,
    tmpl47,
    tmpl48,
    tmpl49,
    tmpl50,
  ]);
})();
