import * as THREE from 'three';
import { PlacedItem } from '../../types/layout';
import { getMaterial } from '../textures';
import { addBox, addCylinder, addRodBetween, addRoundedBox } from './furniture';

/**
 * 天板詳細レイアウト用の小物（雑貨）専用3Dモデリング群
 * LatheGeometry（回転体）・面取り無垢木・透明アクリル・内部印刷カード・ミニチュア眼鏡等で実物感高く造形
 */
export function buildZakkaModel(item: PlacedItem): THREE.Group {
  const { name, w, h: d, z: H, color, material: sp } = item;

  if (name.includes('商品名札')) {
    return buildNamePlate(w, d, H, color);
  }
  if (name === '森ガチャ') {
    return buildMoriGacha(w, d, H, color, sp);
  }
  if (name.includes('ボールペン')) {
    return buildBallpointPen(w, d, H, color, sp);
  }
  if (name === 'パソコン台') {
    return buildPcStand(w, d, H, color, sp);
  }
  if (name === 'POP（A4）') {
    return buildPopA4(w, d, H, color);
  }
  if (name === '眼鏡スタンド') {
    return buildGlassesStand(w, d, H, color, sp);
  }
  if (name.includes('森の精霊')) {
    return buildForestSpirit(w, d, H, color, sp);
  }
  if (name.includes('つみきゅスリム')) {
    return buildTsumikyu(w, d, H, color, sp, true);
  }
  if (name.includes('つみきゅ')) {
    return buildTsumikyu(w, d, H, color, sp, false);
  }
  if (name.includes('オルゴールカー')) {
    return buildMusicCar(w, d, H, color, sp);
  }
  if (name.includes('オルゴールトレイン')) {
    return buildMusicTrain(w, d, H, color, sp);
  }
  if (name.includes('オルゴールトラック')) {
    return buildMusicTruck(w, d, H, color, sp);
  }

  const g = new THREE.Group();
  addRoundedBox(g, w, Math.max(1, H), d, 0, Math.max(1, H) / 2, 0, color, 'wood', sp, 0.4);
  return g;
}

/**
 * 商品名札（面取りL字木製ベース＋台形側面＋斜め透明アクリル＋内部の白いプライスカード）
 */
function buildNamePlate(w: number, d: number, H: number, color: string): THREE.Group {
  const g = new THREE.Group();
  const woodCol = color || '#5c4033';
  const backT = Math.min(1.4, d * 0.28);
  const stopH = Math.max(1.1, H * 0.14);
  const stopD = Math.max(1.0, d * 0.18);

  // 底板・背板・手前ストッパー
  addRoundedBox(g, w, 1.1, d, 0, 0.55, 0, woodCol, 'wood', '', 0.2);
  addRoundedBox(g, w, H, backT, 0, H / 2, -d / 2 + backT / 2, woodCol, 'wood', '', 0.2);
  addRoundedBox(g, w, stopH, stopD, 0, stopH / 2, d / 2 - stopD / 2, woodCol, 'wood', '', 0.2);

  // 左右の台形側板（rotateY(+90°)に合わせて Shape.x に -z を指定）
  const sideShape = new THREE.Shape();
  sideShape.moveTo(d / 2, 0);
  sideShape.lineTo(-d / 2, 0);
  sideShape.lineTo(-d / 2, stopH);
  sideShape.lineTo(-(d / 2 - stopD), stopH);
  sideShape.lineTo(-(-d / 2 + backT), H);
  sideShape.lineTo(d / 2, H);
  sideShape.closePath();

  const sideGeo = new THREE.ExtrudeGeometry(sideShape, { depth: 0.65, bevelEnabled: false });
  sideGeo.rotateY(Math.PI / 2);
  const sideMat = getMaterial(woodCol, 'wood');
  [-w / 2, w / 2 - 0.65].forEach((sx) => {
    const m = new THREE.Mesh(sideGeo, sideMat);
    m.position.x = sx;
    m.castShadow = true;
    g.add(m);
  });

  // 斜め透明アクリル＋内部の白カード
  const topZ = -d / 2 + backT;
  const botZ = d / 2 - stopD;
  const dz = botZ - topZ;
  const dy = H - stopH;
  const len = Math.hypot(dz, dy);
  const tilt = Math.atan2(dz, dy);
  const midY = (H + stopH) / 2;
  const midZ = (topZ + botZ) / 2;

  const card = addBox(g, w - 2.0, len * 0.88, 0.15, 0, midY, midZ - 0.25, '#ffffff', 'paper');
  card.rotation.x = -tilt;

  const acryl = addBox(g, w - 1.3, len, 0.35, 0, midY, midZ + 0.1, '#e4f3ff', 'acrylic');
  acryl.rotation.x = -tilt;

  return g;
}

/**
 * 和歌山県『森ガチャ』
 * 面取り木製ベース＋透明アクリルケース＋上面開閉フタ＋2トーン立体カプセル16個＋回転ダイヤル＆取出口
 */
