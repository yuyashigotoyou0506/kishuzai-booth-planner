import * as THREE from 'three';
import { PlacedItem } from '../../types/layout';
import { getMaterial } from '../textures';
import { addBox, addCylinder, addRodBetween, addRoundedBox, addTubeCurve } from './furniture';

/**
 * 紀州スギ厚板の割れ止め・デザインアクセント「千切り（ちぎり：蝶々型木片）」を追加
 */
function addChigiri(
  parent: THREE.Object3D,
  x: number,
  y: number,
  z: number,
  width = 5.5,
  height = 2.4,
  thickness = 0.6,
  rotX = 0,
  color = '#6e472d'
): void {
  const hw = width / 2;
  const hh = height / 2;
  const pinch = hh * 0.48;
  const s = new THREE.Shape();
  s.moveTo(-hw, -hh);
  s.lineTo(0, -pinch);
  s.lineTo(hw, -hh);
  s.lineTo(hw, hh);
  s.lineTo(0, pinch);
  s.lineTo(-hw, hh);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: thickness,
    bevelEnabled: false,
  });
  geo.translate(0, 0, -thickness / 2);
  const mesh = new THREE.Mesh(geo, getMaterial(color, 'wood', 'ケヤキ'));
  mesh.position.set(x, y, z);
  mesh.rotation.x = rotX;
  parent.add(mesh);
}

/**
 * G.WORKSの代表的な「ふっくら丸み座面（削り出し厚板）」を生成
 */
function addSoftWoodSeat(
  parent: THREE.Object3D,
  w: number,
  thick: number,
  d: number,
  yCenter: number,
  zCenter: number,
  color: string,
  sp: string
): THREE.Mesh {
  return addRoundedBox(
    parent,
    w,
    thick,
    d,
    0,
    yCenter,
    zCenter,
    color,
    'wood-horizontal',
    sp,
    Math.min(2.2, thick * 0.42)
  );
}

/**
 * G.WORKSの「腰を包み込むU字カーブ厚板背もたれ（腰ベルト）」を生成
 */
function addCurvedKoshiBackrest(
  parent: THREE.Object3D,
  halfSpanX: number,
  backCenterZ: number,
  armTipZ: number,
  yBottom: number,
  bandH: number,
  bandThick: number,
  color: string,
  sp: string
): THREE.Mesh {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-halfSpanX, 0, armTipZ),
    new THREE.Vector3(-halfSpanX * 0.94, 0, backCenterZ + 7),
    new THREE.Vector3(-halfSpanX * 0.55, 0, backCenterZ + 1.2),
    new THREE.Vector3(0, 0, backCenterZ),
    new THREE.Vector3(halfSpanX * 0.55, 0, backCenterZ + 1.2),
    new THREE.Vector3(halfSpanX * 0.94, 0, backCenterZ + 7),
    new THREE.Vector3(halfSpanX, 0, armTipZ),
  ]);
  const pts = curve.getPoints(28);
  const shape = new THREE.Shape();
  const ht = bandThick / 2;

  // 外周と内周をオフセットした帯状シェイプ（rotateX(-PI/2)すると shape.y が -world.z に対応）
  const outer: THREE.Vector2[] = [];
  const inner: THREE.Vector2[] = [];
  for (let i = 0; i < pts.length; i++) {
    const prev = pts[Math.max(0, i - 1)];
    const next = pts[Math.min(pts.length - 1, i + 1)];
    const tx = next.x - prev.x;
    const tz = next.z - prev.z;
    const len = Math.hypot(tx, tz) || 1;
    // 左側法線（外側方向）
    const nx = tz / len;
    const nz = -tx / len;
    outer.push(new THREE.Vector2(pts[i].x + nx * ht, -(pts[i].z + nz * ht)));
    inner.push(new THREE.Vector2(pts[i].x - nx * ht, -(pts[i].z - nz * ht)));
  }

  shape.moveTo(outer[0].x, outer[0].y);
  for (let i = 1; i < outer.length; i++) {
    shape.lineTo(outer[i].x, outer[i].y);
  }
  for (let i = inner.length - 1; i >= 0; i--) {
    shape.lineTo(inner[i].x, inner[i].y);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: bandH,
    bevelEnabled: true,
    bevelSize: 0.75,
    bevelThickness: 0.75,
    bevelSegments: 3,
    curveSegments: 12,
  });
  geo.rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(geo, getMaterial(color, 'wood-horizontal', sp));
  mesh.position.y = yBottom;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

/**
 * 1) G.WORKS『コシイス』『回転コシハイチェア』『回転コシローチェア』
 * 実物仕様：分厚い紀州スギのU字カーブ腰ベルト背もたれ＋ふっくら厚板座面
 *   - 回転コシハイチェア：座面高62cm＋木製回転盤＋フットレスト貫付き
 *   - 回転コシローチェア：低座面36cm＋回転盤＋手前に伸びた腰ベルト小アーム
 *   - コシイス：標準座面高42cm＋4本脚＋サイド貫
 */
