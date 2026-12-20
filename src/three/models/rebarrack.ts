import * as THREE from 'three';
import { PlacedItem } from '../../types/layout';
import { getMaterial } from '../textures';
import { addBox, addCylinder, addRodBetween, addRoundedBox, addTubeCurve } from './furniture';

/**
 * 1) Re-barrack『あかね材CAFE TABLE「BT-03」』
 * 実物仕様：あかね材（虫食い痕・節の表情ある紀州ヒノキ）無垢天板＋マットブラックのスリムアイアン脚
 */
export function buildAkaneCafeTable(item: PlacedItem): THREE.Group {
  const g = new THREE.Group();
  const { w, h: d, z: H, color, material: sp } = item;
  const topThick = 3.0;
  const ironCol = '#23262b';

  // あかね材ヒノキ無垢天板（シャープな北欧モダン面取り）
  addRoundedBox(g, w, topThick, d, 0, H - topThick / 2, 0, color, 'wood-akane', sp || 'ヒノキ', 0.45);

  // 天板裏のアイアン補強プレート
  const legTopY = H - topThick;
  addBox(g, w * 0.46, 1.2, d * 0.46, 0, legTopY - 0.6, 0, ironCol, 'metal');

  // すっきりしたマットブラック・アイアン1本角柱＋薄型フラットベースプレート（カフェテーブルBT-03の定番スタイル）
  const baseH = 1.4;
  const baseW = Math.min(w * 0.64, 46);
  const baseD = Math.min(d * 0.68, 42);
  addRoundedBox(g, baseW, baseH, baseD, 0, baseH / 2, 0, ironCol, 'metal', '', 0.3);

  // スリム角柱（5.5cm角）
  const postH = Math.max(10, legTopY - baseH - 1.0);
  addBox(g, 5.5, postH, 5.5, 0, baseH + postH / 2, 0, ironCol, 'metal');

  // 床アジャスターパッド4点
  [
    [-baseW / 2 + 3, -baseD / 2 + 3],
    [baseW / 2 - 3, -baseD / 2 + 3],
    [-baseW / 2 + 3, baseD / 2 - 3],
    [baseW / 2 - 3, baseD / 2 - 3],
  ].forEach(([px, pz]) => {
    addCylinder(g, 1.4, 1.4, 0.5, px, 0.25, pz, '#15171a', 'matte', '', 10);
  });

  return g;
}

/**
 * 2) Re-barrack『ウッドフレームソファＢＳ-01』
 * 実物仕様：直線的で洗練されたヒノキ無垢ウッドフレーム（背面縦格子・細身水平アーム・テーパー脚）＋落ち着いたグレー/グレージュクッション
 */
