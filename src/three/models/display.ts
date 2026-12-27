import * as THREE from 'three';
import { PlacedItem } from '../../types/layout';
import { getMaterial } from '../textures';
import { addBox, addCylinder, addRodBetween, addRoundedBox } from './furniture';

/**
 * 床材サンプル（8枚立てかけ棚）
 * 実物仕様：L字立てかけフレーム（W90×D25×H80cm）に、縦方向の床材サンプル（各W10×厚0.8cm）を
 * スギ2枚・桧2枚・シイ2枚・桧の台形集成材2枚の計8枚並べて立てかけ、サンプル上端がフレーム天板高さにピッタリ収まる設計
 */
export function buildFlooringSampleRack(item: PlacedItem): THREE.Group {
  const g = new THREE.Group();
  const { w, h: d, z: H, color, material: sp } = item;
  const frameCol = color || '#e8c396';
  const frameSpecies = sp || 'スギ';

  // L字フレーム寸法（基準: W90 × D25 × H80cm）
  const frameH = Math.max(40, H);
  const baseThick = 2.6;
  const topCapThick = 2.2;
  const backPostW = 3.2;
  const backPostD = 3.4;
  const backZ = -d / 2 + backPostD / 2;

  // 1) L字立てかけ棚フレーム（床 y=0 に厳密接地）
  // 底板
  addRoundedBox(g, w, baseThick, d, 0, baseThick / 2, 0, frameCol, 'wood-horizontal', frameSpecies, 0.35);
  // 手前のズレ止めストッパーバー（床材の下端を受け止める）
  const stopH = 3.2;
  const stopD = 2.2;
  const stopZ = d / 2 - stopD / 2 - 0.6;
  addRoundedBox(g, w, stopH, stopD, 0, baseThick + stopH / 2, stopZ, frameCol, 'wood-horizontal', frameSpecies, 0.3);

  // 背面支柱（左右＋中央補強の3本）
  const postXs = [-w / 2 + backPostW / 2, 0, w / 2 - backPostW / 2];
  postXs.forEach((px, idx) => {
    const pw = idx === 1 ? 2.4 : backPostW;
    addRoundedBox(
      g,
      pw,
      frameH - baseThick - topCapThick,
      backPostD,
      px,
      baseThick + (frameH - baseThick - topCapThick) / 2,
      backZ,
      frameCol,
      'wood',
      frameSpecies,
      0.35
    );
  });

  // 左右のL字コーナー補強（控えめな斜め受け）
  [-w / 2 + backPostW / 2, w / 2 - backPostW / 2].forEach((sx) => {
    addRodBetween(
      g,
      new THREE.Vector3(sx, baseThick + 1, d / 2 - 4),
      new THREE.Vector3(sx, Math.min(24, frameH * 0.3), backZ + 1),
      1.1,
      1.1,
      frameCol,
      'wood',
      frameSpecies,
      10
    );
  });

  // フレーム最上部の天板キャップ（サンプル上端がこの高さと揃う）
  addRoundedBox(
    g,
    w,
    topCapThick,
    backPostD + 2.6,
    0,
    frameH - topCapThick / 2,
    backZ + 1.0,
    frameCol,
    'wood-horizontal',
    frameSpecies,
    0.35
  );

  // 背面横桟（下・中の2本＋天板直下の受け桟）
  const railD = 2.0;
  const railZ = backZ + backPostD / 2 + railD / 2 - 0.6;
  [frameH * 0.32, frameH * 0.66, frameH - topCapThick - 1.8].forEach((ry) => {
    addRoundedBox(g, w, 3.6, railD, 0, ry, railZ, frameCol, 'wood-horizontal', frameSpecies, 0.3);
  });

  // 2) 縦方向に立てかけた8枚の床材サンプル（W10 × 厚0.8cm、上端がフレーム天板高さ frameH を超えない長さ）
  const boardT = 0.8; // 約8mm厚
  const y0 = baseThick;
  const z0 = stopZ - stopD / 2 - boardT / 2 - 0.3;
  const z1 = railZ + railD / 2 + boardT / 2;
  const riseY = Math.max(20, frameH - y0);
  const tilt = Math.atan2(Math.max(2, z0 - z1), riseY);
  // 上端がフレーム天板高さ frameH とピッタリ一致する斜辺長（上に一切突き抜けない）
  const boardLen = Math.max(20, riseY / Math.cos(tilt) - 0.5);

  const samples: { col: string; kind: 'wood' | 'wood-laminated'; species: string }[] = [
    // スギ 2枚（赤身寄り・白太寄り）
    { col: '#d49a6a', kind: 'wood', species: 'スギ' },
    { col: '#e6c192', kind: 'wood', species: 'スギ' },
    // 桧 2枚（明るく上品な紀州ヒノキ）
    { col: '#f2d9ad', kind: 'wood', species: 'ヒノキ' },
    { col: '#ead09e', kind: 'wood', species: 'ヒノキ' },
    // シイ 2枚（落ち着いた広葉樹ブラウン）
    { col: '#c4986a', kind: 'wood', species: 'ケヤキ' },
    { col: '#b5875a', kind: 'wood', species: 'ケヤキ' },
    // 桧の台形集成材 2枚（繊細な縦ストライプ集成木目）
    { col: '#efd3a2', kind: 'wood-laminated', species: 'ヒノキ' },
    { col: '#e5c590', kind: 'wood-laminated', species: 'ヒノキ' },
  ];

  const count = samples.length;
  const gap = 0.6;
  const boardW = Math.min(10, (w - 4 - gap * (count - 1)) / count);
  const totalBoardsW = boardW * count + gap * (count - 1);
  const startX = -totalBoardsW / 2 + boardW / 2;

  samples.forEach((s, i) => {
    const bx = startX + i * (boardW + gap);
    const holder = new THREE.Group();
    // 下端支点を中心に後方（-Z方向）へ傾ける
    holder.position.set(bx, y0, z0);
    holder.rotation.x = -tilt;

    if (s.kind === 'wood-laminated') {
      // wood-laminated は横縞テクスチャなので、板を横長で作ってZ軸90°回転し美しい縦ストライプ集成木目にする
      const geo = new THREE.BoxGeometry(boardLen, boardW, boardT);
      const mesh = new THREE.Mesh(geo, getMaterial(s.col, 'wood-laminated', s.species));
      mesh.position.set(0, boardLen / 2, 0);
      mesh.rotation.z = Math.PI / 2;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      holder.add(mesh);
    } else {
      const mesh = addBox(holder, boardW, boardLen, boardT, 0, boardLen / 2, 0, s.col, 'wood', s.species);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
    }

    g.add(holder);
  });

  return g;
}