export function buildKoshiChair(item: PlacedItem): THREE.Group {
  const g = new THREE.Group();
  const { w, h: d, z: H, color, name, material: sp } = item;
  const isHigh = name.includes('ハイ');
  const isLow = name.includes('ロー');
  const isSwivel = name.includes('回転');

  const seatY = isHigh ? Math.min(62, H * 0.7) : isLow ? Math.min(36, H * 0.59) : Math.min(42, H * 0.62);
  const seatThick = 4.6;
  const legCol = color;
  const accentWood = '#b5835a'; // 龍神産サクラ系の硬質材アクセント

  // ふっくら丸み座面
  addSoftWoodSeat(g, w - 4, seatThick, d - 6, seatY - seatThick / 2, 1.5, color, sp);

  // 回転モデルには座面下に丸型回転盤ベース
  let legTopY = seatY - seatThick;
  if (isSwivel) {
    const swivelH = 3.2;
    addCylinder(g, w * 0.27, w * 0.28, swivelH, 0, legTopY - swivelH / 2, 1, accentWood, 'wood', 'サクラ', 24);
    addCylinder(g, w * 0.24, w * 0.24, 1.2, 0, legTopY - swivelH - 0.5, 1, '#3a3d42', 'metal', '', 20);
    legTopY -= swivelH + 1.0;
  }

  // 安定感ある4本テーパー脚（わずかにハの字に開いて床 y=0 に接地）
  const legR = isHigh ? 2.1 : 2.0;
  const ixBot = w * 0.44;
  const izBot = d * 0.42;
  const ixTop = isSwivel ? w * 0.2 : w * 0.36;
  const izTop = isSwivel ? d * 0.2 : d * 0.35;

  [
    [-1, 1],
    [1, 1],
    [-1, -1],
    [1, -1],
  ].forEach(([sx, sz]) => {
    addRodBetween(
      g,
      new THREE.Vector3(sx * ixBot, 0, sz * izBot),
      new THREE.Vector3(sx * ixTop, legTopY, sz * izTop),
      legR,
      legR * 0.78,
      legCol,
      'wood',
      sp,
      14
    );
  });

  // 貫（ハイチェアは全周4方向フットレスト貫、通常・ローは左右＆後方貫）
  const rungRatio = isHigh ? 0.36 : 0.34;
  const rungY = legTopY * rungRatio;
  const rx = ixBot + (ixTop - ixBot) * rungRatio;
  const rz = izBot + (izTop - izBot) * rungRatio;
  addRodBetween(g, new THREE.Vector3(-rx, rungY, rz), new THREE.Vector3(-rx, rungY, -rz), 1.3, 1.3, legCol, 'wood', sp);
  addRodBetween(g, new THREE.Vector3(rx, rungY, rz), new THREE.Vector3(rx, rungY, -rz), 1.3, 1.3, legCol, 'wood', sp);
  addRodBetween(g, new THREE.Vector3(-rx, rungY, -rz), new THREE.Vector3(rx, rungY, -rz), 1.3, 1.3, legCol, 'wood', sp);
  if (isHigh) {
    // ハイチェアの前面足置きフットレスト（硬質材バー）
    addRodBetween(g, new THREE.Vector3(-rx, rungY + 2, rz), new THREE.Vector3(rx, rungY + 2, rz), 1.6, 1.6, accentWood, 'wood', 'サクラ');
  }

  // 座面〜U字腰ベルト背もたれを支える3本の丸支柱（後中央＋左右カーブ）
  const bandH = Math.max(10, Math.min(14, (H - seatY) * 0.48));
  const bandY = H - bandH - 1;
  const halfSpan = w * 0.44;
  const backZ = -d * 0.42;
  const armTipZ = isLow ? d * 0.16 : isHigh ? -d * 0.04 : d * 0.06;

  [-halfSpan * 0.72, 0, halfSpan * 0.72].forEach((px, idx) => {
    const pZ = idx === 1 ? backZ + 2.5 : backZ + 6.5;
    addRodBetween(
      g,
      new THREE.Vector3(px * 0.88, seatY - 1, pZ + 2),
      new THREE.Vector3(px, bandY + bandH * 0.45, pZ),
      1.6,
      1.4,
      color,
      'wood',
      sp,
      12
    );
  });

  // 象徴的なU字カーブ腰ベルト背もたれ
  addCurvedKoshiBackrest(g, halfSpan, backZ, armTipZ, bandY, bandH, 3.8, color, sp);

  return g;
}

/**
 * 2) G.WORKS『コティチェア』
 * 実物仕様：座面と背もたれがぽってり厚板で一体削り出し＋回転盤＋背面の丸角くり抜き持ち手＋片側/両側カーブアーム
 */
