import * as THREE from 'three';
import { PlacedItem } from '../../types/layout';
import { getMaterial, MaterialKind } from '../textures';

export function addBox(
  parent: THREE.Object3D,
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  color: string,
  kind: MaterialKind = 'wood',
  species = ''
): THREE.Mesh {
  const geo = new THREE.BoxGeometry(Math.max(0.2, w), Math.max(0.2, h), Math.max(0.2, d));
  const mat = getMaterial(color, kind, species);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

/**
 * 面取り（丸み）のある木製板・角材を生成（ローカル中心原点）
 */
export function addRoundedBox(
  parent: THREE.Object3D,
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  color: string,
  kind: MaterialKind = 'wood',
  species = '',
  radius = 0.8
): THREE.Mesh {
  const r = Math.min(radius, w * 0.25, h * 0.25, d * 0.25);
  const hw = Math.max(0.1, w / 2 - r);
  const hh = Math.max(0.1, h / 2 - r);
  const shape = new THREE.Shape();
  shape.moveTo(-hw, -hh);
  shape.lineTo(hw, -hh);
  shape.quadraticCurveTo(hw + r, -hh, hw + r, -hh + r);
  shape.lineTo(hw + r, hh - r);
  shape.quadraticCurveTo(hw + r, hh, hw, hh);
  shape.lineTo(-hw, hh);
  shape.quadraticCurveTo(-hw - r, hh, -hw - r, hh - r);
  shape.lineTo(-hw - r, -hh + r);
  shape.quadraticCurveTo(-hw - r, -hh, -hw, -hh);

  const depth = Math.max(0.2, d - r * 2);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: r > 0.05,
    bevelThickness: r,
    bevelSize: r,
    bevelSegments: 3,
    curveSegments: 8,
  });
  geo.translate(0, 0, -depth / 2);

  const mesh = new THREE.Mesh(geo, getMaterial(color, kind, species));
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