/**
 * JASサンプル材（県内全社）
 * 実物仕様（W111×D60×H140）：県内JAS構造材生産工場の角材3本を刀掛けのように3段展示する木製什器＋下部パンフレット置き棚
 */
export function buildJasSampleAllRack(item: PlacedItem): THREE.Group {
  const g = new THREE.Group();
  const { w, h: d, z: H, color, material: sp } = item;
  const species = sp || 'スギ';
  const sideX = w * 0.36; // 左右支柱位置（角材が左右へ刀掛けのように突き出すバランス）
  const postW = 4.6;
  const postD = 6.2;
  const baseH = 4.8;
  const shelfTopY = Math.min(44, H * 0.32);

  // 1) 左右の安定フットベース＆立ち上がりスタンド支柱（床 y=0 に厳密接地）
  [-sideX, sideX].forEach((sx) => {
    // 前後に長い安定木製ベース脚
    addRoundedBox(g, postW + 1.4, baseH, d, sx, baseH / 2, 0, color, 'wood', species, 0.5);

    // メイン後支柱（ベースから上部ヘッダーまでわずかに後傾させて見やすく安定）
    const pBotBack = new THREE.Vector3(sx, baseH, -d * 0.14);
    const pTopBack = new THREE.Vector3(sx, H - 4, -d * 0.28);
    addRodBetween(g, pBotBack, pTopBack, postW * 0.54, postW * 0.5, color, 'wood', species, 12);
    // 支柱に厚みと重厚感を出す縦角柱フレーム
    addRoundedBox(g, postW, H - baseH - 2, postD, sx, baseH + (H - baseH - 2) / 2, -d * 0.22, color, 'wood', species, 0.5);

    // 後方への転倒防止斜め控え脚
    addRodBetween(
      g,
      new THREE.Vector3(sx, baseH, -d * 0.44),
      new THREE.Vector3(sx, H * 0.52, -d * 0.22),
      1.8,
      1.8,
      color,
      'wood',
      species,
      10
    );

    // 下部パンフレット棚を支える前脚支柱＆側板
    addRoundedBox(g, postW, shelfTopY - baseH, 4.5, sx, baseH + (shelfTopY - baseH) / 2, d * 0.36, color, 'wood', species, 0.45);
    addRoundedBox(
      g,
      2.6,
      shelfTopY - baseH - 4,
      d * 0.56,
      sx,
      baseH + (shelfTopY - baseH) / 2,
      d * 0.08,
      color,
      'wood',
      species,
      0.3
    );
  });

  // 左右フレームを繋ぐ上部ヘッダーボード＆背面横貫
  const innerSpan = sideX * 2;
  addRoundedBox(g, innerSpan + postW, 9.5, 2.6, 0, H - 5.5, -d * 0.22, color, 'wood-horizontal', species, 0.45);
  // ヘッダー正面のグリーン系JAS案内プレート
  addBox(g, innerSpan * 0.62, 5.2, 0.6, 0, H - 5.5, -d * 0.22 + 1.5, '#3b7d53', 'paper');
  // 背面中段・下段の横補強貫
  addRoundedBox(g, innerSpan, 4.5, 2.2, 0, H * 0.52, -d * 0.22, color, 'wood-horizontal', species, 0.3);
  addRoundedBox(g, innerSpan, 4.5, 2.2, 0, baseH + 7, -d * 0.22, color, 'wood-horizontal', species, 0.3);

  // 2) 刀掛け3段クレードル＆県内JAS構造材角材3本
  const tierYs = [H * 0.46, H * 0.65, H * 0.84];
  const beamSize = 11.5; // 立派なJAS構造材角材断面（11.5cm角）
  const beamLen = w * 0.96; // 左右スタンドから刀のように少し張り出す長さ
  const beamTones = [color, '#d8ad78', '#e3be8d']; // 工場・産地ごとの自然な紀州スギ色差

  tierYs.forEach((ty, idx) => {
    const beamZ = -d * 0.22 + 11.5 - idx * 1.4; // 下段ほどわずかに手前で3段すべてが見やすい刀掛け配置

    // 左右の刀掛けU字受け座（クレードル）
    [-sideX, sideX].forEach((sx) => {
      // 支柱から前方へ伸びる水平受け腕木
      addRoundedBox(g, postW * 0.92, 3.6, 17, sx, ty - beamSize / 2 - 1.8, beamZ - 4, color, 'wood', species, 0.4);
      // 刀掛けの前端ストッパー（角材が前へ落ちない立ち上がり爪）
      addRoundedBox(g, postW * 0.92, 6.4, 2.8, sx, ty - beamSize / 2 + 1.2, beamZ + beamSize / 2 + 1.6, color, 'wood', species, 0.5);
      // 後ろ側ストッパー
      addRoundedBox(g, postW * 0.92, 5.6, 2.6, sx, ty - beamSize / 2 + 0.8, beamZ - beamSize / 2 - 1.5, color, 'wood', species, 0.5);
    });

    // JAS構造材角材本体（両端にリアル年輪木口＋4側面に水平木目）
    const tone = beamTones[idx % beamTones.length];
    const sideMat = getMaterial(tone, 'wood-horizontal', species);
    const endMat = getMaterial(tone, 'wood-endgrain', species);
    const beamMats = [endMat, endMat, sideMat, sideMat, sideMat, sideMat];
    const beamMesh = new THREE.Mesh(new THREE.BoxGeometry(beamLen, beamSize, beamSize), beamMats);
    beamMesh.position.set(0, ty, beamZ);
    beamMesh.castShadow = true;
    beamMesh.receiveShadow = true;
    g.add(beamMesh);

    // 各角材の正面にJAS規格スタンプ風アクセント（緑の印字帯）
    addBox(g, 13, 3.4, 0.25, -14 + idx * 14, ty, beamZ + beamSize / 2 + 0.14, '#2f6f46', 'paper');
  });

  // 3) 下部パンフレット置き棚（手前傾斜トレイ＋こぼれ止めバー＋下段ストック棚＋パンフレット冊子群）
  const shelfW = innerSpan - postW;
  const shelfD = d * 0.62;
  const shelfZ = d * 0.08;

  // 下段ストック用フラット棚
  addRoundedBox(g, shelfW, 2.2, shelfD * 0.86, 0, baseH + 9, shelfZ, color, 'wood-horizontal', species, 0.35);

  // メインのパンフレット陳列棚（わずかに手前に傾斜した読み取りやすい展示台）
  const trayTilt = 0.14;
  const tray = addRoundedBox(g, shelfW, 2.4, shelfD, 0, shelfTopY - 3, shelfZ, color, 'wood-horizontal', species, 0.4);
  tray.rotation.x = trayTilt;

  // パンフレットが滑り落ちない前面木製リップバー
  addRoundedBox(g, shelfW, 5.2, 1.8, 0, shelfTopY - 3.2, shelfZ + shelfD / 2 - 0.5, color, 'wood-horizontal', species, 0.35);

  // 棚に並べられたA4パンフレット（3列×2色・紀州材PRパンフ＆工場紹介パンフ）
  const pamphCols = ['#ffffff', '#e6f4ea', '#fdf5e6', '#ffffff'];
  const colCount = 3;
  const colW = (shelfW - 14) / colCount;
  for (let i = 0; i < colCount; i++) {
    const px = -shelfW / 2 + 7 + colW / 2 + i * colW;
    // 平置き・少し立て掛けのパンフレット束
    const stack = addBox(g, Math.min(21, colW - 3), 2.6, 28, px, shelfTopY - 0.6, shelfZ + 1, pamphCols[i % pamphCols.length], 'paper');
    stack.rotation.x = trayTilt;
    // 表紙のグリーン帯アクセント
    const band = addBox(g, Math.min(18, colW - 6), 0.3, 7, px, shelfTopY + 1.0, shelfZ - 6, i === 1 ? '#b07b4f' : '#3b8d57', 'paper');
    band.rotation.x = trayTilt;
  }

  return g;
}