export function buildKotiChair(item: PlacedItem): THREE.Group {
  const g = new THREE.Group();
  const { w, h: d, z: H, color, material: sp } = item;
  const seatY = Math.min(42, H * 0.54);
  const seatThick = 4.5;
  const accentWood = '#b5835a';

  // 座面と背もたれが滑らかに繋がる厚板L字シェル（側面形状をExtrude）
  const s = new THREE.Shape();
  const frontX = -(d * 0.44);
  const backX = d * 0.42;
  const topY = H - 1;
  // 側面：rotateY(PI/2) → Shape x が -world.z（つまり +x = 背面 -Z, -x = 前面 +Z）
  s.moveTo(frontX, seatY - seatThick);
  s.lineTo(backX - 6, seatY - seatThick);
  s.quadraticCurveTo(backX + 1, seatY - seatThick, backX + 2.5, seatY + 4);
  s.lineTo(backX + 6, topY - 2);
  s.quadraticCurveTo(backX + 6.5, topY + 1, backX + 3.5, topY + 1);
  s.lineTo(backX + 1.5, topY);
  s.lineTo(backX - 2, seatY + 3);
  s.quadraticCurveTo(backX - 3, seatY, backX - 7, seatY);
  s.lineTo(frontX, seatY);
  s.quadraticCurveTo(frontX - 2.2, seatY - seatThick / 2, frontX, seatY - seatThick);
  s.closePath();

  const shellW = w - 8;
  const shellGeo = new THREE.ExtrudeGeometry(s, {
    depth: shellW,
    bevelEnabled: true,
    bevelSize: 1.2,
    bevelThickness: 1.2,
    bevelSegments: 3,
    curveSegments: 14,
  });
  shellGeo.translate(0, 0, -shellW / 2);
  shellGeo.rotateY(Math.PI / 2);
  const shell = new THREE.Mesh(shellGeo, getMaterial(color, 'wood-horizontal', sp));
  shell.castShadow = true;
  shell.receiveShadow = true;
  g.add(shell);

  // 背面上部の丸角持ち手アクセント（濃い陰影のくり抜き風表現）
  addRoundedBox(g, 13, 3.6, 5.2, 0, H - 7.5, -(backX + 3.5), '#5a3d28', 'wood', sp, 1.2);

  // 左右の柔らかなカーブショートアーム
  const armY = seatY + 18;
  [-w / 2 + 2.8, w / 2 - 2.8].forEach((ax) => {
    addTubeCurve(
      g,
      [
        new THREE.Vector3(ax, seatY - 1, d * 0.24),
        new THREE.Vector3(ax, armY - 1, d * 0.22),
        new THREE.Vector3(ax, armY, -d * 0.1),
        new THREE.Vector3(ax * 0.92, armY + 1, -backX - 1),
      ],
      2.1,
      color,
      'wood',
      sp,
      18,
      12
    );
  });

  // 回転盤＋安定4本脚
  const swivelY = seatY - seatThick - 2.2;
  addCylinder(g, w * 0.26, w * 0.27, 3.2, 0, swivelY, 0, accentWood, 'wood', 'サクラ', 24);
  const ixBot = w * 0.42;
  const izBot = d * 0.4;
  [
    [-1, 1],
    [1, 1],
    [-1, -1],
    [1, -1],
  ].forEach(([sx, sz]) => {
    addRodBetween(
      g,
      new THREE.Vector3(sx * ixBot, 0, sz * izBot),
      new THREE.Vector3(sx * w * 0.18, swivelY - 1, sz * d * 0.18),
      2.0,
      1.6,
      color,
      'wood',
      sp,
      14
    );
  });

  return g;
}

/**
 * 3) G.WORKS『フィットチェア』
 * 実物仕様：座面と背もたれが一体のシンプルなL字カーブ削り出し厚板＋すっきり4本脚
 */