export function buildBs01Sofa(item: PlacedItem): THREE.Group {
  const g = new THREE.Group();
  const { w, h: d, z: H, color, material: sp } = item;
  const legH = 18;
  const railH = 5.5;
  const armW = 5.2;
  const armH = H * 0.76;
  const seatFrameY = legH + railH / 2;
  const innerW = w - armW * 2;
  const woodKind = 'wood-akane' as const;

  // すっきりした4本無垢脚（少し前後に広がる北欧モダンライン）
  const ix = w / 2 - armW / 2;
  const izFront = d / 2 - 5;
  const izBack = -d / 2 + 5;

  [-ix, ix].forEach((lx) => {
    // 前脚（床 y=0 から肘掛け高さまで1本の直線フレーム）
    addRoundedBox(g, armW * 0.88, armH - 3.5, 4.8, lx, (armH - 3.5) / 2, izFront, color, 'wood', sp, 0.45);
    // 後脚（床 y=0 から背もたれフレーム頂点 H-2 まで緩やかに後傾）
    addRodBetween(
      g,
      new THREE.Vector3(lx, 0, izBack - 1),
      new THREE.Vector3(lx, seatFrameY, izBack + 1),
      2.4,
      2.0,
      color,
      'wood',
      sp,
      12
    );
    addRodBetween(
      g,
      new THREE.Vector3(lx, seatFrameY, izBack + 1),
      new THREE.Vector3(lx, H - 3, izBack - 3),
      2.3,
      2.2,
      color,
      'wood',
      sp,
      12
    );
    // シャープな水平無垢アーム（前後フレームをスマートに繋ぐ）
    addRoundedBox(g, armW, 3.6, d - 8, lx, armH - 1.8, 0.5, color, woodKind, sp, 0.6);
    // サイド下部フレーム貫
    addRoundedBox(g, 3.6, railH, d - 12, lx, seatFrameY, 0, color, 'wood-horizontal', sp, 0.4);
  });

  // 前後ベース幕板フレーム
  addRoundedBox(g, innerW + 2, railH, 3.6, 0, seatFrameY, izFront - 1, color, woodKind, sp, 0.4);
  addRoundedBox(g, innerW + 2, railH, 3.6, 0, seatFrameY, izBack + 1, color, woodKind, sp, 0.4);

  // 背面トップバー＆美しい縦格子（スポーク）——後ろから見ても絵になるBS-01の特徴
  addRoundedBox(g, w - 2, 4.2, 3.8, 0, H - 3, izBack - 3, color, woodKind, sp, 0.6);
  const spokeCount = Math.max(7, Math.round(innerW / 14));
  for (let i = 0; i < spokeCount; i++) {
    const sx = -innerW / 2 + 5 + (i / (spokeCount - 1)) * (innerW - 10);
    addRodBetween(
      g,
      new THREE.Vector3(sx, seatFrameY + 1, izBack + 1),
      new THREE.Vector3(sx, H - 3, izBack - 3),
      1.15,
      1.15,
      color,
      'wood',
      sp,
      10
    );
  }

  // 落ち着いた北欧モダン・グレー／ウォームグレージュのシート＆バッククッション（3シーター）
  const cushCount = w >= 150 ? 3 : 2;
  const gap = 1.6;
  const cushW = (innerW - gap * (cushCount + 1)) / cushCount;
  const seatCushH = 14;
  const seatCushD = d - 14;
  const backCushH = H - (seatFrameY + railH / 2 + seatCushH) + 8;

  for (let i = 0; i < cushCount; i++) {
    const cx = -innerW / 2 + gap + cushW / 2 + i * (cushW + gap);
    // 座面クッション
    addRoundedBox(
      g,
      cushW,
      seatCushH,
      seatCushD,
      cx,
      seatFrameY + railH / 2 + seatCushH / 2,
      3.5,
      '#8d908e',
      'fabric',
      '',
      2.6
    );
    // 背もたれクッション
    const bc = addRoundedBox(
      g,
      cushW,
      Math.max(24, backCushH),
      13,
      cx,
      seatFrameY + railH / 2 + seatCushH + Math.max(24, backCushH) / 2 - 4,
      izBack + 11,
      '#999c9a',
      'fabric',
      '',
      3.2
    );
    bc.rotation.x = -0.14;
  }

  return g;
}

/**
 * 3) Re-barrack『サイドチェアBC-01』『アームチェア』
 * 実物仕様：ミニマル＆シャープな北欧モダンシルエット、あかね材ヒノキのカーブ背板＋細身テーパー丸脚
 *   - アームチェアの場合は背板から前方へ伸びる滑らかな一体スリムアームを追加
 */
