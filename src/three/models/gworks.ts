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
 * G.WORKSの「腰を包み込むU字カーブ厚板背もたれ（杉のベルト）」を生成
 * 7本スポーク接続用にカーブ点列も返す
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
): THREE.CatmullRomCurve3 {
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

  const outer: THREE.Vector2[] = [];
  const inner: THREE.Vector2[] = [];
  for (let i = 0; i < pts.length; i++) {
    const prev = pts[Math.max(0, i - 1)];
    const next = pts[Math.min(pts.length - 1, i + 1)];
    const tx = next.x - prev.x;
    const tz = next.z - prev.z;
    const len = Math.hypot(tx, tz) || 1;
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
  return curve;
}

/**
 * 共通：座面と背もたれが一体のL字曲面紀州スギ厚板シェル（コティチェア／フィットチェア／ラウンジベンチ／ソファ用）
 * ※ hasHandleHole=true のとき背もたれ上部中央に横長角丸長方形のくり抜き持ち手穴を開ける
 */
function addMonocoqueWoodShell(
  parent: THREE.Object3D,
  shellW: number,
  d: number,
  seatY: number,
  topY: number,
  thick: number,
  color: string,
  sp: string,
  hasHandleHole = false
): void {
  const frontX = -(d * 0.44);
  const backX = d * 0.36;

  // 側面プロファイル（rotateY(PI/2) で +x = 背面 -Z, -x = 前面 +Z）
  const s = new THREE.Shape();
  s.moveTo(frontX, seatY - thick);
  s.lineTo(backX - 5, seatY - thick);
  s.quadraticCurveTo(backX + 1.2, seatY - thick, backX + 2.8, seatY + 4.5);
  s.quadraticCurveTo(backX + 5.2, (seatY + topY) * 0.52, backX + 7.0, topY - 1.5);
  s.quadraticCurveTo(backX + 7.2, topY + 0.6, backX + 4.4, topY + 0.6);
  s.lineTo(backX + 3.2, topY);
  s.quadraticCurveTo(backX + 1.5, (seatY + topY) * 0.52, backX - 1.2, seatY + 3.5);
  s.quadraticCurveTo(backX - 2.4, seatY, backX - 6, seatY);
  s.lineTo(frontX, seatY);
  s.quadraticCurveTo(frontX - 1.8, seatY - thick / 2, frontX, seatY - thick);
  s.closePath();

  const shellGeo = new THREE.ExtrudeGeometry(s, {
    depth: shellW,
    bevelEnabled: true,
    bevelSize: 0.95,
    bevelThickness: 0.95,
    bevelSegments: 3,
    curveSegments: 16,
  });
  shellGeo.translate(0, 0, -shellW / 2);
  shellGeo.rotateY(Math.PI / 2);
  const shell = new THREE.Mesh(shellGeo, getMaterial(color, 'wood-horizontal', sp));
  shell.castShadow = true;
  shell.receiveShadow = true;
  parent.add(shell);

  // 上部中央の横長角丸くり抜き持ち手（実物コティ・フィットチェアの特徴）
  if (hasHandleHole) {
    const holeW = Math.min(14, shellW * 0.3);
    const holeH = 3.4;
    const holeY = topY - 6.8;
    const holeZ = -(backX + 4.6);
    addRoundedBox(parent, holeW, holeH, thick + 2.4, 0, holeY, holeZ, '#4a3525', 'matte', '', 1.2);
  }
}

/**
 * 1) G.WORKS『コシイス』『回転コシハイチェア』『回転コシローチェア』
 * 公式HP実物忠実仕様：
 * - 紀州スギ厚板の座ぐり丸み座面＋U字カーブ「杉のベルト」笠木＋【7本の丸棒縦棒（スポーク）】
 * - コシイス(SH42)：ケヤキ/サクラ系4本丸脚＋H型貫
 * - 回転コシハイチェア(SH62)：回転台座＋高い4本角丸ハの字脚＋下方の前後左右4方向足掛け貫
 * - 回転コシローチェア(SH36)：中央1本の太い木支柱から床へ4方向に弧を描いて広がる【十字（X字/4本爪）木製ベース脚・貫なし】
 */
export function buildKoshiChair(item: PlacedItem): THREE.Group {
  const g = new THREE.Group();
  const { w, h: d, z: H, color, name, material: sp } = item;
  const isHigh = name.includes('ハイ');
  const isLow = name.includes('ロー');
  const isSwivel = name.includes('回転');

  const seatY = isHigh ? Math.min(62, H * 0.7) : isLow ? Math.min(36, H * 0.59) : Math.min(42, H * 0.62);
  const seatThick = 4.6;
  const hardWood = '#c48f60'; // ケヤキ・サクラ系の硬質木脚

  // ふっくら丸み座面（紀州スギ）
  addSoftWoodSeat(g, w - 4, seatThick, d - 6, seatY - seatThick / 2, 1.5, color, sp);

  const bandH = Math.max(9.5, Math.min(12.5, (H - seatY) * 0.45));
  const bandY = H - bandH - 0.8;
  const halfSpan = w * 0.44;
  const backZ = -d * 0.42;
  const armTipZ = isLow ? d * 0.14 : isHigh ? -d * 0.02 : d * 0.08;

  // U字カーブ「杉のベルト」笠木
  const beltCurve = addCurvedKoshiBackrest(g, halfSpan, backZ, armTipZ, bandY, bandH, 3.8, color, sp);

  // 実物仕様：7本の丸棒縦棒（スポーク）が座面とU字ベルトを均等に結ぶ
  const spokeCount = 7;
  for (let i = 0; i < spokeCount; i++) {
    const t = 0.08 + (i / (spokeCount - 1)) * 0.84;
    const pTop = beltCurve.getPoint(t);
    const pBot = new THREE.Vector3(pTop.x * 0.88, seatY - 0.8, pTop.z * 0.86 + 1.5);
    addRodBetween(
      g,
      pBot,
      new THREE.Vector3(pTop.x, bandY + 1.5, pTop.z),
      1.05,
      1.15,
      hardWood,
      'wood',
      'ケヤキ',
      10
    );
  }

  // 脚部構造（3モデルで実物どおり完全差別化！）
  if (isLow) {
    // 回転コシローチェア：中央1本の太い木製支柱から4方向へ弧を描いて広がる十字（X字/4本爪）木製ベース脚（貫なし）
    const swivelTopY = seatY - seatThick;
    addCylinder(g, 8.5, 9.0, 2.8, 0, swivelTopY - 1.4, 1, hardWood, 'wood', 'ケヤキ', 22);
    const hubY = 12;
    addCylinder(g, 3.8, 4.4, Math.max(6, swivelTopY - hubY - 2), 0, hubY + (swivelTopY - hubY - 2) / 2, 1, hardWood, 'wood', 'ケヤキ', 20);

    const spanR = Math.min(w, d) * 0.47;
    [Math.PI * 0.25, Math.PI * 0.75, Math.PI * 1.25, Math.PI * 1.75].forEach((ang) => {
      const dx = Math.cos(ang);
      const dz = Math.sin(ang);
      addTubeCurve(
        g,
        [
          new THREE.Vector3(0, hubY + 3, 1),
          new THREE.Vector3(dx * spanR * 0.52, hubY * 0.72, 1 + dz * spanR * 0.52),
          new THREE.Vector3(dx * spanR, 1.8, 1 + dz * spanR),
        ],
        2.1,
        hardWood,
        'wood',
        'ケヤキ',
        16,
        12
      );
    });
  } else {
    // コシイス（4本丸脚＋H型貫）＆ 回転コシハイチェア（回転台座枠＋高い4本脚＋4方向足掛け貫）
    let legTopY = seatY - seatThick;
    if (isSwivel) {
      addRoundedBox(g, w * 0.54, 3.2, d * 0.54, 0, legTopY - 1.6, 1, hardWood, 'wood', 'ケヤキ', 0.6);
      legTopY -= 3.2;
    }

    const legR = isHigh ? 2.1 : 1.95;
    const ixBot = w * 0.44;
    const izBot = d * 0.42;
    const ixTop = isSwivel ? w * 0.24 : w * 0.36;
    const izTop = isSwivel ? d * 0.24 : d * 0.35;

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
        legR * 0.8,
        hardWood,
        'wood',
        'ケヤキ',
        14
      );
    });

    const rungRatio = isHigh ? 0.34 : 0.33;
    const rungY = legTopY * rungRatio;
    const rx = ixBot + (ixTop - ixBot) * rungRatio;
    const rz = izBot + (izTop - izBot) * rungRatio;
    // 左右サイド貫
    addRodBetween(g, new THREE.Vector3(-rx, rungY, rz), new THREE.Vector3(-rx, rungY, -rz), 1.25, 1.25, hardWood, 'wood', 'ケヤキ');
    addRodBetween(g, new THREE.Vector3(rx, rungY, rz), new THREE.Vector3(rx, rungY, -rz), 1.25, 1.25, hardWood, 'wood', 'ケヤキ');
    if (isHigh) {
      // ハイチェアは前後左右4方向の足掛け兼用貫
      addRodBetween(g, new THREE.Vector3(-rx, rungY, -rz), new THREE.Vector3(rx, rungY, -rz), 1.35, 1.35, hardWood, 'wood', 'ケヤキ');
      addRodBetween(g, new THREE.Vector3(-rx, rungY + 2.2, rz), new THREE.Vector3(rx, rungY + 2.2, rz), 1.55, 1.55, hardWood, 'wood', 'ケヤキ');
    } else {
      // コシイスは中央を繋ぐH型貫
      addRodBetween(g, new THREE.Vector3(-rx, rungY, 0), new THREE.Vector3(rx, rungY, 0), 1.25, 1.25, hardWood, 'wood', 'ケヤキ');
    }
  }

  return g;
}