function buildMoriGacha(w: number, d: number, H: number, color: string, sp: string): THREE.Group {
  const g = new THREE.Group();
  const botH = H * 0.42;
  const topH = H - botH;
  const frameT = Math.max(1.8, Math.min(w, d) * 0.065);

  // 下部木製本体（面取り）
  addRoundedBox(g, w, botH, d, 0, botH / 2, 0, color, 'wood', sp, 0.8);

  // 上部の木製4本コーナー柱＋上面フタ（4方向から中身が見える本格ショーケース感）
  const ix = w / 2 - frameT / 2;
  const iz = d / 2 - frameT / 2;
  [
    [-ix, -iz],
    [ix, -iz],
    [-ix, iz],
    [ix, iz],
  ].forEach(([cx, cz]) => {
    addRoundedBox(g, frameT, topH, frameT, cx, botH + topH / 2, cz, color, 'wood', sp, 0.3);
  });
  // 背板
  addBox(g, w - frameT * 2, topH - frameT, 1.4, 0, botH + (topH - frameT) / 2, -d / 2 + 0.8, color, 'wood', sp);
  // 上面天板＋丸つまみ付きフタ
  addRoundedBox(g, w + 1.2, frameT * 1.1, d + 1.2, 0, H - frameT * 0.55, 0, color, 'wood-horizontal', sp, 0.6);
  addCylinder(g, 2.2, 1.8, 2.2, 0, H + 1.0, 0, '#b9783a', 'wood', sp, 16);

  // 前面・左右の透明アクリル窓
  addBox(g, w - frameT * 2, topH - frameT, 0.5, 0, botH + (topH - frameT) / 2, d / 2 - 0.6, '#e4f3ff', 'acrylic');
  addBox(g, 0.5, topH - frameT, d - frameT * 2, -w / 2 + 0.6, botH + (topH - frameT) / 2, 0, '#e4f3ff', 'acrylic');
  addBox(g, 0.5, topH - frameT, d - frameT * 2, w / 2 - 0.6, botH + (topH - frameT) / 2, 0, '#e4f3ff', 'acrylic');

  // 中の2トーン立体カプセル（16個）
  const capR = Math.min(w, d) * 0.115;
  const topColors = ['#f4d59c', '#ea8c6e', '#6bc48c', '#7ec4e2', '#f2c14e', '#d69f7e'];
  const hemiTopGeo = new THREE.SphereGeometry(capR, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2);
  const hemiBotGeo = new THREE.SphereGeometry(capR, 14, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2);
  const creamMat = getMaterial('#faf5e8', 'matte');

  for (let i = 0; i < 16; i++) {
    const layer = Math.floor(i / 6);
    const idxInLayer = i % 6;
    const gx = (idxInLayer % 3) - 1;
    const gz = Math.floor(idxInLayer / 3) - 0.5;
    const spreadX = (w - frameT * 2 - capR * 2.4) * 0.44;
    const spreadZ = (d - frameT * 2 - capR * 2.4) * 0.42;
    const cx = gx * spreadX + Math.sin(i * 2.3) * 1.1;
    const cz = gz * spreadZ + Math.cos(i * 1.9) * 1.1;
    const cy = botH + capR + layer * capR * 1.48;
    if (cy > H - frameT - capR) continue;

    const cap = new THREE.Group();
    const mTop = new THREE.Mesh(hemiTopGeo, getMaterial(topColors[i % topColors.length], 'matte'));
    const mBot = new THREE.Mesh(hemiBotGeo, creamMat);
    mTop.castShadow = true;
    mBot.castShadow = true;
    cap.add(mTop, mBot);
    cap.position.set(cx, cy, cz);
    cap.rotation.set(i * 0.8, i * 1.1, i * 0.5);
    g.add(cap);
  }

  // 下部前面の装飾（取り出し口＋フラップ、コイン投入口、丸ハンドル）
  const outW = w * 0.34;
  addRoundedBox(g, outW, outW * 0.82, 1.4, -w * 0.2, botH * 0.34, d / 2 + 0.3, '#26292e', 'matte', '', 0.4);
  addBox(g, outW - 1.5, outW * 0.65, 0.3, -w * 0.2, botH * 0.36, d / 2 + 1.0, '#e4f3ff', 'acrylic');
  // コイン投入口プレート
  addRoundedBox(g, w * 0.22, 3.5, 1.2, w * 0.22, botH * 0.76, d / 2 + 0.4, '#d2d7de', 'metal', '', 0.3);
  addBox(g, w * 0.12, 0.8, 1.4, w * 0.22, botH * 0.76, d / 2 + 0.6, '#222222', 'matte');
  // 回転ダイヤル＆赤レバー
  const dialR = w * 0.13;
  const dial = addCylinder(g, dialR, dialR * 1.05, 2.2, w * 0.22, botH * 0.4, d / 2 + 1.0, '#e2e6ec', 'metal', '', 20);
  dial.rotation.x = Math.PI / 2;
  addRoundedBox(g, dialR * 0.42, dialR * 1.75, 2.6, w * 0.22, botH * 0.4, d / 2 + 2.3, '#d94838', 'matte', '', 0.4);

  return g;
}

/**
 * アトリエやどり『木軸ボールペン』（蜜柑・栗・柿・ウバメガシ）
 * 透明アクリル台座＋高低2本のアクリル支柱＋LatheGeometryによる流線型木軸＋金属ペン先＆真鍮クリップ
 */