export function buildFitChair(item: PlacedItem): THREE.Group {
  const g = new THREE.Group();
  const { w, h: d, z: H, color, material: sp } = item;
  const seatY = Math.min(42, H * 0.51);
  const thick = 3.6;

  // 一体型S字/L字カーブシェル
  const s = new THREE.Shape();
  const frontX = -(d * 0.44);
  const backX = d * 0.36;
  const topY = H - 1;
  s.moveTo(frontX, seatY - thick);
  s.lineTo(backX - 4, seatY - thick);
  s.quadraticCurveTo(backX + 1.5, seatY - thick, backX + 3, seatY + 5);
  s.quadraticCurveTo(backX + 5.5, (seatY + topY) * 0.52, backX + 7.5, topY - 1);
  s.lineTo(backX + 4, topY);
  s.quadraticCurveTo(backX + 2, (seatY + topY) * 0.52, backX - 0.8, seatY + 4);
  s.quadraticCurveTo(backX - 2, seatY, backX - 5, seatY);
  s.lineTo(frontX, seatY);
  s.quadraticCurveTo(frontX - 1.6, seatY - thick / 2, frontX, seatY - thick);
  s.closePath();

  const shellW = w - 4;
  const shellGeo = new THREE.ExtrudeGeometry(s, {
    depth: shellW,
    bevelEnabled: true,
    bevelSize: 0.9,
    bevelThickness: 0.9,
    bevelSegments: 3,
    curveSegments: 16,
  });
  shellGeo.translate(0, 0, -shellW / 2);
  shellGeo.rotateY(Math.PI / 2);
  const shell = new THREE.Mesh(shellGeo, getMaterial(color, 'wood-horizontal', sp));
  shell.castShadow = true;
  shell.receiveShadow = true;
  g.add(shell);

  // すっきり4本テーパー脚＋サイド貫
  const ix = w * 0.38;
  const iz = d * 0.36;
  [
    [-1, 1],
    [1, 1],
    [-1, -1],
    [1, -1],
  ].forEach(([sx, sz]) => {
    addRodBetween(
      g,
      new THREE.Vector3(sx * (ix + 1.5), 0, sz * (iz + 1.5)),
      new THREE.Vector3(sx * ix * 0.92, seatY - thick, sz * iz * 0.9),
      1.85,
      1.45,
      color,
      'wood',
      sp,
      14
    );
  });
  [-ix, ix].forEach((lx) => {
    addRodBetween(
      g,
      new THREE.Vector3(lx, seatY * 0.35, iz),
      new THREE.Vector3(lx, seatY * 0.35, -iz),
      1.15,
      1.15,
      color,
      'wood',
      sp
    );
  });

  return g;
}

/**
 * 4) G.WORKS『シンプルアームチェア』
 * 実物仕様：手彫りの温かみある座面＋すっきりしたカーブの一体アーム＆笠木＋4本丸脚
 */
export function buildSimpleArmChair(item: PlacedItem): THREE.Group {
  const g = new THREE.Group();
  const { w, h: d, z: H, color, material: sp } = item;
  const seatY = Math.min(42, H * 0.58);
  const seatThick = 3.8;

  // ふっくら削り出し座面
  addSoftWoodSeat(g, w - 8, seatThick, d - 6, seatY - seatThick / 2, 1, color, sp);

  const ix = w * 0.42;
  const iz = d * 0.38;
  const legR = 1.9;
  const armY = H - 3;

  // 前脚〜前アーム支柱（床からアーム前端まで1本または滑らか接続）
  [-ix, ix].forEach((lx) => {
    addRodBetween(g, new THREE.Vector3(lx, 0, iz), new THREE.Vector3(lx * 0.96, seatY - seatThick, iz - 1), legR, legR * 0.8, color, 'wood', sp);
    addRodBetween(g, new THREE.Vector3(lx * 0.96, seatY - 1, iz - 4), new THREE.Vector3(lx * 0.98, armY - 1, iz - 5), legR * 0.82, legR * 0.78, color, 'wood', sp);
    // 後脚〜背もたれ支柱
    addTubeCurve(
      g,
      [
        new THREE.Vector3(lx, 0, -iz - 1),
        new THREE.Vector3(lx * 0.96, seatY, -iz + 1),
        new THREE.Vector3(lx * 0.94, armY, -iz - 2.5),
      ],
      legR * 0.9,
      color,
      'wood',
      sp,
      18,
      12
    );
    // サイド貫
    addRodBetween(g, new THREE.Vector3(lx, seatY * 0.34, iz - 0.5), new THREE.Vector3(lx, seatY * 0.34, -iz), 1.15, 1.15, color, 'wood', sp);
  });

  // 左右アームから背もたれ笠木へ滑らかに連続するU字カーブバー
  addCurvedKoshiBackrest(g, ix * 0.98, -iz - 3, iz - 5, armY - 6.5, 6.5, 3.0, color, sp);

  return g;
}

/**
 * 5) G.WORKS『ふんわりスツール』『いすスツール』
 * 実物仕様：紀州スギ厚板をふっくら丸く削り出した座面＋千切りアクセント＋少しハの字に開いた安定4本脚
 */