/**
 * 2) G.WORKS『コティチェア』
 * 公式HP実物忠実仕様（W550×D530×H775, SH420）：
 * - 座面と背もたれが滑らかに連続するぽってりL字一体紀州スギ厚板＋上部中央の横長角丸くり抜き持ち手
 * - 【片側アーム】（右アーム・1本の木製支柱で支える細い片肘）
 * - 回転台座枠からハの字に広がる4本テーパー木脚（貫なし）
 */
export function buildKotiChair(item: PlacedItem): THREE.Group {
  const g = new THREE.Group();
  const { w, h: d, z: H, color, material: sp } = item;
  const seatY = Math.min(42, H * 0.54);
  const thick = 4.4;
  const hardWood = '#c48f60';

  // 一体型L字紀州スギ厚板シェル＋上部横長持ち手くり抜き
  addMonocoqueWoodShell(g, w - 6, d, seatY, H - 0.8, thick, color, sp, true);

  // 実物仕様：片側アーム（右側 +X に細い木製片肘＋1本支柱）
  const armX = (w - 6) / 2 - 1.2;
  const armY = seatY + 18;
  addRodBetween(
    g,
    new THREE.Vector3(armX, seatY - 0.5, d * 0.16),
    new THREE.Vector3(armX, armY - 0.5, d * 0.16),
    1.5,
    1.4,
    hardWood,
    'wood',
    'ケヤキ',
    12
  );
  addTubeCurve(
    g,
    [
      new THREE.Vector3(armX, armY, d * 0.22),
      new THREE.Vector3(armX, armY + 0.4, -d * 0.08),
      new THREE.Vector3(armX - 0.8, armY + 1.0, -d * 0.39),
    ],
    1.65,
    hardWood,
    'wood',
    'ケヤキ',
    16,
    12
  );

  // 回転台座枠＋ハの字4本テーパー脚（貫なし）
  const swivelY = seatY - thick - 1.8;
  addRoundedBox(g, w * 0.48, 3.2, d * 0.48, 0, swivelY, 0, hardWood, 'wood', 'ケヤキ', 0.6);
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
      new THREE.Vector3(sx * w * 0.2, swivelY - 1, sz * d * 0.2),
      1.85,
      1.4,
      hardWood,
      'wood',
      'ケヤキ',
      14
    );
  });

  return g;
}