function buildBallpointPen(w: number, d: number, H: number, color: string, sp: string): THREE.Group {
  const g = new THREE.Group();
  const baseW = Math.max(w, 13);
  const baseD = Math.max(d, 4.2);
  const standH = Math.max(H, 5.5);

  // 透明アクリル台座（面取り風）
  addBox(g, baseW, 0.9, baseD, 0, 0.45, 0, '#e4f3ff', 'acrylic');

  // 高低2本の透明アクリル支柱（ペン軸の下にピタッと接地）
  const lowH = standH * 0.3;
  const highH = standH * 0.74;
  const xLow = -baseW * 0.28;
  const xHigh = baseW * 0.28;
  addBox(g, 0.7, lowH, 2.0, xLow, 0.9 + lowH / 2, 0, '#e4f3ff', 'acrylic');
  addBox(g, 0.7, highH, 2.0, xHigh, 0.9 + highH / 2, 0, '#e4f3ff', 'acrylic');

  // 流線型の木軸ボールペン（LatheGeometryで握り部分がふっくら）
  const penLen = Math.max(13, w * 0.96);
  const tilt = Math.atan2(highH - lowH, xHigh - xLow);
  const penR = 0.62;

  const penGroup = new THREE.Group();
  penGroup.position.set(0, 0.9 + (lowH + highH) / 2 + penR * 0.9, 0);
  penGroup.rotation.z = tilt;

  // 木軸本体（Y軸回転体を作ってZ軸で-90°倒し、左=-Xがペン先、右=+Xがノック側）
  const lathePts = [
    new THREE.Vector2(penR * 0.72, 0),
    new THREE.Vector2(penR * 1.05, penLen * 0.22),
    new THREE.Vector2(penR * 1.0, penLen * 0.5),
    new THREE.Vector2(penR * 0.92, penLen * 0.78),
    new THREE.Vector2(penR * 0.78, penLen * 0.84),
  ];
  const bodyGeo = new THREE.LatheGeometry(lathePts, 20);
  bodyGeo.rotateZ(-Math.PI / 2);
  bodyGeo.translate(-penLen * 0.36, 0, 0);
  const bodyMesh = new THREE.Mesh(bodyGeo, getMaterial(color, 'wood-horizontal', sp));
  bodyMesh.castShadow = true;
  penGroup.add(bodyMesh);

  // 金属ペン先（滑らかな円錐口金）
  const tip = addCylinder(penGroup, 0.1, penR * 0.74, penLen * 0.16, -penLen * 0.44, 0, 0, '#d8dde3', 'metal', '', 16);
  tip.rotation.z = Math.PI / 2;
  // 中央真鍮リング
  const ring = addCylinder(penGroup, penR * 1.04, penR * 1.04, 0.5, 0, 0, 0, '#c8a64d', 'brass', '', 16);
  ring.rotation.z = Math.PI / 2;
  // 天冠＆ノックボタン
  const topCap = addCylinder(penGroup, penR * 0.72, penR * 0.78, 1.3, penLen * 0.51, 0, 0, '#c8a64d', 'brass', '', 14);
  topCap.rotation.z = Math.PI / 2;
  // 真鍮クリップ
  addBox(penGroup, penLen * 0.28, 0.22, 0.35, penLen * 0.32, penR + 0.25, 0, '#c8a64d', 'brass');

  g.add(penGroup);
  return g;
}

/**
 * アトリエやどり『パソコン台（モニタースタンド）』
 * 面取りヒノキ無垢天板＋高精細LatheGeometryの4段グラデーションそろばん玉脚×4本
 */
function buildPcStand(w: number, d: number, H: number, color: string, sp: string): THREE.Group {
  const g = new THREE.Group();
  const topT = Math.max(2.0, H * 0.2);
  const legH = H - topT;

  const topCol = color && color.toLowerCase() !== '#e8c396' ? color : '#efd5aa';
  addRoundedBox(g, w, topT, d, 0, H - topT / 2, 0, topCol, 'wood-horizontal', sp, 0.6);

  // 滑らかに削り出されたそろばん玉（36分割の回転体）
  const beadH = legH / 4;
  const beadR = Math.max(2.2, Math.min(w, d) * 0.13);
  const pts: THREE.Vector2[] = [];
  const segs = 14;
  for (let i = 0; i <= segs; i++) {
    const t = i / segs; // 0 .. 1
    // 上下が平らで中央がふっくら稜線を描くそろばん玉プロファイル
    const profile = 1 - Math.pow(Math.abs(t - 0.5) * 2, 1.35);
    const rad = beadR * (0.36 + 0.64 * profile);
    pts.push(new THREE.Vector2(rad, t * beadH));
  }
  const beadGeo = new THREE.LatheGeometry(pts, 32);
  const beadColors = ['#3e2723', '#61412f', '#946234', '#cfa575'];

  const ix = w / 2 - Math.max(4, w * 0.11);
  const iz = d / 2 - Math.max(3, d * 0.22);
  [
    [-ix, -iz],
    [ix, -iz],
    [-ix, iz],
    [ix, iz],
  ].forEach(([lx, lz]) => {
    // 中心を貫く細いダボ心棒
    addCylinder(g, 0.55, 0.55, legH, lx, legH / 2, lz, '#5c4033', 'wood', '', 10);
    for (let i = 0; i < 4; i++) {
      const mesh = new THREE.Mesh(beadGeo, getMaterial(beadColors[i], 'wood'));
      mesh.position.set(lx, i * beadH, lz);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      g.add(mesh);
    }
  });
  return g;
}

/**
 * アトリエやどり『POP（A4）』
 * 上下ダークウッド面取り台座＋真鍮丸棒2本＋斜め透明アクリル＋内部A4案内紙（見出し帯つき）
 */