export function addCylinder(
  parent: THREE.Object3D,
  rt: number,
  rb: number,
  h: number,
  x: number,
  y: number,
  z: number,
  color: string,
  kind: MaterialKind = 'wood',
  species = '',
  radialSegments = 20
): THREE.Mesh {
  const geo = new THREE.CylinderGeometry(rt, rb, Math.max(0.2, h), radialSegments);
  const mat = getMaterial(color, kind, species);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

/**
 * 2点間を滑らかな丸棒（柱・パイプ・貫）で正確に繋ぐヘルパー
 * 物理的な浮き・ズレ・食い込みを完全に防ぐ
 */
export function addRodBetween(
  parent: THREE.Object3D,
  p1: THREE.Vector3,
  p2: THREE.Vector3,
  radiusTop: number,
  radiusBottom: number,
  color: string,
  kind: MaterialKind = 'wood',
  species = '',
  radialSegments = 14
): THREE.Mesh {
  const dir = new THREE.Vector3().subVectors(p2, p1);
  const len = dir.length();
  const mid = new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5);
  const geo = new THREE.CylinderGeometry(radiusTop, radiusBottom, Math.max(0.2, len), radialSegments);
  const mesh = new THREE.Mesh(geo, getMaterial(color, kind, species));
  mesh.position.copy(mid);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

/**
 * 3D曲線パイプ（TubeGeometry）を追加
 */
export function addTubeCurve(
  parent: THREE.Object3D,
  points: THREE.Vector3[],
  radius: number,
  color: string,
  kind: MaterialKind = 'metal',
  species = '',
  tubularSegments = 28,
  radialSegments = 12
): THREE.Mesh {
  const curve = new THREE.CatmullRomCurve3(points);
  const geo = new THREE.TubeGeometry(curve, tubularSegments, radius, radialSegments, false);
  const mesh = new THREE.Mesh(geo, getMaterial(color, kind, species));
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

/**
 * テーブル（長机・木製ダイニング/カフェテーブル）
 */
export function buildTable(item: PlacedItem): THREE.Group {
  const g = new THREE.Group();
  const { w, h: d, z: H, color, name, material: sp } = item;
  const topThick = Math.max(2.6, Math.min(4.2, H * 0.055));
  const legH = Math.max(1, H - topThick);

  if (name.includes('長机')) {
    const topColor = color && color.toLowerCase() !== '#e8c396' ? color : '#52362a';
    addRoundedBox(g, w, topThick, d, 0, H - topThick / 2, 0, topColor, 'wood-horizontal', '長机', 0.5);
    const r = 1.3;
    const ix = w / 2 - w * 0.085;
    const iz = d / 2 - d * 0.14;
    const metalCol = '#2a2d32';
    // 折りたたみ長机の左右U字スチール脚＋水平バー＋床キャップ
    [-ix, ix].forEach((lx) => {
      addRodBetween(g, new THREE.Vector3(lx, 0.5, -iz), new THREE.Vector3(lx, legH, -iz), r, r, metalCol, 'metal');
      addRodBetween(g, new THREE.Vector3(lx, 0.5, iz), new THREE.Vector3(lx, legH, iz), r, r, metalCol, 'metal');
      addRodBetween(g, new THREE.Vector3(lx, legH * 0.24, -iz), new THREE.Vector3(lx, legH * 0.24, iz), r * 0.85, r * 0.85, metalCol, 'metal');
      addRodBetween(g, new THREE.Vector3(lx, legH - 2, -iz), new THREE.Vector3(lx, legH - 2, iz), r * 0.9, r * 0.9, metalCol, 'metal');
      // ゴム足キャップ
      addCylinder(g, r * 1.25, r * 1.3, 1.5, lx, 0.75, -iz, '#1a1a1a', 'matte', '', 10);
      addCylinder(g, r * 1.25, r * 1.3, 1.5, lx, 0.75, iz, '#1a1a1a', 'matte', '', 10);
    });
    // 天板裏の補強桁
    addBox(g, ix * 2, 2.2, 2.2, 0, H - topThick - 1.1, -iz + 3, metalCol, 'metal');
    addBox(g, ix * 2, 2.2, 2.2, 0, H - topThick - 1.1, iz - 3, metalCol, 'metal');
  } else {
    const isAkane = name.includes('あかね材');
    const woodKind: MaterialKind = isAkane ? 'wood-akane' : 'wood-horizontal';
    addRoundedBox(g, w, topThick, d, 0, H - topThick / 2, 0, color, woodKind, sp, 1.1);
    const legR = Math.max(2.2, Math.min(3.6, Math.min(w, d) * 0.042));
    const ix = w / 2 - Math.max(6, w * 0.08);
    const iz = d / 2 - Math.max(6, d * 0.1);
    // わずかに外へ踏ん張る洗練されたテーパー丸脚
    [
      [-1, -1],
      [1, -1],
      [-1, 1],
      [1, 1],
    ].forEach(([sx, sz]) => {
      const topPt = new THREE.Vector3(sx * (ix - 2), H - topThick, sz * (iz - 2));
      const botPt = new THREE.Vector3(sx * ix, 0, sz * iz);
      addRodBetween(g, botPt, topPt, legR, legR * 0.76, color, 'wood', sp, 14);
    });
    // 幕板（天板下の補強枠）
    const apronH = Math.min(5.5, legH * 0.11);
    const apronY = H - topThick - apronH / 2;
    addBox(g, (ix - 2) * 2, apronH, 2, 0, apronY, -(iz - 2), color, 'wood-horizontal', sp);
    addBox(g, (ix - 2) * 2, apronH, 2, 0, apronY, iz - 2, color, 'wood-horizontal', sp);
    addBox(g, 2, apronH, (iz - 2) * 2, -(ix - 2), apronY, 0, color, 'wood-horizontal', sp);
    addBox(g, 2, apronH, (iz - 2) * 2, ix - 2, apronY, 0, color, 'wood-horizontal', sp);
  }
  return g;
}

/**
 * G.WORKS『紀州スギのロッキングチェア』
 * 特徴：厚板削り出しのふくよかな曲面背もたれ＆座面（スギ）＋硬質材（サクラ／ケヤキ調）の曲線ロッカー・脚＋背面の蝶々型「千切り」
 */
export function buildRockingChair(item: PlacedItem): THREE.Group {
  const g = new THREE.Group();
  const { w, h: d, z: H, color, material: sp } = item;
  const cedarColor = color;
  // 実物のサクラ／ケヤキ硬質材フレームの温かなツートン（カスタム色時は少し深みのある同系色）
  const frameColor =
    color.toLowerCase() === '#e8c396'
      ? '#b37a4c'
      : `#${new THREE.Color(color).multiplyScalar(0.82).getHexString()}`;

  const halfD = d / 2;
  const rockThick = 4.2;
  const rockWidth = 4.2;
  const archRise = H * 0.12; // 前後の反り上がり高さ

  // 2次曲線 y(z) = archRise * (z / halfD)^2 の底面がちょうど y=0 で床に接する
  const runnerY = (z: number) => archRise * Math.pow(z / halfD, 2);

  // 左右ロッカーの滑らかな ExtrudeGeometry（Z-Y 断面）
  const runnerShape = new THREE.Shape();
  const segs = 24;
  for (let i = 0; i <= segs; i++) {
    const z = -halfD + (d * i) / segs;
    const y = runnerY(z);
    if (i === 0) runnerShape.moveTo(z, y);
    else runnerShape.lineTo(z, y);
  }
  for (let i = segs; i >= 0; i--) {
    const z = -halfD + (d * i) / segs;
    const y = runnerY(z) + rockThick;
    runnerShape.lineTo(z, y);
  }
  runnerShape.closePath();

  const runnerGeo = new THREE.ExtrudeGeometry(runnerShape, {
    depth: rockWidth,
    bevelEnabled: true,
    bevelSize: 0.55,
    bevelThickness: 0.55,
    bevelSegments: 3,
  });
  runnerGeo.rotateY(Math.PI / 2);
  // rotateY(+90deg): (x=z_orig, y, z=-x_orig) なので X位置を合わせて Z は反転するが対称なのでOK
  const frameMat = getMaterial(frameColor, 'wood', 'ケヤキ');
  const railX = w / 2 - rockWidth - 2;

  [-railX - rockWidth / 2, railX - rockWidth / 2].forEach((rx) => {
    const mesh = new THREE.Mesh(runnerGeo, frameMat);
    mesh.position.set(rx, 0.55, 0);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    g.add(mesh);
  });

  // 厳密にロッカー上面から座面下へ接合する4本丸脚＋横貫
  const seatFrontY = H * 0.42;
  const seatBackY = H * 0.34;
  const frontZ = d * 0.24;
  const backZ = -d * 0.24;
  const legX = railX;
  const legR = 2.0;

  [-legX, legX].forEach((lx) => {
    const pFBot = new THREE.Vector3(lx, runnerY(frontZ) + rockThick * 0.6, frontZ);
    const pFTop = new THREE.Vector3(lx, seatFrontY - 1, frontZ - 2);
    const pBBot = new THREE.Vector3(lx, runnerY(backZ) + rockThick * 0.6, backZ);
    const pBTop = new THREE.Vector3(lx, seatBackY - 1, backZ + 2);
    addRodBetween(g, pFBot, pFTop, legR, legR * 0.9, frameColor, 'wood', 'ケヤキ');
    addRodBetween(g, pBBot, pBTop, legR, legR * 0.9, frameColor, 'wood', 'ケヤキ');
    // サイド貫
    addRodBetween(
      g,
      new THREE.Vector3(lx, H * 0.2, frontZ - 1),
      new THREE.Vector3(lx, H * 0.18, backZ + 1),
      1.3,
      1.3,
      frameColor,
      'wood'
    );
  });
  // 前後横貫
  addRodBetween(
    g,
    new THREE.Vector3(-legX, H * 0.2, frontZ - 1),
    new THREE.Vector3(legX, H * 0.2, frontZ - 1),
    1.3,
    1.3,
    frameColor,
    'wood'
  );
  addRodBetween(
    g,
    new THREE.Vector3(-legX, H * 0.18, backZ + 1),
    new THREE.Vector3(legX, H * 0.18, backZ + 1),
    1.3,
    1.3,
    frameColor,
    'wood'
  );

  // ふくよかな紀州スギ削り出し座面（滑らかなカーブ＋厚板ベベル）
  // ※ rotateY(+90°)で ShapeのX が -Z になるため、ShapeのXには -z を渡す（法線を正常維持）
  const seatW = w - 10;
  const seatShape = new THREE.Shape();
  seatShape.moveTo(-(backZ - 1), seatBackY);
  seatShape.quadraticCurveTo(0, (seatFrontY + seatBackY) / 2 - 2.5, -(frontZ + 6), seatFrontY);
  seatShape.quadraticCurveTo(-(frontZ + 9), seatFrontY - 1.5, -(frontZ + 7), seatFrontY - 4.5);
  seatShape.quadraticCurveTo(0, (seatFrontY + seatBackY) / 2 - 6.5, -(backZ - 1), seatBackY - 4.2);
  seatShape.closePath();

  const seatGeo = new THREE.ExtrudeGeometry(seatShape, {
    depth: seatW,
    bevelEnabled: true,
    bevelSize: 1.2,
    bevelThickness: 1.4,
    bevelSegments: 4,
    curveSegments: 16,
  });
  seatGeo.rotateY(Math.PI / 2);
  const seatMesh = new THREE.Mesh(seatGeo, getMaterial(cedarColor, 'wood-horizontal', sp));
  seatMesh.position.set(-seatW / 2, 0, 0);
  seatMesh.castShadow = true;
  seatMesh.receiveShadow = true;
  g.add(seatMesh);

  // 紀州スギの厚板削り出し背もたれ（腰〜頭部を支えるS字カーブ）
  const backW = w - 12;
  const backTopY = H - 2;
  const backTopZ = -d * 0.43;
  const backShape = new THREE.Shape();
  backShape.moveTo(-(backZ - 2), seatBackY - 1);
  backShape.bezierCurveTo(
    -(backZ - 4),
    seatBackY + (backTopY - seatBackY) * 0.35,
    -(backTopZ + 4),
    seatBackY + (backTopY - seatBackY) * 0.7,
    -backTopZ,
    backTopY
  );
  backShape.lineTo(-(backTopZ - 4.2), backTopY - 0.8);
  backShape.bezierCurveTo(
    -(backTopZ - 0.5),
    seatBackY + (backTopY - seatBackY) * 0.7,
    -(backZ - 8.5),
    seatBackY + (backTopY - seatBackY) * 0.35,
    -(backZ - 6.2),
    seatBackY - 1.5
  );
  backShape.closePath();

  const backGeo = new THREE.ExtrudeGeometry(backShape, {
    depth: backW,
    bevelEnabled: true,
    bevelSize: 1.2,
    bevelThickness: 1.5,
    bevelSegments: 4,
    curveSegments: 20,
  });
  backGeo.rotateY(Math.PI / 2);
  const backMesh = new THREE.Mesh(backGeo, getMaterial(cedarColor, 'wood', sp));
  backMesh.position.set(-backW / 2, 0, 0);
  backMesh.castShadow = true;
  backMesh.receiveShadow = true;
  g.add(backMesh);

  // 意匠のアクセント：背もたれ裏側の蝶々型「千切り（ちぎり）」×2箇所
  const chigiriY1 = seatBackY + (backTopY - seatBackY) * 0.42;
  const chigiriY2 = seatBackY + (backTopY - seatBackY) * 0.75;
  [
    [chigiriY1, backZ - 7.5],
    [chigiriY2, backTopZ - 0.5],
  ].forEach(([cy, cz]) => {
    const chigiri = addBox(g, 6.5, 2.2, 1.2, 0, cy, cz, '#6d4425', 'wood');
    chigiri.rotation.x = -0.28;
  });

  // 滑らかにカーブする無垢の肘掛け＆前支柱（背もたれ側面へピタッと接続）
  const armY = seatFrontY + H * 0.19;
  [-legX, legX].forEach((ax) => {
    // 前支柱（座面横から肘掛けへ）
    addRodBetween(
      g,
      new THREE.Vector3(ax, seatFrontY - 1, frontZ - 2),
      new THREE.Vector3(ax, armY, frontZ - 1),
      1.8,
      1.6,
      frameColor,
      'wood'
    );
    // 滑らかな曲線アームレスト（TubeGeometry）
    const sign = Math.sign(ax);
    addTubeCurve(
      g,
      [
        new THREE.Vector3(ax, armY - 1, frontZ + 4),
        new THREE.Vector3(ax, armY + 0.5, frontZ - 4),
        new THREE.Vector3(ax - sign * 0.5, armY - 1.5, 0),
        new THREE.Vector3(ax - sign * 2.5, armY - 2.5, backZ - 5),
      ],
      2.3,
      cedarColor,
      'wood',
      sp,
      20,
      10
    );
  });

  return g;
}

/**
 * スツール（KOGUCHIスツール：木口寄せ木丸座面＋3本テーパー脚／あかね材スツール／角スツール）
 */
export function buildStool(item: PlacedItem): THREE.Group {
  const g = new THREE.Group();
  const { w, h: d, z: H, color, name, material: sp } = item;
  const seatThick = Math.max(3.6, Math.min(5.2, H * 0.11));
  const isKoguchi = name.includes('KOGUCHI');
  const isAkane = name.includes('あかね材');

  if (Math.abs(w - d) <= 2) {
    const r = Math.min(w, d) / 2;

    if (isKoguchi) {
      // KOGUCHIスツール：上面に寄せ木木口モザイクテクスチャ、側面に温かなスギ木目
      const topMat = getMaterial(color, 'wood-koguchi', sp);
      const sideMat = getMaterial(color, 'wood-horizontal', sp);
      const seatGeo = new THREE.CylinderGeometry(r, r * 0.98, seatThick, 32);
      const seat = new THREE.Mesh(seatGeo, [sideMat, topMat, sideMat]);
      seat.position.set(0, H - seatThick / 2, 0);
      seat.castShadow = true;
      seat.receiveShadow = true;
      g.add(seat);
    } else {
      // 滑らかに丸みを帯びた削り出し丸座面（LatheGeometry）
      const pts = [
        new THREE.Vector2(0, H - seatThick),
        new THREE.Vector2(r * 0.92, H - seatThick),
        new THREE.Vector2(r, H - seatThick * 0.55),
        new THREE.Vector2(r * 0.98, H - seatThick * 0.15),
        new THREE.Vector2(r * 0.88, H),
        new THREE.Vector2(0, H),
      ];
      const seat = new THREE.Mesh(
        new THREE.LatheGeometry(pts, 32),
        getMaterial(color, isAkane ? 'wood-akane' : 'wood', sp)
      );
      seat.castShadow = true;
      seat.receiveShadow = true;
      g.add(seat);
    }

    // 座面裏の幕板リング
    addCylinder(g, r * 0.58, r * 0.58, 2.5, 0, H - seatThick - 1.25, 0, color, 'wood', sp, 24);

    // 床 y=0 に正確に接地する放射状3本テーパー丸脚＋3方貫
    const legR = Math.max(1.5, r * 0.11);
    const bracePts: THREE.Vector3[] = [];
    for (let i = 0; i < 3; i++) {
      const a = (i * 120 * Math.PI) / 180 - Math.PI / 6;
      const topPt = new THREE.Vector3(Math.cos(a) * r * 0.44, H - seatThick - 0.5, Math.sin(a) * r * 0.44);
      const botPt = new THREE.Vector3(Math.cos(a) * r * 0.86, 0, Math.sin(a) * r * 0.86);
      addRodBetween(g, botPt, topPt, legR, legR * 0.72, color, 'wood', sp, 14);
      bracePts.push(new THREE.Vector3().lerpVectors(botPt, topPt, 0.32));
    }
    for (let i = 0; i < 3; i++) {
      addRodBetween(g, bracePts[i], bracePts[(i + 1) % 3], legR * 0.52, legR * 0.52, color, 'wood', sp, 10);
    }
  } else {
    // 長方形スツール（ふんわりスツール・紀州ヒノキの玄関スツール等）：面取り座面＋4本テーパー脚＋貫
    addRoundedBox(g, w, seatThick, d, 0, H - seatThick / 2, 0, color, 'wood-horizontal', sp, 1.3);
    const legR = Math.max(1.6, Math.min(w, d) * 0.055);
    const ix = w / 2 - Math.max(4, w * 0.12);
    const iz = d / 2 - Math.max(4, d * 0.14);
    const braceYRatio = 0.28;
    const corners: [number, number][] = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ];
    const braceNodes: THREE.Vector3[] = [];
    corners.forEach(([sx, sz]) => {
      const topPt = new THREE.Vector3(sx * (ix - 1.5), H - seatThick, sz * (iz - 1.5));
      const botPt = new THREE.Vector3(sx * ix, 0, sz * iz);
      addRodBetween(g, botPt, topPt, legR, legR * 0.75, color, 'wood', sp, 12);
      braceNodes.push(new THREE.Vector3().lerpVectors(botPt, topPt, braceYRatio));
    });
    // 左右＆中央の貫
    addRodBetween(g, braceNodes[0], braceNodes[3], legR * 0.55, legR * 0.55, color, 'wood', sp, 10);
    addRodBetween(g, braceNodes[1], braceNodes[2], legR * 0.55, legR * 0.55, color, 'wood', sp, 10);
    addRodBetween(
      g,
      new THREE.Vector3().lerpVectors(braceNodes[0], braceNodes[3], 0.5),
      new THREE.Vector3().lerpVectors(braceNodes[1], braceNodes[2], 0.5),
      legR * 0.55,
      legR * 0.55,
      color,
      'wood',
      sp,
      10
    );
  }
  return g;
}

/**
 * パイプイス（連続曲げスチールパイプ＋床キャップ＋カーブ背もたれ＆角丸座面）
 */
export function buildPipeChair(item: PlacedItem): THREE.Group {
  const g = new THREE.Group();
  const { w, h: d, z: H, color } = item;
  const seatY = H * 0.48;
  const pipeR = 1.05;
  const pipeCol = '#cfd5dc';
  const padCol = color && color.toLowerCase() !== '#444444' ? color : '#2b2f36';

  const seatW = w * 0.86;
  const seatD = d * 0.76;
  const ix = seatW / 2 - pipeR;
  const frontZ = d * 0.42;
  const backZ = -d * 0.42;
  const topBackZ = -d * 0.46;

  // 1) メインの連続アーチフレーム（左前脚 → 背もたれ頂点アーチ → 右前脚）
  addTubeCurve(
    g,
    [
      new THREE.Vector3(-ix, 0.8, frontZ),
      new THREE.Vector3(-ix, seatY * 0.55, frontZ * 0.42),
      new THREE.Vector3(-ix, seatY + 2, -d * 0.2),
      new THREE.Vector3(-ix, H - 4, topBackZ),
      new THREE.Vector3(-ix * 0.55, H - pipeR, topBackZ),
      new THREE.Vector3(ix * 0.55, H - pipeR, topBackZ),
      new THREE.Vector3(ix, H - 4, topBackZ),
      new THREE.Vector3(ix, seatY + 2, -d * 0.2),
      new THREE.Vector3(ix, seatY * 0.55, frontZ * 0.42),
      new THREE.Vector3(ix, 0.8, frontZ),
    ],
    pipeR,
    pipeCol,
    'metal',
    '',
    44,
    10
  );

  // 2) 後脚（左右それぞれ座面ヒンジから後方の床へ正確に接地）
  [-ix, ix].forEach((lx) => {
    addRodBetween(
      g,
      new THREE.Vector3(lx, 0.8, backZ),
      new THREE.Vector3(lx, seatY - 1, frontZ * 0.3),
      pipeR,
      pipeR,
      pipeCol,
      'metal',
      '',
      10
    );
    // 床ゴムキャップ（前後）
    addCylinder(g, pipeR * 1.25, pipeR * 1.25, 1.6, lx, 0.8, frontZ, '#1f1f1f', 'matte', '', 10);
    addCylinder(g, pipeR * 1.25, pipeR * 1.25, 1.6, lx, 0.8, backZ, '#1f1f1f', 'matte', '', 10);
  });

  // 横補強バー
  addRodBetween(
    g,
    new THREE.Vector3(-ix, seatY * 0.26, frontZ * 0.72),
    new THREE.Vector3(ix, seatY * 0.26, frontZ * 0.72),
    pipeR * 0.8,
    pipeR * 0.8,
    pipeCol,
    'metal'
  );
  addRodBetween(
    g,
    new THREE.Vector3(-ix, seatY * 0.26, backZ * 0.78),
    new THREE.Vector3(ix, seatY * 0.26, backZ * 0.78),
    pipeR * 0.8,
    pipeR * 0.8,
    pipeCol,
    'metal'
  );

  // 角丸クッション座面
  addRoundedBox(g, seatW - 2, 3.6, seatD, 0, seatY, d * 0.04, padCol, 'fabric', '', 1.2);

  // 背もたれクッション（フレーム上部の角度に合わせて装着）
  const backPad = addRoundedBox(
    g,
    seatW - 3,
    H * 0.2,
    3.4,
    0,
    H - H * 0.13,
    topBackZ + 3,
    padCol,
    'fabric',
    '',
    1.1
  );
  backPad.rotation.x = -0.22;

  return g;
}

/**
 * 標準木製イス（アームチェア・コシイス・サイドチェア・こども椅子等）
 * 面取り座面＋緩やかにカーブした背もたれ＋テーパー丸脚
 */
export function buildStandardChair(item: PlacedItem): THREE.Group {
  const g = new THREE.Group();
  const { w, h: d, z: H, color, name, material: sp } = item;
  const seatY = H * 0.48;
  const seatThick = Math.max(2.8, H * 0.048);
  const legR = Math.max(1.5, Math.min(2.3, w * 0.04));
  const ix = w / 2 - legR - 2.5;
  const iz = d / 2 - legR - 2.5;

  // 面取り座面
  addRoundedBox(g, w - 3, seatThick, d - 4, 0, seatY - seatThick / 2, 1, color, 'wood-horizontal', sp, 1.1);

  // 前脚2本（わずかに前へ広がる）
  [-ix, ix].forEach((lx) => {
    addRodBetween(
      g,
      new THREE.Vector3(lx, 0, iz),
      new THREE.Vector3(lx * 0.94, seatY - seatThick, iz - 2),
      legR,
      legR * 0.78,
      color,
      'wood',
      sp
    );
    // 後脚から背もたれ支柱まで連続する滑らかな曲線フレーム
    addTubeCurve(
      g,
      [
        new THREE.Vector3(lx, 0, -iz - 1),
        new THREE.Vector3(lx * 0.96, seatY, -iz + 1),
        new THREE.Vector3(lx * 0.98, H - 2, -iz - 4.5),
      ],
      legR * 0.92,
      color,
      'wood',
      sp,
      18,
      10
    );
    // サイド貫
    addRodBetween(
      g,
      new THREE.Vector3(lx, seatY * 0.32, iz - 0.5),
      new THREE.Vector3(lx, seatY * 0.32, -iz),
      legR * 0.6,
      legR * 0.6,
      color,
      'wood',
      sp
    );
  });

  // 緩やかに背中へ沿うカーブ笠木（背もたれ板）
  const backY = seatY + (H - seatY) * 0.72;
  const backH = Math.max(9, (H - seatY) * 0.38);
  const backCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-ix, 0, -iz - 2.2),
    new THREE.Vector3(0, 0, -iz - 5.2),
    new THREE.Vector3(ix, 0, -iz - 2.2),
  ]);
  const pts2d = backCurve.getPoints(16);
  const backShape = new THREE.Shape();
  const halfT = 1.3;
  pts2d.forEach((p, idx) => {
    if (idx === 0) backShape.moveTo(p.x, -p.z - halfT);
    else backShape.lineTo(p.x, -p.z - halfT);
  });
  for (let i = pts2d.length - 1; i >= 0; i--) {
    const p = pts2d[i];
    backShape.lineTo(p.x, -p.z + halfT);
  }
  backShape.closePath();

  const backGeo = new THREE.ExtrudeGeometry(backShape, {
    depth: backH,
    bevelEnabled: true,
    bevelSize: 0.5,
    bevelThickness: 0.5,
    bevelSegments: 2,
  });
  backGeo.rotateX(-Math.PI / 2);
  const backMesh = new THREE.Mesh(backGeo, getMaterial(color, 'wood-horizontal', sp));
  backMesh.position.y = backY - backH / 2;
  backMesh.castShadow = true;
  backMesh.receiveShadow = true;
  g.add(backMesh);

  // アームチェアの場合は滑らかな肘掛けを追加
  if (name.includes('アーム')) {
    const armY = seatY + (H - seatY) * 0.46;
    [-ix, ix].forEach((lx) => {
      addRodBetween(
        g,
        new THREE.Vector3(lx * 0.96, seatY, iz - 4),
        new THREE.Vector3(lx, armY, iz - 4),
        legR * 0.8,
        legR * 0.75,
        color,
        'wood',
        sp
      );
      addTubeCurve(
        g,
        [
          new THREE.Vector3(lx, armY, iz - 1),
          new THREE.Vector3(lx, armY + 0.5, 0),
          new THREE.Vector3(lx * 0.97, armY, -iz - 2),
        ],
        1.7,
        color,
        'wood',
        sp,
        14,
        10
      );
    });
  }
  return g;
}

