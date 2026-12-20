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

  if (name === '商品名札') {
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