/**
 * 3) G.WORKS『フィットチェア』
 * 公式HP実物忠実仕様（W510×D445×H820, SH420）：
 * - 座面と背もたれが一体のハイバック気味L字曲面紀州スギ一枚板＋上部中央の横長くり抜き持ち手
 * - ハの字4本テーパー角丸木脚＋座面裏木枠（貫なし・肘なし）
 */
export function buildFitChair(item: PlacedItem): THREE.Group {
  const g = new THREE.Group();
  const { w, h: d, z: H, color, material: sp } = item;
  const seatY = Math.min(42, H * 0.51);
  const thick = 3.8;
  const hardWood = '#c48f60';

  addMonocoqueWoodShell(g, w - 3, d, seatY, H - 0.8, thick, color, sp, true);

  // 座面裏木枠＋ハの字4本テーパー脚（貫なし）
  addRoundedBox(g, w * 0.68, 3.2, d * 0.64, 0, seatY - thick - 1.5, 0, hardWood, 'wood', 'ケヤキ', 0.4);
  const ix = w * 0.39;
  const iz = d * 0.37;
  [
    [-1, 1],
    [1, 1],
    [-1, -1],
    [1, -1],
  ].forEach(([sx, sz]) => {
    addRodBetween(
      g,
      new THREE.Vector3(sx * (ix + 1.5), 0, sz * (iz + 1.5)),
      new THREE.Vector3(sx * ix * 0.85, seatY - thick - 1, sz * iz * 0.82),
      2.0,
      1.5,
      hardWood,
      'wood',
      'ケヤキ',
      14
    );
  });

  return g;
}

/**
 * 4) G.WORKS『シンプルアームチェア』
 * 公式HP実物忠実仕様（W580×D480×H730, SH420）：
 * - 淡色紀州ヒノキの座ぐり座面＋U字カーブ幅広笠木（アームへ連続）
 * - 4本細身角丸脚＋座枠＋左右の横貫（赤茶色のヤマザクラアクセント）
 */