/**
 * JASサンプル（面取り角材＋長手木目＋左右リアル年輪断面＋木材傾斜にピタッと密着する黒金属スタンド）
 */
export function buildJasSample(item: PlacedItem): THREE.Group {
  const g = new THREE.Group();
  const { w, h: d, z: H, color, material: sp } = item;
  const standCol = '#26282c';
  const tilt = (25 * Math.PI) / 180; // 手前が低く奥が高い傾斜展示
  const basePlateH = 1.6;
  const frontSupportH = 4.5;
  const standD = Math.max(12, d * 1.25);

  // 木材中心Yを計算し、底面が正確に前後サポートへ乗るようにする
  const frontZ = standD * 0.36;
  const backZ = -standD * 0.36;
  const spanZ = frontZ - backZ;
  const backSupportH = frontSupportH + spanZ * Math.tan(tilt);

  // 左右2脚の精密黒スチールスタンド
  [-w * 0.32, w * 0.32].forEach((sx) => {
    addRoundedBox(g, 3.2, basePlateH, standD, sx, basePlateH / 2, 0, standCol, 'metal', '', 0.3);
    addBox(g, 3.0, frontSupportH, 2.2, sx, basePlateH + frontSupportH / 2, frontZ, standCol, 'metal');
    addBox(g, 3.0, backSupportH, 2.2, sx, basePlateH + backSupportH / 2, backZ, standCol, 'metal');
    // 斜め受けプレート（木材底面と完全平行に密着）
    const diagLen = Math.hypot(spanZ, backSupportH - frontSupportH) + 2;
    const cradle = addBox(
      g,
      3.4,
      1.2,
      diagLen,
      sx,
      basePlateH + (frontSupportH + backSupportH) / 2,
      0,
      standCol,
      'metal'
    );
    cradle.rotation.x = tilt;
    // 手前ズレ止めストッパー
    addBox(g, 3.4, 3.2, 1.4, sx, basePlateH + frontSupportH + 1.2, frontZ + 1.2, standCol, 'metal');
  });

  // 木材本体（+X/-Xに年輪断面、4側面に水平木目）
  const sideMat = getMaterial(color, 'wood-horizontal', sp);
  const endMat = getMaterial(color, 'wood-endgrain', sp);
  const mats = [endMat, endMat, sideMat, sideMat, sideMat, sideMat];

  const woodCenterY = basePlateH + (frontSupportH + backSupportH) / 2 + 0.6 + (H / 2) / Math.cos(tilt);
  const woodGeo = new THREE.BoxGeometry(w, H, d);
  const woodMesh = new THREE.Mesh(woodGeo, mats);
  woodMesh.position.set(0, woodCenterY, 0);
  woodMesh.rotation.x = tilt;
  woodMesh.castShadow = true;
  woodMesh.receiveShadow = true;
  g.add(woodMesh);

  return g;
}

/**
 * 木の玉プール（安全な丸みのある3段ヒノキ円形木枠＋自然な色バリエーションの立体ヒノキ木の玉220個）
 */