/**
 * 白樫木材『ADVENCH（アドベンチー）』
 * 実物忠実仕様：水平貫通する2本の紀州材角材（14cm角・両木口年輪）＋ボルトレスの細身ステンレス／ダーク金属フレーム
 * （余計な補強バーやアレンジを入れないミニマル構造）
 */
export function buildAdbenchy(item: PlacedItem): THREE.Group {
  const g = new THREE.Group();
  const { w, h: d, z: H, color, material: sp } = item;
  const beam = 14; // 実物角材サイズ
  const metalCol = '#34383d'; // 落ち着いたダークステンレス／鉄脚
  const frameT = 1.6;
  const frameW = Math.max(3.2, Math.min(4.5, w * 0.028));

  const seatTopY = H * 0.56;
  const seatCenterY = seatTopY - beam / 2;
  const backCenterY = H - beam / 2;
  const seatZ = d * 0.22; // 手前側の座面角材
  const backZ = -d * 0.24; // 奥側の背もたれ角材

  // 2本の紀州材角材（水平貫通・長手木目＋左右端面の年輪木口）
  const sideMat = getMaterial(color, 'wood-horizontal', sp);
  const endMat = getMaterial(color, 'wood-endgrain', sp);
  const logMats = [endMat, endMat, sideMat, sideMat, sideMat, sideMat];
  const logGeo = new THREE.BoxGeometry(w, beam, beam);

  const seatLog = new THREE.Mesh(logGeo, logMats);
  seatLog.position.set(0, seatCenterY, seatZ);
  seatLog.castShadow = true;
  seatLog.receiveShadow = true;
  g.add(seatLog);

  const backLog = new THREE.Mesh(logGeo, logMats);
  backLog.position.set(0, backCenterY, backZ);
  backLog.castShadow = true;
  backLog.receiveShadow = true;
  g.add(backLog);

  // 左右のボルトレス金属フレーム（ロの字枠×2＋前脚・後脚・斜め連結バーのみのミニマル設計）
  const frameXs = [-w * 0.34, w * 0.34];
  for (const fx of frameXs) {
    const fg = new THREE.Group();
    fg.position.x = fx;

    const hHalf = beam / 2 + frameT / 2;
    // 座面ロの字枠
    addBox(fg, frameW, beam + frameT * 2, frameT, 0, seatCenterY, seatZ + hHalf, metalCol, 'metal');
    addBox(fg, frameW, beam + frameT * 2, frameT, 0, seatCenterY, seatZ - hHalf, metalCol, 'metal');
    addBox(fg, frameW, frameT, beam + frameT * 2, 0, seatCenterY + hHalf, seatZ, metalCol, 'metal');
    addBox(fg, frameW, frameT, beam + frameT * 2, 0, seatCenterY - hHalf, seatZ, metalCol, 'metal');

    // 背もたれロの字枠
    addBox(fg, frameW, beam + frameT * 2, frameT, 0, backCenterY, backZ + hHalf, metalCol, 'metal');
    addBox(fg, frameW, beam + frameT * 2, frameT, 0, backCenterY, backZ - hHalf, metalCol, 'metal');
    addBox(fg, frameW, frameT, beam + frameT * 2, 0, backCenterY + hHalf, backZ, metalCol, 'metal');
    addBox(fg, frameW, frameT, beam + frameT * 2, 0, backCenterY - hHalf, backZ, metalCol, 'metal');

    // 前脚（座面枠底から床へまっすぐ）
    const frontLegH = Math.max(2, seatCenterY - beam / 2 - frameT);
    addBox(fg, frameW, frontLegH, frameT * 1.4, 0, frontLegH / 2, seatZ, metalCol, 'metal');

    // 後脚（背もたれ枠底から床へまっすぐ）
    const backLegH = Math.max(2, backCenterY - beam / 2 - frameT);
    addBox(fg, frameW, backLegH, frameT * 1.4, 0, backLegH / 2, backZ, metalCol, 'metal');

    // 座面枠底と背もたれ枠底を繋ぐ1本の斜め連結バー
    const pSeatUnder = new THREE.Vector3(0, frontLegH, seatZ);
    const pBackUnder = new THREE.Vector3(0, backLegH, backZ);
    addRodBetween(fg, pSeatUnder, pBackUnder, frameT * 0.9, frameT * 0.9, metalCol, 'metal', '', 8);

    g.add(fg);
  }
  return g;
}