function buildPopA4(w: number, d: number, H: number, color: string): THREE.Group {
  const g = new THREE.Group();
  const darkWood = color || '#5c4033';
  const botH = Math.max(2.0, H * 0.11);
  const topH = Math.max(1.8, H * 0.08);
  const topD = Math.max(3.2, d * 0.3);

  addRoundedBox(g, w, botH, d, 0, botH / 2, 0, darkWood, 'wood', '', 0.35);
  addRoundedBox(g, w, topH, topD, 0, H - topH / 2, -d / 2 + topD / 2, darkWood, 'wood', '', 0.35);

  // 左右の真鍮丸棒
  const poleH = H - botH - topH + 0.6;
  const poleZ = -d / 2 + topD * 0.5;
  [-w * 0.35, w * 0.35].forEach((px) => {
    addCylinder(g, 0.5, 0.5, poleH, px, botH + poleH / 2 - 0.3, poleZ, '#c8a64d', 'brass', '', 12);
  });

  // 上パーツ前端下 → 下パーツ前端上を正確に結ぶ斜めアクリル＆A4ポスター紙
  const topZ = -d / 2 + topD;
  const botZ = d / 2 - 0.6;
  const dz = botZ - topZ;
  const dy = H - topH - botH;
  const len = Math.hypot(dz, dy);
  const tilt = Math.atan2(dz, dy);
  const midY = botH + dy / 2;
  const midZ = (topZ + botZ) / 2;

  const panelGroup = new THREE.Group();
  panelGroup.position.set(0, midY, midZ);
  panelGroup.rotation.x = -tilt;

  // 白いA4用紙＋紀州材グリーン帯
  addBox(panelGroup, w - 2.2, len * 0.9, 0.2, 0, 0, -0.25, '#ffffff', 'paper');
  addBox(panelGroup, w - 4.4, len * 0.16, 0.25, 0, len * 0.32, -0.2, '#46b272', 'matte');
  // 前面アクリル
  addBox(panelGroup, w - 0.8, len, 0.45, 0, 0, 0.15, '#e4f3ff', 'acrylic');
  g.add(panelGroup);

  return g;
}

/**
 * アトリエやどり『木と真鍮の眼鏡スタンド』
 * 無垢木台座＋正三角形配置の3本丸柱＋上下2段の真鍮丸棒＋ディスプレイ眼鏡（フレーム＆テンプル）
 */
function buildGlassesStand(w: number, d: number, H: number, color: string, sp: string): THREE.Group {
  const g = new THREE.Group();
  const baseH = Math.max(1.6, H * 0.085);
  addRoundedBox(g, w, baseH, d, 0, baseH / 2, 0, color, 'wood', sp, 0.4);

  const poleH = H - baseH;
  const poleR = Math.max(0.55, Math.min(w, d) * 0.065);
  const R = Math.min(w, d) * 0.34;
  const pts = [
    new THREE.Vector3(0, 0, -R),
    new THREE.Vector3(-R * 0.866, 0, R * 0.5),
    new THREE.Vector3(R * 0.866, 0, R * 0.5),
  ];

  pts.forEach((p) => {
    addCylinder(g, poleR, poleR, poleH, p.x, baseH + poleH / 2, p.z, color, 'wood', sp, 14);
  });

  // 上下2段の極細真鍮バー
  const heights = [baseH + poleH * 0.44, baseH + poleH * 0.86];
  heights.forEach((hy) => {
    for (let i = 0; i < 3; i++) {
      const a = new THREE.Vector3(pts[i].x, hy, pts[i].z);
      const b = new THREE.Vector3(pts[(i + 1) % 3].x, hy, pts[(i + 1) % 3].z);
      addRodBetween(g, a, b, 0.25, 0.25, '#c8a64d', 'brass', '', 10);
    }
  });

  // ディスプレイ感を伝えるミニチュア眼鏡を上段手前バーに掛ける
  const glassY = heights[1];
  const glassZ = R * 0.5 + 0.5;
  const rimR = Math.min(1.6, w * 0.16);
  const rimGeo = new THREE.TorusGeometry(rimR, 0.2, 10, 24);
  const rimMat = getMaterial('#3a2d20', 'matte');
  [-rimR * 1.25, rimR * 1.25].forEach((gx) => {
    const rim = new THREE.Mesh(rimGeo, rimMat);
    rim.position.set(gx, glassY - rimR * 0.4, glassZ);
    g.add(rim);
  });
  addBox(g, rimR * 0.7, 0.25, 0.25, 0, glassY - rimR * 0.2, glassZ, '#3a2d20', 'matte');

  return g;
}

/**
 * アトリエやどり『森の木霊／森の精霊（マッサージオブジェ）』
 * 滑らかな木製丸ドーム台座＋40分割LatheGeometryによる有機的で手になじむ精霊フォルム
 */
function buildForestSpirit(w: number, d: number, H: number, color: string, sp: string): THREE.Group {
  const g = new THREE.Group();
  const r = Math.min(w, d) / 2;
  const baseH = H * 0.22;

  // 滑らかなドーム型木製台座
  const basePts: THREE.Vector2[] = [];
  for (let i = 0; i <= 16; i++) {
    const t = i / 16;
    const rad = r * Math.cos(t * (Math.PI / 2.5));
    basePts.push(new THREE.Vector2(Math.max(0.05, rad), t * baseH));
  }
  const baseCol =
    color.toLowerCase() === '#e8c396'
      ? '#cfa372'
      : `#${new THREE.Color(color).multiplyScalar(0.88).getHexString()}`;
  const baseMesh = new THREE.Mesh(new THREE.LatheGeometry(basePts, 36), getMaterial(baseCol, 'wood', sp));
  baseMesh.castShadow = true;
  baseMesh.receiveShadow = true;
  g.add(baseMesh);

  // 本体：握りやすいくびれと、ツボ押しに使える丸い頭部・ふっくらカーブを持つ有機的回転体
  const bodyH = H - baseH * 0.85;
  const maxR = r * 0.68;
  const bodyPts: THREE.Vector2[] = [];
  const steps = 28;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps; // 0 = 台座接地 -> 1 = 頂点
    // 下部が安定して丸く、中ほどがわずかにくびれ、上部がコロンと丸い愛らしいシルエット
    let rad: number;
    if (t < 0.05) {
      rad = maxR * 0.45 * Math.sqrt(t / 0.05);
    } else if (t > 0.95) {
      rad = maxR * 0.42 * Math.sqrt((1 - t) / 0.05);
    } else {
      const belly = Math.sin(t * Math.PI) * 0.92;
      const headBump = Math.exp(-Math.pow((t - 0.72) / 0.22, 2)) * 0.24;
      const waist = -Math.exp(-Math.pow((t - 0.42) / 0.16, 2)) * 0.12;
      rad = maxR * Math.max(0.08, belly + headBump + waist);
    }
    bodyPts.push(new THREE.Vector2(rad, baseH * 0.85 + t * bodyH));
  }
  const bodyMesh = new THREE.Mesh(new THREE.LatheGeometry(bodyPts, 40), getMaterial(color, 'wood', sp));
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  g.add(bodyMesh);

  return g;
}