export function buildWoodBallPool(item: PlacedItem): THREE.Group {
  const g = new THREE.Group();
  const { w, h: d, z: H, color, material: sp } = item;
  const outerR = Math.min(w, d) / 2;
  const wallT = Math.max(4.5, outerR * 0.085);
  const innerR = outerR - wallT;
  const woodMat = getMaterial(color, 'wood-horizontal', sp);

  // 底板
  addCylinder(g, outerR, outerR, 2, 0, 1, 0, color, 'wood', sp, 40);

  // 3段構成の安全面取り木枠
  const ringShape = new THREE.Shape();
  ringShape.absarc(0, 0, outerR, 0, Math.PI * 2, false);
  const hole = new THREE.Path();
  hole.absarc(0, 0, innerR, 0, Math.PI * 2, true);
  ringShape.holes.push(hole);

  const tierH = H / 3;
  const slabH = tierH * 0.86;
  const ringGeo = new THREE.ExtrudeGeometry(ringShape, {
    depth: slabH,
    curveSegments: 48,
    bevelEnabled: true,
    bevelThickness: 0.7,
    bevelSize: 0.6,
    bevelSegments: 3,
  });
  ringGeo.rotateX(-Math.PI / 2);

  for (let i = 0; i < 3; i++) {
    const ring = new THREE.Mesh(ringGeo, woodMat);
    ring.position.y = i * tierH + 0.7;
    ring.castShadow = true;
    ring.receiveShadow = true;
    g.add(ring);
  }

  // 内部の木の玉ベース層
  const fillY = H * 0.64;
  addCylinder(g, innerR, innerR, fillY, 0, fillY / 2, 0, '#d8b486', 'wood', sp, 36);

  // 立体的なヒノキ・スギの木の玉（自然な色幅つき InstancedMesh）
  const ballR = Math.max(3.2, Math.min(4.8, innerR * 0.064));
  const ballGeo = new THREE.SphereGeometry(ballR, 14, 12);
  const ballMat = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    roughness: 0.58,
    metalness: 0.02,
  });

  const positions: THREE.Vector3[] = [];
  const step = ballR * 1.75;
  for (let gx = -innerR + ballR; gx <= innerR - ballR; gx += step) {
    for (let gz = -innerR + ballR; gz <= innerR - ballR; gz += step) {
      const seed = Math.sin(gx * 12.9898 + gz * 78.233) * 43758.5453;
      const frac1 = seed - Math.floor(seed);
      const frac2 = seed * 1.7 - Math.floor(seed * 1.7);
      const bx = gx + (frac1 - 0.5) * ballR * 0.45;
      const bz = gz + (frac2 - 0.5) * ballR * 0.45;
      const dist = Math.hypot(bx, bz);
      if (dist <= innerR - ballR * 0.85) {
        // 中央がわずかにこんもりする自然な玉の山
        const dome = (1 - dist / innerR) * ballR * 0.7;
        const by = fillY + ballR * 0.45 + frac1 * ballR * 0.55 + dome;
        positions.push(new THREE.Vector3(bx, by, bz));
      }
    }
  }

  const inst = new THREE.InstancedMesh(ballGeo, ballMat, positions.length);
  inst.castShadow = true;
  inst.receiveShadow = true;
  const dummy = new THREE.Object3D();
  const palette = [
    new THREE.Color('#f7e2be'),
    new THREE.Color('#efd0a0'),
    new THREE.Color('#e3ba86'),
    new THREE.Color('#f2d6ab'),
  ];
  positions.forEach((pos, idx) => {
    dummy.position.copy(pos);
    dummy.updateMatrix();
    inst.setMatrixAt(idx, dummy.matrix);
    inst.setColorAt(idx, palette[idx % palette.length]);
  });
  inst.instanceMatrix.needsUpdate = true;
  if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
  g.add(inst);

  return g;
}

/**
 * ソマノベース『MODORINAE for BUSINESS（戻り苗）』
 * 特徴：紀州ヒノキのオープン階段什器＋ヒノキ無垢木鉢プランター×24＋自然なしなりのどんぐり幼木
 */
export function buildModorinae(item: PlacedItem): THREE.Group {
  const g = new THREE.Group();
  const { w, h: d, z: H, color, material: sp } = item;
  const steps = 4;
  const stepD = d / steps;
  const sideThick = 2.6;

  // 左右の階段型ヒノキ側板（rotateY(+90°)に合わせて Shape.x に -z を指定し法線を正常維持）
  const sideShape = new THREE.Shape();
  sideShape.moveTo(d / 2, 0);
  sideShape.lineTo(-d / 2, 0);
  for (let i = steps - 1; i >= 0; i--) {
    const zFront = -d / 2 + (i + 1) * stepD;
    const zBack = -d / 2 + i * stepD;
    const yTop = (H / steps) * (steps - i);
    sideShape.lineTo(-zFront, yTop);
    sideShape.lineTo(-zBack, yTop);
  }
  sideShape.closePath();

  const sideGeo = new THREE.ExtrudeGeometry(sideShape, {
    depth: sideThick,
    bevelEnabled: true,
    bevelSize: 0.3,
    bevelThickness: 0.3,
    bevelSegments: 2,
  });
  sideGeo.rotateY(Math.PI / 2);
  const woodMat = getMaterial(color, 'wood', sp);
  [-w / 2, w / 2 - sideThick].forEach((sx) => {
    const m = new THREE.Mesh(sideGeo, woodMat);
    m.position.x = sx;
    m.castShadow = true;
    m.receiveShadow = true;
    g.add(m);
  });

  // 葉の曲面ジオメトリ（共有）
  const leafShape = new THREE.Shape();
  leafShape.moveTo(0, 0);
  leafShape.quadraticCurveTo(2.4, 2.2, 0, 5.2);
  leafShape.quadraticCurveTo(-2.4, 2.2, 0, 0);
  const leafGeo = new THREE.ShapeGeometry(leafShape, 8);
  const leafMat1 = new THREE.MeshStandardMaterial({ color: '#43a05b', roughness: 0.7, side: THREE.DoubleSide });
  const leafMat2 = new THREE.MeshStandardMaterial({ color: '#63bc74', roughness: 0.65, side: THREE.DoubleSide });

  for (let i = 0; i < steps; i++) {
    const stepH = (H / steps) * (steps - i);
    const sz = -d / 2 + stepD / 2 + i * stepD;
    // ヒノキ段板＋前面幕板
    addRoundedBox(g, w - sideThick * 2, 2.4, stepD - 0.6, 0, stepH - 1.2, sz, color, 'wood-horizontal', sp, 0.3);
    addBox(g, w - sideThick * 2, 6, 1.8, 0, stepH - 4, sz + stepD / 2 - 1.2, color, 'wood-horizontal', sp);

    // 1段につき6個のヒノキ木鉢＋どんぐり幼木
    const cols = 6;
    const gap = (w - sideThick * 2) / (cols + 0.6);
    for (let j = 0; j < cols; j++) {
      const px = -(w - sideThick * 2) / 2 + gap * (j + 0.8);
      const potH = 6.2;
      const potW = Math.min(7.5, gap * 0.72);
      // 戻り苗のヒノキ無垢木鉢プランター
      addRoundedBox(g, potW, potH, potW, px, stepH + potH / 2, sz, '#efd4a6', 'wood', 'ヒノキ', 0.6);
      // 培養土
      addBox(g, potW - 1.4, 0.8, potW - 1.4, px, stepH + potH - 0.1, sz, '#3d2c20', 'matte');
      // 細長い幹（わずかに個体差の傾き）
      const stemH = 7.5 + ((i * 5 + j * 3) % 4) * 1.1;
      const leanX = (((i + j) % 3) - 1) * 0.6;
      const topStem = new THREE.Vector3(px + leanX, stepH + potH + stemH, sz);
      addRodBetween(g, new THREE.Vector3(px, stepH + potH, sz), topStem, 0.4, 0.55, '#5c4033', 'wood', '', 8);

      // 4〜5枚の若葉を放射状に開く
      for (let k = 0; k < 5; k++) {
        const ang = (k / 5) * Math.PI * 2 + i * 0.5 + j * 0.7;
        const leaf = new THREE.Mesh(leafGeo, k % 2 === 0 ? leafMat1 : leafMat2);
        leaf.position.set(
          topStem.x,
          topStem.y - (k < 2 ? 1.8 : 0.2),
          topStem.z
        );
        leaf.rotation.order = 'YXZ';
        leaf.rotation.y = ang;
        leaf.rotation.x = 0.75 + (k % 2) * 0.28;
        leaf.castShadow = true;
        g.add(leaf);
      }
    }
  }
  return g;
}