/**
 * 千品山林社『Kiipy（机）』
 * 実物仕様：子ども向けの角のない丸みデザイン＋天板下収納スペース棚＋側板下部の持ち運び用切り欠き
 */
export function buildKiipyDesk(item: PlacedItem): THREE.Group {
  const g = new THREE.Group();
  const { w, h: d, z: H, color, material: sp } = item;
  const boardT = 2.4;

  // 丸みのある左右側板（下部にアーチ型の持ち運び用切り欠き）
  const sideShape = new THREE.Shape();
  const hd = d / 2;
  const r = 3.5;
  sideShape.moveTo(-hd + r, 0);
  sideShape.lineTo(-hd + 9, 0);
  // 下部中央の緩やかな持ち運び切り欠きアーチ
  sideShape.quadraticCurveTo(0, 6.5, hd - 9, 0);
  sideShape.lineTo(hd - r, 0);
  sideShape.quadraticCurveTo(hd, 0, hd, r);
  sideShape.lineTo(hd, H - r);
  sideShape.quadraticCurveTo(hd, H, hd - r, H);
  sideShape.lineTo(-hd + r, H);
  sideShape.quadraticCurveTo(-hd, H, -hd, H - r);
  sideShape.lineTo(-hd, r);
  sideShape.quadraticCurveTo(-hd, 0, -hd + r, 0);

  const sideGeo = new THREE.ExtrudeGeometry(sideShape, {
    depth: boardT,
    bevelEnabled: true,
    bevelSize: 0.4,
    bevelThickness: 0.4,
    bevelSegments: 3,
    curveSegments: 14,
  });
  sideGeo.rotateY(Math.PI / 2);
  const woodMat = getMaterial(color, 'wood', sp);
  [-w / 2, w / 2 - boardT].forEach((sx) => {
    const m = new THREE.Mesh(sideGeo, woodMat);
    m.position.x = sx;
    m.castShadow = true;
    m.receiveShadow = true;
    g.add(m);
  });

  // 天板（角を大きく丸めたやさしい無垢天板）
  addRoundedBox(g, w, boardT, d, 0, H - boardT / 2, 0, color, 'wood-horizontal', sp, 1.0);
  // 天板下の絵本・小物収納棚板（天板から約9cm下）
  const shelfY = H - 10;
  addRoundedBox(g, w - boardT * 2, 1.8, d - 6, 0, shelfY, -2, color, 'wood-horizontal', sp, 0.4);
  // 背面ボード（収納部の奥）
  addBox(g, w - boardT * 2, 10, 1.6, 0, H - 5.5, -hd + 2, color, 'wood-horizontal', sp);

  return g;
}

