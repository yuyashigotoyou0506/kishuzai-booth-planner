import * as THREE from 'three';
import { PlacedItem } from '../../types/layout';
import { getMaterial } from '../textures';
import { addBox, addCylinder, addRodBetween, addRoundedBox, addTubeCurve } from './furniture';

/**
 * 1) Re-barrack『あかね材CAFE TABLE「BT-03」』
 * 公式HP実物忠実仕様（W700×D600×H700）：
 * - あかね材（紀州ヒノキ無垢・幅ハギ）の長方形シャープ面取り天板
 * - マットブラックの太め丸パイプ1本支柱＋四隅方向へ放射状に広がるX字型アイアン脚＆先端アジャスター
 */
export function buildAkaneCafeTable(item: PlacedItem): THREE.Group {
  const g = new THREE.Group();
  const { w, h: d, z: H, color, material: sp } = item;
  const topThick = 3.0;
  const ironCol = '#22252a';

  // あかね材ヒノキ無垢天板（シャープなスクエア角面取り）
  addRoundedBox(g, w, topThick, d, 0, H - topThick / 2, 0, color, 'wood-akane', sp || 'ヒノキ', 0.4);

  // 天板裏の取付プレート（黒スチール）
  const legTopY = H - topThick;
  addBox(g, 24, 1.0, 24, 0, legTopY - 0.5, 0, ironCol, 'metal');

  // 中央の太め丸パイプ1本支柱（直径約6cm）
  const baseBarH = 2.6;
  const adjH = 1.2;
  const barCenterY = adjH + baseBarH / 2;
  const postH = Math.max(10, legTopY - 1.0 - adjH);
  addCylinder(g, 3.0, 3.0, postH, 0, adjH + postH / 2, 0, ironCol, 'metal', '', 24);

  // 床面ベース：中心から四隅方向へ斜めに広がるX字型（4方向放射状）フラットバー／角パイプ脚＋先端アジャスター
  const armX = Math.min(w * 0.36, 26);
  const armZ = Math.min(d * 0.38, 23);
  const corners: [number, number][] = [
    [-armX, -armZ],
    [armX, -armZ],
    [-armX, armZ],
    [armX, armZ],
  ];
  corners.forEach(([cx, cz]) => {
    const len = Math.hypot(cx, cz);
    const angle = Math.atan2(cx, cz);
    const arm = addRoundedBox(
      g,
      3.6,
      baseBarH,
      len,
      cx / 2,
      barCenterY,
      cz / 2,
      ironCol,
      'metal',
      '',
      0.3
    );
    arm.rotation.y = angle;
    // 先端裏のアジャスター脚（床 y=0 厳密接地）
    addCylinder(g, 1.5, 1.7, adjH, cx * 0.92, adjH / 2, cz * 0.92, '#141619', 'matte', '', 12);
  });

  return g;
}

/**
 * 2) Re-barrack『ウッドフレームソファＢＳ-01』
 * 公式HP実物忠実仕様（W1760×D850×H730, SH370）：
 * - 左右両端の広い一枚板状ヒノキ無垢「側面パネル（板脚一体型）」がそのまま床まで降りて脚＆フラット肘掛けを兼ねる構造
 * - 背面も縦格子ではなく、やや後傾して挟まれた全面一枚板風の幅広ヒノキ（あかね材）バックパネル
 * - 左右側面パネルの外側上下2箇所に黒丸ボルト頭アクセント
 * - クッションは落ち着いたカーキブラウン／オリーブベージュ系ファブリックの「2分割」座面＆背面クッション
 */