/**
 * パンフレットラック（5段斜めポケット＋白パンフレット）
 */
export function buildPamphletRack(item: PlacedItem): THREE.Group {
  const g = new THREE.Group();
  const { w, h: d, z: H, color, material: sp } = item;
  const isMetal = sp.includes('金属');
  const rCol = isMetal && color.toLowerCase() === '#cccccc' ? '#c8cdd2' : color;
  const rKind = isMetal ? 'metal' : 'wood';
  const sideW = Math.max(2, w * 0.06);

  // 左右側板（わずかに後傾する美しいシルエット）
  addRoundedBox(g, sideW, H, d * 0.88, -w / 2 + sideW / 2, H / 2, 0, rCol, rKind, sp, 0.4);
  addRoundedBox(g, sideW, H, d * 0.88, w / 2 - sideW / 2, H / 2, 0, rCol, rKind, sp, 0.4);
  // 安定ベース底板
  addRoundedBox(g, w + 2, 2.8, d, 0, 1.4, 0, rCol, rKind, sp, 0.4);

  const slots = 5;
  const gap = (H - 18) / slots;
  for (let i = 0; i < slots; i++) {
    const sy = 14 + i * gap;
    const back = addBox(g, w - sideW * 2, gap * 0.86, 1.6, 0, sy + gap * 0.42, -d * 0.06, rCol, rKind, sp);
    back.rotation.x = -0.22;
    addBox(g, w - sideW * 2, 4.5, 1.6, 0, sy + 2.2, d * 0.16, rCol, rKind, sp);
    const paper = addBox(g, w * 0.76, gap * 0.82, 1.2, 0, sy + gap * 0.46, d * 0.04, '#ffffff', 'paper');
    paper.rotation.x = -0.22;
    // パンフレット表紙のカラー帯
    const band = addBox(g, w * 0.68, 3.2, 1.35, 0, sy + gap * 0.7, d * 0.01, '#46b272', 'matte');
    band.rotation.x = -0.22;
  }
  return g;
}

/**
 * アトリエやどり『マルシェ屋台（MARCHE STAND）』
 * 実物仕様：紀州ヒノキ・スギ白木フレーム＋アジャスター脚＋天板下陳列棚＋無地アイボリー帆布タープ屋根
 */
export function buildMarcheStall(item: PlacedItem): THREE.Group {
  const g = new THREE.Group();
  const { w, h: d, z: H, color, material: sp } = item;
  const counterY = H * 0.45; // 天板高さ約83cm
  const postW = 4.2;
  const tableW = Math.min(w, w - 4);
  const tableD = Math.min(d * 0.78, d - 12);
  const ix = tableW / 2 - postW / 2 - 2;
  const iz = tableD / 2 - postW / 2 - 2;

  // 4本の通し木柱（白木仕上げ、奥が高く手前が少し下がる片流れ屋根フレーム）＋床アジャスター
  const backRoofY = H - 2;
  const frontRoofY = H - 15;
  [-ix, ix].forEach((lx) => {
    addRoundedBox(g, postW, backRoofY - 1.5, postW, lx, 1.5 + (backRoofY - 1.5) / 2, -iz, color, 'wood', sp, 0.4);
    addRoundedBox(g, postW, frontRoofY - 1.5, postW, lx, 1.5 + (frontRoofY - 1.5) / 2, iz, color, 'wood', sp, 0.4);
    // 床アジャスター脚
    addCylinder(g, 1.6, 1.8, 1.6, lx, 0.8, -iz, '#333333', 'matte', '', 12);
    addCylinder(g, 1.6, 1.8, 1.6, lx, 0.8, iz, '#333333', 'matte', '', 12);
    // ノブボルト（工具不要組立の特徴的ディテール）
    const knob = addCylinder(g, 1.6, 1.6, 1.2, lx + Math.sign(lx) * (postW / 2 + 0.6), counterY - 6, iz, '#a66b46', 'wood', 'サクラ', 12);
    knob.rotation.z = Math.PI / 2;
  });

  // 天板下の貫＆陳列棚（斜めPOP・商品陳列にも使える実物の2段構造）
  addRoundedBox(g, tableW - 6, 2.2, tableD - 6, 0, counterY * 0.42, 0, color, 'wood-horizontal', sp, 0.35);
  // 背面・側面の軽やかな補強貫
  addBox(g, tableW - 6, 5.5, 1.8, 0, counterY - 5, -iz, color, 'wood-horizontal', sp);
  addBox(g, tableW - 6, 5.5, 1.8, 0, counterY - 5, iz, color, 'wood-horizontal', sp);
  addBox(g, 1.8, 5.5, tableD - 6, -ix, counterY - 5, 0, color, 'wood-horizontal', sp);
  addBox(g, 1.8, 5.5, tableD - 6, ix, counterY - 5, 0, color, 'wood-horizontal', sp);

  // 前面のすっきりした木製腰板パネル（下を少し空けた軽快なモバイル屋台デザイン）
  const frontPanelH = counterY * 0.52;
  addRoundedBox(g, tableW - 4, frontPanelH, 1.6, 0, counterY - frontPanelH / 2 - 2, iz + postW / 2 - 0.4, color, 'wood-horizontal', sp, 0.3);

  // カウンター天板（実物仕様：厚さ1.5〜2.2cmのすっきりした白木無垢天板）
  addRoundedBox(g, tableW + 2, 2.4, tableD + 2, 0, counterY + 1.2, 0, color, 'wood-horizontal', sp, 0.5);

  // 屋根フレームの桁＆垂木
  const overhangZ = (d - tableD) / 2;
  addRodBetween(g, new THREE.Vector3(-ix - 3, backRoofY, -iz), new THREE.Vector3(ix + 3, backRoofY, -iz), 1.8, 1.8, color, 'wood', sp);
  addRodBetween(g, new THREE.Vector3(-ix - 3, frontRoofY, iz), new THREE.Vector3(ix + 3, frontRoofY, iz), 1.8, 1.8, color, 'wood', sp);
  [-ix, 0, ix].forEach((lx) => {
    addRodBetween(
      g,
      new THREE.Vector3(lx, backRoofY, -iz - overhangZ),
      new THREE.Vector3(lx, frontRoofY, iz + overhangZ),
      1.6,
      1.6,
      color,
      'wood',
      sp
    );
  });

  // 無地アイボリー（生成り）帆布タープ屋根（実物忠実・厚み付きで下から見上げても透けない）
  const roofDz = iz * 2 + overhangZ * 2 + 4;
  const roofDy = backRoofY - frontRoofY;
  const roofLen = Math.hypot(roofDz, roofDy);
  const roofTilt = Math.atan2(roofDy, roofDz);
  const roofGeo = new THREE.BoxGeometry(w, 1.2, roofLen, 1, 1, 14);
  const posAttr = roofGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const zVal = posAttr.getZ(i);
    const norm = zVal / (roofLen / 2);
    const sag = -(1 - norm * norm) * 1.4;
    posAttr.setY(i, posAttr.getY(i) + sag);
  }
  roofGeo.computeVertexNormals();
  const ivoryCanvasMat = getMaterial('#f5efe1', 'canvas-ivory');
  const roofMesh = new THREE.Mesh(roofGeo, ivoryCanvasMat);
  roofMesh.position.set(0, (backRoofY + frontRoofY) / 2 + 2.0, 0);
  roofMesh.rotation.x = roofTilt;
  roofMesh.castShadow = true;
  roofMesh.receiveShadow = true;
  g.add(roofMesh);

  // 同色アイボリー帆布の控えめな前面垂れ（軒先処理）
  const valance = new THREE.Mesh(new THREE.BoxGeometry(w, 8.5, 0.9), ivoryCanvasMat);
  valance.position.set(0, frontRoofY - 3.0, iz + overhangZ + 1.8);
  valance.castShadow = true;
  g.add(valance);

  return g;
}

