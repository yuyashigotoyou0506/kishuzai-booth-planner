import * as THREE from 'three';

export type MaterialKind =
  | 'wood'
  | 'wood-horizontal'
  | 'wood-endgrain'
  | 'wood-koguchi'
  | 'wood-akane'
  | 'wood-laminated'
  | 'metal'
  | 'brass'
  | 'fabric'
  | 'canvas-ivory'
  | 'carpet'
  | 'glass'
  | 'acrylic'
  | 'marble'
  | 'paper'
  | 'matte';

const materialCache = new Map<string, THREE.Material>();

/**
 * 外部画像ファイルに一切依存しない（完全オフライン動作対応）
 * プロシージャルPBRテクスチャ＆マテリアル生成ファクトリ
 */
export function getMaterial(
  colorHex: string,
  kind: MaterialKind = 'wood',
  woodSpecies = ''
): THREE.Material {
  const key = `${kind}|${colorHex}|${woodSpecies}`;
  const cached = materialCache.get(key);
  if (cached) return cached;

  let mat: THREE.Material;

  if (kind === 'wood' || kind === 'wood-horizontal') {
    const tex = createWoodGrainTexture(colorHex, kind === 'wood-horizontal', woodSpecies);
    mat = new THREE.MeshStandardMaterial({
      map: tex,
      roughness: 0.72,
      metalness: 0.03,
    });
  } else if (kind === 'wood-endgrain') {
    const tex = createEndGrainTexture(colorHex);
    mat = new THREE.MeshStandardMaterial({
      map: tex,
      roughness: 0.78,
      metalness: 0.02,
    });
  } else if (kind === 'wood-koguchi') {
    const tex = createKoguchiMosaicTexture(colorHex);
    mat = new THREE.MeshStandardMaterial({
      map: tex,
      roughness: 0.68,
      metalness: 0.03,
    });
  } else if (kind === 'wood-akane') {
    const tex = createAkaneWoodTexture(colorHex);
    mat = new THREE.MeshStandardMaterial({
      map: tex,
      roughness: 0.72,
      metalness: 0.03,
    });
  } else if (kind === 'wood-laminated') {
    const tex = createLaminatedWoodTexture(colorHex);
    mat = new THREE.MeshStandardMaterial({
      map: tex,
      roughness: 0.68,
      metalness: 0.03,
    });
  } else if (kind === 'canvas-ivory') {
    const tex = createCanvasIvoryTexture(colorHex);
    mat = new THREE.MeshStandardMaterial({
      map: tex,
      roughness: 0.92,
      metalness: 0.0,
      side: THREE.DoubleSide,
    });
  } else if (kind === 'metal') {
    mat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(colorHex),
      roughness: 0.32,
      metalness: 0.78,
    });
  } else if (kind === 'brass') {
    mat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(colorHex || '#c5a44d'),
      roughness: 0.25,
      metalness: 0.88,
    });
  } else if (kind === 'fabric') {
    const tex = createFabricTexture(colorHex);
    mat = new THREE.MeshStandardMaterial({
      map: tex,
      roughness: 0.92,
      metalness: 0.0,
    });
  } else if (kind === 'carpet') {
    const tex = createCarpetTexture(colorHex);
    mat = new THREE.MeshStandardMaterial({
      map: tex,
      roughness: 0.96,
      metalness: 0.0,
    });
  } else if (kind === 'glass' || kind === 'acrylic') {
    mat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(kind === 'glass' ? '#bce6f8' : '#e4f3ff'),
      transparent: true,
      opacity: kind === 'glass' ? 0.34 : 0.32,
      roughness: 0.08,
      metalness: 0.05,
      transmission: 0.2,
      side: THREE.DoubleSide,
    });
  } else if (kind === 'marble') {
    const tex = createMarbleTexture(colorHex || '#efefef');
    mat = new THREE.MeshStandardMaterial({
      map: tex,
      roughness: 0.4,
      metalness: 0.05,
    });
  } else if (kind === 'paper') {
    mat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(colorHex || '#fdfcf8'),
      roughness: 0.85,
      metalness: 0.0,
    });
  } else {
    mat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(colorHex),
      roughness: 0.8,
      metalness: 0.05,
    });
  }

  materialCache.set(key, mat);
  return mat;
}

/**
 * 紀州材（スギ・ヒノキ・ケヤキ等）の自然な木目Canvasテクスチャ
 */