export function buildBs01Sofa(item: PlacedItem): THREE.Group {
  const g = new THREE.Group();
  const { w, h: d, z: H, color, material: sp } = item;
  const sideThick = 3.8;
  const sideH = Math.min(H * 0.78, 57); // 肘掛け兼ねる側板パネル高さ
  const seatDeckY = 21; // 前框・座面ベース高さ
  const innerW = w - sideThick * 2;
  const cushionCol = '#8b806d'; // 落ち着いたカーキブラウン／オリーブベージュ系
  const backCushionCol = '#948976';

  // 1) 左右の一枚板状ヒノキ無垢・側面パネル（そのまま床 y=0 に接地して板脚＆肘掛けになる）
  [-w / 2 + sideThick / 2, w / 2 - sideThick / 2].forEach((sx) => {
    addRoundedBox(
      g,
      sideThick,
      sideH,
      d - 2,
      sx,
      sideH / 2,
      0,
      color,
      'wood-akane',
      sp || 'ヒノキ',
      0.55
    );
    // 側面パネル外側の上・下2箇所の黒丸ボルト頭（BS-01の実物ディテール）
    const sign = sx > 0 ? 1 : -1;
    [
      [seatDeckY, d * 0.34],
      [seatDeckY, -d * 0.3],
      [sideH - 8, -d * 0.34],
    ].forEach(([by, bz]) => {
      const bolt = addCylinder(
        g,
        0.95,
        0.95,
        0.4,
        sx + sign * (sideThick / 2 + 0.12),
        by,
        bz,
        '#2a2c30',
        'metal',
        '',
        12
      );
      bolt.rotation.z = Math.PI / 2;
    });
  });

  // 2) 前面の細い水平ヒノキ無垢「前框（幕板）」＆座面ベースボード
  addRoundedBox(g, innerW + 0.4, 5.2, 3.2, 0, seatDeckY, d / 2 - 4, color, 'wood-akane', sp || 'ヒノキ', 0.4);
  addBox(g, innerW, 2.6, d - 12, 0, seatDeckY - 1.0, 0, color, 'wood-horizontal', sp || 'ヒノキ');

  // 3) 背面：全面一枚板風の幅広ヒノキ（あかね材）バックパネル（やや後傾して左右側板に挟まれる）
  const backPanelH = H - 14;
  const backPanel = addRoundedBox(
    g,
    innerW + 0.4,
    backPanelH,
    3.2,
    0,
    14 + backPanelH / 2,
    -d / 2 + 6,
    color,
    'wood-akane',
    sp || 'ヒノキ',
    0.5
  );
  backPanel.rotation.x = -0.14;

  // 4) 2分割のスクエア長方形ファブリック座面クッション＆背面クッション（SH約37cm）
  const cushCount = 2;
  const gap = 1.4;
  const cushW = (innerW - gap * (cushCount + 1)) / cushCount;
  const seatCushH = 15.5;
  const seatCushD = d - 14;
  const seatCushY = seatDeckY + 0.8 + seatCushH / 2;
  const backCushH = Math.max(28, H - (seatDeckY + seatCushH) + 3);

  for (let i = 0; i < cushCount; i++) {
    const cx = -innerW / 2 + gap + cushW / 2 + i * (cushW + gap);
    // 座面クッション（エッジの立ったスクエア型・パイピング感ある角丸）
    addRoundedBox(g, cushW, seatCushH, seatCushD, cx, seatCushY, 3.5, cushionCol, 'fabric', '', 2.0);
    // 背面クッション
    const bc = addRoundedBox(
      g,
      cushW,
      backCushH,
      14,
      cx,
      seatDeckY + seatCushH + backCushH / 2 - 3,
      -d / 2 + 16,
      backCushionCol,
      'fabric',
      '',
      2.6
    );
    bc.rotation.x = -0.15;
  }

  return g;
}

/**
 * 3) Re-barrack『サイドチェアBC-01』『アームチェア（BC-01）』
 * 公式HP実物忠実仕様（サイドW480/アームW510 × D500 × H770, SH440）：
 * - 座面：モスグリーン／深緑のクッション入り合成皮革張り座面（角丸スクエア）
 * - 背もたれ：ヒノキ無垢材の幅広カーブ笠木一枚板（下はオープン・縦格子なし）
 * - 脚・フレーム：ヒノキ無垢のすっきり4本脚・足元の貫（ストレッチャー）は一切なし
 * - アームチェア：後脚（背板下）から水平に伸び、前方で滑らかなRを描いて直角に前脚へ一体接続する木製アーム
 */