/**
 * 壁掛けパネル（A1縦など：イーゼルや脚はなく、紙パネルが指定した高さで壁に掛かっているだけ）
 * 地面からパネル上端までの高さ = item.topElevation ?? Math.max(item.z + 90, 180)
 */
export function buildWallPanel(item: PlacedItem): THREE.Group {
  const g = new THREE.Group();
  const { w, z: H, color, topElevation } = item;
  const topY = Math.max(H, topElevation ?? 180);
  const centerY = topY - H / 2;
  const thick = 0.8; // 紙・薄型スチレンパネルの厚み（両面から見ても透けない）

  const baseCol =
    color && color.toLowerCase() !== '#e8c396' ? color : '#ffffff';

  // パネル本体（紙が壁にフラットに掛かっているシンプルな表現）
  const sheet = addBox(g, w, H, thick, 0, centerY, 0, baseCol, 'paper');
  sheet.castShadow = true;
  sheet.receiveShadow = true;

  // ポスター紙面らしい控えめなレイアウト表現（正面 +Z 側）
  const accentCol = '#2f8c55';
  // 上部タイトル帯
  addBox(g, w * 0.86, Math.max(4, H * 0.085), 0.15, 0, topY - H * 0.11, thick / 2 + 0.08, accentCol, 'paper');
  // 本文・写真エリア風の淡いレイアウト枠
  addBox(g, w * 0.84, H * 0.36, 0.12, 0, topY - H * 0.38, thick / 2 + 0.07, '#eef4ec', 'paper');
  addBox(g, w * 0.78, Math.max(2, H * 0.025), 0.12, 0, topY - H * 0.64, thick / 2 + 0.07, '#d4d8d2', 'paper');
  addBox(g, w * 0.66, Math.max(2, H * 0.025), 0.12, -w * 0.06, topY - H * 0.7, thick / 2 + 0.07, '#d4d8d2', 'paper');
  addBox(g, w * 0.72, Math.max(2, H * 0.025), 0.12, -w * 0.03, topY - H * 0.76, thick / 2 + 0.07, '#d4d8d2', 'paper');

  return g;
}

/**
 * 展示パネル（床 y=0 に厳密接地する木製A型イーゼル＋受け桟＋白展示パネル）
 */
export function buildEaselPanel(item: PlacedItem): THREE.Group {
  const g = new THREE.Group();
  const { w, h: d, z: H, color, material: sp } = item;
  const legR = 1.8;
  const topY = H - 2;
  const topZ = -d * 0.1;
  const frontZ = d * 0.44;
  const backZ = -d * 0.44;
  const frontX = w * 0.36;

  // 前脚2本・後脚1本（頂点ヒンジから床 y=0 まで厳密接続）
  const pTopL = new THREE.Vector3(-frontX * 0.45, topY, topZ);
  const pTopR = new THREE.Vector3(frontX * 0.45, topY, topZ);
  const pTopC = new THREE.Vector3(0, topY, topZ);
  const pFootFL = new THREE.Vector3(-frontX, 0, frontZ);
  const pFootFR = new THREE.Vector3(frontX, 0, frontZ);
  const pFootB = new THREE.Vector3(0, 0, backZ);

  addRodBetween(g, pFootFL, pTopL, legR, legR, color, 'wood', sp);
  addRodBetween(g, pFootFR, pTopR, legR, legR, color, 'wood', sp);
  addRodBetween(g, pFootB, pTopC, legR, legR, color, 'wood', sp);
  addRodBetween(g, pTopL, pTopR, legR * 0.9, legR * 0.9, color, 'wood', sp);

  // 開き止め水平金具（前脚35%位置〜後脚35%位置）
  const frontMid = new THREE.Vector3().lerpVectors(
    new THREE.Vector3(0, 0, frontZ),
    pTopC,
    0.34
  );
  const backMid = new THREE.Vector3().lerpVectors(pFootB, pTopC, 0.34);
  addRodBetween(g, frontMid, backMid, 0.65, 0.65, '#4b5056', 'metal', '', 8);

  // 受け桟（前脚の38%高さに正確に水平固定）
  const ledgeT = 0.38;
  const ledgeY = topY * ledgeT;
  const ledgeZ = frontZ + (topZ - frontZ) * ledgeT;
  const frontTilt = Math.atan2(frontZ - topZ, topY);
  const ledge = addRoundedBox(g, w, 3.2, 6, 0, ledgeY, ledgeZ + 2.2, color, 'wood-horizontal', sp, 0.4);
  ledge.rotation.x = -frontTilt;

  // 展示パネル本体（受け桟の上面に沿ってピッタリ乗る）
  const panelW = w * 0.92;
  const panelH = Math.min(H * 0.56, panelW * 1.414);
  const panelGroup = new THREE.Group();
  panelGroup.position.set(0, ledgeY + 1.6, ledgeZ + 2.8);
  panelGroup.rotation.x = -frontTilt;
  addRoundedBox(panelGroup, panelW, panelH, 1.8, 0, panelH / 2, 0, '#ffffff', 'paper', '', 0.3);
  // 紀州材グリーン見出し帯
  addBox(panelGroup, panelW * 0.88, 6.5, 2.0, 0, panelH - 8, 0.1, '#2f8c55', 'matte');
  g.add(panelGroup);

  return g;
}