export function buildFunwariStool(item: PlacedItem): THREE.Group {
  const g = new THREE.Group();
  const { w, h: d, z: H, color, name, material: sp } = item;
  const seatThick = name.includes('ふんわり') ? 5.2 : 4.4;
  const legH = H - seatThick;

  // ふっくら丸みのある厚板座面
  addSoftWoodSeat(g, w, seatThick, d, H - seatThick / 2, 0, color, sp);
  // 座面端の千切り（ふんわりスツールらしいさりげない木工ディテール）
  if (name.includes('ふんわり')) {
    addChigiri(g, 0, H + 0.05, -d * 0.25, 4.8, 2.0, 0.2, Math.PI / 2);
  }

  // ハの字に開いた安定4本丸脚＋H型貫
  const ixBot = w * 0.42;
  const izBot = d * 0.4;
  const ixTop = w * 0.32;
  const izTop = d * 0.3;
  const legR = 1.85;

  [
    [-1, 1],
    [1, 1],
    [-1, -1],
    [1, -1],
  ].forEach(([sx, sz]) => {
    addRodBetween(
      g,
      new THREE.Vector3(sx * ixBot, 0, sz * izBot),
      new THREE.Vector3(sx * ixTop, legH + 0.5, sz * izTop),
      legR,
      legR * 0.78,
      color,
      'wood',
      sp,
      14
    );
  });

  const rungR = 0.36;
  const ry = legH * rungR;
  const rx = ixBot + (ixTop - ixBot) * rungR;
  const rz = izBot + (izTop - izBot) * rungR;
  addRodBetween(g, new THREE.Vector3(-rx, ry, rz), new THREE.Vector3(-rx, ry, -rz), 1.15, 1.15, color, 'wood', sp);
  addRodBetween(g, new THREE.Vector3(rx, ry, rz), new THREE.Vector3(rx, ry, -rz), 1.15, 1.15, color, 'wood', sp);
  addRodBetween(g, new THREE.Vector3(-rx, ry, 0), new THREE.Vector3(rx, ry, 0), 1.15, 1.15, color, 'wood', sp);

  return g;
}

/**
 * 6) G.WORKS『紀州ヒノキの玄関スツール』
 * 実物仕様：横長ヒノキ座面＋両端に立ち上がる握りやすいアーチ手すり＋下部靴置き棚
 */
export function buildGenkanStool(item: PlacedItem): THREE.Group {
  const g = new THREE.Group();
  const { w, h: d, z: H, color, material: sp } = item;
  const seatY = Math.min(41, H * 0.73);
  const seatThick = 3.6;
  const railR = 2.0;
  const sideX = w / 2 - railR - 1;
  const legZ = d / 2 - railR - 1.5;

  // 両端の立ち上がり用アーチ手すり兼脚フレーム（床 y=0 → 座面高さ → 手すり頂点 H → 床 y=0）
  [-sideX, sideX].forEach((sx) => {
    addTubeCurve(
      g,
      [
        new THREE.Vector3(sx, 0, legZ),
        new THREE.Vector3(sx, seatY, legZ),
        new THREE.Vector3(sx, H - 3.5, legZ * 0.75),
        new THREE.Vector3(sx, H - 1.5, 0),
        new THREE.Vector3(sx, H - 3.5, -legZ * 0.75),
        new THREE.Vector3(sx, seatY, -legZ),
        new THREE.Vector3(sx, 0, -legZ),
      ],
      railR,
      color,
      'wood',
      sp,
      28,
      12
    );
    // 座面受け横桟
    addRodBetween(g, new THREE.Vector3(sx, seatY - seatThick, legZ), new THREE.Vector3(sx, seatY - seatThick, -legZ), 1.4, 1.4, color, 'wood', sp);
  });

  // 横長紀州ヒノキ座面
  addSoftWoodSeat(g, w - railR * 4 - 1, seatThick, d - 3, seatY - seatThick / 2, 0, color, sp);

  // 下部の靴置きすのこ棚板（3本スラット）
  const shelfY = 12;
  const innerW = w - railR * 4 - 2;
  [-d * 0.25, 0, d * 0.25].forEach((sz) => {
    addRoundedBox(g, innerW, 1.8, 5.5, 0, shelfY, sz, color, 'wood-horizontal', sp, 0.4);
  });

  return g;
}

/**
 * 7) G.WORKS『こども椅子やっほーくん』『こども椅子やっひーくん』
 * 実物仕様：コンパクトな紀州ヒノキ子ども椅子、角のない丸みフォルム＋背もたれのくり抜き持ち手
 */