export function buildBc01Chair(item: PlacedItem): THREE.Group {
  const g = new THREE.Group();
  const { w, h: d, z: H, color, name, material: sp } = item;
  const isArm = name.includes('アーム');
  const seatTopY = Math.min(44, H * 0.57); // 公式SH440
  const cushionThick = 4.6;
  const apronH = 4.0;
  const apronY = seatTopY - cushionThick - apronH / 2;
  const legW = 3.2; // すっきり角丸の木製脚
  const ix = w / 2 - legW / 2 - 0.8;
  const izFront = d / 2 - legW / 2 - 2.0;
  const izBack = -d / 2 + legW / 2 + 4.0;
  const seatLeatherCol = '#475e4b'; // 公式SPEC：深緑（モスグリーン／オリーブグリーン系合成皮革）

  // 1) 座面下のヒノキ無垢幕板フレーム（足元の貫は一切なし！）
  const frameW = ix * 2;
  const frameD = izFront - izBack;
  addRoundedBox(g, frameW, apronH, 2.2, 0, apronY, izFront - 0.5, color, 'wood-horizontal', sp || 'ヒノキ', 0.35);
  addRoundedBox(g, frameW, apronH, 2.2, 0, apronY, izBack + 0.5, color, 'wood-horizontal', sp || 'ヒノキ', 0.35);
  addRoundedBox(g, 2.2, apronH, frameD, -ix + 0.5, apronY, (izFront + izBack) / 2, color, 'wood', sp || 'ヒノキ', 0.35);
  addRoundedBox(g, 2.2, apronH, frameD, ix - 0.5, apronY, (izFront + izBack) / 2, color, 'wood', sp || 'ヒノキ', 0.35);

  // 2) 深緑（モスグリーン）クッション張り座面（角丸スクエア）
  addRoundedBox(
    g,
    w - (isArm ? 5.6 : 2.6),
    cushionThick,
    d - 8,
    0,
    seatTopY - cushionThick / 2 + 0.3,
    1.5,
    seatLeatherCol,
    'fabric',
    '',
    1.3
  );

  // 3) ヒノキ無垢4本脚（前脚はすっきり垂直、後脚は背もたれへ向かって緩やかにくの字に立ち上がる）
  const armY = Math.min(H - 13, seatTopY + 19);
  [-ix, ix].forEach((lx) => {
    if (isArm) {
      // アームチェア：前脚 → 滑らかなRカーブ → 水平アーム → 後脚（背板下）へ一体接続！
      addTubeCurve(
        g,
        [
          new THREE.Vector3(lx, 0, izFront),
          new THREE.Vector3(lx, seatTopY, izFront),
          new THREE.Vector3(lx, armY - 4.5, izFront),
          new THREE.Vector3(lx, armY, izFront - 4.5),
          new THREE.Vector3(lx, armY, 0),
          new THREE.Vector3(lx, armY, izBack - 1.5),
        ],
        legW * 0.5,
        color,
        'wood',
        sp || 'ヒノキ',
        28,
        14
      );
    } else {
      // サイドチェア：すっきり直線前脚（座面側面まで自然に収まる）
      addRoundedBox(
        g,
        legW,
        seatTopY - 1.0,
        legW,
        lx,
        (seatTopY - 1.0) / 2,
        izFront,
        color,
        'wood',
        sp || 'ヒノキ',
        0.55
      );
    }

    // 後脚〜背もたれ支柱（緩やかに後傾して頂点Hへ）
    addTubeCurve(
      g,
      [
        new THREE.Vector3(lx, 0, izBack - 1.5),
        new THREE.Vector3(lx, seatTopY - 2, izBack + 0.5),
        new THREE.Vector3(lx, H - 1.5, izBack - 5.2),
      ],
      legW * 0.5,
      color,
      'wood',
      sp || 'ヒノキ',
      20,
      14
    );
  });

  // 4) ヒノキ無垢の幅広カーブ笠木（一枚板背板・下はオープン）
  const backH = 15.0;
  const backBottomY = H - backH - 1.0;
  const backCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-ix, 0, izBack - 3.6),
    new THREE.Vector3(0, 0, izBack - 7.8),
    new THREE.Vector3(ix, 0, izBack - 3.6),
  ]);
  const pts = backCurve.getPoints(22);
  const shape = new THREE.Shape();
  const ht = 1.25;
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
    bevelSize: 0.4,
    bevelThickness: 0.4,
    bevelSegments: 2,
  });
  backGeo.rotateX(-Math.PI / 2);
  const backMesh = new THREE.Mesh(backGeo, getMaterial(color, 'wood-horizontal', sp || 'ヒノキ'));
  backMesh.position.y = backBottomY;
  backMesh.castShadow = true;
  backMesh.receiveShadow = true;
  g.add(backMesh);

  return g;
}