/**
 * タペストリー
 */
export function buildTapestry(item: PlacedItem): THREE.Group {
  const g = new THREE.Group();
  const { w, z: H, color } = item;
  const poleR = 1.8;
  const accentCol = color && color.toLowerCase() !== '#e8c396' ? color : '#7a4b23';
  addCylinder(g, poleR, poleR, w, 0, H - poleR, 0, '#2c2520', 'metal', '', 14).rotation.z = Math.PI / 2;
  addCylinder(g, poleR * 0.8, poleR * 0.8, w * 0.92, 0, 14, 0, '#b5b5b5', 'metal', '', 14).rotation.z = Math.PI / 2;
  addBox(g, w * 0.92, H - 18, 1.0, 0, (H + 14) / 2 - 2, 0, '#fdfcf9', 'paper');
  addBox(g, w * 0.84, 16, 1.3, 0, H - 24, 0.2, accentCol, 'matte');
  return g;
}

/**
 * 積み木ボックス（玩具汎用）
 */
export function buildToyBox(item: PlacedItem): THREE.Group {
  const g = new THREE.Group();
  const { w, h: d, z: H, color, material: sp } = item;
  const t = Math.max(2.5, Math.min(w, d) * 0.05);
  addBox(g, w, t, d, 0, t / 2, 0, color, 'wood', sp);
  addBox(g, w, H, t, 0, H / 2, -d / 2 + t / 2, color, 'wood', sp);
  addBox(g, w, H, t, 0, H / 2, d / 2 - t / 2, color, 'wood', sp);
  addBox(g, t, H, d - t * 2, -w / 2 + t / 2, H / 2, 0, color, 'wood', sp);
  addBox(g, t, H, d - t * 2, w / 2 - t / 2, H / 2, 0, color, 'wood', sp);

  const bs = Math.min(w, d) * 0.22;
  if (bs > 4) {
    addRoundedBox(g, bs, bs, bs, -w * 0.16, t + bs / 2, -d * 0.12, '#e76f51', 'wood', '', 0.8);
    const b2 = addRoundedBox(g, bs, bs, bs, w * 0.14, t + bs / 2, d * 0.12, '#457b9d', 'wood', '', 0.8);
    b2.rotation.y = 0.4;
    const b3 = addRoundedBox(g, bs, bs, bs, 0, t + bs * 1.5, 0, '#46b272', 'wood', '', 0.8);
    b3.rotation.y = -0.3;
  }
  return g;
}

/**
 * ラグ（円形・楕円カーペット）
 */
export function buildRug(item: PlacedItem): THREE.Group {
  const g = new THREE.Group();
  const { w, h: d, color } = item;
  const mesh = addCylinder(g, 0.5, 0.5, 1.4, 0, 0.7, 0, color, 'carpet', '', 40);
  mesh.scale.set(w, 1, d);
  mesh.castShadow = false;
  return g;
}

/**
 * 共通ヘルパー：32インチ液晶ディスプレイ本体（薄型マットブラックベゼル＋紀州材PR画面表示＋背面VESA部）
 */
function buildMonitorScreen(w: number, screenH: number, bodyCol: string): THREE.Group {
  const sg = new THREE.Group();
  const frameCol = bodyCol || '#26292e';
  const bezel = 1.4;
  const bodyT = 2.6;

  // 外枠ベゼル本体
  addRoundedBox(sg, w, screenH, bodyT, 0, 0, 0, frameCol, 'matte', '', 0.45);
  // 背面VESAマウント凸部
  addRoundedBox(sg, w * 0.38, screenH * 0.42, 1.8, 0, 0, -bodyT / 2 - 0.8, '#1e2024', 'matte', '', 0.3);

  // 液晶パネル表示面（紀州材PR動画・スライド風の爽やかな表示）
  const innerW = w - bezel * 2;
  const innerH = screenH - bezel * 2 - 0.8;
  addBox(sg, innerW, innerH, 0.25, 0, 0.3, bodyT / 2 + 0.08, '#f6f3e8', 'paper');
  // 上部グリーン見出し帯
  addBox(sg, innerW * 0.9, innerH * 0.16, 0.12, 0, innerH * 0.34, bodyT / 2 + 0.2, '#3a965e', 'paper');
  // 中央に森・紀州材写真風ビジュアル＋説明ライン
  addBox(sg, innerW * 0.44, innerH * 0.56, 0.12, -innerW * 0.22, -innerH * 0.1, bodyT / 2 + 0.2, '#cfe5d2', 'paper');
  addBox(sg, innerW * 0.36, innerH * 0.08, 0.12, innerW * 0.24, innerH * 0.08, bodyT / 2 + 0.2, '#b9783a', 'paper');
  addBox(sg, innerW * 0.36, innerH * 0.05, 0.12, innerW * 0.24, -innerH * 0.05, bodyT / 2 + 0.2, '#b0a492', 'paper');
  addBox(sg, innerW * 0.3, innerH * 0.05, 0.12, innerW * 0.21, -innerH * 0.16, bodyT / 2 + 0.2, '#b0a492', 'paper');
  addBox(sg, innerW * 0.34, innerH * 0.05, 0.12, innerW * 0.23, -innerH * 0.27, bodyT / 2 + 0.2, '#b0a492', 'paper');
  // 下部電源LEDインジケーター
  addCylinder(sg, 0.35, 0.35, 0.2, w / 2 - 3.5, -screenH / 2 + 0.7, bodyT / 2 + 0.1, '#46b272', 'matte', '', 10).rotation.x = Math.PI / 2;

  return sg;
}