export function buildSimpleArmChair(item: PlacedItem): THREE.Group {
  const g = new THREE.Group();
  const { w, h: d, z: H, color, material: sp } = item;
  const seatY = Math.min(42, H * 0.58);
  const seatThick = 3.6;
  const hinokiCol = color && color.toLowerCase() !== '#e8c396' ? color : '#efd6aa';
  const sakuraCol = '#a66d46'; // 写真どおり横貫に赤茶色のヤマザクラ

  addSoftWoodSeat(g, w - 8, seatThick, d - 6, seatY - seatThick / 2, 1, hinokiCol, sp || 'ヒノキ');

  const ix = w * 0.42;
  const iz = d * 0.38;
  const legR = 1.75;
  const armY = H - 2.5;

  [-ix, ix].forEach((lx) => {
    // 前脚〜アーム前支柱
    addRodBetween(g, new THREE.Vector3(lx, 0, iz), new THREE.Vector3(lx * 0.96, seatY - seatThick, iz - 1), legR, legR * 0.8, hinokiCol, 'wood', 'ヒノキ');
    addRodBetween(g, new THREE.Vector3(lx * 0.96, seatY - 1, iz - 3.5), new THREE.Vector3(lx * 0.98, armY - 1, iz - 4.5), legR * 0.82, legR * 0.78, hinokiCol, 'wood', 'ヒノキ');
    // 後脚〜背もたれ支柱
    addTubeCurve(
      g,
      [
        new THREE.Vector3(lx, 0, -iz - 1),
        new THREE.Vector3(lx * 0.96, seatY, -iz + 1),
        new THREE.Vector3(lx * 0.95, armY, -iz - 2.5),
      ],
      legR * 0.88,
      hinokiCol,
      'wood',
      'ヒノキ',
      18,
      12
    );
    // 左右のヤマザクラ横貫各1本
    addRodBetween(g, new THREE.Vector3(lx, seatY * 0.34, iz - 0.5), new THREE.Vector3(lx, seatY * 0.34, -iz), 1.15, 1.15, sakuraCol, 'wood', 'ケヤキ');
  });

  // 左右アームへ滑らかに連続する幅広U字カーブ笠木
  addCurvedKoshiBackrest(g, ix * 0.98, -iz - 3, iz - 4.5, armY - 7.5, 7.5, 2.8, hinokiCol, 'ヒノキ');

  return g;
}

/**
 * 5) G.WORKS『ふんわりスツール』『いすスツール』
 * 公式HP実物忠実仕様：
 * - ふんわりスツール：中央が緩やかにくぼみ左右がわずかに上がった鞍型（サドル）厚板紀州スギ座面＋淡白ヒノキ4本細丸テーパー脚（貫なし・幕板なし）
 * - いすスツール：座面後側がキュッとせり上がる曲面紀州スギ厚板＋ケヤキ/サクラ4本脚＋H型木製貫あり
 */