/**
 * 千品山林社『Kiipy（イス）』
 * 実物仕様：机の下に収まる丸み側板＋高野口パイル生地のふっくら座面クッション＋座面下収納棚
 */
export function buildKiipyChair(item: PlacedItem): THREE.Group {
  const g = new THREE.Group();
  const { w, h: d, z: H, color, material: sp } = item;
  const boardT = 2.2;
  const seatY = H * 0.72;

  // 丸みのある左右側板（少し背もたれ側に立ち上がり＋下部持ち運び切り欠き）
  const hd = d / 2;
  const r = 3.0;
  const sideShape = new THREE.Shape();
  sideShape.moveTo(-hd + r, 0);
  sideShape.lineTo(-hd + 7, 0);
  sideShape.quadraticCurveTo(0, 4.5, hd - 7, 0);
  sideShape.lineTo(hd - r, 0);
  sideShape.quadraticCurveTo(hd, 0, hd, r);
  sideShape.lineTo(hd, H - r);
  sideShape.quadraticCurveTo(hd, H, hd - r, H);
  sideShape.lineTo(0, H);
  sideShape.quadraticCurveTo(-hd, H, -hd, seatY);
  sideShape.lineTo(-hd, r);
  sideShape.quadraticCurveTo(-hd, 0, -hd + r, 0);

  const sideGeo = new THREE.ExtrudeGeometry(sideShape, {
    depth: boardT,
    bevelEnabled: true,
    bevelSize: 0.4,
    bevelThickness: 0.4,
    bevelSegments: 3,
    curveSegments: 14,
  });
  sideGeo.rotateY(Math.PI / 2);
  const woodMat = getMaterial(color, 'wood', sp);
  [-w / 2, w / 2 - boardT].forEach((sx) => {
    const m = new THREE.Mesh(sideGeo, woodMat);
    m.position.x = sx;
    m.castShadow = true;
    m.receiveShadow = true;
    g.add(m);
  });

  // 高野口パイル生地のふっくら座面クッション
  addRoundedBox(g, w - boardT * 2 - 0.6, 4.0, d - 3, 0, seatY, 0.5, '#d9cfc0', 'fabric', '', 1.6);
  // 座面下の小物収納棚板
  addRoundedBox(g, w - boardT * 2, 1.8, d - 6, 0, seatY * 0.44, 0, color, 'wood-horizontal', sp, 0.35);
  // 低い背もたれ貫（丸棒）
  addRodBetween(
    g,
    new THREE.Vector3(-w / 2 + boardT, H - 3.5, -hd + 3.5),
    new THREE.Vector3(w / 2 - boardT, H - 3.5, -hd + 3.5),
    1.6,
    1.6,
    color,
    'wood',
    sp
  );

  return g;
}