/**
 * 4) Re-barrack『あかね材スツール（BokuMokuスツール）』
 * 公式HP実物忠実仕様（W330×D330×H430、座面W220×D220）：
 * - 座面：あかね材ヒノキ無垢の2枚板（中央にわずかなスリット隙間）の正方形座面（22×22cm）
 * - 脚・フレーム：黒アイアン製・座面裏ロの字枠＋ハの字に広がる細身4本丸棒脚＋中段のX字交差アイアンクロス貫＋脚先黒キャップ
 */
export function buildAkaneStool(item: PlacedItem): THREE.Group {
  const g = new THREE.Group();
  const { w, h: d, z: H, color, material: sp } = item;
  const ironCol = '#202328';
  const seatThick = 2.8;
  const seatW = Math.min(w * 0.72, 23); // 実物座面 W22×D22cm
  const seatD = Math.min(d * 0.72, 23);
  const slit = 0.8;
  const plankD = (seatD - slit) / 2;

  // 1) あかね材ヒノキ無垢座面（2枚板＋中央スリット隙間）
  addRoundedBox(
    g,
    seatW,
    seatThick,
    plankD,
    0,
    H - seatThick / 2,
    (plankD + slit) / 2,
    color,
    'wood-akane',
    sp || 'ヒノキ',
    0.45
  );
  addRoundedBox(
    g,
    seatW,
    seatThick,
    plankD,
    0,
    H - seatThick / 2,
    -(plankD + slit) / 2,
    color,
    'wood-akane',
    sp || 'ヒノキ',
    0.45
  );

  // 2) 座面裏の黒アイアン「ロの字」金属枠
  const frameY = H - seatThick - 1.1;
  const fx = seatW / 2 - 1.2;
  const fz = seatD / 2 - 1.2;
  addBox(g, fx * 2 + 1.6, 1.8, 1.4, 0, frameY, fz, ironCol, 'metal');
  addBox(g, fx * 2 + 1.6, 1.8, 1.4, 0, frameY, -fz, ironCol, 'metal');
  addBox(g, 1.4, 1.8, fz * 2 + 1.6, -fx, frameY, 0, ironCol, 'metal');
  addBox(g, 1.4, 1.8, fz * 2 + 1.6, fx, frameY, 0, ironCol, 'metal');

  // 3) ハの字に広がる細身黒アイアン4本丸棒脚（底面はW33×D33へ広がる）＋脚先キャップ
  const legR = 0.75;
  const bx = w / 2 - 1.2;
  const bz = d / 2 - 1.2;
  const corners: [number, number][] = [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ];
  corners.forEach(([sx, sz]) => {
    const pBot = new THREE.Vector3(sx * bx, 0, sz * bz);
    const pTop = new THREE.Vector3(sx * fx, frameY, sz * fz);
    addRodBetween(g, pBot, pTop, legR, legR, ironCol, 'metal', '', 12);
    // 脚先保護キャップ
    addCylinder(g, legR * 1.45, legR * 1.45, 1.4, sx * bx, 0.7, sz * bz, '#141618', 'matte', '', 12);
  });

  // 4) 中段のX字交差アイアンクロス貫（4本脚の対角同士を斜めに結ぶ実物仕様）
  const rMid = 0.42;
  const my = frameY * rMid;
  const mx = bx + (fx - bx) * rMid;
  const mz = bz + (fz - bz) * rMid;
  addRodBetween(
    g,
    new THREE.Vector3(-mx, my, -mz),
    new THREE.Vector3(mx, my, mz),
    0.55,
    0.55,
    ironCol,
    'metal',
    '',
    10
  );
  addRodBetween(
    g,
    new THREE.Vector3(mx, my, -mz),
    new THREE.Vector3(-mx, my, mz),
    0.55,
    0.55,
    ironCol,
    'metal',
    '',
    10
  );

  return g;
}