/**
 * 山長商店『つみきゅ（24個）』『つみきゅスリム（48個）』
 * 実物HP写真忠実仕様：後ろにクラフト段ボール箱（水色／ピンク正方形シール付き）を立て、手前に無塗装紀州スギ積み木を展示積み
 */
function buildTsumikyu(
  w: number,
  d: number,
  H: number,
  color: string,
  sp: string,
  isSlim: boolean
): THREE.Group {
  const g = new THREE.Group();
  const species = sp || 'スギ';
  const boxCol = '#c49b6e'; // ライトブラウンの無地クラフト段ボール
  const sealCol = isSlim ? '#e485a3' : '#57b4db'; // スリム＝ローズピンク、通常＝水色シアン

  // 1) 後ろに立てたクラフト段ボール箱（わずかに後傾させて安定自立）
  const boxW = Math.max(14, w * 0.96);
  const boxH = Math.max(14, H * 0.96);
  const boxD = Math.min(4.6, d * 0.3);
  const boxZ = -d / 2 + boxD / 2 + 0.6;

  const boxGroup = new THREE.Group();
  boxGroup.position.set(0, boxH / 2, boxZ);
  boxGroup.rotation.x = -0.06;

  addRoundedBox(boxGroup, boxW, boxH, boxD, 0, 0, 0, boxCol, 'paper', '', 0.25);

  // 箱正面の正方形カラーシール（通常＝上部中央に水色、スリム＝やや左上にピンク）
  const sealSize = Math.min(boxW, boxH) * 0.36;
  const sealX = isSlim ? -boxW * 0.16 : 0;
  const sealY = boxH * 0.18;
  const sealZ = boxD / 2 + 0.08;
  addBox(boxGroup, sealSize, sealSize, 0.12, sealX, sealY, sealZ, sealCol, 'paper');
  // シール内の白丸枠＋黒キューブマーク
  const whiteCircle = addCylinder(
    boxGroup,
    sealSize * 0.27,
    sealSize * 0.27,
    0.1,
    sealX,
    sealY,
    sealZ + 0.07,
    '#ffffff',
    'paper',
    '',
    20
  );
  whiteCircle.rotation.x = Math.PI / 2;
  addBox(boxGroup, sealSize * 0.22, sealSize * 0.22, 0.12, sealX, sealY, sealZ + 0.12, '#3a2d24', 'matte');
  // 白文字帯アクセント
  addBox(boxGroup, sealSize * 0.64, sealSize * 0.1, 0.08, sealX, sealY + sealSize * 0.36, sealZ + 0.06, '#ffffff', 'paper');
  addBox(boxGroup, sealSize * 0.56, sealSize * 0.08, 0.08, sealX, sealY - sealSize * 0.36, sealZ + 0.06, '#ffffff', 'paper');

  g.add(boxGroup);

  // 無塗装紀州スギの自然な赤身〜白太バリエーション
  const tones = [color || '#e8c79e', '#f0d9b8', '#dfb889', '#e5c195'];

  // 2) 手前の積み木ディスプレイ
  const frontBaseZ = boxZ + boxD / 2 + (d - boxD) * 0.44;
  if (!isSlim) {
    // つみきゅ（24個）：小(3.6×3.6×3.6) と 大(7.2×3.6×3.6) をHP写真のように山型に積む
    const s = Math.min(3.6, w * 0.16);
    const l = s * 2;
    const addBlk = (bw: number, bh: number, bd: number, x: number, yBot: number, z: number, rotY: number, idx: number) => {
      const m = addRoundedBox(
        g,
        bw,
        bh,
        bd,
        x,
        yBot + bh / 2,
        z,
        tones[idx % tones.length],
        'wood-horizontal',
        species,
        0.22
      );
      m.rotation.y = rotY;
    };

    // 下段（左に小立方体、中央に大直方体、右に縦置き大直方体、手前に小）
    addBlk(s, s, s, -l * 0.92, 0, frontBaseZ - 0.5, 0.08, 0);
    addBlk(l, s, s, -s * 0.15, 0, frontBaseZ - 0.8, -0.04, 1);
    addBlk(s, l, s, l * 0.85, 0, frontBaseZ - 0.6, 0.12, 2);
    addBlk(s, s, s, -s * 0.85, 0, frontBaseZ + s * 0.95, -0.18, 3);
    addBlk(s, s, s, s * 0.75, 0, frontBaseZ + s * 0.85, 0.22, 0);
    // 中段（大直方体を横渡し＋隣に小）
    addBlk(l, s, s, -s * 0.4, s, frontBaseZ - 0.7, 0.03, 2);
    addBlk(s, s, s, s * 0.95, s, frontBaseZ - 0.5, -0.06, 1);
    // 上段（てっぺんに小立方体をちょこんと）
    addBlk(s, s, s, -s * 0.3, s * 2, frontBaseZ - 0.7, 0.15, 3);
  } else {
    // つみきゅスリム（48個）：薄板(10.9×3.6×0.9) を左に井桁（橋型）3段、右に斜め立て掛け組
    const bw = Math.min(10.9, w * 0.48);
    const bd = Math.min(3.6, d * 0.24);
    const bt = 0.95;

    // 左組：井桁（橋型）3段積み
    const lx = -w * 0.21;
    const lz = frontBaseZ;
    // 1段目（横2本）
    addRoundedBox(g, bw * 0.85, bt, bd, lx, bt / 2, lz - bd * 0.65, tones[0], 'wood-horizontal', species, 0.12);
    addRoundedBox(g, bw * 0.85, bt, bd, lx, bt / 2, lz + bd * 0.65, tones[1], 'wood-horizontal', species, 0.12);
    // 2段目（縦渡し2本）
    addRoundedBox(g, bd, bt, bw * 0.82, lx - bw * 0.24, bt * 1.5, lz, tones[2], 'wood', species, 0.12);
    addRoundedBox(g, bd, bt, bw * 0.82, lx + bw * 0.24, bt * 1.5, lz, tones[3], 'wood', species, 0.12);
    // 3段目（上に横渡し2本）
    addRoundedBox(g, bw * 0.85, bt, bd, lx, bt * 2.5, lz - bd * 0.55, tones[1], 'wood-horizontal', species, 0.12);
    addRoundedBox(g, bw * 0.85, bt, bd, lx, bt * 2.5, lz + bd * 0.55, tones[0], 'wood-horizontal', species, 0.12);

    // 右組：HP写真のように薄板を斜めに重ねて立て掛けたアート積み
    const rx = w * 0.24;
    const baseFlat = addRoundedBox(g, bw * 0.76, bt, bd, rx, bt / 2, lz + 0.8, tones[2], 'wood-horizontal', species, 0.12);
    baseFlat.rotation.y = -0.18;
    const lean1 = addRoundedBox(g, bw * 0.88, bt, bd, rx - 0.6, bt * 2.8, lz - 0.6, tones[0], 'wood-horizontal', species, 0.12);
    lean1.rotation.z = 0.58;
    lean1.rotation.y = 0.12;
    const lean2 = addRoundedBox(g, bw * 0.88, bt, bd, rx + 0.8, bt * 2.8, lz + 0.2, tones[3], 'wood-horizontal', species, 0.12);
    lean2.rotation.z = -0.58;
    lean2.rotation.y = -0.1;
  }

  return g;
}