/**
 * 田辺市中辺路木材加工場『Kii-PRESSダイニングテーブル』
 * 実物仕様：間伐材を交互に剥ぎ合わせた「台形集成材」のストライプ木目天板＋すっきりモダン4本無垢脚
 */
export function buildKiiPressTable(item: PlacedItem): THREE.Group {
  const g = new THREE.Group();
  const { w, h: d, z: H, color, material: sp } = item;
  const topThick = 3.6;
  const legH = H - topThick;

  // 台形集成材天板（細ピッチのストライプ木目グラデーション）
  addRoundedBox(g, w, topThick, d, 0, H - topThick / 2, 0, color, 'wood-laminated', sp, 0.5);

  // すっきりした4本無垢角テーパー脚＋幕板
  const legW = 5.4;
  const ix = w / 2 - 10;
  const iz = d / 2 - 9;
  [
    [-ix, -iz],
    [ix, -iz],
    [-ix, iz],
    [ix, iz],
  ].forEach(([lx, lz]) => {
    addRoundedBox(g, legW, legH, legW, lx, legH / 2, lz, color, 'wood', sp, 0.4);
  });
  const apronH = 6;
  const apronY = H - topThick - apronH / 2;
  addBox(g, ix * 2, apronH, 2.2, 0, apronY, -iz, color, 'wood-laminated', sp);
  addBox(g, ix * 2, apronH, 2.2, 0, apronY, iz, color, 'wood-laminated', sp);
  addBox(g, 2.2, apronH, iz * 2, -ix, apronY, 0, color, 'wood-laminated', sp);
  addBox(g, 2.2, apronH, iz * 2, ix, apronY, 0, color, 'wood-laminated', sp);

  return g;
}

/**
 * 標準木製ベンチ（面取りスラット座面＋テーパー脚＋背もたれあり/なし自動判定）
 */