/**
 * 展示会備品『モニター』（32インチ据置型・机や棚の上に直接配置可能）
 */
export function buildMonitor(item: PlacedItem): THREE.Group {
  const g = new THREE.Group();
  const { w, h: d, z: H, color } = item;
  const col = color && color.toLowerCase() !== '#e8c396' ? color : '#2b2e33';

  const screenH = Math.min(H * 0.84, w * 0.575);
  const standBaseH = 1.4;
  const neckH = Math.max(4, H - screenH);
  const screenCenterY = H - screenH / 2;

  // 薄型フラット台座（底面 y=0 厳密接地）
  addRoundedBox(g, Math.min(w * 0.44, 34), standBaseH, Math.min(d, 22), 0, standBaseH / 2, 0, col, 'metal', '', 0.35);

  // ネック支柱（台座後部から液晶背面へ斜め接続）
  const neckZ = -d * 0.12;
  addRodBetween(
    g,
    new THREE.Vector3(0, standBaseH, neckZ - 2),
    new THREE.Vector3(0, screenCenterY, neckZ + 0.5),
    2.2,
    2.6,
    col,
    'metal',
    '',
    12
  );

  // 32インチ液晶画面本体
  const screen = buildMonitorScreen(w, screenH, col);
  screen.position.set(0, screenCenterY, neckZ + 2.8);
  g.add(screen);

  return g;
}

/**
 * 展示会備品『モニターラック』（32インチモニター＋3段棚付きスチールラック＋4輪キャスター・全高150cm＝モニター上端）
 */
export function buildMonitorRack(item: PlacedItem): THREE.Group {
  const g = new THREE.Group();
  const { w, h: d, z: H, color } = item;
  const steelCol = color && color.toLowerCase() !== '#e8c396' ? color : '#30343a';
  const shelfCol = '#3b4048';

  const casterR = 2.6;
  const casterTotalH = casterR * 2 + 1.4; // 約6.6cm
  const screenH = Math.min(43, w * 0.575); // 32インチ16:9の画面高（約42cm）
  const screenTopY = H; // 全高150cmがモニター上部
  const screenCenterY = screenTopY - screenH / 2;
  const screenBotY = screenTopY - screenH;

  const postR = 1.3;
  const ix = w / 2 - 2.6;
  const iz = d / 2 - 2.6;
  const lowerRackH = Math.max(60, screenBotY - 10); // 下部3段ラック部の高さ（約95〜98cm）

  // 1) 4輪キャスター（床 y=0 厳密接地）
  [
    [-ix, -iz],
    [ix, -iz],
    [-ix, iz],
    [ix, iz],
  ].forEach(([cx, cz]) => {
    // ゴムキャスター輪
    const wheel = addCylinder(g, casterR, casterR, 1.8, cx, casterR, cz, '#1c1e22', 'matte', '', 18);
    wheel.rotation.z = Math.PI / 2;
    // キャスターフォーク金具＆取付プレート
    addBox(g, 2.8, casterR * 1.15, 2.6, cx, casterR * 1.45, cz, '#8c949e', 'metal');
    addBox(g, 4.0, 0.9, 4.0, cx, casterTotalH - 0.45, cz, '#68707a', 'metal');
  });

  // 2) 4本のスチールラック支柱（前2本は下部ラック天面まで、後2本はモニター固定部まで立ち上がる）
  [-ix, ix].forEach((px) => {
    // 前支柱（キャスター上〜下部3段目棚まで）
    addCylinder(
      g,
      postR,
      postR,
      lowerRackH - casterTotalH,
      px,
      casterTotalH + (lowerRackH - casterTotalH) / 2,
      iz,
      steelCol,
      'metal',
      '',
      16
    );
    // 後支柱（キャスター上〜モニターマウント上部まで1本通し）
    const backPostTop = screenCenterY + screenH * 0.25;
    addCylinder(
      g,
      postR,
      postR,
      backPostTop - casterTotalH,
      px,
      casterTotalH + (backPostTop - casterTotalH) / 2,
      -iz,
      steelCol,
      'metal',
      '',
      16
    );
  });

  // 3) 下部の3段スチール棚板（機材・PC・パンフレット収納用）
  const shelfRatios = [0.14, 0.56, 0.98];
  const shelfThick = 2.0;
  shelfRatios.forEach((r) => {
    const sy = casterTotalH + (lowerRackH - casterTotalH) * r;
    // 棚板本体（周囲にスチールフレーム縁取り）
    addRoundedBox(g, w - 1.6, shelfThick, d - 1.6, 0, sy, 0, shelfCol, 'metal', '', 0.35);
    // ワイヤーメッシュ風の繊細な横リブアクセント
    addBox(g, w - 4, 0.6, d - 4, 0, sy + shelfThick / 2 + 0.1, 0, '#4a505a', 'metal');
  });

  // 4) モニター固定用VESA横バー＆縦マウントブラケット（後支柱2本にしっかり固定）
  const mountZ = -iz + postR + 1.4;
  addBox(g, ix * 2 + 2, 3.6, 2.0, 0, screenCenterY + 6, mountZ, '#22252a', 'metal');
  addBox(g, ix * 2 + 2, 3.6, 2.0, 0, screenCenterY - 6, mountZ, '#22252a', 'metal');
  [-11, 11].forEach((bx) => {
    addBox(g, 2.4, 20, 1.6, bx, screenCenterY, mountZ + 1.2, '#1c1e22', 'metal');
  });

  // 5) 32インチ液晶モニター本体（上端がちょうど y = H = 150cm）
  const screen = buildMonitorScreen(w, screenH, '#26292e');
  screen.position.set(0, screenCenterY, mountZ + 3.4);
  g.add(screen);

  return g;
}

/**
 * 床材（Jパネル・木製マット等）
 */
export function buildFloorPanel(item: PlacedItem): THREE.Group {
  const g = new THREE.Group();
  const { w, h: d, z: H, color, material: sp } = item;
  const thick = Math.max(1, H || 2);
  const mesh = addBox(g, w, thick, d, 0, thick / 2, 0, color, 'wood-horizontal', sp);
  mesh.castShadow = false;
  return g;
}