export function buildFunwariStool(item: PlacedItem): THREE.Group {
  const g = new THREE.Group();
  const { w, h: d, z: H, color, name, material: sp } = item;
  const isFunwari = name.includes('ふんわり');
  const seatThick = isFunwari ? 5.0 : 4.2;

  if (isFunwari) {
    // 鞍型（中央が緩やかにくぼみ左右がわずかに上がった曲線座面）を正面断面Extrudeで造形
    const hw = w / 2;
    const baseY = H - seatThick;
    const dip = 1.6;
    const s = new THREE.Shape();
    s.moveTo(-hw + 1.5, baseY);
    s.lineTo(hw - 1.5, baseY);
    s.quadraticCurveTo(hw, baseY, hw, baseY + seatThick * 0.5);
    s.quadraticCurveTo(hw, H + 0.8, hw - 2.2, H + 0.6);
    s.quadraticCurveTo(0, H - dip, -hw + 2.2, H + 0.6);
    s.quadraticCurveTo(-hw, H + 0.8, -hw, baseY + seatThick * 0.5);
    s.quadraticCurveTo(-hw, baseY, -hw + 1.5, baseY);
    s.closePath();

    const geo = new THREE.ExtrudeGeometry(s, {
      depth: d - 2,
      bevelEnabled: true,
      bevelSize: 1.0,
      bevelThickness: 1.0,
      bevelSegments: 3,
      curveSegments: 16,
    });
    geo.translate(0, 0, -(d - 2) / 2);
    const seat = new THREE.Mesh(geo, getMaterial(color, 'wood-horizontal', sp));
    seat.castShadow = true;
    seat.receiveShadow = true;
    g.add(seat);

    // 淡白なヒノキ4本細丸テーパー脚（ハの字外開き・貫なし・幕板なし）
    const legCol = '#f1dbb2';
    const ixBot = w * 0.42;
    const izBot = d * 0.4;
    const ixTop = w * 0.3;
    const izTop = d * 0.28;
    [
      [-1, 1],
      [1, 1],
      [-1, -1],
      [1, -1],
    ].forEach(([sx, sz]) => {
      addRodBetween(
        g,
        new THREE.Vector3(sx * ixBot, 0, sz * izBot),
        new THREE.Vector3(sx * ixTop, baseY + 0.8, sz * izTop),
        1.7,
        1.25,
        legCol,
        'wood',
        'ヒノキ',
        14
      );
    });
  } else {
    // いすスツール：後側がせり上がる曲面座面（側面Extrude）＋ケヤキ/サクラ4本脚＋H型貫
    const seatY = H - 4.0;
    const hd = d / 2;
    const s = new THREE.Shape();
    // rotateY(PI/2): +x = 背面 -Z（せり上がる側）, -x = 前面 +Z
    s.moveTo(-hd + 1.5, seatY - seatThick);
    s.lineTo(hd - 4, seatY - seatThick);
    s.quadraticCurveTo(hd + 0.5, seatY - seatThick + 1.2, hd + 1.2, H - 0.5);
    s.quadraticCurveTo(hd + 0.6, H + 0.6, hd - 1.5, H + 0.2);
    s.quadraticCurveTo(hd - 4, seatY + 0.6, -hd + 1.5, seatY);
    s.quadraticCurveTo(-hd, seatY - seatThick / 2, -hd + 1.5, seatY - seatThick);
    s.closePath();

    const geo = new THREE.ExtrudeGeometry(s, {
      depth: w - 2,
      bevelEnabled: true,
      bevelSize: 0.9,
      bevelThickness: 0.9,
      bevelSegments: 3,
      curveSegments: 14,
    });
    geo.translate(0, 0, -(w - 2) / 2);
    geo.rotateY(Math.PI / 2);
    const seat = new THREE.Mesh(geo, getMaterial(color, 'wood-horizontal', sp));
    seat.castShadow = true;
    seat.receiveShadow = true;
    g.add(seat);

    const hardWood = '#c48f60';
    const legTopY = seatY - seatThick + 0.5;
    const ixBot = w * 0.42;
    const izBot = d * 0.4;
    const ixTop = w * 0.34;
    const izTop = d * 0.32;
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
        1.85,
        1.45,
        hardWood,
        'wood',
        'ケヤキ',
        14
      );
    });
    const r = 0.36;
    const ry = legTopY * r;
    const rx = ixBot + (ixTop - ixBot) * r;
    const rz = izBot + (izTop - izBot) * r;
    addRodBetween(g, new THREE.Vector3(-rx, ry, rz), new THREE.Vector3(-rx, ry, -rz), 1.15, 1.15, hardWood, 'wood', 'ケヤキ');
    addRodBetween(g, new THREE.Vector3(rx, ry, rz), new THREE.Vector3(rx, ry, -rz), 1.15, 1.15, hardWood, 'wood', 'ケヤキ');
    addRodBetween(g, new THREE.Vector3(-rx, ry, 0), new THREE.Vector3(rx, ry, 0), 1.15, 1.15, hardWood, 'wood', 'ケヤキ');
  }

  return g;
}

/**
 * 6) G.WORKS『紀州ヒノキの玄関スツール』
 * 公式HP実物忠実仕様（W620×D320×H560, SH400）：
 * - 淡黄白色のヒノキ角丸フラット座面＋アーチ状幕板から下に伸びる4本細めテーパー脚（下棚・貫なし）
 * - 両端から短い2本ずつの柱で支えられた丸みのある水平な立ち上がり用手すりバー
 */
export function buildGenkanStool(item: PlacedItem): THREE.Group {
  const g = new THREE.Group();
  const { w, h: d, z: H, color, material: sp } = item;
  const seatY = Math.min(40, H * 0.72);
  const seatThick = 3.2;
  const hinokiCol = color && color.toLowerCase() !== '#e8c396' ? color : '#efd9b0';

  // フラット角丸長方形座面
  addRoundedBox(g, w, seatThick, d, 0, seatY - seatThick / 2, 0, hinokiCol, 'wood-horizontal', sp || 'ヒノキ', 1.1);

  // 座面下のすっきり幕板＋4本細めテーパー脚（貫・下棚なし！）
  const ix = w / 2 - 4.2;
  const iz = d / 2 - 3.6;
  const apronY = seatY - seatThick - 2.2;
  addRoundedBox(g, ix * 2, 4.4, 2.2, 0, apronY, iz - 0.5, hinokiCol, 'wood-horizontal', 'ヒノキ', 0.4);
  addRoundedBox(g, ix * 2, 4.4, 2.2, 0, apronY, -iz + 0.5, hinokiCol, 'wood-horizontal', 'ヒノキ', 0.4);

  [
    [-1, 1],
    [1, 1],
    [-1, -1],
    [1, -1],
  ].forEach(([sx, sz]) => {
    addRodBetween(
      g,
      new THREE.Vector3(sx * (ix + 1.2), 0, sz * (iz + 0.8)),
      new THREE.Vector3(sx * ix, seatY - seatThick, sz * iz),
      1.75,
      1.35,
      hinokiCol,
      'wood',
      'ヒノキ',
      14
    );
  });

  // 左右両端の立ち上がり用手すり（短い2本柱＋丸みのある水平手すりバー）
  const gripX = w / 2 - 2.6;
  const postZ = d / 2 - 5.2;
  const gripY = H - 1.8;
  [-gripX, gripX].forEach((gx) => {
    [-postZ, postZ].forEach((pz) => {
      addRodBetween(
        g,
        new THREE.Vector3(gx, seatY - 0.5, pz),
        new THREE.Vector3(gx, gripY - 0.5, pz),
        1.35,
        1.35,
        hinokiCol,
        'wood',
        'ヒノキ',
        12
      );
    });
    addRoundedBox(g, 3.4, 3.0, d - 3.5, gx, gripY, 0, hinokiCol, 'wood', 'ヒノキ', 1.2);
  });

  return g;
}