export function buildKidsChairYahho(item: PlacedItem): THREE.Group {
  const g = new THREE.Group();
  const { w, h: d, z: H, color, name, material: sp } = item;
  const seatY = H * 0.5; // 約22cm
  const thick = 2.4;
  const isYahhi = name.includes('やっひー');

  // 左右の丸みのある一体型側板脚（床 y=0 から背もたれ頂点 H まで）
  const hd = d / 2;
  const r = 2.6;
  const sideShape = new THREE.Shape();
  // rotateY(PI/2): +x = -Z（背面）, -x = +Z（前面）
  sideShape.moveTo(-hd + r, 0);
  sideShape.lineTo(-hd + 6, 0);
  sideShape.quadraticCurveTo(0, 6, hd - 6, 0);
  sideShape.lineTo(hd - r, 0);
  sideShape.quadraticCurveTo(hd, 0, hd, r);
  sideShape.lineTo(hd, H - r);
  sideShape.quadraticCurveTo(hd, H, hd - r, H);
  sideShape.lineTo(hd - 6.5, H);
  sideShape.quadraticCurveTo(hd - 9, H - 1, hd - 9, seatY + 2);
  sideShape.lineTo(-hd + r, seatY + 2);
  sideShape.quadraticCurveTo(-hd, seatY + 2, -hd, seatY - r);
  sideShape.lineTo(-hd, r);
  sideShape.quadraticCurveTo(-hd, 0, -hd + r, 0);

  const sideGeo = new THREE.ExtrudeGeometry(sideShape, {
    depth: thick,
    bevelEnabled: true,
    bevelSize: 0.45,
    bevelThickness: 0.45,
    bevelSegments: 3,
    curveSegments: 12,
  });
  sideGeo.rotateY(Math.PI / 2);
  const woodMat = getMaterial(color, 'wood', sp);
  [-w / 2, w / 2 - thick].forEach((sx) => {
    const m = new THREE.Mesh(sideGeo, woodMat);
    m.position.x = sx;
    m.castShadow = true;
    m.receiveShadow = true;
    g.add(m);
  });

  // 丸み座面
  addRoundedBox(g, w - thick * 2 + 0.6, thick, d - 2, 0, seatY, 0.5, color, 'wood-horizontal', sp, 0.8);

  // 背もたれ板（くり抜き持ち手穴付き！）
  const backW = w - thick * 2 + 0.6;
  const backH = H - seatY - 3;
  const backShape = new THREE.Shape();
  const bw = backW / 2;
  const bh = backH / 2;
  const br = 2.0;
  backShape.moveTo(-bw + br, -bh);
  backShape.lineTo(bw - br, -bh);
  backShape.quadraticCurveTo(bw, -bh, bw, -bh + br);
  backShape.lineTo(bw, bh - br);
  backShape.quadraticCurveTo(bw, bh, bw - br, bh);
  backShape.lineTo(-bw + br, bh);
  backShape.quadraticCurveTo(-bw, bh, -bw, bh - br);
  backShape.lineTo(-bw, -bh + br);
  backShape.quadraticCurveTo(-bw, -bh, -bw + br, -bh);

  // かわいい持ち手くり抜き穴（やっほーくん＝丸窓、やっひーくん＝横長オーバル）
  const hole = new THREE.Path();
  if (isYahhi) {
    hole.absellipse(0, 1.5, 4.4, 2.0, 0, Math.PI * 2, true, 0);
  } else {
    hole.absarc(0, 1.5, 2.7, 0, Math.PI * 2, true);
  }
  backShape.holes.push(hole);

  const backGeo = new THREE.ExtrudeGeometry(backShape, {
    depth: thick,
    bevelEnabled: true,
    bevelSize: 0.35,
    bevelThickness: 0.35,
    bevelSegments: 2,
    curveSegments: 16,
  });
  backGeo.translate(0, 0, -thick / 2);
  const backMesh = new THREE.Mesh(backGeo, getMaterial(color, 'wood-horizontal', sp));
  backMesh.position.set(0, seatY + 2 + bh, -hd + thick * 1.1);
  backMesh.castShadow = true;
  backMesh.receiveShadow = true;
  g.add(backMesh);

  return g;
}

/**
 * 8) G.WORKS『ふんわりベンチ』『ISUベンチ』『ラウンジベンチ』『紀州スギのベンチ』
 * 実物仕様：紀州スギの分厚く柔らかな無垢削り出し座面＋千切りアクセント＋安定木脚
 *   - 背もたれなし（ふんわりベンチ・ISUベンチ）：ふっくら一枚厚板座面
 *   - 背もたれ付き（ラウンジベンチ・紀州スギのベンチ）：ゆったり傾斜のある厚板背もたれ＆丸みアーム/フレーム
 */