export function buildBench(item: PlacedItem): THREE.Group {
  const g = new THREE.Group();
  const { w, h: d, z: H, color, material: sp } = item;
  const hasBack = H >= 60;
  const seatY = hasBack ? H * 0.56 : H;
  const seatThick = 3.8;
  const numSlats = 4;
  const gap = 1.8;
  const slatD = (d - gap * (numSlats - 1)) / numSlats;

  for (let i = 0; i < numSlats; i++) {
    const sz = -d / 2 + slatD / 2 + i * (slatD + gap);
    addRoundedBox(g, w, seatThick, slatD, 0, seatY - seatThick / 2, sz, color, 'wood-horizontal', sp, 0.7);
  }

  const legH = seatY - seatThick;
  const legR = Math.max(2.0, Math.min(3.2, w * 0.025));
  const ix = w / 2 - Math.max(9, w * 0.1);
  const iz = d / 2 - 5;

  [-ix, ix].forEach((lx) => {
    addRodBetween(
      g,
      new THREE.Vector3(lx, 0, iz),
      new THREE.Vector3(lx, legH, iz - 2),
      legR,
      legR * 0.85,
      color,
      'wood',
      sp
    );
    addRodBetween(
      g,
      new THREE.Vector3(lx, 0, -iz),
      new THREE.Vector3(lx, legH, -iz + 2),
      legR,
      legR * 0.85,
      color,
      'wood',
      sp
    );
    addRodBetween(
      g,
      new THREE.Vector3(lx, legH * 0.35, iz - 1),
      new THREE.Vector3(lx, legH * 0.35, -iz + 1),
      legR * 0.7,
      legR * 0.7,
      color,
      'wood',
      sp
    );
  });
  addRodBetween(
    g,
    new THREE.Vector3(-ix, legH * 0.35, 0),
    new THREE.Vector3(ix, legH * 0.35, 0),
    legR * 0.75,
    legR * 0.75,
    color,
    'wood-horizontal',
    sp
  );

  if (hasBack) {
    const backTopY = H - 1;
    const backTopZ = -d / 2 - 2;
    [-ix, ix].forEach((lx) => {
      addRodBetween(
        g,
        new THREE.Vector3(lx, seatY - 1, -iz + 2),
        new THREE.Vector3(lx, backTopY, backTopZ),
        legR * 0.9,
        legR * 0.9,
        color,
        'wood',
        sp
      );
    });
    const backBoard = addRoundedBox(
      g,
      w - 4,
      (backTopY - seatY) * 0.56,
      3.2,
      0,
      seatY + (backTopY - seatY) * 0.68,
      (-iz + 2 + backTopZ) * 0.52,
      color,
      'wood-horizontal',
      sp,
      0.8
    );
    backBoard.rotation.x = -0.14;
  }
  return g;
}

/**
 * ウッドフレームソファ（丸みのある木製フレーム＋ふっくら2分割クッション）
 */
export function buildSofa(item: PlacedItem): THREE.Group {
  const g = new THREE.Group();
  const { w, h: d, z: H, color, material: sp } = item;
  const armW = Math.max(6, Math.min(9, w * 0.06));
  const backD = Math.max(12, d * 0.24);
  const legH = 14;
  const frameBaseY = legH + 3.5;
  const seatTopY = H * 0.48;

  // 木製4本テーパー脚＆フレームベース
  const ix = w / 2 - armW / 2;
  const iz = d / 2 - 6;
  [
    [-ix, -iz],
    [ix, -iz],
    [-ix, iz],
    [ix, iz],
  ].forEach(([lx, lz]) => {
    addRodBetween(
      g,
      new THREE.Vector3(lx, 0, lz),
      new THREE.Vector3(lx, legH + 2, lz * 0.95),
      2.6,
      1.9,
      color,
      'wood',
      sp
    );
  });
  addRoundedBox(g, w, 6, d - 4, 0, frameBaseY, 0, color, 'wood-horizontal', sp, 1.0);

  // 木製肘掛けフレーム（オープン構造で軽やか＆高級感）
  const armTopY = H * 0.72;
  [-ix, ix].forEach((lx) => {
    addRoundedBox(g, armW, 3.8, d - 2, lx, armTopY, 0, color, 'wood', sp, 1.0);
    addRodBetween(
      g,
      new THREE.Vector3(lx, frameBaseY, iz - 2),
      new THREE.Vector3(lx, armTopY, iz - 2),
      2.2,
      2.2,
      color,
      'wood',
      sp
    );
    addRodBetween(
      g,
      new THREE.Vector3(lx, frameBaseY, -iz + 2),
      new THREE.Vector3(lx, armTopY, -iz + 2),
      2.2,
      2.2,
      color,
      'wood',
      sp
    );
  });

  // 背面木製格子フレーム
  addRoundedBox(g, w, 4, 4, 0, H - 6, -iz, color, 'wood-horizontal', sp, 0.8);
  const numSpindles = Math.max(5, Math.round(w / 22));
  for (let i = 0; i < numSpindles; i++) {
    const sx = -ix + ((ix * 2) * i) / (numSpindles - 1);
    addRodBetween(
      g,
      new THREE.Vector3(sx, frameBaseY, -iz),
      new THREE.Vector3(sx, H - 6, -iz),
      1.4,
      1.4,
      color,
      'wood',
      sp
    );
  }

  // ふっくら2〜3分割ファブリック座面＆背もたれクッション
  const innerW = w - armW * 2 - 2;
  const cushCount = w >= 150 ? 2 : 1;
  const cushW = innerW / cushCount - 1.5;
  const seatCushH = Math.max(10, seatTopY - (frameBaseY + 3));
  const seatCushD = d - backD - 4;
  const backCushH = H - seatTopY + 2;

  for (let i = 0; i < cushCount; i++) {
    const cx = -innerW / 2 + (i + 0.5) * (innerW / cushCount);
    addRoundedBox(
      g,
      cushW,
      seatCushH,
      seatCushD,
      cx,
      frameBaseY + 3 + seatCushH / 2,
      backD / 2 - 1,
      '#f4efe4',
      'fabric',
      '',
      3.2
    );
    const bc = addRoundedBox(
      g,
      cushW,
      backCushH,
      backD - 4,
      cx,
      seatTopY + backCushH / 2 - 2,
      -d / 2 + backD / 2 + 4,
      '#ece5d8',
      'fabric',
      '',
      3.5
    );
    bc.rotation.x = -0.15;
  }

  return g;
}

export interface ShelfTierInfo {
  /** 段インデックス（0 = 1段目/最下段） */
  level: number;
  /** 表示ラベル（例: '1段目（最下段）'） */
  label: string;
  /** その段の棚板上面の高さ (cm) — 展示物を載せる正確なY座標 */
  surfaceY: number;
  /** 棚板の中心Y座標 (cm) */
  boardCenterY: number;
  /** 棚板の下端を受ける横桟Y座標 (cm) */
  rungY: number;
  /** その段の棚板厚み (cm) */
  boardThick: number;
  /** その段の有効幅 (cm) */
  width: number;
  /** その段の有効奥行 (cm) */
  depth: number;
}

/**
 * 棚ジャンルのアイテムについて、段数に応じた各段の正確な棚板高さ・寸法を計算する
 * （3Dモデル生成・子アイテム配置・詳細レイアウト画面すべてでこの共通計算を使用）
 */