/**
 * 7) G.WORKS『こども椅子やっほーくん』『こども椅子やっひーくん』
 * コンパクトな紀州ヒノキ子ども椅子、角のない丸みフォルム＋背もたれのくり抜き持ち手
 */
export function buildKidsChairYahho(item: PlacedItem): THREE.Group {
  const g = new THREE.Group();
  const { w, h: d, z: H, color, name, material: sp } = item;
  const seatY = H * 0.5;
  const thick = 2.4;
  const isYahhi = name.includes('やっひー');

  const hd = d / 2;
  const r = 2.6;
  const sideShape = new THREE.Shape();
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

  addRoundedBox(g, w - thick * 2 + 0.6, thick, d - 2, 0, seatY, 0.5, color, 'wood-horizontal', sp, 0.8);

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
 * 公式HP実物忠実仕様：
 * - ふんわりベンチ(W120×D43×H42)：前後対称の中央くぼみ・前後縁反り上がり紀州スギ座面＋ケヤキ/サクラ4本脚＆座下幕板（下部貫なし）
 * - ISUベンチ(W120×D45×H46)：後ろ側がせり上がる立体カーブ紀州スギ座面＋太め4本テーパー角脚＆幕板（下部貫なし）
 * - ラウンジベンチ(W150×D65×H71)：クッションなしのL字一体曲面紀州スギ座面＆背もたれ＋白っぽいヒノキ太角材の左右ロの字（門型）木フレーム＆平角アーム
 * - 紀州スギのベンチ(W130×D63×H74)：紀州スギ厚板座面＆幅広傾斜背板＋4本脚
 */
export function buildGworksBench(item: PlacedItem): THREE.Group {
  const g = new THREE.Group();
  const { w, h: d, z: H, color, name, material: sp } = item;
  const isLounge = name.includes('ラウンジ');
  const isFunwari = name.includes('ふんわり');
  const isIsu = name.includes('ISU');
  const hardWood = '#c48f60';

  if (isLounge) {
    // ラウンジベンチ：L字一体曲面紀州スギ座・背＋ヒノキ太角材の左右ロの字（門型）フレーム＆平角アーム
    const hinokiCol = '#f0dbb2';
    const frameW = 5.4;
    const armH = Math.min(H * 0.78, 56);
    const seatY = Math.min(39, H * 0.55);
    const innerW = w - frameW * 2;

    // L字一体曲面紀州スギシェル（クッションなし！）
    addMonocoqueWoodShell(g, innerW, d - 4, seatY, H - 0.8, 4.6, color, sp, false);

    // 左右の白っぽいヒノキ太角材ロの字（門型）フレーム＆水平平角アーム
    const fx = w / 2 - frameW / 2;
    const fzFront = d / 2 - 4.5;
    const fzBack = -d / 2 + 4.5;
    [-fx, fx].forEach((sx) => {
      // 前後太角脚
      addRoundedBox(g, frameW, armH - 3.5, 5.2, sx, (armH - 3.5) / 2, fzFront, hinokiCol, 'wood', 'ヒノキ', 0.6);
      addRoundedBox(g, frameW, armH - 3.5, 5.2, sx, (armH - 3.5) / 2, fzBack, hinokiCol, 'wood', 'ヒノキ', 0.6);
      // 水平の平角アーム
      addRoundedBox(g, frameW + 0.6, 4.0, d - 4, sx, armH - 2.0, 0, hinokiCol, 'wood-horizontal', 'ヒノキ', 0.8);
      // 低い位置の側面横貫
      addRoundedBox(g, 3.8, 4.4, d - 12, sx, 13, 0, hinokiCol, 'wood-horizontal', 'ヒノキ', 0.45);
    });
    // 座面下の前後横桟
    addRoundedBox(g, innerW + 2, 4.5, 3.5, 0, seatY - 6.5, d * 0.25, hinokiCol, 'wood-horizontal', 'ヒノキ', 0.4);
    addRoundedBox(g, innerW + 2, 4.5, 3.5, 0, seatY - 6.5, -d * 0.2, hinokiCol, 'wood-horizontal', 'ヒノキ', 0.4);
    return g;
  }

  if (isFunwari || isIsu) {
    // 背もたれなし（ふんわりベンチ＝前後対称くぼみ座面／ISUベンチ＝後ろ側せり上がり座面）＋4本脚＆座下幕板（下部貫なし！）
    const seatThick = 5.0;
    const hd = d / 2;
    const seatBaseY = isIsu ? H - 4.2 - seatThick : H - seatThick;

    const s = new THREE.Shape();
    if (isFunwari) {
      // 前後対称：中央がくぼみ前後縁が丸く反り上がった側面プロファイル
      s.moveTo(-hd + 1.5, seatBaseY);
      s.lineTo(hd - 1.5, seatBaseY);
      s.quadraticCurveTo(hd, seatBaseY, hd, seatBaseY + seatThick * 0.5);
      s.quadraticCurveTo(hd, H + 0.8, hd - 2.2, H + 0.6);
      s.quadraticCurveTo(0, H - 1.6, -hd + 2.2, H + 0.6);
      s.quadraticCurveTo(-hd, H + 0.8, -hd, seatBaseY + seatThick * 0.5);
      s.quadraticCurveTo(-hd, seatBaseY, -hd + 1.5, seatBaseY);
    } else {
      // ISUベンチ：後ろ側(+x = -Z)がキュッとせり上がる立体カーブ座面
      const sy = H - 4.2;
      s.moveTo(-hd + 1.5, sy - seatThick);
      s.lineTo(hd - 4, sy - seatThick);
      s.quadraticCurveTo(hd + 0.5, sy - seatThick + 1.2, hd + 1.2, H - 0.5);
      s.quadraticCurveTo(hd + 0.6, H + 0.6, hd - 1.5, H + 0.2);
      s.quadraticCurveTo(hd - 4, sy + 0.6, -hd + 1.5, sy);
      s.quadraticCurveTo(-hd, sy - seatThick / 2, -hd + 1.5, sy - seatThick);
    }
    s.closePath();

    const geo = new THREE.ExtrudeGeometry(s, {
      depth: w - 2,
      bevelEnabled: true,
      bevelSize: 0.9,
      bevelThickness: 0.9,
      bevelSegments: 3,
      curveSegments: 16,
    });
    geo.translate(0, 0, -(w - 2) / 2);
    geo.rotateY(Math.PI / 2);
    const seat = new THREE.Mesh(geo, getMaterial(color, 'wood-horizontal', sp));
    seat.castShadow = true;
    seat.receiveShadow = true;
    g.add(seat);

    // 座面下のしっかりした木製幕板枠＋4本テーパー角丸脚（下部貫なし！）
    const ixBot = w / 2 - 10;
    const ixTop = ixBot - 2.5;
    const izBot = d / 2 - 4.5;
    const izTop = izBot - 1.8;
    const legTopY = seatBaseY + 0.5;
    addRoundedBox(g, ixTop * 2, 5.2, 2.4, 0, legTopY - 2.6, izTop, hardWood, 'wood-horizontal', 'ケヤキ', 0.4);
    addRoundedBox(g, ixTop * 2, 5.2, 2.4, 0, legTopY - 2.6, -izTop, hardWood, 'wood-horizontal', 'ケヤキ', 0.4);
    addRoundedBox(g, 2.4, 5.2, izTop * 2, -ixTop, legTopY - 2.6, 0, hardWood, 'wood', 'ケヤキ', 0.4);
    addRoundedBox(g, 2.4, 5.2, izTop * 2, ixTop, legTopY - 2.6, 0, hardWood, 'wood', 'ケヤキ', 0.4);

    const legR = isIsu ? 2.5 : 2.15;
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
        legR * 0.8,
        hardWood,
        'wood',
        'ケヤキ',
        14
      );
    });
    return g;
  }

  // 紀州スギのベンチ（背もたれ付き汎用G.WORKSベンチ）
  const seatY = H * 0.55;
  const seatThick = 5.0;
  const legH = seatY - seatThick;
  addSoftWoodSeat(g, w, seatThick, d * 0.78, seatY - seatThick / 2, d * 0.08, color, sp);
  const ix = w / 2 - 12;
  const izF = d * 0.42;
  const izB = -d * 0.4;
  [-ix, ix].forEach((lx) => {
    addRodBetween(g, new THREE.Vector3(lx, 0, izF), new THREE.Vector3(lx * 0.96, legH + 0.5, izF - 2), 2.4, 2.0, hardWood, 'wood', 'ケヤキ');
    addRodBetween(g, new THREE.Vector3(lx, 0, izB), new THREE.Vector3(lx * 0.96, legH + 0.5, izB + 2), 2.4, 2.0, hardWood, 'wood', 'ケヤキ');
  });
  [-ix, -ix * 0.34, ix * 0.34, ix].forEach((px) => {
    addRodBetween(g, new THREE.Vector3(px, seatY - 1, izB + 4), new THREE.Vector3(px, H - 4, -d / 2 + 5), 1.9, 1.7, color, 'wood', sp);
  });
  const backBoard = addRoundedBox(g, w - 4, 18, 4.4, 0, H - 10.5, -d / 2 + 7, color, 'wood-horizontal', sp, 1.8);
  backBoard.rotation.x = -0.16;

  return g;
}