export function buildGworksBench(item: PlacedItem): THREE.Group {
  const g = new THREE.Group();
  const { w, h: d, z: H, color, name, material: sp } = item;
  const hasBack = H >= 60 || name.includes('ラウンジ') || name.includes('紀州スギのベンチ');
  const isLounge = name.includes('ラウンジ');

  const seatY = hasBack ? (isLounge ? H * 0.52 : H * 0.56) : H;
  const seatThick = 5.2;
  const legH = seatY - seatThick;

  // ふっくら分厚い紀州スギ一枚板座面
  const seatD = hasBack ? d * 0.78 : d;
  const seatZ = hasBack ? d * 0.08 : 0;
  addSoftWoodSeat(g, w, seatThick, seatD, seatY - seatThick / 2, seatZ, color, sp);

  // 千切りインレイ（左右2箇所）
  addChigiri(g, -w * 0.34, seatY + 0.06, seatZ, 5.2, 2.2, 0.2, Math.PI / 2);
  addChigiri(g, w * 0.34, seatY + 0.06, seatZ, 5.2, 2.2, 0.2, Math.PI / 2);

  // 安定感のある木脚（ハの字4本丸テーパー脚＋貫）
  const legR = 2.6;
  const ixBot = w / 2 - 12;
  const ixTop = ixBot - 3;
  const izFrontBot = seatZ + seatD / 2 - 4;
  const izBackBot = hasBack ? -d / 2 + 5 : -(seatD / 2 - 4);

  [-1, 1].forEach((sx) => {
    // 前脚
    addRodBetween(
      g,
      new THREE.Vector3(sx * ixBot, 0, izFrontBot),
      new THREE.Vector3(sx * ixTop, legH + 0.5, izFrontBot - 2.5),
      legR,
      legR * 0.82,
      color,
      'wood',
      sp,
      16
    );
    // 後脚
    addRodBetween(
      g,
      new THREE.Vector3(sx * ixBot, 0, izBackBot),
      new THREE.Vector3(sx * ixTop, legH + 0.5, izBackBot + 2),
      legR,
      legR * 0.82,
      color,
      'wood',
      sp,
      16
    );
    // サイド貫
    addRodBetween(
      g,
      new THREE.Vector3(sx * (ixBot - 1), legH * 0.36, izFrontBot - 1),
      new THREE.Vector3(sx * (ixBot - 1), legH * 0.36, izBackBot + 1),
      1.6,
      1.6,
      color,
      'wood',
      sp
    );
  });
  // 横方向ロング貫
  addRodBetween(
    g,
    new THREE.Vector3(-(ixBot - 1), legH * 0.36, seatZ * 0.4),
    new THREE.Vector3(ixBot - 1, legH * 0.36, seatZ * 0.4),
    1.7,
    1.7,
    color,
    'wood-horizontal',
    sp
  );

  // 背もたれ付き（ラウンジベンチ・紀州スギのベンチ）
  if (hasBack) {
    const backH = isLounge ? 20 : 18;
    const backTilt = isLounge ? -0.22 : -0.16;
    const backCenterY = H - backH / 2 - 1.5;
    const backCenterZ = -d / 2 + 7;

    // 3〜4本の丸背もたれ支柱
    const postXs = [-ixTop, -ixTop * 0.34, ixTop * 0.34, ixTop];
    postXs.forEach((px) => {
      addRodBetween(
        g,
        new THREE.Vector3(px, seatY - 1, izBackBot + 4),
        new THREE.Vector3(px, H - 4, backCenterZ - 2),
        2.0,
        1.7,
        color,
        'wood',
        sp,
        14
      );
    });

    // ふっくら丸みのある幅広無垢背板
    const backBoard = addRoundedBox(
      g,
      w - 4,
      backH,
      4.4,
      0,
      backCenterY,
      backCenterZ,
      color,
      'wood-horizontal',
      sp,
      1.8
    );
    backBoard.rotation.x = backTilt;
  }

  return g;
}

/**
 * 9) G.WORKS『紀州スギのソファ』
 * 実物仕様：丸みを帯びた分厚い紀州スギ無垢フレーム（幅広丸肘掛け＋削り出し厚板構造）＋ナチュラルクッション
 */
export function buildGworksSofa(item: PlacedItem): THREE.Group {
  const g = new THREE.Group();
  const { w, h: d, z: H, color, material: sp } = item;
  const armW = 11;
  const armH = H * 0.78;
  const seatBaseY = 24;
  const seatThick = 5.0;
  const innerW = w - armW * 2;

  // 左右の分厚く丸みのある紀州スギ肘掛けサイドフレーム
  [-w / 2 + armW / 2, w / 2 - armW / 2].forEach((ax) => {
    // 前後太脚
    addRoundedBox(g, armW * 0.72, armH - 4, 9, ax, (armH - 4) / 2, d / 2 - 7, color, 'wood', sp, 1.8);
    addRoundedBox(g, armW * 0.72, armH - 4, 9, ax, (armH - 4) / 2, -d / 2 + 7, color, 'wood', sp, 1.8);
    // サイド下部桟
    addRoundedBox(g, armW * 0.55, 7, d - 16, ax, seatBaseY - 3, 0, color, 'wood-horizontal', sp, 1.2);
    // 幅広ふっくら丸肘掛け天板
    addRoundedBox(g, armW, 5.5, d - 3, ax, armH - 2.75, 0, color, 'wood-horizontal', sp, 2.2);
  });

  // 紀州スギ座面ベース厚板
  addSoftWoodSeat(g, innerW + 2, seatThick, d - 8, seatBaseY, 1, color, sp);

  // 背面フレーム（太めの丸桟＋笠木）
  addRoundedBox(g, innerW + 4, 8, 5, 0, H - 5, -d / 2 + 5, color, 'wood-horizontal', sp, 2.0);
  const backSpokes = 5;
  for (let i = 0; i < backSpokes; i++) {
    const sx = -innerW * 0.4 + (i / (backSpokes - 1)) * innerW * 0.8;
    addRodBetween(
      g,
      new THREE.Vector3(sx, seatBaseY, -d / 2 + 6),
      new THREE.Vector3(sx, H - 5, -d / 2 + 5),
      2.0,
      2.0,
      color,
      'wood',
      sp,
      12
    );
  }

  // やさしい生成り・アースカラークッション（2分割）
  const cushCount = 2;
  const cushW = (innerW - 4) / cushCount;
  for (let i = 0; i < cushCount; i++) {
    const cx = -innerW / 2 + (i + 0.5) * (innerW / cushCount);
    // 座面クッション
    addRoundedBox(g, cushW, 11, d - 14, cx, seatBaseY + seatThick / 2 + 5.5, 3, '#efe8da', 'fabric', '', 3.5);
    // 背もたれクッション
    const bc = addRoundedBox(g, cushW, H - seatBaseY - 10, 12, cx, seatBaseY + 21, -d / 2 + 13, '#e5dccb', 'fabric', '', 3.8);
    bc.rotation.x = -0.18;
  }

  return g;
}

