import * as THREE from 'three';
import { PlacedItem } from '../../types/layout';
import { ZoneClipResult } from '../../utils/geometry';
import { getMaterial } from '../textures';
import { addBox, addCylinder, addRodBetween, addRoundedBox, addTubeCurve } from './furniture';

/**
 * 障害物・建築要素（柱・壁・ガラス防止柵・通路）
 */
export function buildObstacleModel(item: PlacedItem): THREE.Group {
  const g = new THREE.Group();
  const { w, h: d, z: H, color, genre } = item;

  if (genre === '通路') {
    const m = addBox(g, w, Math.max(1, H || 2), d, 0, Math.max(1, H || 2) / 2, 0, color, 'carpet');
    m.castShadow = false;
    return g;
  }

  if (genre === '柱（円）') {
    const r = Math.min(w, d) / 2;
    addCylinder(g, r, r, H, 0, H / 2, 0, color, 'metal', '', 32);
    return g;
  }

  if (genre === '壁') {
    addBox(g, w, H, d, 0, H / 2, 0, color || '#efefef', 'marble');
    return g;
  }

  if (genre === 'ガラス（防止柵）') {
    const ft = Math.max(3, Math.min(6, d));
    const frameCol = color || '#222222';
    addBox(g, w, ft, d, 0, ft / 2, 0, frameCol, 'metal');
    addBox(g, w, ft, d, 0, H - ft / 2, 0, frameCol, 'metal');
    for (let x = -w / 2 + ft / 2; x < w / 2 - ft; x += 100) {
      addBox(g, ft, H, d, x, H / 2, 0, frameCol, 'metal');
    }
    addBox(g, ft, H, d, w / 2 - ft / 2, H / 2, 0, frameCol, 'metal');
    const glass = addBox(g, w - ft, H - ft * 2, 1.5, 0, H / 2, 0, '#9bd6f5', 'glass');
    glass.castShadow = false;
    return g;
  }

  addBox(g, w, H, d, 0, H / 2, 0, color, 'metal');
  return g;
}

/**
 * 区画割（切り抜き済み半透明エリア＋コーナー木杭＋白ロープ）
 */
export function buildZoneModel(item: PlacedItem, clip?: ZoneClipResult | null): THREE.Group {
  const g = new THREE.Group();
  const { w, h: d, z: H, color } = item;
  const stakeR = 2.0;
  const ropeY = Math.max(10, H - 3);
  const areaMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(color || '#4da6ff'),
    transparent: true,
    opacity: 0.16,
    roughness: 0.9,
  });

  if (clip && clip.segments.length > 0) {
    const cx = clip.zL + w / 2;
    const cz = clip.zT + d / 2;

    clip.corners.forEach((c) => {
      addCylinder(g, stakeR, stakeR, H, c.x - cx, H / 2, c.y - cz, color, 'wood', '', 14);
      const cap = new THREE.Mesh(new THREE.SphereGeometry(stakeR * 1.15, 12, 10), getMaterial(color, 'wood'));
      cap.position.set(c.x - cx, H, c.y - cz);
      g.add(cap);
    });

    clip.segments.forEach((seg) => {
      const p1 = new THREE.Vector3(seg.x1 - cx, ropeY, seg.y1 - cz);
      const p2 = new THREE.Vector3(seg.x2 - cx, ropeY, seg.y2 - cz);
      addRodBetween(g, p1, p2, 0.9, 0.9, '#f7f5ef', 'paper', '', 8);
    });

    for (let i = 0; i < clip.xs.length - 1; i++) {
      for (let j = 0; j < clip.ys.length - 1; j++) {
        if (!clip.grid[i][j]) continue;
        const cw = clip.xs[i + 1] - clip.xs[i];
        const cd = clip.ys[j + 1] - clip.ys[j];
        const mx = (clip.xs[i] + clip.xs[i + 1]) / 2 - cx;
        const mz = (clip.ys[j] + clip.ys[j + 1]) / 2 - cz;
        const m = new THREE.Mesh(new THREE.BoxGeometry(cw, 0.6, cd), areaMat);
        m.position.set(mx, 0.3, mz);
        m.receiveShadow = true;
        g.add(m);
      }
    }
  } else {
    [
      [-w / 2, -d / 2],
      [w / 2, -d / 2],
      [-w / 2, d / 2],
      [w / 2, d / 2],
    ].forEach(([sx, sz]) => {
      addCylinder(g, stakeR, stakeR, H, sx, H / 2, sz, color, 'wood', '', 14);
    });
    addRodBetween(g, new THREE.Vector3(-w / 2, ropeY, -d / 2), new THREE.Vector3(w / 2, ropeY, -d / 2), 0.9, 0.9, '#f7f5ef', 'paper', '', 8);
    addRodBetween(g, new THREE.Vector3(-w / 2, ropeY, d / 2), new THREE.Vector3(w / 2, ropeY, d / 2), 0.9, 0.9, '#f7f5ef', 'paper', '', 8);
    addRodBetween(g, new THREE.Vector3(-w / 2, ropeY, -d / 2), new THREE.Vector3(-w / 2, ropeY, d / 2), 0.9, 0.9, '#f7f5ef', 'paper', '', 8);
    addRodBetween(g, new THREE.Vector3(w / 2, ropeY, -d / 2), new THREE.Vector3(w / 2, ropeY, d / 2), 0.9, 0.9, '#f7f5ef', 'paper', '', 8);

    const floor = new THREE.Mesh(new THREE.BoxGeometry(w, 0.6, d), areaMat);
    floor.position.set(0, 0.3, 0);
    floor.receiveShadow = true;
    g.add(floor);
  }
  return g;
}

/**
 * 来場者＆ベビーカー（滑らかな有機的プロポーション＋連続曲線パイプの本格ベビーカー＋赤ちゃん）
 */