export function getShelfTiers(item: PlacedItem): ShelfTierInfo[] {
  const { w, h: d, z: H, name } = item;
  const isLadder = name.includes('ハシゴシェルフ') || name.includes('はしごシェルフ');
  const defaultLevels = isLadder ? 3 : 4;
  const count = Math.max(1, Math.min(6, Math.round(item.shelfLevels ?? defaultLevels)));

  const tiers: ShelfTierInfo[] = [];

  if (isLadder) {
    const pipeR = 0.72;
    const boardThick = 2.6;
    const minRatio = 0.2;
    const maxRatio = 0.8;
    for (let i = 0; i < count; i++) {
      const ratio =
        count === 1 ? 0.5 : minRatio + ((maxRatio - minRatio) * i) / (count - 1);
      const rungY = H * ratio;
      const boardCenterY = rungY + pipeR + boardThick / 2;
      const surfaceY = rungY + pipeR + boardThick;
      tiers.push({
        level: i,
        label: i === 0 ? '1段目（下）' : i === count - 1 ? `${i + 1}段目（上）` : `${i + 1}段目`,
        surfaceY,
        boardCenterY,
        rungY,
        boardThick,
        width: w,
        depth: d,
      });
    }
  } else {
    const boardThick = Math.max(2.6, Math.min(3.6, H * 0.03));
    const minY = Math.max(boardThick + 4, H * 0.08);
    const maxY = Math.max(minY + 10, H - boardThick / 2);
    for (let i = 0; i < count; i++) {
      const surfaceY =
        count === 1 ? H * 0.5 : minY + ((maxY - minY) * i) / (count - 1);
      const boardCenterY = surfaceY - boardThick / 2;
      tiers.push({
        level: i,
        label: i === 0 ? '1段目（下）' : i === count - 1 ? `${i + 1}段目（上）` : `${i + 1}段目`,
        surfaceY,
        boardCenterY,
        rungY: surfaceY - boardThick,
        boardThick,
        width: w,
        depth: d,
      });
    }
  }

  return tiers;
}

/**
 * Re-barrack（BokuMoku / Re-kumano PROJECT）『あかね材ハシゴシェルフ』
 * 実物HP写真忠実仕様：
 * - 左右それぞれに「2つのはしご状黒アイアンフレームが頂点でAの形（脚立型）に開いた独立ユニット」を計2基配置
 * - 背面X字筋交いなしの軽やかで開放的な構造
 * - 各段（デフォルト3段・段数変更可）に、均一奥行のあかね材ヒノキ棚板を前後2枚並べて横渡し（わずかなスリット隙間あり）
 * - A字フレームが上へすぼまるため、上段ほど棚板両端の突き出しが大きくなる実物シルエット
 */
export function buildLadderShelf(item: PlacedItem): THREE.Group {
  const g = new THREE.Group();
  const { w, h: d, z: H, color, material: sp } = item;
  const pipeR = 0.72;
  const metal = '#1f2226';
  const tiers = getShelfTiers(item);

  // 左右2基の独立したA字型ダブルはしごフレーム
  const unitCenterOffset = w * 0.3; // 左右ユニットの頂点X位置
  const aHalfSpread = Math.min(w * 0.145, 21); // 正面から見たA字の片側開き（床面での半幅）
  const frameHalfZ = Math.max(4, d / 2 - 1.2); // 手前ハシゴ柱と奥ハシゴ柱のZ位置（均一奥行）

  [-unitCenterOffset, unitCenterOffset].forEach((ux) => {
    const xLeftBot = ux - aHalfSpread;
    const xRightBot = ux + aHalfSpread;

    // 手前側(+frameHalfZ) と 奥側(-frameHalfZ) にそれぞれ正面A字フレームを形成
    [-frameHalfZ, frameHalfZ].forEach((fz) => {
      // 左斜め脚（床 y=0 → 頂点 y=H）
      addRodBetween(
        g,
        new THREE.Vector3(xLeftBot, 0, fz),
        new THREE.Vector3(ux, H, fz),
        pipeR,
        pipeR,
        metal,
        'metal',
        '',
        12
      );
      // 右斜め脚（床 y=0 → 頂点 y=H）
      addRodBetween(
        g,
        new THREE.Vector3(xRightBot, 0, fz),
        new THREE.Vector3(ux, H, fz),
        pipeR,
        pipeR,
        metal,
        'metal',
        '',
        12
      );
      // 床接地キャップ
      addCylinder(g, pipeR * 1.35, pipeR * 1.35, 1.0, xLeftBot, 0.5, fz, '#141619', 'matte', '', 10);
      addCylinder(g, pipeR * 1.35, pipeR * 1.35, 1.0, xRightBot, 0.5, fz, '#141619', 'matte', '', 10);
    });

    // 頂点の奥行き水平バー（手前A字頂点 ↔ 奥A字頂点を結合）
    addRodBetween(
      g,
      new THREE.Vector3(ux, H, -frameHalfZ),
      new THREE.Vector3(ux, H, frameHalfZ),
      pipeR * 1.05,
      pipeR * 1.05,
      metal,
      'metal',
      '',
      12
    );

    // 各段の高さで、左斜めハシゴ＆右斜めハシゴそれぞれに奥行き方向の水平横桟（棚受けバー）を渡す
    tiers.forEach((tier) => {
      const t = Math.min(1, Math.max(0, tier.rungY / H));
      const xLeftAtY = xLeftBot + (ux - xLeftBot) * t;
      const xRightAtY = xRightBot + (ux - xRightBot) * t;

      // 左斜めハシゴの横桟
      addRodBetween(
        g,
        new THREE.Vector3(xLeftAtY, tier.rungY, -frameHalfZ),
        new THREE.Vector3(xLeftAtY, tier.rungY, frameHalfZ),
        pipeR * 0.95,
        pipeR * 0.95,
        metal,
        'metal',
        '',
        10
      );
      // 右斜めハシゴの横桟
      addRodBetween(
        g,
        new THREE.Vector3(xRightAtY, tier.rungY, -frameHalfZ),
        new THREE.Vector3(xRightAtY, tier.rungY, frameHalfZ),
        pipeR * 0.95,
        pipeR * 0.95,
        metal,
        'metal',
        '',
        10
      );
    });
  });

  // 各段の棚板（実物仕様：1段につき前後2枚のあかね材ヒノキ集成材＋中央のわずかなスリット隙間）
  const slit = Math.min(1.0, d * 0.04);
  const plankD = Math.max(4, (d - slit) / 2);
  const frontPlankZ = (plankD + slit) / 2;
  const backPlankZ = -(plankD + slit) / 2;

  tiers.forEach((tier) => {
    addRoundedBox(
      g,
      w,
      tier.boardThick,
      plankD,
      0,
      tier.boardCenterY,
      frontPlankZ,
      color,
      'wood-akane',
      sp || 'ヒノキ',
      0.35
    );
    addRoundedBox(
      g,
      w,
      tier.boardThick,
      plankD,
      0,
      tier.boardCenterY,
      backPlankZ,
      color,
      'wood-akane',
      sp || 'ヒノキ',
      0.35
    );
  });

  return g;
}

/**
 * 標準木製棚（段数選択対応）
 */
export function buildShelf(item: PlacedItem): THREE.Group {
  const g = new THREE.Group();
  const { w, h: d, z: H, color, material: sp } = item;
  const postW = Math.max(3.2, Math.min(4.8, w * 0.045));
  const ix = w / 2 - postW / 2;
  const iz = d / 2 - postW / 2;

  [
    [-ix, -iz],
    [ix, -iz],
    [-ix, iz],
    [ix, iz],
  ].forEach(([lx, lz]) => {
    addRoundedBox(g, postW, H, postW, lx, H / 2, lz, color, 'wood', sp, 0.4);
  });

  const tiers = getShelfTiers(item);
  tiers.forEach((tier) => {
    addRoundedBox(
      g,
      w,
      tier.boardThick,
      d,
      0,
      tier.boardCenterY,
      0,
      color,
      'wood-horizontal',
      sp,
      0.5
    );
  });
  return g;
}