/**
 * 10) G.WORKS『ケヤキのダイニングテーブル』
 * 実物仕様：自然な曲線の「耳付き（ライブエッジ）」ケヤキ一枚板天板＋千切りインレイ＋重厚な2本板脚＆貫
 */
export function buildKeyakiDiningTable(item: PlacedItem): THREE.Group {
  const g = new THREE.Group();
  const { w, h: d, z: H, color, material: sp } = item;
  const topThick = 5.0;
  const legH = H - topThick;

  // 自然な「耳付き（ライブエッジ）」うねり曲線を持つケヤキ一枚板天板
  const shape = new THREE.Shape();
  const hw = w / 2;
  const hd = d / 2;
  const steps = 20;

  // 手前縁（+Z → shape y は -Z になるため rotateX(-PI/2) 基準）
  shape.moveTo(-hw, -hd + 1.2);
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const x = -hw + w * t;
    const wave = Math.sin(t * Math.PI * 2.3) * 1.9 + Math.cos(t * Math.PI * 4.1) * 0.9;
    shape.lineTo(x, -hd + wave);
  }
  // 奥縁
  for (let i = steps; i >= 0; i--) {
    const t = i / steps;
    const x = -hw + w * t;
    const wave = Math.sin(t * Math.PI * 1.9 + 0.9) * 2.1 + Math.cos(t * Math.PI * 3.5) * 0.8;
    shape.lineTo(x, hd + wave);
  }
  shape.closePath();

  const topGeo = new THREE.ExtrudeGeometry(shape, {
    depth: topThick,
    bevelEnabled: true,
    bevelSize: 0.7,
    bevelThickness: 0.7,
    bevelSegments: 3,
    curveSegments: 12,
  });
  topGeo.rotateX(-Math.PI / 2);
  const topMesh = new THREE.Mesh(topGeo, getMaterial(color, 'wood-horizontal', sp || 'ケヤキ'));
  topMesh.position.y = H - topThick;
  topMesh.castShadow = true;
  topMesh.receiveShadow = true;
  g.add(topMesh);

  // ケヤキ天板の割れ止め千切りアクセント（2箇所）
  addChigiri(g, -w * 0.28, H + 0.08, -d * 0.12, 6.2, 2.8, 0.2, Math.PI / 2, '#5a3822');
  addChigiri(g, w * 0.31, H + 0.08, d * 0.14, 5.8, 2.6, 0.2, Math.PI / 2, '#5a3822');

  // 重厚な2本T字無垢板脚＋貫（ケヤキ一枚板の定番構造）
  const legX = w * 0.34;
  const footD = d * 0.74;
  [-legX, legX].forEach((lx) => {
    // 接地する幅広ベース材（床 y=0 にピタリ接地）
    addRoundedBox(g, 9, 5.5, footD, lx, 2.75, 0, color, 'wood', sp || 'ケヤキ', 0.8);
    // 立ち上がる2本角柱または幅広板脚
    addRoundedBox(g, 7.5, legH - 9, d * 0.42, lx, 5.5 + (legH - 9) / 2, 0, color, 'wood', sp || 'ケヤキ', 1.0);
    // 天板受けの上部横梁
    addRoundedBox(g, 9, 5.0, footD * 0.88, lx, legH - 2.5, 0, color, 'wood', sp || 'ケヤキ', 0.6);
  });

  // 左右の脚を強固に結ぶ中央貫
  addRoundedBox(g, legX * 2, 6.5, 4.2, 0, legH * 0.36, 0, color, 'wood-horizontal', sp || 'ケヤキ', 0.6);
  // 木くさび（込み栓）アクセント
  [-legX - 4.2, legX + 4.2].forEach((kx) => {
    addBox(g, 2.5, 4.2, 2.2, kx, legH * 0.36, 0, '#5a3822', 'wood', 'ケヤキ');
  });

  return g;
}