export function buildVisitorModel(item: PlacedItem): THREE.Group {
  const g = new THREE.Group();
  const { w, h: d, z: H, genre, color } = item;
  const customCol =
    color && color.toLowerCase() !== '#6b7280' && color.toLowerCase() !== '#666666'
      ? color
      : null;

  if (genre === 'お母さんと赤ちゃん' || genre === 'お父さんと赤ちゃん') {
    const isMom = genre === 'お母さんと赤ちゃん';
    const stW = Math.min(44, w * 0.88);
    const stD = Math.min(68, d * 0.6);
    const handleY = Math.min(104, H * 0.62);

    // ベビーカー（前方 -Z 側）と親（後方 +Z 側）の座標を厳密に連動させ、手がハンドルをしっかり握る
    const strollerZ = -d * 0.18;
    const handleWorldZ = strollerZ + stD * 0.46;
    const parentZ = handleWorldZ + 28;

    const stroller = buildStroller(stW, stD, handleY);
    stroller.position.set(0, 0, strollerZ);
    g.add(stroller);

    const parent = buildHumanoidFigure(
      w * 0.92,
      H,
      isMom ? '女性' : '男性',
      {
        pushTarget: new THREE.Vector3(0, handleY, handleWorldZ - parentZ),
        handleHalfWidth: stW * 0.44,
      },
      customCol
    );
    parent.position.set(0, 0, parentZ);
    g.add(parent);
    return g;
  }

  return buildHumanoidFigure(w, H, genre, {}, customCol);
}

interface HumanoidOptions {
  /** 親ローカル座標でのベビーカーハンドル位置 */
  pushTarget?: THREE.Vector3;
  handleHalfWidth?: number;
}

/**
 * 温かみのあるあつ森・北欧木育テイストの高精細・おしゃれ来場者フィギュア
 * ・立体ヘアスタイル（前髪・サイド髪・お団子／マッシュ）＋両耳＋優しく控えめな表情
 * ・重ね着レイヤー衣装（襟元・インナー・サロペット・スカート・ショルダーバッグ等のディテール）
 * ・直立不動にならない自然なリラックス立ちポーズ＆ベビーカー押し姿勢（床 y=0 厳密接地）
 */