export function buildBc01Chair(item: PlacedItem): THREE.Group {
  const g = new THREE.Group();
  const { w, h: d, z: H, color, name, material: sp } = item;
  const isArm = name.includes('アーム');
  const seatY = Math.min(43, H * 0.56);
  const seatThick = 2.6;
  const legR = 1.55;
  const ix = w * 0.4;
  const iz = d * 0.38;

  // シャープなあかね材座面（薄めで軽快な面取り）
  addRoundedBox(g, w - 4, seatThick, d - 6, 0, seatY - seatThick / 2, 1.5, color, 'wood-akane', sp || 'ヒノキ', 0.6);
  // 座面下のスリム幕板フレーム
  addBox(g, ix * 1.9, 3.2, 1.8, 0, seatY - seatThick - 1.6, iz - 2, color, 'wood', sp);
  addBox(g, ix * 1.9, 3.2, 1.8, 0, seatY - seatThick - 1.6, -iz + 2, color, 'wood', sp);

  // 細身テーパー丸脚（前脚はすっきり垂直気味、後脚は背もたれ頂点まで1本スッと伸びる）
  [-ix, ix].forEach((lx) => {
    addRodBetween(
      g,
      new THREE.Vector3(lx, 0, iz),
      new THREE.Vector3(lx * 0.96, seatY - seatThick, iz - 1.5),
      legR,
      legR * 0.72,
      color,
      'wood',
      sp,
      14
    );
    addTubeCurve(
      g,
      [
        new THREE.Vector3(lx, 0, -iz - 1.5),
        new THREE.Vector3(lx * 0.96, seatY, -iz + 1),
        new THREE.Vector3(lx * 0.95, H - 1.5, -iz - 4.5),
      ],
      legR * 0.88,
      color,
      'wood',
      sp,
      20,
      12
    );
    // 控えめなサイド貫
    addRodBetween(
      g,
      new THREE.Vector3(lx * 0.99, seatY * 0.32, iz - 0.5),
      new THREE.Vector3(lx * 0.99, seatY * 0.32, -iz - 0.5),
      0.95,
      0.95,
      color,
      'wood',
      sp,
      10
    );
  });

  // 緩やかに背中へ沿うあかね材カーブ背板（笠木）
  const backH = 11.5;
  const backY = H - backH - 1.5;
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-ix * 0.97, 0, -iz - 2.5),
    new THREE.Vector3(0, 0, -iz - 6.2),
    new THREE.Vector3(ix * 0.97, 0, -iz - 2.5),
  ]);
  const pts = curve.getPoints(20);
  const shape = new THREE.Shape();
  const ht = 1.1;
  pts.forEach((p, i) => {
    if (i === 0) shape.moveTo(p.x, -p.z - ht);
    else shape.lineTo(p.x, -p.z - ht);
  });
  for (let i = pts.length - 1; i >= 0; i--) {
    shape.lineTo(pts[i].x, -pts[i].z + ht);
  }
  shape.closePath();

  const backGeo = new THREE.ExtrudeGeometry(shape, {
    depth: backH,
    bevelEnabled: true,
    bevelSize: 0.35,
    bevelThickness: 0.35,
    bevelSegments: 2,
  });
  backGeo.rotateX(-Math.PI / 2);
  const backMesh = new THREE.Mesh(backGeo, getMaterial(color, 'wood-akane', sp || 'ヒノキ'));
  backMesh.position.y = backY;
  backMesh.castShadow = true;
  backMesh.receiveShadow = true;
  g.add(backMesh);

  // アームチェアの場合はシャープで洗練された細身アームを追加
  if (isArm) {
    const armY = seatY + (H - seatY) * 0.52;
    [-ix, ix].forEach((lx) => {
      addRodBetween(
        g,
        new THREE.Vector3(lx * 0.96, seatY - 0.5, iz - 3),
        new THREE.Vector3(lx * 0.98, armY - 0.5, iz - 4),
        1.25,
        1.1,
        color,
        'wood',
        sp,
        12
      );
      addTubeCurve(
        g,
        [
          new THREE.Vector3(lx * 0.98, armY, iz - 1),
          new THREE.Vector3(lx * 0.98, armY + 0.3, 0),
          new THREE.Vector3(lx * 0.96, armY, -iz - 2),
        ],
        1.45,
        color,
        'wood',
        sp,
        16,
        12
      );
    });
  }

  return g;
}

/**
 * 4) Re-barrack『あかね材スツール』
 * 実物仕様：ミニマルなあかね材ヒノキの正方形角丸座面＋すっきり4本テーパー丸脚＆4方向貫
 */
export function buildAkaneStool(item: PlacedItem): THREE.Group {
  const g = new THREE.Group();
  const { w, h: d, z: H, color, material: sp } = item;
  const seatThick = 3.2;
  const legH = H - seatThick;

  // 正方形角丸のあかね材無垢座面
  addRoundedBox(g, w, seatThick, d, 0, H - seatThick / 2, 0, color, 'wood-akane', sp || 'ヒノキ', 0.8);

  // 4本テーパー脚（少し外に広がる軽快シルエット）
  const ixBot = w * 0.43;
  const izBot = d * 0.43;
  const ixTop = w * 0.34;
  const izTop = d * 0.34;
  const legR = 1.6;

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
      legR * 0.72,
      color,
      'wood',
      sp,
      14
    );
  });

  // すっきり4方向貫（高さを少しずらした木工ホゾ組み風）
  const r1 = 0.34;
  const y1 = legH * r1;
  const x1 = ixBot + (ixTop - ixBot) * r1;
  const z1 = izBot + (izTop - izBot) * r1;
  addRodBetween(g, new THREE.Vector3(-x1, y1, z1), new THREE.Vector3(-x1, y1, -z1), 1.0, 1.0, color, 'wood', sp);
  addRodBetween(g, new THREE.Vector3(x1, y1, z1), new THREE.Vector3(x1, y1, -z1), 1.0, 1.0, color, 'wood', sp);

  const r2 = 0.42;
  const y2 = legH * r2;
  const x2 = ixBot + (ixTop - ixBot) * r2;
  const z2 = izBot + (izTop - izBot) * r2;
  addRodBetween(g, new THREE.Vector3(-x2, y2, z2), new THREE.Vector3(x2, y2, z2), 1.0, 1.0, color, 'wood', sp);
  addRodBetween(g, new THREE.Vector3(-x2, y2, -z2), new THREE.Vector3(x2, y2, -z2), 1.0, 1.0, color, 'wood', sp);

  return g;
}