/**
 * かつら木材商店（IKONIH仕様）共通：アメリカ産ウォルナット濃茶色の厚みある円板型4輪
 */
function addIkonihWheels(
  g: THREE.Group,
  wheelR: number,
  wheelT: number,
  axleHalfX: number,
  bodyHalfZ: number
): void {
  const walnut = '#5a3d2b';
  [-axleHalfX, axleHalfX].forEach((wx) => {
    [-bodyHalfZ - wheelT * 0.45, bodyHalfZ + wheelT * 0.45].forEach((wz) => {
      const wheel = addCylinder(g, wheelR, wheelR, wheelT, wx, wheelR, wz, walnut, 'wood', 'ケヤキ', 24);
      wheel.rotation.x = Math.PI / 2;
      // 車軸ピン（木ダボ風）
      const pin = addCylinder(
        g,
        wheelR * 0.24,
        wheelR * 0.24,
        wheelT + 0.25,
        wx,
        wheelR,
        wz,
        '#c49a6c',
        'wood',
        'ヒノキ',
        14
      );
      pin.rotation.x = Math.PI / 2;
    });
  });
}

/**
 * かつら木材商店『オルゴールカー』
 * 実物仕様（W122×D108×H85mm）：明るいヒノキ白木の丸み乗用車ボディ（左右に丸い貫通窓2つずつ）＋濃茶ウォルナット4輪
 */
function buildMusicCar(w: number, d: number, H: number, color: string, sp: string): THREE.Group {
  const g = new THREE.Group();
  const bodyCol = color || '#f1dab2';
  const species = sp || 'ヒノキ';
  const wheelR = Math.min(2.15, H * 0.24);
  const wheelT = 1.65;
  const bodyD = Math.max(4.5, d - wheelT * 2);
  const baseY = wheelR * 0.72; // 車輪軸より少し下に車体底面

  // 側面プロファイル（角丸シャーシ＋台形キャビン＋丸貫通窓2つ）
  const hw = w / 2;
  const topY = H;
  const hoodY = baseY + (H - baseY) * 0.46;
  const s = new THREE.Shape();
  const r = 1.1;
  s.moveTo(-hw + r, baseY);
  s.lineTo(hw - r, baseY);
  s.quadraticCurveTo(hw, baseY, hw, baseY + r);
  s.lineTo(hw, hoodY - r * 0.7);
  s.quadraticCurveTo(hw, hoodY, hw - r, hoodY);
  s.lineTo(hw * 0.62, hoodY);
  s.lineTo(hw * 0.36, topY - r * 0.6);
  s.quadraticCurveTo(hw * 0.3, topY, hw * 0.2, topY);
  s.lineTo(-hw * 0.28, topY);
  s.quadraticCurveTo(-hw * 0.4, topY, -hw * 0.46, topY - r * 0.6);
  s.lineTo(-hw * 0.68, hoodY);
  s.lineTo(-hw + r, hoodY);
  s.quadraticCurveTo(-hw, hoodY, -hw, hoodY - r * 0.7);
  s.lineTo(-hw, baseY + r);
  s.quadraticCurveTo(-hw, baseY, -hw + r, baseY);
  s.closePath();

  // 指がフィットする2つの円形貫通窓
  const winR = Math.min(1.25, (topY - hoodY) * 0.31);
  const winY = (hoodY + topY) * 0.5;
  [-hw * 0.24, hw * 0.18].forEach((wx) => {
    const hole = new THREE.Path();
    hole.absarc(wx, winY, winR, 0, Math.PI * 2, true);
    s.holes.push(hole);
  });

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: bodyD,
    bevelEnabled: true,
    bevelSize: 0.45,
    bevelThickness: 0.45,
    bevelSegments: 3,
    curveSegments: 16,
  });
  geo.translate(0, 0, -bodyD / 2);
  const body = new THREE.Mesh(geo, getMaterial(bodyCol, 'wood-horizontal', species));
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  // 屋根天面中央の丸焼き印アクセント
  addCylinder(g, 1.1, 1.1, 0.08, -hw * 0.04, topY + 0.45, 0, '#8d643e', 'wood', 'ケヤキ', 16);

  // ウォルナット4輪
  addIkonihWheels(g, wheelR, wheelT, hw * 0.54, bodyD / 2 + 0.2);

  return g;
}