function buildHumanoidFigure(
  w: number,
  H: number,
  type: string,
  opts: HumanoidOptions,
  customColor: string | null = null
): THREE.Group {
  const g = new THREE.Group();

  const isWoman = type === '女性';
  const isChild = type === 'こども';
  const isPushing = Boolean(opts.pushTarget);

  // 紀州材ブースの木の色に映える洗練されたナチュラルファッション配色
  const skinCol = '#f6d8be';
  const cheekCol = '#f2a69b';
  const eyeCol = '#3b2b22';
  const hairCol = isWoman ? '#4e3829' : isChild ? '#473324' : '#352b25';
  const topCol = customColor || (isWoman ? '#f0ece1' : isChild ? '#f5cf72' : '#5e7a6d');
  const innerCol = '#faf8f2';
  const bottomCol = isWoman ? '#c2845e' : isChild ? '#4f7396' : '#4a5562';
  const shoeCol = isWoman ? '#6e4934' : isChild ? '#d96b52' : '#4c4640';
  const bagCol = '#7e5539';

  const headR = isChild ? H * 0.092 : H * 0.068;
  const neckH = headR * 0.4;
  const headY = H - headR * 1.04;
  const shoulderY = headY - headR - neckH;
  const hipY = H * (isChild ? 0.44 : 0.48);
  const waistY = hipY + (shoulderY - hipY) * 0.28;
  const torsoH = shoulderY - hipY;
  const shoulderHalf = Math.min(w * 0.42, H * (isWoman ? 0.112 : isChild ? 0.128 : 0.132));

  // 1) 頭部・両耳・優しいミニマル表情・立体ヘアスタイル（正面 = -Z 方向）
  const headGroup = new THREE.Group();
  headGroup.position.set(0, headY, 0);
  if (isPushing) {
    // ベビーカーの赤ちゃん・前方を見守る優しいわずかな傾き
    headGroup.rotation.x = 0.08;
  }

  const head = new THREE.Mesh(new THREE.SphereGeometry(headR, 32, 24), getMaterial(skinCol, 'matte'));
  head.scale.set(0.92, 1.04, 0.96);
  head.castShadow = true;
  head.receiveShadow = true;
  headGroup.add(head);

  // 両耳（ちょこんと立体感）
  [-1, 1].forEach((side) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(headR * 0.19, 14, 12), getMaterial(skinCol, 'matte'));
    ear.position.set(side * headR * 0.9, -headR * 0.05, headR * 0.04);
    ear.scale.set(0.55, 1.05, 0.78);
    headGroup.add(ear);
  });

  // 控えめで親しみやすいミニマルフェイス（瞳＋ほんのりチーク＋小さな鼻）
  const eyeZ = -headR * 0.93;
  const eyeY = -headR * 0.08;
  const eyeSpread = headR * 0.34;
  [-1, 1].forEach((side) => {
    // やさしい瞳（俯瞰でもしっかり見える愛らしいサイズ）
    const eye = new THREE.Mesh(new THREE.SphereGeometry(headR * 0.108, 14, 12), getMaterial(eyeCol, 'matte'));
    eye.position.set(side * eyeSpread, eyeY, eyeZ);
    eye.scale.set(0.88, 1.12, 0.55);
    headGroup.add(eye);

    // ほんのりピンクのほっぺ（チーク）
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(headR * 0.145, 12, 10), getMaterial(cheekCol, 'matte'));
    cheek.position.set(side * headR * 0.5, -headR * 0.25, -headR * 0.84);
    cheek.scale.set(1.15, 0.65, 0.35);
    headGroup.add(cheek);
  });
  // さりげない小さな鼻
  const nose = new THREE.Mesh(new THREE.SphereGeometry(headR * 0.075, 12, 10), getMaterial('#ebbda0', 'matte'));
  nose.position.set(0, -headR * 0.19, -headR * 0.97);
  nose.scale.set(0.85, 0.85, 0.7);
  headGroup.add(nose);

  // 立体ヘアスタイル（性別・年代で自然に差別化、俯瞰でも顔が明るく見える位置バランス）
  const hairMat = getMaterial(hairCol, 'matte');
  // ベース後頭部・頭頂部ヘア（少し後ろ気味に被せて顔面をスッキリ見せる）
  const hairCrown = new THREE.Mesh(
    new THREE.SphereGeometry(headR * 1.06, 32, 22, 0, Math.PI * 2, 0, Math.PI * 0.6),
    hairMat
  );
  hairCrown.position.set(0, headR * 0.12, headR * 0.17);
  hairCrown.rotation.x = 0.38;
  hairCrown.scale.set(0.96, 1.04, 1.0);
  hairCrown.castShadow = true;
  headGroup.add(hairCrown);

  // 軽やかな斜め前髪（額の上部にすっきり配置して瞳を隠さない）
  const bangsCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-headR * 0.8, headR * 0.34, -headR * 0.4),
    new THREE.Vector3(-headR * 0.4, headR * 0.56, -headR * 0.78),
    new THREE.Vector3(headR * 0.08, headR * 0.6, -headR * 0.84),
    new THREE.Vector3(headR * 0.52, headR * 0.5, -headR * 0.72),
    new THREE.Vector3(headR * 0.82, headR * 0.32, -headR * 0.38),
  ]);
  const bangsMesh = new THREE.Mesh(new THREE.TubeGeometry(bangsCurve, 20, headR * 0.14, 12, false), hairMat);
  bangsMesh.scale.set(1, 0.82, 0.78);
  bangsMesh.castShadow = true;
  headGroup.add(bangsMesh);

  if (isWoman) {
    // 顔まわりを優しく包む左右のサイドヘア＋後ろのふんわり低めシニヨン（お団子）＋リボンゴム
    [-1, 1].forEach((side) => {
      addTubeCurve(
        headGroup,
        [
          new THREE.Vector3(side * headR * 0.86, headR * 0.25, -headR * 0.18),
          new THREE.Vector3(side * headR * 0.95, -headR * 0.22, -headR * 0.12),
          new THREE.Vector3(side * headR * 0.82, -headR * 0.72, headR * 0.24),
        ],
        headR * 0.24,
        hairCol,
        'matte',
        '',
        14,
        12
      );
    });
    // 後頭部のまとまり髪＆ふんわりお団子
    const bun = new THREE.Mesh(new THREE.SphereGeometry(headR * 0.48, 24, 18), hairMat);
    bun.position.set(0, -headR * 0.18, headR * 1.06);
    bun.scale.set(1.08, 0.92, 0.94);
    bun.castShadow = true;
    headGroup.add(bun);
    // さりげないヘアゴムアクセント（ボトムスと同系色）
    const tie = new THREE.Mesh(
      new THREE.TorusGeometry(headR * 0.34, headR * 0.08, 10, 20),
      getMaterial(bottomCol, 'fabric')
    );
    tie.position.set(0, -headR * 0.16, headR * 0.88);
    headGroup.add(tie);
  } else if (isChild) {
    // こども：ふんわり丸みボブ＋かわいいお出かけワークキャップ（つばは少し上向きにして顔が見えるように）
    const capCrown = new THREE.Mesh(
      new THREE.SphereGeometry(headR * 1.1, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.44),
      getMaterial('#6ca37c', 'fabric')
    );
    capCrown.position.set(0, headR * 0.24, headR * 0.06);
    capCrown.rotation.x = 0.06;
    capCrown.castShadow = true;
    headGroup.add(capCrown);
    // キャップのつば（少し上向きで明るい表情が見える）
    const brim = new THREE.Mesh(
      new THREE.CylinderGeometry(headR * 0.84, headR * 0.88, headR * 0.11, 24, 1, false, Math.PI * 0.68, Math.PI * 0.64),
      getMaterial('#5b8f6a', 'fabric')
    );
    brim.position.set(0, headR * 0.42, -headR * 0.34);
    brim.rotation.x = -0.18;
    brim.castShadow = true;
    headGroup.add(brim);
  } else {
    // 男性：清潔感のあるサイド〜襟足のすっきりショートヘア
    [-1, 1].forEach((side) => {
      addTubeCurve(
        headGroup,
        [
          new THREE.Vector3(side * headR * 0.88, headR * 0.28, -headR * 0.15),
          new THREE.Vector3(side * headR * 0.94, -headR * 0.06, headR * 0.02),
          new THREE.Vector3(side * headR * 0.82, -headR * 0.42, headR * 0.48),
        ],
        headR * 0.21,
        hairCol,
        'matte',
        '',
        12,
        10
      );
    });
  }

  g.add(headGroup);

  // 首（滑らかな曲線Lathe）
  const neckCurve = new THREE.SplineCurve([
    new THREE.Vector2(headR * 0.46, shoulderY - 1.5),
    new THREE.Vector2(headR * 0.36, shoulderY + neckH * 0.45),
    new THREE.Vector2(headR * 0.37, shoulderY + neckH + 2.4),
  ]);
  const neckMesh = new THREE.Mesh(new THREE.LatheGeometry(neckCurve.getPoints(14), 28), getMaterial(skinCol, 'matte'));
  neckMesh.castShadow = true;
  g.add(neckMesh);

  // 2) 重ね着ファッション感のある胴体シルエット（トップス＆ボトムスを明確にレイヤー分割）
  if (isWoman) {
    // (a) 上半身：やわらかな丸首ブラウス／ニットトップス
    const blouseSpline = new THREE.SplineCurve([
      new THREE.Vector2(shoulderHalf * 0.76, waistY - 1),
      new THREE.Vector2(shoulderHalf * 0.82, waistY + (shoulderY - waistY) * 0.22),
      new THREE.Vector2(shoulderHalf * 0.96, waistY + (shoulderY - waistY) * 0.56),
      new THREE.Vector2(shoulderHalf * 1.03, waistY + (shoulderY - waistY) * 0.82),
      new THREE.Vector2(shoulderHalf * 0.72, shoulderY - 0.8),
      new THREE.Vector2(headR * 0.48, shoulderY + 0.4),
    ]);
    const blouse = new THREE.Mesh(new THREE.LatheGeometry(blouseSpline.getPoints(24), 40), getMaterial(topCol, 'fabric'));
    blouse.scale.set(1, 1, 0.7);
    blouse.castShadow = true;
    blouse.receiveShadow = true;
    g.add(blouse);

    // 首元の丸襟リブ
    const collar = new THREE.Mesh(
      new THREE.TorusGeometry(headR * 0.52, 0.75, 10, 28),
      getMaterial(innerCol, 'fabric')
    );
    collar.rotation.x = Math.PI / 2;
    collar.position.set(0, shoulderY + 0.4, -0.3);
    g.add(collar);

    // (b) 下半身：ハイウエストのふんわりロングフレアスカート（トップスと異なるナチュラルテラコッタ色）
    const skirtBottomY = hipY * 0.46;
    const skirtH = waistY - skirtBottomY;
    const skirtSpline = new THREE.SplineCurve([
      new THREE.Vector2(0.5, skirtBottomY + 0.5),
      new THREE.Vector2(shoulderHalf * 1.38, skirtBottomY + 0.6),
      new THREE.Vector2(shoulderHalf * 1.24, skirtBottomY + skirtH * 0.34),
      new THREE.Vector2(shoulderHalf * 1.06, skirtBottomY + skirtH * 0.72),
      new THREE.Vector2(shoulderHalf * 0.81, waistY + 0.5),
    ]);
    const skirt = new THREE.Mesh(new THREE.LatheGeometry(skirtSpline.getPoints(26), 40), getMaterial(bottomCol, 'fabric'));
    skirt.scale.set(1, 1, 0.76);
    skirt.castShadow = true;
    skirt.receiveShadow = true;
    g.add(skirt);

    // ウエスト細ベルト
    const belt = new THREE.Mesh(
      new THREE.TorusGeometry(shoulderHalf * 0.82, 0.85, 12, 36),
      getMaterial(bagCol, 'matte')
    );
    belt.rotation.x = Math.PI / 2;
    belt.scale.set(1, 0.74, 1);
    belt.position.y = waistY + 0.2;
    g.add(belt);

    // (c) 斜め掛けミニショルダーバッグ（お出かけ来場者らしいおしゃれディテール！）
    addTubeCurve(
      g,
      [
        new THREE.Vector3(-shoulderHalf * 0.62, shoulderY - 0.5, -2.5),
        new THREE.Vector3(-shoulderHalf * 0.05, waistY + 12, -shoulderHalf * 0.72),
        new THREE.Vector3(shoulderHalf * 0.72, waistY - 4, -shoulderHalf * 0.55),
        new THREE.Vector3(shoulderHalf * 0.94, hipY - 5, 0),
        new THREE.Vector3(shoulderHalf * 0.55, waistY + 4, shoulderHalf * 0.72),
        new THREE.Vector3(-shoulderHalf * 0.55, shoulderY - 0.8, 3.0),
      ],
      0.65,
      bagCol,
      'matte',
      '',
      28,
      8
    );
    const pochette = addRoundedBox(
      g,
      4.5,
      11,
      13,
      shoulderHalf * 1.05,
      hipY - 7,
      1.5,
      bagCol,
      'matte',
      '',
      1.6
    );
    pochette.rotation.z = 0.14;
    // バッグの真鍮留め具アクセント
    addCylinder(g, 0.8, 0.8, 1.0, shoulderHalf * 1.05 + 2.2, hipY - 5, 1.5, '#d2b05c', 'brass', '', 12);
  } else if (isChild) {
    // こども：Tシャツ＋かわいいデニムサロペット（オーバーオール）コーデ！
    const shirtSpline = new THREE.SplineCurve([
      new THREE.Vector2(shoulderHalf * 0.78, hipY + 2),
      new THREE.Vector2(shoulderHalf * 0.88, hipY + torsoH * 0.45),
      new THREE.Vector2(shoulderHalf * 1.0, hipY + torsoH * 0.82),
      new THREE.Vector2(shoulderHalf * 0.82, shoulderY - 1.2),
      new THREE.Vector2(headR * 0.46, shoulderY + 0.4),
    ]);
    const shirt = new THREE.Mesh(new THREE.LatheGeometry(shirtSpline.getPoints(22), 36), getMaterial(topCol, 'fabric'));
    shirt.scale.set(1, 1, 0.72);
    shirt.castShadow = true;
    shirt.receiveShadow = true;
    g.add(shirt);

    // サロペットの腰〜ショートパンツ部
    const overallBottom = new THREE.Mesh(
      new THREE.LatheGeometry(
        new THREE.SplineCurve([
          new THREE.Vector2(shoulderHalf * 0.86, hipY - 6.5),
          new THREE.Vector2(shoulderHalf * 0.94, hipY - 1),
          new THREE.Vector2(shoulderHalf * 0.88, waistY + 1),
        ]).getPoints(14),
        32
      ),
      getMaterial(bottomCol, 'fabric')
    );
    overallBottom.scale.set(1, 1, 0.76);
    overallBottom.castShadow = true;
    g.add(overallBottom);

    // サロペット胸当て（前面 -Z）＆2本の肩ストラップ＆木製ボタン
    addRoundedBox(
      g,
      shoulderHalf * 1.15,
      torsoH * 0.44,
      2.2,
      0,
      waistY + torsoH * 0.2,
      -shoulderHalf * 0.65,
      bottomCol,
      'fabric',
      '',
      0.7
    );
    [-shoulderHalf * 0.46, shoulderHalf * 0.46].forEach((sx) => {
      addTubeCurve(
        g,
        [
          new THREE.Vector3(sx, waistY + torsoH * 0.38, -shoulderHalf * 0.65),
          new THREE.Vector3(sx * 1.05, shoulderY - 0.5, -1),
          new THREE.Vector3(sx * 0.9, waistY + 3, shoulderHalf * 0.66),
        ],
        1.15,
        bottomCol,
        'fabric',
        '',
        16,
        8
      );
      // かわいい木製ボタン
      const btn = addCylinder(g, 0.9, 0.9, 0.7, sx, waistY + torsoH * 0.36, -shoulderHalf * 0.74, '#d9a466', 'wood', 'スギ', 12);
      btn.rotation.x = Math.PI / 2;
    });
  } else {
    // 男性：スマートカジュアル・ジャケット／オーバーシャツ＋白インナーVゾーン＋テーパードパンツ
    const jacketSpline = new THREE.SplineCurve([
      new THREE.Vector2(shoulderHalf * 0.78, hipY - 5),
      new THREE.Vector2(shoulderHalf * 0.85, hipY + torsoH * 0.14),
      new THREE.Vector2(shoulderHalf * 0.9, hipY + torsoH * 0.5),
      new THREE.Vector2(shoulderHalf * 1.05, hipY + torsoH * 0.84),
      new THREE.Vector2(shoulderHalf * 0.94, shoulderY - 2.0),
      new THREE.Vector2(headR * 0.48, shoulderY + 0.6),
    ]);
    const jacket = new THREE.Mesh(new THREE.LatheGeometry(jacketSpline.getPoints(28), 40), getMaterial(topCol, 'fabric'));
    jacket.scale.set(1, 1, 0.68);
    jacket.castShadow = true;
    jacket.receiveShadow = true;
    g.add(jacket);

    // 首元のすっきりした白クルーネックTシャツ襟＋ジャケット襟
    const innerCollar = new THREE.Mesh(
      new THREE.TorusGeometry(headR * 0.48, 0.72, 10, 28),
      getMaterial(innerCol, 'fabric')
    );
    innerCollar.rotation.x = Math.PI / 2;
    innerCollar.position.set(0, shoulderY + 0.9, -0.2);
    g.add(innerCollar);

    const collar = new THREE.Mesh(
      new THREE.TorusGeometry(headR * 0.58, 0.85, 10, 28, Math.PI * 1.55),
      getMaterial(topCol, 'fabric')
    );
    collar.rotation.x = Math.PI / 2;
    collar.rotation.z = -Math.PI * 0.28;
    collar.position.set(0, shoulderY + 0.6, 0.5);
    g.add(collar);

    // 骨盤・パンツ腰部（ズボン脚へ滑らかに接続）
    const pelvis = new THREE.Mesh(new THREE.SphereGeometry(shoulderHalf * 0.79, 28, 18), getMaterial(bottomCol, 'fabric'));
    pelvis.position.set(0, hipY - 4.5, 0);
    pelvis.scale.set(1.0, 0.78, 0.69);
    pelvis.castShadow = true;
    g.add(pelvis);
  }

  // 3) 自然なスタンスの両脚＆靴（片足をわずかに前に出したリラックス感、床 y=0 厳密接地）
  const legSpread = shoulderHalf * 0.44;
  const legR = Math.max(2.3, H * (isWoman ? 0.025 : isChild ? 0.032 : 0.033));
  const ankleY = 4.2;
  const legTopY = isWoman ? hipY * 0.58 : isChild ? hipY - 3 : hipY - 2;
  const legCol = isWoman || isChild ? skinCol : bottomCol;
  const legKind = isWoman || isChild ? 'matte' : 'fabric';

  [-1, 1].forEach((side) => {
    const lx = side * legSpread;
    // 自然な歩行・立ち姿（左足をほんの少し前、右足をほんの少し後ろ）
    const footZ = isPushing ? (side === -1 ? -4.5 : 3.5) : side === -1 ? -2.2 : 1.8;
    const kneeZ = footZ * 0.45 - 0.6;
    const pHip = new THREE.Vector3(lx * 0.94, legTopY, 0);
    const pKnee = new THREE.Vector3(lx, ankleY + (legTopY - ankleY) * 0.52, kneeZ);
    const pAnkle = new THREE.Vector3(lx, ankleY, footZ);

    // 滑らかな連続曲線脚（男性はテーパードパンツ、女性・こどもはすっきり素足＋ソックス）
    addTubeCurve(g, [pHip, pKnee, pAnkle], isWoman ? legR * 0.86 : legR * 0.98, legCol, legKind, '', 20, 16);

    // こどものショートパンツ裾（太もも上部）
    if (isChild) {
      addRodBetween(
        g,
        new THREE.Vector3(lx * 0.96, hipY - 12, kneeZ * 0.5),
        new THREE.Vector3(lx * 0.94, hipY - 2, 0),
        legR * 1.24,
        legR * 1.18,
        bottomCol,
        'fabric',
        '',
        16
      );
      // 白ソックス
      addCylinder(g, legR * 0.92, legR * 0.86, 5.2, lx, ankleY + 1.5, footZ, '#faf8f2', 'fabric', '', 16);
    }

    // 滑らかな丸みスニーカー／パンプス（底面 y=0 厳密接地）
    const shoeLen = legR * 3.5;
    const shoeW = legR * 2.05;
    const shoeH = 4.4;
    const shoeBody = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), getMaterial(shoeCol, 'matte'));
    shoeBody.scale.set(shoeW * 0.52, shoeH * 0.56, shoeLen * 0.52);
    shoeBody.position.set(lx, shoeH * 0.54, footZ - legR * 0.55);
    shoeBody.castShadow = true;
    g.add(shoeBody);
    // 白系フラットソール（床面 y=0 密着）
    addRoundedBox(g, shoeW * 0.98, 1.4, shoeLen * 0.96, lx, 0.7, footZ - legR * 0.55, '#f2ede4', 'matte', '', 0.45);
  });

  // 4) 連続曲線チューブ（CatmullRomCurve3）による滑らかな両腕＆袖口レイヤー
  const armR = Math.max(1.8, H * 0.0225);
  // 胴体の肩カーブの内側から自然に腕が出るように配置（肩の飛び出しを防止）
  const armOffsetX = shoulderHalf * 0.86;

  [-1, 1].forEach((side) => {
    const pShoulder = new THREE.Vector3(side * armOffsetX, shoulderY - 3.6, 0);
    const shCap = new THREE.Mesh(new THREE.SphereGeometry(armR * 1.04, 20, 16), getMaterial(topCol, 'fabric'));
    shCap.position.copy(pShoulder);
    shCap.scale.set(0.95, 1.0, 0.92);
    shCap.castShadow = true;
    g.add(shCap);

    if (opts.pushTarget) {
      const handX = side * (opts.handleHalfWidth ?? armOffsetX * 0.9);
      const pHand = new THREE.Vector3(handX, opts.pushTarget.y, opts.pushTarget.z);
      const pMidUpper = new THREE.Vector3(
        pShoulder.x + (handX - pShoulder.x) * 0.25 + side * 1.4,
        pShoulder.y - 7.5,
        pHand.z * 0.22
      );
      const pElbow = new THREE.Vector3(
        (pShoulder.x + pHand.x) * 0.5 + side * 1.6,
        Math.min(pShoulder.y, pHand.y) - 8,
        pHand.z * 0.48
      );
      const pWrist = new THREE.Vector3(pHand.x + side * 0.4, pHand.y + 0.8, pHand.z + 2.4);

      // 長袖（女性は7分袖、男性は長袖手首までジャケット袖）
      if (isWoman) {
        addTubeCurve(g, [pShoulder, pMidUpper, pElbow], armR * 1.02, topCol, 'fabric', '', 22, 16);
        addTubeCurve(g, [pElbow, pWrist, pHand], armR * 0.78, skinCol, 'matte', '', 22, 16);
        const cuff = new THREE.Mesh(new THREE.SphereGeometry(armR * 1.04, 18, 14), getMaterial(topCol, 'fabric'));
        cuff.position.copy(pElbow);
        g.add(cuff);
      } else {
        addTubeCurve(g, [pShoulder, pMidUpper, pElbow, pWrist], armR * 1.0, topCol, 'fabric', '', 28, 16);
        addTubeCurve(g, [pWrist, pHand], armR * 0.76, skinCol, 'matte', '', 10, 14);
      }
      const handMesh = new THREE.Mesh(new THREE.SphereGeometry(armR * 0.94, 20, 16), getMaterial(skinCol, 'matte'));
      handMesh.position.copy(pHand);
      handMesh.scale.set(0.9, 0.86, 1.15);
      handMesh.castShadow = true;
      g.add(handMesh);
    } else {
      // リラックスした自然な腕のカーブ（こどもは少し元気に開く）
      const armLen = torsoH * 0.92;
      const spreadBoost = isChild ? 3.2 : 0;
      const pMidUpper = new THREE.Vector3(
        side * (armOffsetX + 2.4 + spreadBoost * 0.5),
        shoulderY - armLen * 0.26,
        0.5
      );
      const pElbow = new THREE.Vector3(
        side * (armOffsetX + 2.8 + spreadBoost),
        shoulderY - armLen * 0.52,
        1.2
      );
      const pForearm = new THREE.Vector3(
        side * (armOffsetX + 2.2 + spreadBoost * 1.1),
        shoulderY - armLen * 0.78,
        -0.6
      );
      const pHand = new THREE.Vector3(
        side * (armOffsetX + 1.6 + spreadBoost * 1.2),
        shoulderY - armLen,
        -2.2
      );

      if (isChild || isWoman) {
        // 半袖・7分袖
        addTubeCurve(g, [pShoulder, pMidUpper, pElbow], armR * 1.02, topCol, 'fabric', '', 20, 16);
        addTubeCurve(g, [pElbow, pForearm, pHand], armR * 0.78, skinCol, 'matte', '', 20, 16);
        const cuff = new THREE.Mesh(new THREE.SphereGeometry(armR * 1.02, 16, 12), getMaterial(topCol, 'fabric'));
        cuff.position.copy(pElbow);
        g.add(cuff);
      } else {
        // 男性長袖ジャケット
        addTubeCurve(g, [pShoulder, pMidUpper, pElbow, pForearm], armR * 1.02, topCol, 'fabric', '', 24, 16);
        addTubeCurve(g, [pForearm, pHand], armR * 0.78, skinCol, 'matte', '', 10, 14);
      }
      const handMesh = new THREE.Mesh(new THREE.SphereGeometry(armR * 0.88, 20, 16), getMaterial(skinCol, 'matte'));
      handMesh.position.copy(pHand);
      handMesh.scale.set(0.75, 1.15, 0.95);
      handMesh.castShadow = true;
      g.add(handMesh);
    }
  });

  return g;
}