/**
 * 9) G.WORKS『紀州スギのソファ（２名掛けソファ）』
 * 公式HP実物忠実仕様（W1530×D600×H710, SH380）：
 * - クッション一切なしのオール無垢紀州スギ製！
 * - 座面と背もたれが連続するL字曲面の一枚板風紀州スギシェル
 * - 左右両側面全体が床まで届く分厚い「板脚（パネル脚）」＋上端の丸み幅広笠木アーム
 * - 足元近くの低い位置に左右の板脚を貫通する太い横貫1本
 */
export function buildGworksSofa(item: PlacedItem): THREE.Group {
  const g = new THREE.Group();
  const { w, h: d, z: H, color, material: sp } = item;
  const sideThick = 6.2; // 分厚い紀州スギ板脚
  const armW = 9.5; // 角がなく丸みを帯びた幅広笠木型アーム
  const armH = Math.min(H * 0.78, 56);
  const seatY = Math.min(38, H * 0.54);
  const innerW = w - sideThick * 2;

  // 1) 左右の床まで届く分厚い紀州スギ板脚（パネル脚）＋上端の丸み幅広笠木アーム
  [-w / 2 + sideThick / 2, w / 2 - sideThick / 2].forEach((sx) => {
    // 側面一枚板パネル脚（床 y=0 厳密接地）
    addRoundedBox(g, sideThick, armH - 4.5, d - 5, sx, (armH - 4.5) / 2, 0, color, 'wood', sp, 1.4);
    // 上端の丸み幅広笠木アーム
    addRoundedBox(g, armW, 5.2, d - 2, sx, armH - 2.6, 0, color, 'wood-horizontal', sp, 2.3);
  });

  // 2) 座面と背もたれが連続するL字曲面・紀州スギ無垢シェル（布クッションなし！）
  addMonocoqueWoodShell(g, innerW + 0.6, d - 4, seatY, H - 0.8, 5.0, color, sp, false);

  // 3) 足元近くの低い位置に左右の板脚を貫く太い横貫1本
  addRoundedBox(g, w + 2.4, 5.6, 4.6, 0, 12, 0, color, 'wood-horizontal', sp, 1.1);

  return g;
}