/**
 * かつら木材商店『オルゴールトレイン』
 * 実物仕様（W135×D108×H107mm）：ヒノキ白木の蒸気機関車（前方斜めスロープ＋半円柱ボイラー＋円形貫通窓付き運転室）＋ウォルナット濃茶色の張り出し屋根・煙突・4輪
 */
function buildMusicTrain(w: number, d: number, H: number, color: string, sp: string): THREE.Group {
  const g = new THREE.Group();
  const bodyCol = color || '#f1dab2';
  const walnut = '#5a3d2b';
  const species = sp || 'ヒノキ';
  const wheelR = Math.min(2.3, H * 0.22);
  const wheelT = 1.65;
  const bodyD = Math.max(4.5, d - wheelT * 2);
  const baseY = wheelR * 0.72;
  const hw = w / 2;

  // 1) シャーシ＋前方斜めスカート（左 -X が機関車前方、右 +X が後方運転室）
  const deckH = Math.max(1.8, (H - baseY) * 0.24);
  const sBase = new THREE.Shape();
  sBase.moveTo(-hw, baseY);
  sBase.lineTo(hw, baseY);
  sBase.lineTo(hw, baseY + deckH);
  sBase.lineTo(-hw + 1.4, baseY + deckH);
  sBase.lineTo(-hw, baseY + 0.6);
  sBase.closePath();

  const baseGeo = new THREE.ExtrudeGeometry(sBase, {
    depth: bodyD,
    bevelEnabled: true,
    bevelSize: 0.3,
    bevelThickness: 0.3,
    bevelSegments: 2,
  });
  baseGeo.translate(0, 0, -bodyD / 2);
  const baseMesh = new THREE.Mesh(baseGeo, getMaterial(bodyCol, 'wood-horizontal', species));
  baseMesh.castShadow = true;
  baseMesh.receiveShadow = true;
  g.add(baseMesh);

  // 2) かまぼこ型（半円柱）ボイラー（前方側）
  const boilerLen = w * 0.52;
  const boilerR = Math.min(bodyD * 0.48, (H - baseY - deckH) * 0.56);
  const boilerGeo = new THREE.CylinderGeometry(boilerR, boilerR, boilerLen, 24);
  boilerGeo.rotateZ(Math.PI / 2);
  const boiler = new THREE.Mesh(boilerGeo, getMaterial(bodyCol, 'wood-horizontal', species));
  boiler.position.set(-hw + 1.4 + boilerLen / 2, baseY + deckH + boilerR * 0.48, 0);
  boiler.castShadow = true;
  boiler.receiveShadow = true;
  g.add(boiler);

  // 3) 後方の四角い運転室（円形貫通窓1つ付き）
  const cabW = w * 0.4;
  const cabTopY = H - 1.2;
  const cabLeft = hw - cabW;
  const sCab = new THREE.Shape();
  sCab.moveTo(cabLeft, baseY + deckH - 0.3);
  sCab.lineTo(hw, baseY + deckH - 0.3);
  sCab.lineTo(hw, cabTopY);
  sCab.lineTo(cabLeft, cabTopY);
  sCab.closePath();

  const winR = Math.min(1.55, cabW * 0.28);
  const winHole = new THREE.Path();
  winHole.absarc(cabLeft + cabW * 0.5, (baseY + deckH + cabTopY) * 0.52, winR, 0, Math.PI * 2, true);
  sCab.holes.push(winHole);

  const cabGeo = new THREE.ExtrudeGeometry(sCab, {
    depth: bodyD,
    bevelEnabled: true,
    bevelSize: 0.32,
    bevelThickness: 0.32,
    bevelSegments: 2,
    curveSegments: 16,
  });
  cabGeo.translate(0, 0, -bodyD / 2);
  const cabMesh = new THREE.Mesh(cabGeo, getMaterial(bodyCol, 'wood', species));
  cabMesh.castShadow = true;
  cabMesh.receiveShadow = true;
  g.add(cabMesh);

  // 4) ウォルナット濃茶色の張り出し平屋根板
  addRoundedBox(g, cabW + 1.6, 1.3, bodyD + 1.4, cabLeft + cabW / 2, H - 0.65, 0, walnut, 'wood-horizontal', 'ケヤキ', 0.25);

  // 5) ウォルナット濃茶色の円柱形煙突（ボイラー上面中央＋頂部くぼみ）
  const chimR = Math.min(1.45, boilerR * 0.44);
  const chimH = Math.max(2.4, H - (baseY + deckH + boilerR * 1.35));
  const chimX = -hw + 1.4 + boilerLen * 0.35;
  const chimBaseY = baseY + deckH + boilerR * 1.15;
  addCylinder(g, chimR * 1.05, chimR * 0.9, chimH, chimX, chimBaseY + chimH / 2, 0, walnut, 'wood', 'ケヤキ', 20);
  addCylinder(g, chimR * 0.55, chimR * 0.55, 0.2, chimX, chimBaseY + chimH + 0.02, 0, '#2e1d12', 'matte', '', 14);

  // 6) ウォルナット大径4輪
  addIkonihWheels(g, wheelR, wheelT, hw * 0.56, bodyD / 2 + 0.2);

  return g;
}