function createWoodGrainTexture(
  baseHex: string,
  horizontal: boolean,
  species: string
): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const base = new THREE.Color(baseHex || '#e8c396');
  // 樹種に応じた微細なニュアンス補正
  if (species.includes('ヒノキ') && baseHex.toLowerCase() === '#e8c396') {
    base.set('#efd3a8');
  } else if (species.includes('ケヤキ') && baseHex.toLowerCase() === '#e8c396') {
    base.set('#c88b52');
  } else if (species.includes('スギ') && baseHex.toLowerCase() === '#e8c396') {
    base.set('#e1b382');
  }

  ctx.fillStyle = `#${base.getHexString()}`;
  ctx.fillRect(0, 0, size, size);

  const dark = base.clone().multiplyScalar(0.84);
  const light = base.clone().lerp(new THREE.Color('#ffffff'), 0.22);

  // 年輪風のゆらいだ木目ラインを描画
  for (let i = 0; i < 48; i++) {
    const pos = (i / 48) * size;
    ctx.beginPath();
    ctx.strokeStyle =
      i % 3 === 0
        ? `rgba(${Math.round(dark.r * 255)}, ${Math.round(dark.g * 255)}, ${Math.round(dark.b * 255)}, 0.28)`
        : `rgba(${Math.round(light.r * 255)}, ${Math.round(light.g * 255)}, ${Math.round(light.b * 255)}, 0.16)`;
    ctx.lineWidth = i % 5 === 0 ? 2.4 : 1.2;

    const amp = 2.5 + (i % 4) * 1.1;
    const freq = 0.025 + (i % 3) * 0.008;
    const phase = i * 0.9;

    for (let t = 0; t <= size; t += 8) {
      const wave = Math.sin(t * freq + phase) * amp;
      const x = horizontal ? t : pos + wave;
      const y = horizontal ? pos + wave : t;
      if (t === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // 微細な導管ノイズ
  ctx.fillStyle = 'rgba(60,35,15,0.035)';
  for (let i = 0; i < 160; i++) {
    const rx = (i * 73) % size;
    const ry = (i * 137) % size;
    ctx.fillRect(rx, ry, horizontal ? 12 : 1.5, horizontal ? 1.5 : 12);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * JASサンプル等の木口（年輪断面）テクスチャ
 */
function createEndGrainTexture(baseHex: string): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const base = new THREE.Color(baseHex || '#efd3a8');
  const ringDark = base.clone().multiplyScalar(0.72);

  ctx.fillStyle = `#${base.getHexString()}`;
  ctx.fillRect(0, 0, size, size);

  const cx = size * 0.38;
  const cy = size * 0.65;

  for (let r = 8; r < size * 1.1; r += 9) {
    ctx.beginPath();
    ctx.strokeStyle = `rgba(${Math.round(ringDark.r * 255)}, ${Math.round(ringDark.g * 255)}, ${Math.round(ringDark.b * 255)}, 0.42)`;
    ctx.lineWidth = r % 18 === 0 ? 2.4 : 1.4;
    for (let a = 0; a <= Math.PI * 2 + 0.1; a += 0.12) {
      const wobble = Math.sin(a * 5 + r * 0.05) * 2.2;
      const x = cx + Math.cos(a) * (r + wobble);
      const y = cy + Math.sin(a) * (r + wobble);
      if (a === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // 放射状の微小ひび（乾燥割れ風ディテール）
  ctx.strokeStyle = 'rgba(70,40,15,0.22)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + 42, cy - 34);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createFabricTexture(baseHex: string): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  ctx.fillStyle = 'rgba(0,0,0,0.06)';
  for (let y = 0; y < size; y += 4) {
    ctx.fillRect(0, y, size, 1);
  }
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  for (let x = 0; x < size; x += 4) {
    ctx.fillRect(x, 0, 1, size);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCarpetTexture(baseHex: string): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 600; i++) {
    const x = (i * 53) % size;
    const y = (i * 97) % size;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(0,0,0,0.07)' : 'rgba(255,255,255,0.08)';
    ctx.fillRect(x, y, 2, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createMarbleTexture(baseHex: string): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = 'rgba(130,130,130,0.16)';
  for (let i = 0; i < 12; i++) {
    ctx.beginPath();
    ctx.lineWidth = 1 + (i % 3);
    let y = (i * 29) % size;
    ctx.moveTo(0, y);
    for (let x = 0; x <= size; x += 16) {
      y += Math.sin(x * 0.04 + i) * 5;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * KOGUCHIスツール用：丸太輪切り（木口・年輪）を寄せ木したモザイクテクスチャ
 */
function createKoguchiMosaicTexture(baseHex: string): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const base = new THREE.Color(baseHex || '#e1b382');
  ctx.fillStyle = `#${base.clone().multiplyScalar(0.82).getHexString()}`;
  ctx.fillRect(0, 0, size, size);

  const tiles = 5;
  const step = size / tiles;
  const tones = [0.95, 1.06, 0.84, 1.0, 0.9];

  for (let gx = 0; gx < tiles; gx++) {
    for (let gy = 0; gy < tiles; gy++) {
      const x = gx * step;
      const y = gy * step;
      const tone = tones[(gx * 3 + gy * 7) % tones.length];
      const tileCol = base.clone().multiplyScalar(tone);
      ctx.fillStyle = `#${tileCol.getHexString()}`;
      ctx.fillRect(x + 1, y + 1, step - 2, step - 2);

      // 各タイルに小さな木口の年輪を描画
      const cx = x + step * (0.4 + ((gx + gy) % 3) * 0.1);
      const cy = y + step * (0.4 + ((gx * 2 + gy) % 3) * 0.1);
      const ringCol = tileCol.clone().multiplyScalar(0.7);
      ctx.strokeStyle = `rgba(${Math.round(ringCol.r * 255)}, ${Math.round(ringCol.g * 255)}, ${Math.round(ringCol.b * 255)}, 0.45)`;
      ctx.lineWidth = 1.2;
      for (let r = 4; r < step * 0.72; r += 6) {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
      }
      // 心材（赤身）の丸み
      ctx.fillStyle = 'rgba(130, 72, 34, 0.16)';
      ctx.beginPath();
      ctx.arc(cx, cy, step * 0.18, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * あかね材（虫食い痕と節の自然な表情を活かしたヒノキ木目テクスチャ）
 */
function createAkaneWoodTexture(baseHex: string): THREE.CanvasTexture {
  const baseTex = createWoodGrainTexture(baseHex || '#efd3a8', true, 'ヒノキ');
  const canvas = baseTex.image as HTMLCanvasElement;
  const ctx = canvas.getContext('2d')!;
  const size = canvas.width;

  // あかね材特有の繊細な虫食い筋（赤茶の細長い小痕）を上品に散らす
  ctx.fillStyle = 'rgba(105, 58, 28, 0.45)';
  const marks = [
    [42, 64, 9, 2.2, 0.2],
    [128, 42, 7, 2.0, -0.15],
    [195, 110, 11, 2.3, 0.1],
    [76, 178, 8, 2.1, -0.25],
    [164, 210, 10, 2.2, 0.18],
    [220, 56, 6, 1.8, -0.1],
    [30, 224, 9, 2.0, 0.12],
  ];
  for (const [mx, my, mw, mh, rot] of marks) {
    ctx.save();
    ctx.translate(mx % size, my % size);
    ctx.rotate(rot);
    ctx.beginPath();
    ctx.ellipse(0, 0, mw, mh, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  baseTex.needsUpdate = true;
  return baseTex;
}

/**
 * アトリエやどり マルシェ屋台用の生成り・アイボリー無地帆布テクスチャ
 */
function createCanvasIvoryTexture(baseHex: string): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = baseHex || '#f5efe1';
  ctx.fillRect(0, 0, size, size);

  // 帆布（キャンバス）特有の細やかな縦横織り目
  ctx.fillStyle = 'rgba(120, 100, 75, 0.045)';
  for (let y = 0; y < size; y += 3) {
    ctx.fillRect(0, y, size, 1);
  }
  ctx.fillStyle = 'rgba(255, 255, 255, 0.09)';
  for (let x = 0; x < size; x += 3) {
    ctx.fillRect(x, 0, 1, size);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * 田辺市中辺路木材加工場『Kii-PRESS』台形集成材用のストライプ木目テクスチャ
 */
function createLaminatedWoodTexture(baseHex: string): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const base = new THREE.Color(baseHex || '#e1b382');
  const strips = 14;
  const stripH = size / strips;
  const tones = [0.92, 1.04, 0.87, 1.0, 0.95, 1.08, 0.89];

  for (let i = 0; i < strips; i++) {
    const col = base.clone().multiplyScalar(tones[i % tones.length]);
    const y = i * stripH;
    ctx.fillStyle = `#${col.getHexString()}`;
    ctx.fillRect(0, y, size, stripH);
    // 剥ぎ合わせ目（繊細な目地ライン）
    ctx.fillStyle = 'rgba(90, 55, 25, 0.14)';
    ctx.fillRect(0, y, size, 1);
    // 各ピース内の細い木目
    ctx.fillStyle = 'rgba(80, 50, 20, 0.08)';
    ctx.fillRect(0, y + stripH * 0.45, size, 1);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