/**
 * 10) G.WORKS『ケヤキのダイニングテーブル』
 * 公式HP実物忠実仕様（W1500×D850×H700）：
 * - 自然な曲線の「耳付き（ライブエッジ）」紀州ケヤキ無垢一枚板天板＋千切りインレイ
 * - 左右1対の分厚い一枚板状「板脚」＋中央高さの太い1本通しほぞ貫（くさび留め）＋天板裏補強桟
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

  shape.moveTo(-hw, -hd + 1.2);
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const x = -hw + w * t;
    const wave = Math.sin(t * Math.PI * 2.3) * 1.9 + Math.cos(t * Math.PI * 4.1) * 0.9;
    shape.lineTo(x, -hd + wave);
  }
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

  // 千切りインレイ
  addChigiri(g, -w * 0.28, H + 0.08, -d * 0.12, 6.2, 2.8, 0.2, Math.PI / 2, '#5a3822');
  addChigiri(g, w * 0.31, H + 0.08, d * 0.14, 5.8, 2.6, 0.2, Math.PI / 2, '#5a3822');

  // 左右1対の分厚い一枚板状の「板脚」（床 y=0 厳密接地）＋天板裏補強桟
  const legX = w * 0.34;
  const legD = d * 0.72;
  [-legX, legX].forEach((lx) => {
    addRoundedBox(g, 6.8, legH, legD, lx, legH / 2, 0, color, 'wood', sp || 'ケヤキ', 0.9);
    // 天板裏の補強桟
    addRoundedBox(g, 9.0, 3.6, legD * 1.06, lx, legH - 1.8, 0, color, 'wood', sp || 'ケヤキ', 0.5);
  });

  // 中央付近の高さで左右の板脚を貫通する太い1本の貫＋通しほぞ木くさび
  const stretchY = legH * 0.44;
  addRoundedBox(g, legX * 2 + 12, 6.5, 4.4, 0, stretchY, 0, color, 'wood-horizontal', sp || 'ケヤキ', 0.5);
  [-legX - 4.4, legX + 4.4].forEach((kx) => {
    addBox(g, 2.0, 8.2, 2.2, kx, stretchY, 0, '#5a3822', 'wood', 'ケヤキ');
  });

  return g;
}