/**
 * かつら木材商店『オルゴールトラック』
 * 実物仕様（W142.5×D108×H96.5mm）：明るいヒノキ白木の丸み運転席（かまぼこ型貫通窓）＋開いた箱型ダンプ荷台＋濃茶ウォルナット4輪
 */
function buildMusicTruck(w: number, d: number, H: number, color: string, sp: string): THREE.Group {
  const g = new THREE.Group();
  const bodyCol = color || '#f1dab2';
  const species = sp || 'ヒノキ';
  const wheelR = Math.min(2.2, H * 0.23);
  const wheelT = 1.65;
  const bodyD = Math.max(4.5, d - wheelT * 2);
  const baseY = wheelR * 0.72;
  const hw = w / 2;

  // 1) シャーシ（前後を通す平らな土台）
  const chassisH = 1.7;
  addRoundedBox(g, w, chassisH, bodyD, 0, baseY + chassisH / 2, 0, bodyCol, 'wood-horizontal', species, 0.3);

  // 2) 前方（左 -X）の丸み運転席キャブ＋かまぼこ（アーチ）型貫通窓
  const cabW = w * 0.38;
  const cabRight = -hw + cabW;
  const cabBotY = baseY + chassisH - 0.3;
  const cabTopY = H;
  const sCab = new THREE.Shape();
  sCab.moveTo(-hw, cabBotY);
  sCab.lineTo(cabRight, cabBotY);
  sCab.lineTo(cabRight, cabTopY - 0.6);
  sCab.quadraticCurveTo(cabRight, cabTopY, cabRight - 0.8, cabTopY);
  sCab.lineTo(-hw + cabW * 0.42, cabTopY);
  // 運転席前面〜屋根の滑らかなRカーブ
  sCab.quadraticCurveTo(-hw + 0.3, cabTopY - 0.4, -hw, cabBotY + (cabTopY - cabBotY) * 0.42);
  sCab.closePath();

  // かまぼこ（底辺が平らで上が丸いアーチ）型貫通窓
  const winW = cabW * 0.5;
  const winH = (cabTopY - cabBotY) * 0.44;
  const wx0 = -hw + cabW * 0.28;
  const wy0 = cabBotY + (cabTopY - cabBotY) * 0.28;
  const winHole = new THREE.Path();
  winHole.moveTo(wx0, wy0);
  winHole.lineTo(wx0 + winW, wy0);
  winHole.lineTo(wx0 + winW, wy0 + winH * 0.55);
  winHole.quadraticCurveTo(wx0 + winW, wy0 + winH, wx0 + winW * 0.5, wy0 + winH);
  winHole.quadraticCurveTo(wx0, wy0 + winH, wx0, wy0 + winH * 0.55);
  winHole.closePath();
  sCab.holes.push(winHole);

  const cabGeo = new THREE.ExtrudeGeometry(sCab, {
    depth: bodyD,
    bevelEnabled: true,
    bevelSize: 0.38,
    bevelThickness: 0.38,
    bevelSegments: 3,
    curveSegments: 16,
  });
  cabGeo.translate(0, 0, -bodyD / 2);
  const cabMesh = new THREE.Mesh(cabGeo, getMaterial(bodyCol, 'wood-horizontal', species));
  cabMesh.castShadow = true;
  cabMesh.receiveShadow = true;
  g.add(cabMesh);

  // 3) 後方（右 +X）の上側が開いた深い箱型ダンプ荷台（支点ダボ＋側面木マーク焼印）
  const bedW = w * 0.56;
  const bedH = Math.max(3.6, (H - baseY - chassisH) * 0.78);
  const bedT = 0.85;
  const bedX = hw - bedW / 2 - 0.2;
  const bedBotY = baseY + chassisH + 0.2;

  const bedGroup = new THREE.Group();
  bedGroup.position.set(bedX, bedBotY, 0);
  // 荷台底板
  addRoundedBox(bedGroup, bedW, bedT, bodyD, 0, bedT / 2, 0, bodyCol, 'wood-horizontal', species, 0.2);
  // 荷台前板・後板（ダンプのテールゲート）
  addRoundedBox(bedGroup, bedT, bedH, bodyD, -bedW / 2 + bedT / 2, bedH / 2, 0, bodyCol, 'wood', species, 0.2);
  addRoundedBox(bedGroup, bedT, bedH * 0.82, bodyD, bedW / 2 - bedT / 2, bedH * 0.41, 0, bodyCol, 'wood', species, 0.2);
  // 荷台左右側板＋IKONIH木マーク焼印アクセント
  [-bodyD / 2 + bedT / 2, bodyD / 2 - bedT / 2].forEach((sz) => {
    addRoundedBox(bedGroup, bedW, bedH, bedT, 0, bedH / 2, sz, bodyCol, 'wood-horizontal', species, 0.2);
    const sign = sz > 0 ? 1 : -1;
    addBox(bedGroup, 1.4, 2.0, 0.08, 0, bedH * 0.55, sz + sign * (bedT / 2 + 0.04), '#8d643e', 'wood', 'ケヤキ');
  });
  g.add(bedGroup);

  // 後端ダンプ可動支点の木ダボアクセント
  const pivot = addCylinder(g, 0.45, 0.45, bodyD + 0.5, hw - 1.1, baseY + chassisH * 0.65, 0, '#9e754d', 'wood', 'ケヤキ', 12);
  pivot.rotation.x = Math.PI / 2;

  // 4) ウォルナット4輪
  addIkonihWheels(g, wheelR, wheelT, hw * 0.58, bodyD / 2 + 0.2);

  return g;
}