/**
 * 高精細・滑らか造形の本格A型ベビーカー
 * 丸みのある空気タイヤ（Torus）＋5本スポークアルミホイール＋流線型アルミフレーム＋多段リブ付き丸型サンシェード＋赤ちゃん
 */
function buildStroller(w: number, d: number, handleY: number): THREE.Group {
  const g = new THREE.Group();
  const frameCol = '#454a52';
  const fabricMain = '#5a7684'; // 落ち着いたスレートブルー
  const fabricTrim = '#465e6b'; // 濃いめの縁取り
  const fabricInner = '#f5f0e6'; // 生成りクッション
  const gripCol = '#6b4932'; // レザー風ブラウンハンドル

  const halfW = w / 2;
  const frontWheelR = 6.5;
  const rearWheelR = 8.4;
  const frontZ = -d * 0.36;
  const rearZ = d * 0.3;
  const handleZ = d * 0.46;
  const seatY = 44;

  // 1) 空気タイヤ（TorusGeometry）＋アルミリム＋5本スポーク＋センターキャップ（床 y=0 厳密接地）
  const addSmoothWheel = (x: number, z: number, outerR: number, isFront: boolean) => {
    const wg = new THREE.Group();
    wg.position.set(x, outerR, z);
    const tubeR = outerR * 0.23;
    const majorR = outerR - tubeR;

    // 丸みのあるゴムタイヤ本体
    const tire = new THREE.Mesh(
      new THREE.TorusGeometry(majorR, tubeR, 16, 32),
      getMaterial('#222428', 'matte')
    );
    tire.rotation.y = Math.PI / 2;
    tire.castShadow = true;
    wg.add(tire);

    // 内側アルミリムリング
    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(majorR - tubeR * 0.72, tubeR * 0.32, 12, 28),
      getMaterial('#d8dde3', 'metal')
    );
    rim.rotation.y = Math.PI / 2;
    wg.add(rim);

    // 5本スポーク
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      addRodBetween(
        wg,
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(0, Math.cos(a) * (majorR - tubeR * 0.7), Math.sin(a) * (majorR - tubeR * 0.7)),
        0.38,
        0.38,
        '#cfd5dc',
        'metal',
        '',
        8
      );
    }

    // センターハブキャップ
    const hub = addCylinder(wg, outerR * 0.24, outerR * 0.24, tubeR * 1.9, 0, 0, 0, '#e5e9ee', 'metal', '', 20);
    hub.rotation.z = Math.PI / 2;

    // 前輪キャスターフォーク（泥除け＋回転軸）
    if (isFront) {
      addTubeCurve(
        wg,
        [
          new THREE.Vector3(0, 0, 0),
          new THREE.Vector3(0, outerR * 0.9, -outerR * 0.4),
          new THREE.Vector3(0, outerR * 1.45, 0),
        ],
        0.95,
        frameCol,
        'metal',
        '',
        12,
        10
      );
    }

    g.add(wg);
  };

  [-halfW, halfW].forEach((wx) => {
    addSmoothWheel(wx, rearZ, rearWheelR, false);
    addSmoothWheel(wx * 0.92, frontZ, frontWheelR, true);
  });

  // 2) 左右の滑らかな流線型アルミパイプフレーム（32分割・14ラジアル）
  const pipeR = 1.15;
  [-halfW + 1.5, halfW - 1.5].forEach((fx) => {
    // 後輪〜シートヒンジ〜ハンドルへの連続メインフレーム
    addTubeCurve(
      g,
      [
        new THREE.Vector3(fx, rearWheelR, rearZ),
        new THREE.Vector3(fx, seatY * 0.65, rearZ * 0.65),
        new THREE.Vector3(fx, seatY + 4, rearZ * 0.28),
        new THREE.Vector3(fx, handleY - 12, handleZ - 5),
        new THREE.Vector3(fx, handleY - 2, handleZ - 1.5),
        new THREE.Vector3(fx, handleY, handleZ),
      ],
      pipeR,
      frameCol,
      'metal',
      '',
      32,
      14
    );
    // 前輪キャスター上部〜シートヒンジへの流線型前フレーム
    addTubeCurve(
      g,
      [
        new THREE.Vector3(fx * 0.92, frontWheelR * 2.35, frontZ),
        new THREE.Vector3(fx * 0.97, seatY * 0.72, frontZ * 0.68),
        new THREE.Vector3(fx, seatY + 4, rearZ * 0.28),
      ],
      pipeR,
      frameCol,
      'metal',
      '',
      24,
      14
    );
    // ヒンジジョイント丸カバー
    const joint = addCylinder(g, 2.4, 2.4, 1.8, fx, seatY + 4, rearZ * 0.28, '#2d3138', 'matte', '', 20);
    joint.rotation.z = Math.PI / 2;

    // 下部荷物カゴ支持カーブフレーム
    addTubeCurve(
      g,
      [
        new THREE.Vector3(fx, rearWheelR + 4.5, rearZ),
        new THREE.Vector3(fx * 0.96, rearWheelR + 3.8, 0),
        new THREE.Vector3(fx * 0.92, frontWheelR + 7.5, frontZ + 2),
      ],
      0.9,
      frameCol,
      'metal',
      '',
      18,
      10
    );
  });

  // 後輪横軸＆滑らかなU字カーブ・レザーグリップハンドル
  addRodBetween(
    g,
    new THREE.Vector3(-halfW, rearWheelR, rearZ),
    new THREE.Vector3(halfW, rearWheelR, rearZ),
    1.0,
    1.0,
    frameCol,
    'metal',
    '',
    14
  );
  addTubeCurve(
    g,
    [
      new THREE.Vector3(-halfW + 1.5, handleY, handleZ),
      new THREE.Vector3(-halfW * 0.65, handleY + 1.2, handleZ + 0.8),
      new THREE.Vector3(0, handleY + 1.5, handleZ + 1.0),
      new THREE.Vector3(halfW * 0.65, handleY + 1.2, handleZ + 0.8),
      new THREE.Vector3(halfW - 1.5, handleY, handleZ),
    ],
    1.75,
    gripCol,
    'matte',
    '',
    24,
    14
  );

  // 3) 丸みのある下部荷物バスケット
  addRoundedBox(g, w - 8, 10, d * 0.46, 0, 17.5, 0, '#49535c', 'fabric', '', 2.2);

  // 4) ふっくらリクライニングシート＆生成りクッション＆サイドガード＆安全バー
  const seatW = w - 6;
  addRoundedBox(g, seatW, 5.2, d * 0.42, 0, seatY, -d * 0.04, fabricMain, 'fabric', '', 2.0);
  addRoundedBox(g, seatW - 3, 2.8, d * 0.36, 0, seatY + 3.2, -d * 0.04, fabricInner, 'fabric', '', 1.2);
  // サイドクッションガード（左右）
  [-seatW / 2 + 1.4, seatW / 2 - 1.4].forEach((sx) => {
    addRoundedBox(g, 2.8, 12, d * 0.36, sx, seatY + 6, -d * 0.02, fabricMain, 'fabric', '', 1.2);
  });

  // 背もたれ（心地よいリクライニング角度）
  const back = addRoundedBox(g, seatW, 34, 5.2, 0, seatY + 15, d * 0.16, fabricMain, 'fabric', '', 2.4);
  back.rotation.x = 0.28;
  const backPad = addRoundedBox(g, seatW - 4, 30, 2.8, 0, seatY + 15, d * 0.13, fabricInner, 'fabric', '', 1.4);
  backPad.rotation.x = 0.28;

  // 丸み足置きステップ
  const footRest = addRoundedBox(g, seatW - 4, 3.2, 14, 0, seatY - 7, -d * 0.27, '#3a3f46', 'matte', '', 1.2);
  footRest.rotation.x = -0.85;

  // フロント安全ガードバー（滑らかな曲線レザーバー）
  addTubeCurve(
    g,
    [
      new THREE.Vector3(-halfW + 2, seatY + 11.5, 0),
      new THREE.Vector3(-halfW + 3.5, seatY + 14, -d * 0.24),
      new THREE.Vector3(0, seatY + 14.8, -d * 0.29),
      new THREE.Vector3(halfW - 3.5, seatY + 14, -d * 0.24),
      new THREE.Vector3(halfW - 2, seatY + 11.5, 0),
    ],
    1.3,
    gripCol,
    'matte',
    '',
    28,
    14
  );

  // 5) 高精細な丸型サンシェード（幌・キャノピー）＋3本のアーチリブ縁取り
  const canopyR = seatW * 0.56;
  const canopyCenter = new THREE.Vector3(0, seatY + 22.5, d * 0.08);
  const canopy = new THREE.Mesh(
    new THREE.SphereGeometry(canopyR, 36, 24, 0, Math.PI, 0, Math.PI * 0.56),
    getMaterial(fabricMain, 'fabric')
  );
  canopy.position.copy(canopyCenter);
  canopy.rotation.y = Math.PI;
  canopy.rotation.x = -0.14;
  canopy.scale.set(1.0, 1.08, 1.16);
  canopy.castShadow = true;
  canopy.receiveShadow = true;
  g.add(canopy);

  // 幌の折りたたみリブ（前端＆中間アーチ）
  [-0.14, 0.22, 0.58].forEach((tilt) => {
    const rib = new THREE.Mesh(
      new THREE.TorusGeometry(canopyR * 1.01, 0.72, 10, 32, Math.PI),
      getMaterial(fabricTrim, 'fabric')
    );
    rib.position.copy(canopyCenter);
    rib.rotation.x = tilt;
    rib.scale.set(1.0, 1.08, 1.15);
    g.add(rib);
  });

  // 6) シートにちょこんと乗っている赤ちゃん（より丸く愛らしい高精細造形）
  const baby = new THREE.Group();
  baby.position.set(0, seatY + 11, d * 0.02);
  const babyHead = new THREE.Mesh(new THREE.SphereGeometry(6.3, 28, 22), getMaterial('#f6d8be', 'matte'));
  babyHead.position.set(0, 10.2, 3);
  babyHead.scale.set(1.02, 0.98, 0.96);
  babyHead.castShadow = true;
  baby.add(babyHead);

  // 赤ちゃんの愛らしい瞳とほんのりほっぺ（前方 -Z 向き）
  [-1, 1].forEach((side) => {
    const bEye = new THREE.Mesh(new THREE.SphereGeometry(0.62, 12, 10), getMaterial('#3b2b22', 'matte'));
    bEye.position.set(side * 2.1, 10.1, -2.7);
    bEye.scale.set(0.9, 1.15, 0.55);
    baby.add(bEye);
    const bCheek = new THREE.Mesh(new THREE.SphereGeometry(0.92, 12, 10), getMaterial('#f2a69b', 'matte'));
    bCheek.position.set(side * 3.1, 9.0, -2.2);
    bCheek.scale.set(1.15, 0.65, 0.35);
    baby.add(bCheek);
  });

  // やわらかニットベビー帽＋ぽんぽん
  const babyCap = new THREE.Mesh(
    new THREE.SphereGeometry(6.65, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.56),
    getMaterial('#f2cf78', 'fabric')
  );
  babyCap.position.set(0, 10.8, 3.6);
  babyCap.rotation.x = 0.28;
  baby.add(babyCap);
  const pom = new THREE.Mesh(new THREE.SphereGeometry(1.7, 16, 12), getMaterial('#fdf4e3', 'fabric'));
  pom.position.set(0, 17.2, 6.2);
  baby.add(pom);

  // ふっくら丸いおくるみボディ＋ちょこんと出た両手
  const babyBody = new THREE.Mesh(new THREE.SphereGeometry(8.2, 24, 18), getMaterial('#fdf4e3', 'fabric'));
  babyBody.scale.set(1.02, 1.05, 0.78);
  babyBody.position.set(0, 0.5, 0);
  babyBody.rotation.x = 0.35;
  babyBody.castShadow = true;
  baby.add(babyBody);

  [-6.5, 6.5].forEach((hx) => {
    const bHand = new THREE.Mesh(new THREE.SphereGeometry(2.0, 16, 12), getMaterial('#f6d8be', 'matte'));
    bHand.position.set(hx, 3.2, -4.5);
    baby.add(bHand);
  });

  g.add(baby);

  return g;
}
